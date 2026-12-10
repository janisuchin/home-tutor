/**
 * Round 14 (D-129): the parent's copy of the family's tutor session notes. Read from the server when
 * a screen that shows them opens (and after a parent sync), kept on this device for offline reading,
 * and forgotten on sign-out or when another account signs in on this device.
 *
 * Round 16 (D-137): which notes are new to the parent. The seen marks (per account, per child: the
 * newest note stamp the parent had in view on the child's page) are kept on this device only, under
 * their own key, so they survive sign-out and a refresh; deleting the account or wiping the device
 * forgets them.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isNewNote, markChildSeen, newNoteCounts, type SeenMarks, type TutorNote } from '../core/engine/tutor-notes';
import { api, ApiError } from './api';
import { getState, useAppState } from './store';

interface NotesState {
  accountId?: string;
  notes: TutorNote[];
  /** When the server last answered (ms); undefined = shown from this device only. */
  fetchedAt?: number;
  /** True when the latest refresh could not reach the server. */
  stale: boolean;
}

const KEY = 'home-tutor:tutor-notes:v1';
const SEEN_KEY = 'home-tutor:tutor-notes-seen:v1';
let state: NotesState = { notes: [], stale: false };
let loaded = false;
/** Round 16 (D-137): seen marks per account id. */
let seen: Record<string, SeenMarks> = {};
let seenLoaded = false;
let seenVersion = 0;
let running: Promise<void> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function set(next: NotesState) {
  state = next;
  AsyncStorage.setItem(KEY, JSON.stringify({ accountId: next.accountId, notes: next.notes, fetchedAt: next.fetchedAt })).catch(() => {});
  emit();
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { stale: false, notes: [], ...JSON.parse(raw) };
  } catch {
    /* nothing kept */
  }
  try {
    const raw = await AsyncStorage.getItem(SEEN_KEY);
    const v = raw ? JSON.parse(raw) : undefined;
    if (v && typeof v === 'object' && !Array.isArray(v)) seen = { ...v, ...seen };
  } catch {
    /* nothing kept */
  }
  seenLoaded = true;
  seenVersion++;
  emit();
}

function setSeen(accountId: string, marks: SeenMarks) {
  seen = { ...seen, [accountId]: marks };
  seenVersion++;
  AsyncStorage.setItem(SEEN_KEY, JSON.stringify(seen)).catch(() => {});
  emit();
}

/** Round 16 (D-137): the seen marks of the signed-in account on this device. */
export const seenMarksFor = (accountId: string | undefined): SeenMarks => (accountId ? seen[accountId] ?? {} : {});

/**
 * Round 16 (D-137): the parent has the child's page open with the notes this device holds: every one
 * of them stops being new (the next visit). Does nothing before the marks are read from the device.
 */
export function markChildNotesSeen(childId: string) {
  const accountId = getState().account?.accountId;
  if (!accountId || !seenLoaded || (state.accountId && state.accountId !== accountId)) return;
  const before = seenMarksFor(accountId);
  const next = markChildSeen(before, childId, state.notes);
  if (next !== before) setSeen(accountId, next);
}

/** Reads the family's notes from the server (signed-in parents only); keeps the last copy when offline. */
export function refreshTutorNotes(): Promise<void> {
  if (running) return running;
  running = (async () => {
    await load();
    const account = getState().account;
    if (!account) {
      if (state.notes.length) set({ notes: [], stale: false });
      return;
    }
    if (state.accountId && state.accountId !== account.accountId) set({ notes: [], stale: false });
    try {
      const { notes } = await api.parentTutorNotes(account.token);
      set({ accountId: account.accountId, notes, fetchedAt: Date.now(), stale: false });
    } catch (e) {
      state = { ...state, stale: true };
      emit();
      if (e instanceof ApiError && e.status === 401) set({ notes: [], stale: false });
    }
  })().finally(() => {
    running = undefined;
  });
  return running;
}

/** The parent deletes a note: on the server, then on this device. */
export async function deleteTutorNote(id: string) {
  const account = getState().account;
  if (!account) return;
  await api.deleteTutorNote(account.token, id);
  set({ ...state, notes: state.notes.filter((n) => n.id !== id) });
}

/**
 * Forgets the notes on this device (sign-out, account delete, wipe). Round 16 (D-137): with
 * `forgetSeen` (account delete and wipe) the seen marks go too; a sign-out keeps them, so signing
 * in again does not mark every old note new.
 */
export async function clearTutorNotes(opts: { forgetSeen?: boolean } = {}) {
  state = { notes: [], stale: false };
  await AsyncStorage.removeItem(KEY).catch(() => {});
  if (opts.forgetSeen) {
    seen = {};
    seenVersion++;
    await AsyncStorage.removeItem(SEEN_KEY).catch(() => {});
  }
  emit();
}

/**
 * Hook: the family's notes (refreshed once when the screen opens), and whether they may be out of
 * date. `enabled` false skips the refresh (a screen showing a tutored family's notes instead).
 */
export function useTutorNotes(enabled = true): { notes: TutorNote[]; stale: boolean; signedIn: boolean } {
  const account = useAppState((s) => s.account);
  useEffect(() => {
    if (enabled) void refreshTutorNotes();
  }, [account?.accountId, enabled]);
  const snap = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
  const mine = !!account && (!snap.accountId || snap.accountId === account.accountId);
  return { notes: mine ? snap.notes : [], stale: snap.stale, signedIn: !!account };
}

/**
 * Round 16 (D-137): the notes the parent has not seen yet: a count per child (only the family's
 * children), the total and a test for one note. Re-renders when the notes or the marks change.
 */
export function useNewTutorNotes(childIds: readonly string[]): { counts: Map<string, number>; total: number; isNew: (n: TutorNote) => boolean } {
  const { notes } = useTutorNotes();
  const account = useAppState((s) => s.account);
  const v = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => seenVersion,
    () => seenVersion,
  );
  const key = childIds.join(',');
  return useMemo(() => {
    const marks = seenLoaded ? seenMarksFor(account?.accountId) : undefined;
    if (!marks) return { counts: new Map(), total: 0, isNew: () => false };
    const counts = newNoteCounts(notes, marks, childIds);
    return { counts, total: [...counts.values()].reduce((a, b) => a + b, 0), isNew: (n: TutorNote) => childIds.includes(n.childId) && isNewNote(n, marks) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, account?.accountId, v, key]);
}

/**
 * Round 16 (D-137): for the child's page. Returns which notes were new when the page opened (they keep
 * their New mark during this visit) and marks every note the page shows as seen, again whenever a
 * refresh brings more while the page is open.
 */
export function useChildNotesSeen(childId: string | undefined, notes: TutorNote[]): (n: TutorNote) => boolean {
  const account = useAppState((s) => s.account);
  const v = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => seenVersion,
    () => seenVersion,
  );
  const base = useRef<{ key: string; marks: SeenMarks } | undefined>(undefined);
  const [, setReady] = useState(0);
  const key = `${account?.accountId ?? ''}:${childId ?? ''}`;
  if (seenLoaded && account && childId && base.current?.key !== key) base.current = { key, marks: seenMarksFor(account.accountId) };
  useEffect(() => {
    if (!seenLoaded) void load().then(() => setReady((x) => x + 1));
  }, []);
  useEffect(() => {
    if (childId && seenLoaded) markChildNotesSeen(childId);
  }, [childId, notes, v]);
  const marks = base.current?.key === key ? base.current.marks : undefined;
  return (n: TutorNote) => !!marks && isNewNote(n, marks);
}
