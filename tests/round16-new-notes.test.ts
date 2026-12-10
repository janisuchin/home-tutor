/**
 * Round 16 (D-137): the parent sees which tutor notes are new. The marks are kept on the device per
 * account (seen = the newest server stamp the parent had in view on the child's page), counted per
 * child, cleared by opening the child's page, new again when the tutor changes a note, kept on
 * sign-out and forgotten on account delete and wipe.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isNewNote, markChildSeen, newNoteCounts, noteStamp, type TutorNote } from '../src/core/engine/tutor-notes';

const mem = new Map<string, string>();
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (k: string) => mem.get(k) ?? null,
    setItem: async (k: string, v: string) => void mem.set(k, v),
    removeItem: async (k: string) => void mem.delete(k),
  },
}));
let account: { accountId: string; token: string } | undefined = { accountId: 'parent-a', token: 'tok' };
vi.mock('../src/data/store', () => ({ getState: () => ({ account }), useAppState: () => account }));
let serverNotes: TutorNote[] = [];
vi.mock('../src/data/api', () => {
  class ApiError extends Error {
    constructor(
      public status: number,
      public code: string,
    ) {
      super(code);
    }
  }
  return { ApiError, api: { parentTutorNotes: async () => ({ notes: serverNotes }), deleteTutorNote: async () => ({}) } };
});

const note = (id: string, childId: string, createdAt: number, editedAt?: number): TutorNote => ({
  id,
  childId,
  tutorLinkId: 'link-1',
  tutorLabel: 'Maths tutor',
  at: createdAt - 3600_000,
  practised: 'Fractions',
  wentWell: '',
  next: '',
  stepIds: [],
  createdAt,
  ...(editedAt ? { editedAt } : {}),
});

describe('new tutor notes: pure helpers', () => {
  it('stamps a note with its latest server time', () => {
    expect(noteStamp(note('n1', 'c1', 1000))).toBe(1000);
    expect(noteStamp(note('n1', 'c1', 1000, 5000))).toBe(5000);
  });

  it('a note is new until the child page was open with it, and new again after a change', () => {
    const n = note('n1', 'c1', 1000);
    expect(isNewNote(n, {})).toBe(true);
    const seen = markChildSeen({}, 'c1', [n]);
    expect(seen).toEqual({ c1: 1000 });
    expect(isNewNote(n, seen)).toBe(false);
    expect(isNewNote({ ...n, editedAt: 2000 }, seen)).toBe(true);
    // Another child's page does not clear it.
    expect(isNewNote(n, markChildSeen({}, 'c2', [n]))).toBe(true);
  });

  it('counts new notes per child, only for the children given', () => {
    const notes = [note('a', 'c1', 10), note('b', 'c1', 20), note('c', 'c2', 30), note('d', 'gone', 40)];
    const counts = newNoteCounts(notes, { c1: 10 }, ['c1', 'c2']);
    expect([...counts]).toEqual([
      ['c1', 1],
      ['c2', 1],
    ]);
    expect(newNoteCounts(notes, {}).get('gone')).toBe(1);
  });

  it('never moves a mark back and returns the same object when nothing changes', () => {
    const seen = { c1: 50 };
    expect(markChildSeen(seen, 'c1', [note('a', 'c1', 20)])).toBe(seen);
    expect(markChildSeen(seen, 'c1', [])).toBe(seen);
    expect(markChildSeen(seen, 'c1', [note('a', 'c1', 60)])).toEqual({ c1: 60 });
  });
});

describe('new tutor notes: kept on the device per account', () => {
  type Mod = typeof import('../src/data/tutor-notes');
  let mod: Mod;
  beforeEach(async () => {
    vi.resetModules();
    mem.clear();
    account = { accountId: 'parent-a', token: 'tok' };
    serverNotes = [note('n1', 'c1', 1000), note('n2', 'c2', 2000)];
    mod = await import('../src/data/tutor-notes');
    await mod.refreshTutorNotes();
  });

  it('opening a child page marks only that child; the marks survive a new page load', async () => {
    expect(mod.seenMarksFor('parent-a')).toEqual({});
    mod.markChildNotesSeen('c1');
    expect(mod.seenMarksFor('parent-a')).toEqual({ c1: 1000 });
    await new Promise((r) => setTimeout(r, 0));
    expect(JSON.parse(mem.get('home-tutor:tutor-notes-seen:v1')!)).toEqual({ 'parent-a': { c1: 1000 } });
    vi.resetModules();
    const again = (await import('../src/data/tutor-notes')) as Mod;
    await again.refreshTutorNotes();
    expect(again.seenMarksFor('parent-a')).toEqual({ c1: 1000 });
  });

  it('keeps the marks per account', async () => {
    mod.markChildNotesSeen('c1');
    account = { accountId: 'parent-b', token: 'tok2' };
    serverNotes = [note('x', 'c1', 3000)];
    await mod.refreshTutorNotes();
    expect(mod.seenMarksFor('parent-b')).toEqual({});
    mod.markChildNotesSeen('c1');
    expect(mod.seenMarksFor('parent-b')).toEqual({ c1: 3000 });
    expect(mod.seenMarksFor('parent-a')).toEqual({ c1: 1000 });
  });

  it('a sign-out keeps the marks; an account delete or a wipe forgets them', async () => {
    mod.markChildNotesSeen('c1');
    await mod.clearTutorNotes();
    expect(mod.seenMarksFor('parent-a')).toEqual({ c1: 1000 });
    await mod.clearTutorNotes({ forgetSeen: true });
    expect(mod.seenMarksFor('parent-a')).toEqual({});
    expect(mem.has('home-tutor:tutor-notes-seen:v1')).toBe(false);
  });

  it('does nothing when signed out', async () => {
    account = undefined;
    mod.markChildNotesSeen('c1');
    expect(mod.seenMarksFor('parent-a')).toEqual({});
  });
});
