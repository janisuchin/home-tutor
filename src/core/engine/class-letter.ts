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
/**
 * Round 10 (D-111): the letter covers the last 30 days or this term. Without a school calendar a
 * term is a four-month block starting on 1 January, 1 May or 1 September.
 * Round 11 (D-116): a classroom group may carry its own school calendar (the first day of the
 * school year and the term length in months); terms then start on that day and every term length
 * after it, until the next school year starts.
 */
export type ClassLetterPeriod = 'days30' | 'term';
export const TERM_START_MONTHS = [0, 4, 8];
/** At most this many days with class notes are drawn in a term's trend. */
export const CLASS_LETTER_TERM_POINTS = 120;

export interface SchoolCalendar {
  /** First day of the school year, MM-DD (local). */
  yearStart: string;
  /** Term length in months. */
  termMonths: number;
}
export const DEFAULT_SCHOOL_CALENDAR: SchoolCalendar = { yearStart: '01-01', termMonths: 4 };
/** The term lengths a teacher can pick. */
export const TERM_MONTH_CHOICES = [2, 3, 4, 6, 12];

/** A valid calendar or undefined (a synced record may hold anything). */
export function validCalendar(c: unknown): SchoolCalendar | undefined {
  if (!c || typeof c !== 'object') return undefined;
  const { yearStart, termMonths } = c as Record<string, unknown>;
  if (typeof yearStart !== 'string' || !/^\d{2}-\d{2}$/.test(yearStart)) return undefined;
  const [m, d] = yearStart.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return undefined;
  if (typeof termMonths !== 'number' || !TERM_MONTH_CHOICES.includes(termMonths)) return undefined;
  return { yearStart, termMonths };
}

/** Local noon of day `d` of month `m` (0-based, may overflow into later years), the day clamped to the month. */
function dayOf(y: number, m: number, d: number): number {
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d, last), 12).getTime();
}

/** The first day (local) of the term that holds `now`. */
export function termStart(now = Date.now(), calendar?: SchoolCalendar): string {
  const cal = validCalendar(calendar) ?? DEFAULT_SCHOOL_CALENDAR;
  const [mm, dd] = cal.yearStart.split('-').map(Number);
  const today = dayKey(now);
  const y0 = new Date(now).getFullYear();
  const year = dayKey(dayOf(y0, mm - 1, dd)) <= today ? y0 : y0 - 1;
  const nextYear = dayKey(dayOf(year + 1, mm - 1, dd));
  let start = dayKey(dayOf(year, mm - 1, dd));
  for (let k = 1; k * cal.termMonths < 12; k++) {
    const s = dayKey(dayOf(year, mm - 1 + k * cal.termMonths, dd));
    if (s >= nextYear || s > today) break;
    start = s;
  }
  return start;
}
/**
 * Round 12 (D-121): the first and last day (local, YYYY-MM-DD) of the term that holds `now`. A term
 * ends the day before the next term starts, or the day before the next school year starts, whichever
 * comes first (a 4-month term in a year starting on 1 September runs 1 Sep to 31 Dec, then 1 Jan to
 * 30 Apr, then 1 May to 31 Aug).
 */
export function termBounds(now = Date.now(), calendar?: SchoolCalendar): { start: string; end: string; custom: boolean } {
  const ok = validCalendar(calendar);
  const cal = ok ?? DEFAULT_SCHOOL_CALENDAR;
  const start = termStart(now, cal);
  const [mm, dd] = cal.yearStart.split('-').map(Number);
  const [y, m] = start.split('-').map(Number);
  // The school year that holds the term: it starts in the term's year or the year before.
  const year = dayKey(dayOf(y, mm - 1, dd)) <= start ? y : y - 1;
  const nextYear = dayOf(year + 1, mm - 1, dd);
  // The term starts on the year start plus k term lengths: find k, then the next start.
  const k = Math.round(((y - year) * 12 + (m - mm)) / cal.termMonths);
  const nextTerm = dayOf(year, mm - 1 + (k + 1) * cal.termMonths, dd);
  const endT = Math.min(nextTerm, nextYear) - DAY;
  return { start, end: dayKey(endT), custom: !!ok };
}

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
  period: ClassLetterPeriod;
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

export function classLetter(ladders: ClassLadder[], notes: ClassNote[], groupId: string, now = Date.now(), period: ClassLetterPeriod = 'days30', calendar?: SchoolCalendar): ClassLetter {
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
  const from = period === 'term' ? termStart(now, calendar) : dayKey(now - (CLASS_LETTER_DAYS - 1) * DAY);
  const to = dayKey(now);
  const recent = notes.filter((n) => !n.deleted && n.groupId === groupId && n.day >= from && n.day <= to).sort((a, b) => b.day.localeCompare(a.day) || b.createdAt - a.createdAt);
  const titles: string[] = [];
  for (const n of recent) if (!titles.includes(n.title)) titles.push(n.title);
  const trend = noteTrend(recent, groupId, period === 'term' ? CLASS_LETTER_TERM_POINTS : CLASS_LETTER_DAYS);
  return {
    period: period === 'term' ? 'term' : 'days30',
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
