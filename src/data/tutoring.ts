/**
 * The tutor's side of tutor accounts. Families that invited this signed-in account as a tutor are
 * kept apart from the device's own family (separate storage key), so a tutor's own children, if
 * any, never mix with the children they tutor. Each link syncs on its own; the server only ever
 * returns the shared children and their progress, and only accepts new progress from the tutor.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Child, ProgressEvent } from '../core/model';
import type { NoteOp, TutorNote } from '../core/engine/tutor-notes';
import type { SyncRecord } from '../core/sync/merge';
export type { TutoredFamily } from '../core/sync/tutor-merge';
import { mergeTutorSync, type TutoredFamily } from '../core/sync/tutor-merge';
import { randomId } from '../core/crypto';
import { api, ApiError } from './api';
import { getState } from './store';

export interface TutoringState {
  accountId?: string;
  families: Record<string, TutoredFamily>;
}

const KEY = 'home-tutor:tutoring:v1';
let state: TutoringState = { families: {} };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}
function save() {
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}
function set(next: TutoringState) {
  state = next;
  save();
  emit();
}

export async function loadTutoring() {
  if (loaded) return state;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { families: {}, ...JSON.parse(raw) };
  } catch {
    state = { families: {} };
  }
  loaded = true;
  emit();
  return state;
}

export function getTutoring() {
  return state;
}

export function useTutoring<T>(select: (s: TutoringState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
    () => select(state),
  );
}

export async function clearTutoring() {
  state = { families: {} };
  await AsyncStorage.removeItem(KEY).catch(() => {});
  emit();
}

function recordFor(f: TutoredFamily, key: string): SyncRecord | undefined {
  const [kind, id] = key.split(/:(.+)/);
  if (kind === 'child' && f.children[id]) return { kind: 'child', id, updatedAt: f.children[id].updatedAt, data: f.children[id] };
  if (kind === 'event') {
    const e = f.events.find((x) => x.id === id);
    if (e) return { kind: 'event', id, updatedAt: e.at, data: e };
  }
  return undefined;
}

let running = false;
/** Set when a sync was asked for while one was running: run once more at the end (D-129). */
let again = false;
/** Round 15 (D-136): the unsent notes the running sync took to send (empty between syncs). */
let inFlight = new Set<string>();
/** Accepts the code, then syncs every tutored family. */
export async function acceptTutorInvite(code: string) {
  const account = getState().account;
  if (!account) throw new ApiError(401, 'unauthorized');
  const { link } = await api.acceptInvite(account.token, code);
  const f: TutoredFamily = { id: link.id, familyLabel: link.familyLabel, childIds: [], cursor: 0, children: {}, events: [], dirty: [] };
  set({ ...state, accountId: account.accountId, families: { ...state.families, [link.id]: f } });
  await syncTutoring();
  return link;
}

/**
 * Syncs every family this account tutors. Families whose link was removed by the parent (or that
 * belong to another account that used this device) are forgotten on this device.
 */
export async function syncTutoring(): Promise<'ok' | 'signed-out' | 'offline' | 'error'> {
  const account = getState().account;
  if (!account) return 'signed-out';
  if (running) {
    again = true;
    return 'ok';
  }
  running = true;
  again = false;
  try {
    await loadTutoring();
    if (state.accountId && state.accountId !== account.accountId) state = { families: {} };
    const { links } = await api.tutorLinks(account.token);
    const families: Record<string, TutoredFamily> = {};
    const sentKeys = new Set<string>();
    const sentNotes = new Set<string>();
    const sentOps = new Set<string>();
    for (const l of links) families[l.id] = state.families[l.id] ?? { id: l.id, familyLabel: l.familyLabel, childIds: [], cursor: 0, children: {}, events: [], dirty: [] };
    inFlight = new Set(Object.values(families).flatMap((f) => (f.pendingNotes ?? []).map((n) => n.id)));
    for (const id of Object.keys(families)) {
      let f = families[id];
      for (const n of f.pendingNotes ?? []) sentNotes.add(n.id);
      for (const o of f.noteOps ?? []) sentOps.add(o.op);
      for (let round = 0; round < 20; round++) {
        const sent = [...f.dirty];
        for (const k of sent) sentKeys.add(k);
        const changes = sent.map((k) => recordFor(f, k)).filter((r): r is SyncRecord => !!r);
        try {
          const res = await api.tutorSync(account.token, id, f.cursor, changes);
          const before = f.cursor;
          f = mergeTutorSync(f, res, sent);
          if (!res.more && !(f.cursor === 0 && before !== 0)) break;
        } catch (e) {
          if (e instanceof ApiError && e.status === 403) {
            delete families[id];
            break;
          }
          throw e;
        }
      }
      if (families[id]) families[id] = await syncNotes(account.token, f);
    }
    // Round 14 (D-129): keep what the tutor recorded while this sync ran (events, child changes and
    // notes written after the snapshot above); the next sync sends them.
    for (const [id, f] of Object.entries(families)) {
      const cur = state.families[id];
      if (!cur) continue;
      const have = new Set(f.events.map((e) => e.id));
      const newEvents = cur.events.filter((e) => !have.has(e.id) && f.childIds.includes(e.childId));
      const known = new Set([...(f.pendingNotes ?? []), ...(f.notes ?? [])].map((n) => n.id));
      const newNotes = (cur.pendingNotes ?? []).filter((n) => !known.has(n.id) && !sentNotes.has(n.id));
      // Round 15 (D-136): changes to notes made while this sync ran.
      const newOps = (cur.noteOps ?? []).filter((o) => !sentOps.has(o.op));
      if (newEvents.length || newNotes.length || newOps.length || cur.dirty.some((k) => !f.dirty.includes(k)))
        families[id] = {
          ...f,
          events: [...f.events, ...newEvents],
          dirty: [...new Set([...f.dirty, ...cur.dirty.filter((k) => !sentKeys.has(k))])],
          pendingNotes: [...(f.pendingNotes ?? []), ...newNotes],
          noteOps: [...(f.noteOps ?? []), ...newOps],
        };
    }
    set({ accountId: account.accountId, families });
    return 'ok';
  } catch (e) {
    if (e instanceof ApiError && e.code === 'offline') return 'offline';
    if (e instanceof ApiError && e.status === 401) return 'signed-out';
    return 'error';
  } finally {
    running = false;
    inFlight = new Set();
    if (again) {
      again = false;
      void syncTutoring();
    }
  }
}

/**
 * Round 14 (D-129): sends this device's unsent session notes for one family, then reads the link's
 * notes. A note the server refuses for good (the child is no longer shared, or it is invalid) is
 * dropped; when offline it stays queued for the next sync. A removed link answers 403 earlier.
 * Round 15 (D-136): then the tutor's changes to their notes, in order. A change the server refuses
 * for good is dropped (the note is gone or no longer shared); one refused because the note is over
 * 24 hours old is dropped and remembered, so the screen can say so. When one cannot be sent, it and
 * every later change stay queued, so they still arrive in order.
 */
const retryLater = (e: unknown) => e instanceof ApiError && (e.code === 'offline' || e.status >= 500 || e.status === 401);

async function syncNotes(token: string, f: TutoredFamily): Promise<TutoredFamily> {
  const left: TutorNote[] = [];
  for (const n of f.pendingNotes ?? []) {
    try {
      await api.writeTutorNote(token, f.id, { id: n.id, childId: n.childId, at: n.at, minutes: n.minutes, practised: n.practised, wentWell: n.wentWell, next: n.next, stepIds: n.stepIds });
    } catch (e) {
      if (retryLater(e)) left.push(n);
    }
  }
  const leftOps: NoteOp[] = [];
  let refusedAt = f.noteRefusedAt;
  for (const o of f.noteOps ?? []) {
    if (leftOps.length || left.some((n) => n.id === o.noteId)) {
      leftOps.push(o);
      continue;
    }
    try {
      if (o.kind === 'edit') await api.editOwnTutorNote(token, f.id, o.noteId, { practised: o.practised, wentWell: o.wentWell, next: o.next, stepIds: o.stepIds });
      else await api.deleteOwnTutorNote(token, f.id, o.noteId);
    } catch (e) {
      if (retryLater(e)) leftOps.push(o);
      else if (e instanceof ApiError && e.code === 'note_too_old') refusedAt = Date.now();
    }
  }
  const out = { ...f, pendingNotes: left, noteOps: leftOps, ...(refusedAt ? { noteRefusedAt: refusedAt } : {}) };
  try {
    const { notes } = await api.tutorLinkNotes(token, f.id);
    return { ...out, notes };
  } catch {
    return out;
  }
}

/** Round 14 (D-129): the tutor writes a session note; it is sent with the next sync (now, when online). */
export function addTutorNote(linkId: string, n: Omit<TutorNote, 'id' | 'tutorLinkId' | 'tutorLabel' | 'createdAt'>) {
  const note: TutorNote = { ...n, id: randomId(), tutorLinkId: linkId, tutorLabel: '', createdAt: Date.now() };
  updateFamily(linkId, (f) => ({ ...f, pendingNotes: [...(f.pendingNotes ?? []), note] }));
  void syncTutoring();
  return note;
}

type NoteText = Pick<TutorNote, 'practised' | 'wentWell' | 'next' | 'stepIds'>;

/**
 * Round 15 (D-136): the tutor changes one of their notes. A note not sent yet is changed in place
 * (unless the running sync already took it to send); a sent one gets a change queued for the next
 * sync, which the server accepts within 24 hours of the note being written. A change in place
 * replaces any older queued change of that note.
 */
export function editOwnNote(linkId: string, noteId: string, n: NoteText) {
  const text: NoteText = { practised: n.practised, wentWell: n.wentWell, next: n.next, stepIds: n.stepIds };
  updateFamily(linkId, (f) => {
    const i = (f.pendingNotes ?? []).findIndex((x) => x.id === noteId);
    if (i >= 0 && !inFlight.has(noteId)) {
      const pendingNotes = [...(f.pendingNotes ?? [])];
      pendingNotes[i] = { ...pendingNotes[i], ...text };
      return { ...f, pendingNotes, noteOps: (f.noteOps ?? []).filter((o) => o.noteId !== noteId) };
    }
    return { ...f, noteOps: [...(f.noteOps ?? []), { op: randomId(), noteId, kind: 'edit', ...text }] };
  });
  void syncTutoring();
}

/** Round 15 (D-136): the tutor deletes one of their notes (a note not sent yet never leaves the device). */
export function deleteOwnNote(linkId: string, noteId: string) {
  updateFamily(linkId, (f) => {
    if ((f.pendingNotes ?? []).some((x) => x.id === noteId) && !inFlight.has(noteId))
      return { ...f, pendingNotes: (f.pendingNotes ?? []).filter((x) => x.id !== noteId), noteOps: (f.noteOps ?? []).filter((o) => o.noteId !== noteId) };
    return { ...f, noteOps: [...(f.noteOps ?? []), { op: randomId(), noteId, kind: 'delete' }] };
  });
  void syncTutoring();
}

/** Round 15 (D-136): the tutor has read the notice that a change came too late. */
export function clearNoteRefused(linkId: string) {
  updateFamily(linkId, ({ noteRefusedAt: _gone, ...f }) => f);
}

function updateFamily(linkId: string, fn: (f: TutoredFamily) => TutoredFamily) {
  const f = state.families[linkId];
  if (!f) return;
  set({ ...state, families: { ...state.families, [linkId]: fn(f) } });
}

/** Records progress as the tutor (for example a session's minutes, or an item done together). */
export function addTutorEvent(linkId: string, e: Omit<ProgressEvent, 'id' | 'at' | 'by'>) {
  const ev: ProgressEvent = { id: randomId(), at: Date.now(), by: 'tutor', ...e };
  updateFamily(linkId, (f) => ({ ...f, events: [...f.events, ev], dirty: [...new Set([...f.dirty, `event:${ev.id}`])] }));
  void syncTutoring();
  return ev;
}

/** Tutors may change a few learning fields; the server ignores every other field. */
export function updateTutoredChild(linkId: string, childId: string, patch: Partial<Pick<Child, 'levelOverrides' | 'interests' | 'goals' | 'strengths' | 'growingAreas' | 'learningStyles'>>) {
  updateFamily(linkId, (f) => {
    const c = f.children[childId];
    if (!c) return f;
    return { ...f, children: { ...f.children, [childId]: { ...c, ...patch, updatedAt: Date.now() } }, dirty: [...new Set([...f.dirty, `child:${childId}`])] };
  });
  void syncTutoring();
}
