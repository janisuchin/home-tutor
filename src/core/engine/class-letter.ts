/**
 * Round 9 (D-107): a printable class progress letter per classroom group, for families. Built on the
 * class ladder overview (D-096) and the class notes trend (D-101): per core subject, the step most of
 * the group is secure on and the step most of them need next; the class lessons of the last 30 days
 * with the share of answers right, first and latest. Counts only: the result holds no child ids, no
 * names and no device numbers, so one letter can go home to every family. Pure and offline.
 */
import type { CoreSubject } from '../content-types';
import { noteTrend, type ClassNote, type TrendPoint } from '../class-notes';
import { dayKey } from '../screen-time';
import type { ClassLadder } from './class-ladder';

export const CLASS_LETTER_DAYS = 30;
/** At most this many class lesson titles are listed (the rest are counted). */
export const CLASS_LETTER_MAX_LESSONS = 6;
const DAY = 86_400_000;

export interface ClassLetterSubject {
  subject: CoreSubject;
  /** The furthest step at least half the group is secure on by a check (not only assumed from age). */
  strong?: { title: string; learners: number };
  /** The step most learners need next (the class focus of the overview). */
  next?: { title: string; learners: number };
  /** Steps made secure by a check, summed over the group. */
  checked: number;
}

export interface ClassLetter {
  learners: number;
  from: string;
  to: string;
  subjects: ClassLetterSubject[];
  /** Class lessons saved as notes in the period. */
  lessonCount: number;
  /** Distinct lesson titles, newest first, at most CLASS_LETTER_MAX_LESSONS. */
  lessons: string[];
  /** Share right per day in the period, oldest first (from noteTrend). */
  trend: TrendPoint[];
  /** First and latest share right, when at least one day is known. */
  firstPct?: number;
  lastPct?: number;
}

export function classLetter(ladders: ClassLadder[], notes: ClassNote[], groupId: string, now = Date.now()): ClassLetter {
  const learners = ladders[0]?.learners ?? 0;
  const half = Math.max(1, Math.ceil(learners / 2));
  const subjects: ClassLetterSubject[] = ladders.map((l) => {
    let strong: ClassLetterSubject['strong'];
    for (const r of l.rows) if (learners && r.secure >= half) strong = { title: r.title, learners: r.secure };
    return {
      subject: l.subject as CoreSubject,
      strong,
      next: l.focus ? { title: l.focus.title, learners: l.focus.learners } : undefined,
      checked: l.rows.reduce((n, r) => n + r.secure, 0),
    };
  });
  const from = dayKey(now - (CLASS_LETTER_DAYS - 1) * DAY);
  const to = dayKey(now);
  const recent = notes.filter((n) => !n.deleted && n.groupId === groupId && n.day >= from && n.day <= to).sort((a, b) => b.day.localeCompare(a.day) || b.createdAt - a.createdAt);
  const titles: string[] = [];
  for (const n of recent) if (!titles.includes(n.title)) titles.push(n.title);
  const trend = noteTrend(recent, groupId);
  return {
    learners,
    from,
    to,
    subjects,
    lessonCount: recent.length,
    lessons: titles.slice(0, CLASS_LETTER_MAX_LESSONS),
    trend,
    firstPct: trend[0]?.pct,
    lastPct: trend.length ? trend[trend.length - 1].pct : undefined,
  };
}
