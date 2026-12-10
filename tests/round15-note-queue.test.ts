/**
 * Round 15 (D-136): the tutor's device queues changes to notes and sends them in order after its new
 * notes; a note not sent yet is changed in place, and deleting one never reaches the server.
 * The API is a small in-memory stand-in for the Worker's note routes.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TutorNote } from '../src/core/engine/tutor-notes';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined } }));
vi.mock('../src/data/store', () => ({ getState: () => ({ account: { accountId: 'tutor-acc', token: 'tok' } }) }));
vi.mock('../src/data/api', () => {
  class ApiError extends Error {
    constructor(
      public status: number,
      public code: string,
    ) {
      super(code);
    }
  }
  return { ApiError, api: {} as Record<string, unknown> };
});

type Mod = typeof import('../src/data/tutoring');
const LINK = '11111111-2222-3333-4444-555555555555';
let mod: Mod;
let server: Map<string, TutorNote>;
let calls: string[];
let offline: boolean;
let failEditOnce: boolean;
let tooOld: Set<string>;
let gate: Promise<void> | undefined;

const settle = () => new Promise((r) => setTimeout(r, 30));
const family = () => mod.getTutoring().families[LINK];
const textOf = (id: string) => server.get(id)?.practised;

beforeEach(async () => {
  vi.resetModules();
  const apiMod = (await import('../src/data/api')) as unknown as { api: Record<string, unknown>; ApiError: new (s: number, c: string) => Error };
  const { ApiError } = apiMod;
  server = new Map();
  calls = [];
  offline = false;
  failEditOnce = false;
  tooOld = new Set();
  gate = undefined;
  const off = () => {
    if (offline) throw new ApiError(0, 'offline');
  };
  Object.assign(apiMod.api, {
    tutorLinks: async () => (off(), { links: [{ id: LINK, familyLabel: 'Fam' }] }),
    tutorSync: async () => (off(), { cursor: 1, changes: [], childIds: ['asha'], familyLabel: 'Fam', more: false }),
    writeTutorNote: async (_t: string, link: string, n: TutorNote) => {
      calls.push(`write:${n.id}`);
      off();
      if (!server.has(n.id)) server.set(n.id, { ...n, tutorLinkId: link, tutorLabel: 'Maths tutor', createdAt: Date.now() });
      return { id: n.id };
    },
    editOwnTutorNote: async (_t: string, _l: string, id: string, n: Partial<TutorNote>) => {
      calls.push(`edit:${id}`);
      off();
      if (failEditOnce) {
        failEditOnce = false;
        throw new ApiError(503, 'server_error');
      }
      if (!server.has(id)) throw new ApiError(404, 'note_not_found');
      if (tooOld.has(id)) throw new ApiError(409, 'note_too_old');
      server.set(id, { ...server.get(id)!, ...n, editedAt: Date.now() });
      return { id, editedAt: Date.now() };
    },
    deleteOwnTutorNote: async (_t: string, _l: string, id: string) => {
      calls.push(`delete:${id}`);
      off();
      if (!server.has(id)) throw new ApiError(404, 'note_not_found');
      server.delete(id);
      return { ok: true };
    },
    tutorLinkNotes: async () => {
      off();
      if (gate) await gate;
      return { notes: [...server.values()] };
    },
  });
  mod = await import('../src/data/tutoring');
  expect(await mod.syncTutoring()).toBe('ok');
  expect(family()).toBeTruthy();
});

const write = (practised: string) => mod.addTutorNote(LINK, { childId: 'asha', at: Date.now(), practised, wentWell: '', next: '', stepIds: [] });
const text = (practised: string) => ({ practised, wentWell: '', next: '', stepIds: [] as string[] });

describe("the tutor's note queue (D-136)", () => {
  it('a note not sent yet is changed in place, and deleting one never reaches the server', async () => {
    offline = true;
    const a = write('first words');
    const b = write('a slip');
    await settle();
    expect(family().pendingNotes?.map((n) => n.id)).toEqual([a.id, b.id]);
    mod.editOwnNote(LINK, a.id, text('better words'));
    mod.deleteOwnNote(LINK, b.id);
    await settle();
    expect(family().noteOps ?? []).toEqual([]);
    expect(family().pendingNotes?.map((n) => [n.id, n.practised])).toEqual([[a.id, 'better words']]);
    offline = false;
    expect(await mod.syncTutoring()).toBe('ok');
    expect(textOf(a.id)).toBe('better words');
    expect(server.has(b.id)).toBe(false);
    expect(calls.filter((c) => c.endsWith(b.id))).toEqual([]);
  });

  it('a change to a sent note waits while offline, shows on the device, and is sent after coming back', async () => {
    const a = write('first words');
    await settle();
    expect(textOf(a.id)).toBe('first words');
    offline = true;
    mod.editOwnNote(LINK, a.id, text('changed offline'));
    await settle();
    expect(family().noteOps?.map((o) => o.kind)).toEqual(['edit']);
    const { applyNoteOps } = await import('../src/core/engine/tutor-notes');
    expect(applyNoteOps(family().notes ?? [], family().noteOps ?? [])[0].practised).toBe('changed offline');
    offline = false;
    expect(await mod.syncTutoring()).toBe('ok');
    expect(textOf(a.id)).toBe('changed offline');
    expect(family().noteOps).toEqual([]);
    expect(family().notes?.[0].editedAt).toBeGreaterThan(0);
  });

  it('a change made while a sync is sending the note is kept and sent next, after the note', async () => {
    let open!: () => void;
    gate = new Promise((r) => (open = r));
    const a = write('first words');
    await settle(); // the sync has sent the note and waits on the read
    expect(calls).toEqual([`write:${a.id}`]);
    mod.editOwnNote(LINK, a.id, text('changed mid-sync'));
    expect(family().noteOps?.length).toBe(1); // queued, not changed in place: the note is on its way
    gate = undefined;
    open();
    await settle();
    await settle();
    expect(calls).toEqual([`write:${a.id}`, `edit:${a.id}`]);
    expect(textOf(a.id)).toBe('changed mid-sync');
    expect(family().noteOps).toEqual([]);
  });

  it('a change refused as too old is dropped and remembered until read', async () => {
    const a = write('first words');
    await settle();
    tooOld.add(a.id);
    mod.editOwnNote(LINK, a.id, text('too late'));
    await settle();
    expect(textOf(a.id)).toBe('first words');
    expect(family().noteOps).toEqual([]);
    expect(family().noteRefusedAt).toBeGreaterThan(0);
    mod.clearNoteRefused(LINK);
    expect(family().noteRefusedAt).toBeUndefined();
  });

  it('when one change cannot be sent, the later ones wait too, so they still arrive in order', async () => {
    const a = write('a');
    const b = write('b');
    await settle();
    failEditOnce = true;
    offline = true;
    mod.editOwnNote(LINK, a.id, text('a changed'));
    mod.deleteOwnNote(LINK, b.id);
    await settle();
    offline = false;
    expect(await mod.syncTutoring()).toBe('ok');
    expect(calls.slice(-1)).toEqual([`edit:${a.id}`]); // the edit failed: the delete was not sent ahead of it
    expect(family().noteOps?.map((o) => o.kind)).toEqual(['edit', 'delete']);
    expect(await mod.syncTutoring()).toBe('ok');
    expect(calls.slice(-2)).toEqual([`edit:${a.id}`, `delete:${b.id}`]);
    expect(textOf(a.id)).toBe('a changed');
    expect(server.has(b.id)).toBe(false);
  });
});
