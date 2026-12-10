/**
 * Round 14 (D-129): tutor session notes. A tutor writes what was practised, what went well and what
 * to do next, linked to ladder steps where it fits; the parent sees them on the child's page and in
 * the progress letter. Pure helpers shared by the Worker (limits, cleaning) and the app (lists).
 */
import type { AgeBand } from '../content-types';
import type { ProgressEvent } from '../model';
import { ladderStatus, type LadderMeta, type StepMeta } from './ladder';
import { dayKey } from '../screen-time';

export interface TutorNote {
  id: string;
  childId: string;
  tutorLinkId: string;
  /** What the parent calls the tutor (kept when the tutor is removed). */
  tutorLabel: string;
  /** When the session was. */
  at: number;
  minutes?: number;
  practised: string;
  wentWell: string;
  next: string;
  stepIds: string[];
  createdAt: number;
  /** Round 15 (D-136): when the tutor last changed the note, if they did. */
  editedAt?: number;
}

/** Longest text per field, in characters (a short note, not a report). */
export const NOTE_FIELD_MAX = 300;
/** Most ladder steps one note may name. */
export const NOTE_MAX_STEPS = 6;
/** Most notes one tutor link may hold (a note a session for years). */
export const NOTE_MAX_PER_LINK = 2000;
/** A note may be dated this far back (a note written a few weeks after the session). */
export const NOTE_MAX_AGE_DAYS = 90;
export const NOTE_FIELDS = ['practised', 'wentWell', 'next'] as const;
/** Round 15 (D-136): a tutor may change or delete their own note for this long after the server stored it. */
export const NOTE_EDIT_HOURS = 24;
export const NOTE_EDIT_MS = NOTE_EDIT_HOURS * 3600_000;

/** True while the tutor may still change or delete a note (the server decides; this hides the buttons). */
export const noteEditable = (n: Pick<TutorNote, 'createdAt'>, now = Date.now()) => now - n.createdAt < NOTE_EDIT_MS;

/**
 * Round 15 (D-136): a change the tutor made to a note on their device, waiting to be sent. Changes are
 * sent in order after the device's new notes, so a change to a note that was not sent yet reaches the
 * server after the note itself.
 */
export type NoteOp =
  | { op: string; noteId: string; kind: 'edit'; practised: string; wentWell: string; next: string; stepIds: string[] }
  | { op: string; noteId: string; kind: 'delete' };

/** The notes as the tutor sees them: the waiting changes laid over them, deleted ones left out. */
export function applyNoteOps(notes: TutorNote[], ops: NoteOp[]): TutorNote[] {
  if (!ops.length) return notes;
  const gone = new Set<string>();
  const edits = new Map<string, Extract<NoteOp, { kind: 'edit' }>>();
  for (const o of ops) {
    if (o.kind === 'delete') gone.add(o.noteId);
    else edits.set(o.noteId, o);
  }
  return notes
    .filter((n) => !gone.has(n.id))
    .map((n) => {
      const e = edits.get(n.id);
      return e ? { ...n, practised: e.practised, wentWell: e.wentWell, next: e.next, stepIds: e.stepIds } : n;
    });
}

/**
 * Round 15 (D-136): the ladder steps tutors linked in their notes about one child, for the ladder
 * report: how many notes named each step, the latest session that did, and which tutors.
 */
export function notedSteps(notes: TutorNote[], childId: string): Map<string, { notes: number; last: number; tutors: string[] }> {
  const out = new Map<string, { notes: number; last: number; tutors: string[] }>();
  for (const n of notes) {
    if (n.childId !== childId) continue;
    for (const id of n.stepIds) {
      const cur = out.get(id) ?? { notes: 0, last: 0, tutors: [] };
      cur.notes++;
      cur.last = Math.max(cur.last, n.at);
      if (n.tutorLabel && !cur.tutors.includes(n.tutorLabel)) cur.tutors.push(n.tutorLabel);
      out.set(id, cur);
    }
  }
  return out;
}

/** Strips control characters (newlines become spaces), trims and cuts to the field limit. */
export function cleanNoteText(v: unknown, max = NOTE_FIELD_MAX): string {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()
    .slice(0, max);
}

export const validStepId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(v);

/** The cleaned step ids of a note: known shape only, no repeats, at most NOTE_MAX_STEPS. */
export function cleanStepIds(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter(validStepId))].slice(0, NOTE_MAX_STEPS);
}

/** True when a note says something (at least one of the three texts). */
export const noteHasText = (n: Pick<TutorNote, 'practised' | 'wentWell' | 'next'>) => !!(n.practised || n.wentWell || n.next);

/** Newest first; the same session time sorts by when it was written. */
export const byNewest = (a: TutorNote, b: TutorNote) => b.at - a.at || b.createdAt - a.createdAt || (a.id < b.id ? 1 : -1);

/** The notes about one child, newest first, at most `max`. */
export function notesForChild(notes: TutorNote[], childId: string, max = 5): TutorNote[] {
  return notes.filter((n) => n.childId === childId).sort(byNewest).slice(0, max);
}

/**
 * The notes about one child whose session day falls between `from` and `to` (YYYY-MM-DD, inclusive,
 * as the progress letter's period), newest first, at most `max` (the letter stays one page).
 */
export function notesInPeriod(notes: TutorNote[], childId: string, from: string, to: string, max = 3): { shown: TutorNote[]; total: number } {
  const all = notes.filter((n) => n.childId === childId && dayKey(n.at) >= from && dayKey(n.at) <= to).sort(byNewest);
  return { shown: all.slice(0, max), total: all.length };
}

/**
 * The ladder steps a tutor may link a note to: in each core subject the step to learn now, then the
 * steps passed in the last two weeks (most recent first), at most `max` in all.
 */
export function noteStepChoices(ladders: LadderMeta[], events: ProgressEvent[], band: AgeBand, now = Date.now(), max = 8): StepMeta[] {
  const out: StepMeta[] = [];
  const recent: { step: StepMeta; at: number }[] = [];
  const since = now - 14 * 86400_000;
  for (const l of ladders) {
    const s = ladderStatus(l, events, band);
    if (s.next) out.push(s.next);
    for (const step of l.steps) {
      const last = Math.max(0, ...(s.passes.get(step.id) ?? []));
      if (last >= since && step.id !== s.next?.id) recent.push({ step, at: last });
    }
  }
  recent.sort((a, b) => b.at - a.at);
  for (const r of recent) if (!out.some((x) => x.id === r.step.id)) out.push(r.step);
  return out.slice(0, max);
}

/**
 * Round 16 (D-137): which notes the parent has not seen yet, kept on the device per account (no push,
 * no email, no new server data). A note's stamp is the server time it was written or last changed;
 * the seen mark of a child is the newest stamp among that child's notes when the parent last had the
 * child's page open. Only server times are compared, so a device clock that is wrong cannot hide a
 * note or keep one new for ever. A note the tutor changes after the parent saw it is new again.
 */
export type SeenMarks = Record<string, number>;

/** The server time a note was written or last changed. */
export const noteStamp = (n: Pick<TutorNote, 'createdAt' | 'editedAt'>) => Math.max(n.createdAt, n.editedAt ?? 0);

/** True when the parent has not seen this note (or its latest change) on the child's page. */
export const isNewNote = (n: Pick<TutorNote, 'childId' | 'createdAt' | 'editedAt'>, seen: SeenMarks) => noteStamp(n) > (seen[n.childId] ?? 0);

/** New notes per child; with `childIds`, only those children (a deleted child's notes do not count). */
export function newNoteCounts(notes: TutorNote[], seen: SeenMarks, childIds?: readonly string[]): Map<string, number> {
  const only = childIds ? new Set(childIds) : undefined;
  const out = new Map<string, number>();
  for (const n of notes) if ((!only || only.has(n.childId)) && isNewNote(n, seen)) out.set(n.childId, (out.get(n.childId) ?? 0) + 1);
  return out;
}

/** The seen marks after the parent had a child's page open with these notes; the same object when nothing changes. */
export function markChildSeen(seen: SeenMarks, childId: string, notes: TutorNote[]): SeenMarks {
  let top = seen[childId] ?? 0;
  for (const n of notes) if (n.childId === childId) top = Math.max(top, noteStamp(n));
  return top > (seen[childId] ?? 0) ? { ...seen, [childId]: top } : seen;
}
