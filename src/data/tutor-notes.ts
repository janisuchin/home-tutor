/**
 * Round 14 (D-129): the parent's copy of the family's tutor session notes. Read from the server when
 * a screen that shows them opens (and after a parent sync), kept on this device for offline reading,
 * and forgotten on sign-out or when another account signs in on this device.
 */
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TutorNote } from '../core/engine/tutor-notes';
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
let state: NotesState = { notes: [], stale: false };
let loaded = false;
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
  emit();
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

/** Forgets the notes on this device (sign-out, wipe). */
export async function clearTutorNotes() {
  state = { notes: [], stale: false };
  await AsyncStorage.removeItem(KEY).catch(() => {});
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
