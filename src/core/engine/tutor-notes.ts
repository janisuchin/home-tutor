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
