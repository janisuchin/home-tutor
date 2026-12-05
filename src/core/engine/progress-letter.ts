/**
 * Round 8 (D-103): a one-page progress letter for a parent, per child. It combines the ladder report
 * summary (D-095) with the last seven days: learning minutes, days with learning, lessons finished
 * (titles), checks passed and books read, plus per core subject how many lessons were finished.
 * Structured, so the screen words it in plain language in the UI language. Pure and offline.
 */
import { CORE_SUBJECTS, type CoreSubject } from '../content-types';
import type { ProgressEvent } from '../model';
import { dayKey } from '../screen-time';
import { reportSummary, type LadderReport, type ReportSummary } from './ladder-report';

export const LETTER_DAYS = 7;
/** At most this many lesson titles are listed (the rest are counted). */
export const LETTER_MAX_LESSONS = 8;
const DAY = 86_400_000;

export interface ProgressLetter {
  from: string;
  to: string;
  minutes: number;
  /** Distinct days with any learning event. */
  activeDays: number;
  /** Lessons finished this week, newest first (distinct items), at most LETTER_MAX_LESSONS. */
  lessons: { id: string; title: string; subject?: string }[];
  /** All distinct lessons finished this week. */
  lessonCount: number;
  /** Checks with a score of 75% or more. */
  checksPassed: number;
  books: number;
  /** Lessons finished per core subject this week (only subjects with at least one). */
  bySubject: { subject: CoreSubject; lessons: number }[];
  summary: ReportSummary;
  /** Nothing at all happened this week. */
  quietWeek: boolean;
}

const LEARNING = new Set(['completed', 'check', 'minutes', 'game', 'book', 'simulation', 'step']);

export function progressLetter(
  reports: LadderReport[],
  events: ProgressEvent[],
  items: Map<string, { title: string; subject?: string }>,
  now = Date.now(),
): ProgressLetter {
  const start = now - LETTER_DAYS * DAY;
  const week = events.filter((e) => e.at > start && e.at <= now).sort((a, b) => b.at - a.at);
  const minutes = Math.round(week.filter((e) => e.type === 'minutes').reduce((n, e) => n + (e.minutes ?? 0), 0));
  const activeDays = new Set(week.filter((e) => LEARNING.has(e.type)).map((e) => dayKey(e.at))).size;
  const seen = new Set<string>();
  const done: ProgressLetter['lessons'] = [];
  for (const e of week)
    if (e.type === 'completed' && e.itemId && !seen.has(e.itemId)) {
      seen.add(e.itemId);
      const it = items.get(e.itemId);
      if (it) done.push({ id: e.itemId, title: it.title, subject: it.subject });
    }
  const per = new Map<CoreSubject, number>();
  for (const l of done) if ((CORE_SUBJECTS as readonly string[]).includes(l.subject ?? '')) per.set(l.subject as CoreSubject, (per.get(l.subject as CoreSubject) ?? 0) + 1);
  const checksPassed = week.filter((e) => e.type === 'check' && (e.score ?? 0) >= 0.75).length;
  const books = week.filter((e) => e.type === 'book').length;
  return {
    from: dayKey(start + DAY),
    to: dayKey(now),
    minutes,
    activeDays,
    lessons: done.slice(0, LETTER_MAX_LESSONS),
    lessonCount: done.length,
    checksPassed,
    books,
    bySubject: CORE_SUBJECTS.filter((s) => per.has(s)).map((s) => ({ subject: s, lessons: per.get(s)! })),
    summary: reportSummary(reports, now),
    quietWeek: !week.some((e) => LEARNING.has(e.type)),
  };
}
