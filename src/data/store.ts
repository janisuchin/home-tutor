/**
 * The device store: the whole family state lives here and is saved to device storage
 * (AsyncStorage: IndexedDB/localStorage on web). Works fully offline; the sync client sends
 * changed records to the cloud when the family is signed in and online.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Assignment,
  Child,
  Family,
  Group,
  ProgressEvent,
  ProgressKeyInfo,
} from '../core/model';
import type { RecordKind, SyncRecord } from '../core/sync/merge';
import { pickWinner, recordKey, STAYS_DELETED } from '../core/sync/merge';
import { blankData, blankIfDeleted } from '../core/sync/tombstone';
import { randomId } from '../core/crypto';
import { addUsage, type UsageDay } from '../core/screen-time';
import { isClassNote, type ClassNote } from '../core/class-notes';
import { forgetVoter } from './voter';

export interface Poll {
  id: string;
  question: string;
  options: string[];
  votes: number[];
  open: boolean;
}

export interface ClassQuestion {
  id: string;
  text: string;
  by: string;
  votes: number;
  answered: boolean;
}

export interface AppState {
  version: 1;
  family?: Family;
  children: Record<string, Child>;
  events: ProgressEvent[];
  groups: Record<string, Group>;
  assignments: Record<string, Assignment>;
  keys: Record<string, ProgressKeyInfo>;
  account?: { token: string; accountId: string; signedInAt: number };
  sync: { cursor: number; dirty: string[]; lastSyncAt?: number; lastError?: string; deletedChildren?: string[] };
  usage: Record<string, UsageDay>;
  activeChildId?: string;
  /** Attendance: groupId -> day -> childIds present. */
  attendance: Record<string, Record<string, string[]>>;
  /** When each attendance day was last changed, by record id "groupId:day" (synced as records). */
  attendanceAt?: Record<string, number>;
  /** Round 7 (D-094): class summaries saved as dated notes (counts only, no names). Synced. */
  classNotes?: Record<string, ClassNote>;
  polls: Poll[];
  questions: ClassQuestion[];
  /** Today's plan is fixed for the day once made, so finished items stay ticked. */
  plans: Record<string, { day: string; ids: string[] }>;
}

const STORAGE_KEY = 'home-tutor:v1';

export const emptyState = (): AppState => ({
  version: 1,
  children: {},
  events: [],
  groups: {},
  assignments: {},
  keys: {},
  sync: { cursor: 0, dirty: [] },
  usage: {},
  attendance: {},
  polls: [],
  questions: [],
  plans: {},
});

let state: AppState = emptyState();
let loaded = false;
/** Parent/tutor area unlock lives in memory only, so a reload always locks it again. */
let parentUnlockedUntil = 0;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const changeHooks = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persistNow() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = undefined;
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(persistNow, 250);
}

// Never lose a save when the tab closes, reloads or goes to the background.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const flush = () => {
    if (saveTimer) persistNow();
  };
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  if (typeof document !== 'undefined')
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
}

export function getState(): AppState {
  return state;
}

export function isLoaded() {
  return loaded;
}

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) state = blankDeleted(migrate({ ...emptyState(), ...JSON.parse(raw) }));
  } catch {
    state = emptyState();
  }
  loaded = true;
  emit();
  return state;
}

/** Round 1 kept attendance on the device only: give it timestamps and queue it for sync. */
function migrate(s: AppState): AppState {
  const at = { ...(s.attendanceAt ?? {}) };
  const dirty = new Set(s.sync.dirty);
  let changed = false;
  for (const [groupId, days] of Object.entries(s.attendance ?? {}))
    for (const day of Object.keys(days)) {
      const id = attendanceId(groupId, day);
      if (!at[id]) {
        at[id] = Date.now();
        dirty.add(recordKey({ kind: 'attendance', id }));
        changed = true;
      }
    }
  return changed ? { ...s, attendanceAt: at, sync: { ...s.sync, dirty: [...dirty] } } : s;
}

/** Round 46 (D-265): nothing the family typed stays in what they deleted, also from before that round. */
function blankDeleted(s: AppState): AppState {
  const blank = <T extends { id: string; updatedAt: number; deleted?: boolean }>(kind: string, m: Record<string, T> | undefined) =>
    Object.fromEntries(Object.entries(m ?? {}).map(([id, x]) => [id, x.deleted ? (blankData(kind, id, x, x.updatedAt) as T) : x])) as Record<string, T>;
  return { ...s, children: blank('child', s.children), groups: blank('group', s.groups), assignments: blank('assignment', s.assignments), classNotes: blank('classNote', s.classNotes) };
}

export const attendanceId = (groupId: string, day: string) => `${groupId}:${day}`;
function splitAttendanceId(id: string): [string, string] {
  const i = id.lastIndexOf(':');
  return [id.slice(0, i), id.slice(i + 1)];
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function onLocalChange(fn: () => void) {
  changeHooks.add(fn);
  return () => changeHooks.delete(fn);
}

/** Replace state (used by tests and by import). */
export function setState(next: AppState, opts: { save?: boolean } = {}) {
  state = next;
  if (opts.save !== false) scheduleSave();
  emit();
}

function update(fn: (s: AppState) => AppState, dirty: string[] = []) {
  const next = fn(state);
  if (dirty.length) {
    const set = new Set(next.sync.dirty);
    for (const d of dirty) set.add(d);
    next.sync = { ...next.sync, dirty: [...set] };
  }
  state = next;
  scheduleSave();
  emit();
  if (dirty.length) for (const h of changeHooks) h();
}

export function useAppState<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}

// ---------- parent lock ----------
export function unlockParent(minutes = 15) {
  parentUnlockedUntil = Date.now() + minutes * 60 * 1000;
  emit();
}
export function lockParent() {
  parentUnlockedUntil = 0;
  emit();
}
export function isParentUnlocked() {
  return Date.now() < parentUnlockedUntil;
}
export function useParentUnlocked() {
  return useSyncExternalStore(subscribe, isParentUnlocked, isParentUnlocked);
}

// ---------- mutations ----------
export function saveFamily(family: Family) {
  update((s) => ({ ...s, family: { ...family, updatedAt: Date.now() } }), [recordKey({ kind: 'family', id: family.id })]);
}

export function saveChild(child: Child) {
  const c = { ...child, updatedAt: Date.now() };
  update((s) => ({ ...s, children: { ...s.children, [c.id]: c } }), [recordKey({ kind: 'child', id: c.id })]);
}

export function deleteChild(id: string) {
  const c = state.children[id];
  if (!c || c.deleted) return;
  // Deleting a child also removes them from attendance (those days are re-synced).
  const touched: string[] = [];
  const attendance: AppState['attendance'] = {};
  const attendanceAt = { ...(state.attendanceAt ?? {}) };
  for (const [g, days] of Object.entries(state.attendance)) {
    attendance[g] = {};
    for (const [day, ids] of Object.entries(days)) {
      attendance[g][day] = ids.filter((x) => x !== id);
      if (ids.includes(id)) {
        touched.push(recordKey({ kind: 'attendance', id: attendanceId(g, day) }));
        attendanceAt[attendanceId(g, day)] = Date.now();
      }
    }
  }
  update(
    (s) => {
      const children = { ...s.children, [id]: blankData('child', id, c, Math.max(Date.now(), c.updatedAt + 1)) as Child };
      const without = <T>(m: Record<string, T>) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== id));
      return {
        ...s,
        attendance,
        attendanceAt,
        children,
        events: s.events.filter((e) => e.childId !== id),
        usage: without(s.usage),
        plans: without(s.plans),
        keys: Object.fromEntries(Object.entries(s.keys).filter(([, k]) => k.childId !== id)),
        activeChildId: s.activeChildId === id ? undefined : s.activeChildId,
        sync: { ...s.sync, deletedChildren: [...(s.sync.deletedChildren ?? []), id] },
      };
    },
    [recordKey({ kind: 'child', id }), ...touched],
  );
}

export function setActiveChild(id: string | undefined) {
  update((s) => ({ ...s, activeChildId: id }));
}

export function addEvent(e: Omit<ProgressEvent, 'id' | 'at'> & { at?: number }) {
  const ev: ProgressEvent = { id: randomId(), at: Date.now(), ...e };
  update((s) => ({ ...s, events: [...s.events, ev] }), [recordKey({ kind: 'event', id: ev.id })]);
  return ev;
}

export function saveGroup(g: Group) {
  const ng = { ...g, updatedAt: Date.now() };
  update((s) => ({ ...s, groups: { ...s.groups, [g.id]: ng } }), [recordKey({ kind: 'group', id: g.id })]);
}

type GroupParts = Pick<AppState, 'groups' | 'assignments' | 'attendance' | 'classNotes'>;
/** Round 47 (D-270): blanks the assignments and class notes of deleted groups and drops their attendance. */
function withoutDeletedGroups<T extends GroupParts>(s: T, at?: number): T {
  const gone = (id?: string) => !!id && !!s.groups[id]?.deleted;
  const blank = <X extends { id: string; groupId?: string; updatedAt: number; deleted?: boolean }>(kind: string, m: Record<string, X>) =>
    Object.fromEntries(Object.entries(m).map(([id, x]) => [id, !x.deleted && gone(x.groupId) ? (blankData(kind, id, x, at ? Math.max(at, x.updatedAt + 1) : x.updatedAt) as X) : x])) as Record<string, X>;
  return {
    ...s,
    assignments: blank('assignment', s.assignments),
    classNotes: blank('classNote', s.classNotes ?? {}),
    attendance: Object.fromEntries(Object.entries(s.attendance).filter(([id]) => !gone(id))),
  };
}

/** Round 47 (D-270): deletes a group with its assignments, attendance and class notes. The children and their progress stay. */
export function deleteGroup(id: string) {
  const g = state.groups[id];
  if (!g || g.deleted) return;
  const now = Math.max(Date.now(), g.updatedAt + 1);
  const days = Object.keys(state.attendance[id] ?? {}).map((day) => attendanceId(id, day));
  const mine = <X extends { groupId?: string; deleted?: boolean }>(kind: RecordKind, m: Record<string, X>) =>
    Object.entries(m)
      .filter(([, x]) => x.groupId === id && !x.deleted)
      .map(([k]) => recordKey({ kind, id: k }));
  const dirty = [
    recordKey({ kind: 'group', id }),
    ...mine('assignment', state.assignments),
    ...mine('classNote', state.classNotes ?? {}),
    ...days.map((d) => recordKey({ kind: 'attendance', id: d })),
  ];
  const sameName = Object.values(state.groups).some((x) => x.id !== id && !x.deleted && x.name === g.name);
  update((s) => {
    const at = { ...(s.attendanceAt ?? {}) };
    for (const d of days) at[d] = Math.max(now, (at[d] ?? 0) + 1);
    const next = { ...s, groups: { ...s.groups, [id]: blankData('group', id, g, now) as Group }, attendanceAt: at };
    // A question of the classroom screen carries the group's name.
    return { ...withoutDeletedGroups(next, now), questions: sameName ? s.questions : s.questions.filter((q) => q.by !== g.name) };
  }, dirty);
}

export function saveAssignment(a: Assignment) {
  const now = Date.now();
  const na = a.deleted ? (blankData('assignment', a.id, a, now) as Assignment) : { ...a, updatedAt: now };
  update((s) => ({ ...s, assignments: { ...s.assignments, [a.id]: na } }), [recordKey({ kind: 'assignment', id: a.id })]);
}

export function saveKey(k: ProgressKeyInfo) {
  update((s) => ({ ...s, keys: { ...s.keys, [k.id]: k } }));
}

export function setAttendance(groupId: string, day: string, childIds: string[]) {
  const id = attendanceId(groupId, day);
  update(
    (s) => ({
      ...s,
      attendance: { ...s.attendance, [groupId]: { ...(s.attendance[groupId] ?? {}), [day]: childIds } },
      attendanceAt: { ...(s.attendanceAt ?? {}), [id]: Date.now() },
    }),
    [recordKey({ kind: 'attendance', id })],
  );
}

export function saveClassNote(n: ClassNote) {
  const at = Math.max(Date.now(), (n.updatedAt ?? 0) + 1);
  const nn = n.deleted ? (blankData('classNote', n.id, n, at) as ClassNote) : { ...n, updatedAt: at };
  update((s) => ({ ...s, classNotes: { ...(s.classNotes ?? {}), [n.id]: nn } }), [recordKey({ kind: 'classNote', id: n.id })]);
}

export function setPolls(polls: Poll[]) {
  update((s) => ({ ...s, polls }));
}
export function setQuestions(questions: ClassQuestion[]) {
  update((s) => ({ ...s, questions }));
}

export function setPlan(childId: string, day: string, ids: string[]) {
  update((s) => ({ ...s, plans: { ...s.plans, [childId]: { day, ids } } }));
}

export function trackUsage(childId: string, seconds: number) {
  update((s) => ({ ...s, usage: { ...s.usage, [childId]: addUsage(s.usage[childId], seconds) } }));
}

export function grantExtraMinutes(childId: string, minutes: number) {
  update((s) => {
    const u = addUsage(s.usage[childId], 0);
    return { ...s, usage: { ...s.usage, [childId]: { ...u, extraMinutes: u.extraMinutes + minutes } } };
  });
}

/** Signing in (or out) queues every local record, so the first sync uploads all device data. */
export function setAccount(account: AppState['account']) {
  update((s) => ({ ...s, account, sync: { ...s.sync, cursor: 0, dirty: [...new Set([...s.sync.dirty, ...allRecordKeys(s)])] } }));
}

export function setSyncInfo(info: Partial<AppState['sync']>) {
  update((s) => ({ ...s, sync: { ...s.sync, ...info } }));
}

/** Wipe everything on this device (delete-my-data). */
export async function wipeDevice() {
  state = emptyState();
  lockParent();
  await AsyncStorage.removeItem(STORAGE_KEY);
  forgetVoter();
  emit();
}

// ---------- sync helpers ----------
function attendanceOf(s: AppState, id: string): string[] | undefined {
  const [groupId, day] = splitAttendanceId(id);
  return s.attendance[groupId]?.[day];
}

export function allRecordKeys(s: AppState): string[] {
  const keys: string[] = [];
  if (s.family) keys.push(recordKey({ kind: 'family', id: s.family.id }));
  for (const id of Object.keys(s.children)) keys.push(recordKey({ kind: 'child', id }));
  for (const e of s.events) keys.push(recordKey({ kind: 'event', id: e.id }));
  for (const id of Object.keys(s.groups)) keys.push(recordKey({ kind: 'group', id }));
  for (const id of Object.keys(s.assignments)) keys.push(recordKey({ kind: 'assignment', id }));
  for (const [g, days] of Object.entries(s.attendance)) for (const day of Object.keys(days)) keys.push(recordKey({ kind: 'attendance', id: attendanceId(g, day) }));
  // D-270: a day without a list is the marker of a deleted group's attendance.
  for (const id of Object.keys(s.attendanceAt ?? {})) if (!attendanceOf(s, id)) keys.push(recordKey({ kind: 'attendance', id }));
  for (const id of Object.keys(s.classNotes ?? {})) keys.push(recordKey({ kind: 'classNote', id }));
  return keys;
}

export function recordFor(s: AppState, key: string): SyncRecord | undefined {
  const [kind, id] = key.split(/:(.+)/) as [RecordKind, string];
  switch (kind) {
    case 'family':
      return s.family && s.family.id === id
        ? { kind, id, updatedAt: s.family.updatedAt, data: s.family }
        : undefined;
    case 'child': {
      const c = s.children[id];
      return c ? { kind, id, updatedAt: c.updatedAt, deleted: c.deleted, data: c } : undefined;
    }
    case 'event': {
      const e = s.events.find((x) => x.id === id);
      return e ? { kind, id, updatedAt: e.at, data: e } : undefined;
    }
    case 'group': {
      const g = s.groups[id];
      return g ? { kind, id, updatedAt: g.updatedAt, deleted: g.deleted, data: g } : undefined;
    }
    case 'assignment': {
      const a = s.assignments[id];
      return a ? { kind, id, updatedAt: a.updatedAt, deleted: a.deleted, data: a } : undefined;
    }
    case 'attendance': {
      const [groupId, day] = splitAttendanceId(id);
      const childIds = attendanceOf(s, id);
      const at = s.attendanceAt?.[id];
      if (!childIds && at) return { kind, id, updatedAt: at, deleted: true, data: blankData(kind, id, undefined, at) };
      return childIds ? { kind, id, updatedAt: s.attendanceAt?.[id] ?? 1, data: { groupId, day, childIds } } : undefined;
    }
    case 'classNote': {
      const n = s.classNotes?.[id];
      return n ? { kind, id, updatedAt: n.updatedAt, deleted: n.deleted, data: n } : undefined;
    }
  }
  return undefined;
}

/** Apply records that came from the server, last-writer-wins, without marking them dirty. */
export function applyRemote(records: SyncRecord[]) {
  if (!records.length) return;
  const s = { ...state, children: { ...state.children }, groups: { ...state.groups }, assignments: { ...state.assignments }, attendance: { ...state.attendance }, attendanceAt: { ...(state.attendanceAt ?? {}) }, classNotes: { ...(state.classNotes ?? {}) } };
  const eventIds = new Set(s.events.map((e) => e.id));
  const newEvents: ProgressEvent[] = [];
  for (const r of records.map(blankIfDeleted)) {
    const local = recordFor(s, recordKey(r));
    // D-279, D-283: a group or child this device deleted stays deleted. Only one that came back before round 49 (a child: 50) is
    // live on the server while the marker here is long sent (not waiting): it is in use, so the later time decides, as it did then.
    const inUse = STAYS_DELETED.includes(r.kind) && !r.deleted && !!local?.deleted && !s.sync.dirty.includes(recordKey(r)) && r.updatedAt > local.updatedAt;
    if (!inUse && pickWinner(local, r) === local) continue;
    switch (r.kind) {
      case 'family':
        s.family = r.data as Family;
        break;
      case 'child':
        s.children[r.id] = { ...(r.data as Child), deleted: r.deleted };
        break;
      case 'event':
        if (!eventIds.has(r.id)) {
          newEvents.push(r.data as ProgressEvent);
          eventIds.add(r.id);
        }
        break;
      case 'group':
        s.groups[r.id] = { ...(r.data as Group), deleted: r.deleted };
        break;
      case 'assignment':
        s.assignments[r.id] = { ...(r.data as Assignment), deleted: r.deleted };
        break;
      case 'attendance': {
        const d = r.data as { groupId: string; day: string; childIds: string[] };
        if (!d || typeof d.groupId !== 'string' || typeof d.day !== 'string' || !Array.isArray(d.childIds)) break;
        s.attendance[d.groupId] = { ...(s.attendance[d.groupId] ?? {}), [d.day]: d.childIds };
        if (r.deleted) delete s.attendance[d.groupId][d.day];
        s.attendanceAt[r.id] = r.updatedAt;
        break;
      }
      case 'classNote':
        if (isClassNote(r.data)) s.classNotes[r.id] = { ...r.data, id: r.id, updatedAt: r.updatedAt, deleted: r.deleted };
        break;
    }
  }
  const deleted = new Set(Object.values(s.children).filter((c) => c.deleted).map((c) => c.id));
  s.events = [...s.events, ...newEvents].filter((e) => !deleted.has(e.childId));
  const kept = <T>(m: Record<string, T>) => Object.fromEntries(Object.entries(m).filter(([id]) => !deleted.has(id)));
  s.usage = kept(s.usage);
  s.plans = kept(s.plans);
  s.keys = Object.fromEntries(Object.entries(s.keys).filter(([, k]) => !deleted.has(k.childId)));
  // D-270: what another device added to a group that is deleted goes too (the server refuses or blanks it as well).
  state = withoutDeletedGroups(s);
  scheduleSave();
  emit();
}

export function liveChildren(s: AppState): Child[] {
  return Object.values(s.children).filter((c) => !c.deleted);
}
