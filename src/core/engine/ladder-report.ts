/**
 * Round 6: the printable ladder report for parents and teachers, one child and one subject (or all).
 * For every step: secure (passed a mastery check, or placed by a starting check), assumed (taken
 * as known from the learner's age, never checked), next (the step to learn now), learning (ready,
 * prerequisites secure) or later; when it was last reviewed (the latest lesson, practice or check
 * on the step) and when its spaced review is due (D-078). Pure and offline, from the event log.
 */
import type { AgeBand } from '../content-types';
import type { ProgressEvent } from '../model';
import { ladderStatus, type LadderMeta } from './ladder';
import { stepReviewAt } from './review-plan';

export type ReportState = 'secure' | 'assumed' | 'next' | 'learning' | 'later';

export interface LadderReportRow {
  id: string;
  title: string;
  band: AgeBand;
  state: ReportState;
  /** Passed by a mastery check (rather than placed by the starting check or implied by a later step). */
  passed: boolean;
  /** Latest time the learner worked on the step (lesson, practice item or check), if ever. */
  lastReviewed?: number;
  /** When the step's spaced review is due (only for steps really passed). */
  reviewDue?: number;
}

export interface LadderReport {
  subject: LadderMeta['subject'];
  /** A starting check (or Start from the beginning) was recorded. */
  placed: boolean;
  next?: { id: string; title: string };
  /** Set when the learner went one step back: the step they will return to. */
  backFrom?: { id: string; title: string };
  counts: Record<ReportState, number>;
  total: number;
  /** Latest work on any step of this ladder. */
  lastActivity?: number;
  rows: LadderReportRow[];
}

const WORK_TYPES = new Set(['completed', 'check', 'started', 'minutes', 'game']);

export function ladderReport(meta: LadderMeta, events: ProgressEvent[], band: AgeBand): LadderReport {
  const st = ladderStatus(meta, events, band);
  const stepsOf = new Map<string, string[]>();
  for (const s of meta.steps) for (const id of [...s.lessons, ...s.practice]) stepsOf.set(id, [...(stepsOf.get(id) ?? []), s.id]);
  const last = new Map<string, number>();
  for (const e of events) {
    if (!e.itemId || !WORK_TYPES.has(e.type)) continue;
    for (const sid of stepsOf.get(e.itemId) ?? []) last.set(sid, Math.max(last.get(sid) ?? 0, e.at));
  }
  const counts: Record<ReportState, number> = { secure: 0, assumed: 0, next: 0, learning: 0, later: 0 };
  const rows = meta.steps.map((s): LadderReportRow => {
    const state: ReportState =
      s.id === st.next?.id ? 'next' : st.assumed.has(s.id) ? 'assumed' : st.secure.has(s.id) ? 'secure' : st.states.get(s.id) === 'ready' ? 'learning' : 'later';
    counts[state]++;
    const passes = st.passes.get(s.id);
    return { id: s.id, title: s.title, band: s.band, state, passed: !!passes?.length, lastReviewed: last.get(s.id), reviewDue: stepReviewAt(passes) };
  });
  const times = [...last.values()];
  return {
    subject: meta.subject,
    placed: st.placed,
    next: st.next ? { id: st.next.id, title: st.next.title } : undefined,
    backFrom: st.backFrom ? { id: st.backFrom.id, title: st.backFrom.title } : undefined,
    counts,
    total: rows.length,
    lastActivity: times.length ? Math.max(...times) : undefined,
    rows,
  };
}
