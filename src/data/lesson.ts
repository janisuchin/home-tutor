/**
 * Client for Teach together (D-067). Actions are plain POSTs; updates arrive over a WebSocket
 * pushed by the Durable Object. When a socket cannot open (an old proxy, a flaky network) the
 * screens poll every 2 seconds instead, and try the socket again later.
 */
import { apiBase } from './api';
import { LiveError, voterId } from './live-class';
import type { LessonView, QuestionTally } from '../core/lesson-room';

export type { LessonView, QuestionTally };

export interface DeviceLessonView {
  kind: 'lesson';
  code: string;
  version: number;
  joined: boolean;
  paired: boolean;
  label?: string;
  avatar?: string;
  theme?: string;
  view?: LessonView;
  hint?: string;
  praise?: { text: string; at: number };
  myAnswer?: number;
  help?: boolean;
  doneStep?: number;
  mode?: 'class';
}
export interface HostLessonView {
  kind: 'lesson';
  code: string;
  version: number;
  view?: LessonView;
  hint?: string;
  mode?: 'family' | 'class';
  chart?: number[];
  /** Round 6: class lessons only, one answer chart per question asked (no names). */
  summary?: QuestionTally[];
  devices: { id: string; paired: boolean; label?: string; avatar?: string; childRef?: string; help: boolean; doneStep?: number; joinedAt: number }[];
  answers: { device: string; step: number; q: number; option: number; at: number }[];
}

async function call<T>(path: string, init: RequestInit & { hostKey?: string; token?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (init.hostKey) headers['x-host-key'] = init.hostKey;
  if (init.token) headers.authorization = `Bearer ${init.token}`;
  let res: Response;
  try {
    res = await fetch(`${apiBase()}/api/class${path}`, { ...init, headers });
  } catch {
    throw new LiveError(0, 'offline');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new LiveError(res.status, (body as any).error ?? 'error');
  return body as T;
}
const post = (path: string, body: unknown, hostKey?: string) => call<{ ok: true }>(path, { method: 'POST', hostKey, body: JSON.stringify(body) });

export const lesson = {
  create: (token: string) => call<{ code: string; hostKey: string }>('/rooms', { method: 'POST', token, body: JSON.stringify({ kind: 'lesson' }) }),
  // Child's device
  view: (code: string) => call<DeviceLessonView | { kind?: 'class' }>(`/rooms/${code}?voter=${voterId()}`),
  join: (code: string) => post(`/rooms/${code}/lesson/join`, { voter: voterId() }),
  answer: (code: string, q: number, option: number) => post(`/rooms/${code}/lesson/answer`, { voter: voterId(), q, option }),
  signal: (code: string, kind: 'help' | 'done') => post(`/rooms/${code}/lesson/signal`, { voter: voterId(), kind }),
  // Adult
  host: (code: string, hostKey: string) => call<HostLessonView>(`/rooms/${code}/host`, { hostKey }),
  setView: (code: string, hostKey: string, view: LessonView) => post(`/rooms/${code}/lesson/view`, { view }, hostKey),
  pair: (code: string, hostKey: string, device: string, info: { label?: string; avatar?: string; theme?: string; childRef?: string }) =>
    post(`/rooms/${code}/lesson/pair`, { device, ...info }, hostKey),
  unpair: (code: string, hostKey: string, device: string) => post(`/rooms/${code}/lesson/unpair`, { device }, hostKey),
  hint: (code: string, hostKey: string, text: string) => post(`/rooms/${code}/lesson/hint`, { text }, hostKey),
  praise: (code: string, hostKey: string, text: string, device?: string) => post(`/rooms/${code}/lesson/praise`, { text, device }, hostKey),
  mode: (code: string, hostKey: string, mode: 'class') => post(`/rooms/${code}/lesson/mode`, { mode }, hostKey),
  end: (code: string, hostKey: string) => call<{ ok: true }>(`/rooms/${code}`, { method: 'DELETE', hostKey }),
};

export function socketUrl(code: string, who: { voter?: string }): string {
  const base = apiBase() || (typeof location !== 'undefined' ? location.origin : '');
  const ws = base.replace(/^http/, 'ws');
  return `${ws}/api/class/rooms/${code}/ws${who.voter ? `?voter=${who.voter}` : ''}`;
}

export type LinkMode = 'socket' | 'polling';

/**
 * Keep a view of the room up to date: WebSocket push first, 2-second polling when that fails.
 * Returns a stop function. `onState` gets every new view; `onError` gets fetch errors (e.g. 404 when the room ended).
 */
export function follow<T>(opts: {
  code: string;
  hostKey?: string;
  fetchView: () => Promise<T>;
  onState: (v: T) => void;
  onError?: (e: unknown) => void;
  onMode?: (m: LinkMode) => void;
  /** For tests: never try the socket. */
  pollOnly?: boolean;
}): () => void {
  let stopped = false;
  let ws: WebSocket | undefined;
  let poll: ReturnType<typeof setInterval> | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  const refresh = () => opts.fetchView().then((v) => !stopped && opts.onState(v), (e) => !stopped && opts.onError?.(e));
  const startPolling = () => {
    if (stopped || poll) return;
    opts.onMode?.('polling');
    poll = setInterval(refresh, 2000);
    // Try the socket again in 20 seconds; polling carries on until it opens.
    retry = setTimeout(openSocket, 20_000);
  };
  const stopPolling = () => {
    if (poll) clearInterval(poll);
    if (retry) clearTimeout(retry);
    poll = retry = undefined;
  };
  function openSocket() {
    if (stopped) return;
    const WS = (globalThis as any).WebSocket as typeof WebSocket | undefined;
    if (!WS || opts.pollOnly) return startPolling();
    let opened = false;
    try {
      const url = socketUrl(opts.code, opts.hostKey ? {} : { voter: voterId() });
      ws = opts.hostKey ? new WS(url, ['ht', `hk.${opts.hostKey}`]) : new WS(url);
    } catch {
      return startPolling();
    }
    const failTimer = setTimeout(() => {
      if (!opened) ws?.close();
    }, 5000);
    ws.onopen = () => {
      opened = true;
      clearTimeout(failTimer);
      stopPolling();
      opts.onMode?.('socket');
      ping = setInterval(() => ws?.readyState === 1 && ws.send('ping'), 25_000);
    };
    ws.onmessage = (m) => {
      if (typeof m.data !== 'string' || m.data === 'pong') return;
      try {
        const msg = JSON.parse(m.data);
        if (msg?.type === 'state' && !stopped) opts.onState(msg.data as T);
      } catch {
        /* ignore */
      }
    };
    ws.onclose = (e) => {
      clearTimeout(failTimer);
      if (ping) clearInterval(ping);
      ws = undefined;
      if (stopped) return;
      if (e.code === 4404) return opts.onError?.(new LiveError(404, 'no_room'));
      refresh();
      startPolling();
    };
    ws.onerror = () => {
      /* onclose follows */
    };
  }
  refresh();
  openSocket();
  return () => {
    stopped = true;
    stopPolling();
    if (ping) clearInterval(ping);
    try {
      ws?.close();
    } catch {
      /* ignore */
    }
  };
}
