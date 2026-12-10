/**
 * Round 15 (D-133): Teach together keeps the room in view when a WebSocket push is missed. The
 * screen reads the room when the socket opens, quietly every 15 seconds while it stays open, and
 * once more shortly after a new device joins; a read that comes back older than a push is dropped.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('expo-constants', () => ({ default: {} }));

import { follow, newDeviceJoined, QUIET_REREAD_MS, SETTLE_REREAD_MS, type HostLessonView } from '../src/data/lesson';

class FakeSocket {
  static last: FakeSocket | undefined;
  readyState = 0;
  onopen?: () => void;
  onmessage?: (m: { data: unknown }) => void;
  onclose?: (e: { code: number }) => void;
  onerror?: () => void;
  sent: string[] = [];
  constructor(public url: string, public protocols?: string[]) {
    FakeSocket.last = this;
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  push(data: unknown) {
    this.onmessage?.({ data: JSON.stringify({ type: 'state', data }) });
  }
  send(s: string) {
    this.sent.push(s);
  }
  close(code = 1000) {
    this.readyState = 3;
    this.onclose?.({ code });
  }
}

const view = (version: number, devices: string[] = []): HostLessonView => ({
  kind: 'lesson',
  code: 'ABCDEF',
  version,
  devices: devices.map((id) => ({ id, paired: false, help: false, joinedAt: 1 })),
  answers: [],
});

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('follow() with an open socket (D-133)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    (globalThis as any).WebSocket = FakeSocket;
    FakeSocket.last = undefined;
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (globalThis as any).WebSocket;
  });

  it('reads the room when the socket opens and quietly every 15 seconds while it stays open', async () => {
    let reads = 0;
    const seen: number[] = [];
    const stop = follow<HostLessonView>({
      code: 'ABCDEF',
      hostKey: 'k',
      fetchView: async () => view(++reads),
      onState: (v) => seen.push(v.version),
    });
    await flush();
    expect(reads).toBe(1); // the first read
    FakeSocket.last!.open();
    await flush();
    expect(reads).toBe(2); // anything missed before the socket opened
    await vi.advanceTimersByTimeAsync(QUIET_REREAD_MS);
    expect(reads).toBe(3);
    await vi.advanceTimersByTimeAsync(QUIET_REREAD_MS * 2);
    expect(reads).toBe(5);
    expect(seen).toEqual([1, 2, 3, 4, 5]);
    stop();
    await vi.advanceTimersByTimeAsync(QUIET_REREAD_MS * 3);
    expect(reads).toBe(5); // stopped: no more reads
  });

  it('a missed push is caught by the next quiet read (the adult sees the child device)', async () => {
    let room = view(1);
    const shown: HostLessonView[] = [];
    const stop = follow<HostLessonView>({ code: 'ABCDEF', hostKey: 'k', fetchView: async () => room, onState: (v) => shown.push(v) });
    await flush();
    FakeSocket.last!.open();
    await flush();
    room = view(2, ['dev1']); // the child joined, but its push never arrives
    expect(shown.at(-1)!.devices).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(QUIET_REREAD_MS);
    expect(shown.at(-1)!.devices.map((d) => d.id)).toEqual(['dev1']);
    stop();
  });

  it('drops a read that comes back older than a push', async () => {
    let resolveRead: (v: HostLessonView) => void = () => {};
    const shown: number[] = [];
    const stop = follow<HostLessonView>({
      code: 'ABCDEF',
      hostKey: 'k',
      fetchView: () => new Promise<HostLessonView>((r) => (resolveRead = r)),
      onState: (v) => shown.push(v.version),
    });
    FakeSocket.last!.open();
    FakeSocket.last!.push(view(7, ['dev1']));
    resolveRead(view(6)); // a slow read from before the push
    await flush();
    expect(shown).toEqual([7]);
    FakeSocket.last!.push(view(7, ['dev1'])); // the same version again is fine
    FakeSocket.last!.push(view(8, ['dev1']));
    expect(shown).toEqual([7, 7, 8]);
    stop();
  });

  it('reads once more shortly after a new device joins, not again for the same device', async () => {
    let reads = 0;
    const stop = follow<HostLessonView>({
      code: 'ABCDEF',
      hostKey: 'k',
      fetchView: async () => {
        reads++;
        return view(100 + reads, ['dev1']);
      },
      onState: () => {},
      recheck: newDeviceJoined,
    });
    FakeSocket.last!.open();
    await flush();
    const before = reads;
    FakeSocket.last!.push(view(1000, ['dev1', 'dev2']));
    await vi.advanceTimersByTimeAsync(SETTLE_REREAD_MS - 1);
    expect(reads).toBe(before);
    await vi.advanceTimersByTimeAsync(1);
    expect(reads).toBe(before + 1);
    // dev2 is already known: a repeat push of it schedules nothing new.
    FakeSocket.last!.push(view(1001, ['dev1', 'dev2']));
    await vi.advanceTimersByTimeAsync(SETTLE_REREAD_MS);
    expect(reads).toBe(before + 1);
    stop();
  });

  it('refresh() reads now; a closed socket falls back to polling and stops the quiet reads', async () => {
    let reads = 0;
    const modes: string[] = [];
    const f = follow<HostLessonView>({ code: 'ABCDEF', fetchView: async () => view(++reads), onState: () => {}, onMode: (m) => modes.push(m) });
    FakeSocket.last!.open();
    await flush();
    const r0 = reads;
    f.refresh();
    await flush();
    expect(reads).toBe(r0 + 1);
    FakeSocket.last!.close(1006);
    await flush();
    expect(modes).toEqual(['socket', 'polling']);
    const r1 = reads;
    await vi.advanceTimersByTimeAsync(2000 * 3);
    expect(reads).toBe(r1 + 3); // polling every 2 s, no quiet reads on top
    f();
  });

  it('newDeviceJoined only reports ids the previous view did not have', () => {
    expect(newDeviceJoined(undefined, view(1))).toBe(false);
    expect(newDeviceJoined(undefined, view(1, ['a']))).toBe(true);
    expect(newDeviceJoined(view(1, ['a']), view(2, ['a']))).toBe(false);
    expect(newDeviceJoined(view(1, ['a']), view(2, ['a', 'b']))).toBe(true);
    expect(newDeviceJoined(view(1, ['a', 'b']), view(2, ['b']))).toBe(false);
  });
});
