/**
 * Round 8 (D-103): a one-page progress letter for a parent, per child. It combines the ladder report
 * summary (D-095) with the last seven days: learning minutes, days with learning, lessons finished
 * (titles), checks passed and books read, plus per core subject how many lessons were finished.
 * Structured, so the screen words it in plain language in the UI language. Pure and offline.
 * Round 9 (D-108): the parent chooses this week or last week (weeksAgo 0 or 1), and the letter
 * carries the minutes of each of its seven days for a small bar chart. The ladder summary always
 * describes the ladders as they stand now.
 */
import { CORE_SUBJECTS, type AgeBand, type CoreSubject } from '../content-types';
import type { ProgressEvent } from '../model';
import { dayKey } from '../screen-time';
import { reportSummary, type LadderReport, type ReportSummary } from './ladder-report';
import { ladderStatus, type LadderMeta } from './ladder';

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
  /** 0: the last seven days; 1: the seven days before those. */
  weeksAgo: number;
  /** Learning minutes on each of the seven days, oldest first. */
  perDay: { day: string; minutes: number }[];
}

const LEARNING = new Set(['completed', 'check', 'minutes', 'game', 'book', 'simulation', 'step']);

export function progressLetter(
  reports: LadderReport[],
  events: ProgressEvent[],
  items: Map<string, { title: string; subject?: string }>,
  now = Date.now(),
  weeksAgo = 0,
): ProgressLetter {
  const ago = weeksAgo === 1 ? 1 : 0;
  const end = now - ago * LETTER_DAYS * DAY;
  const start = end - LETTER_DAYS * DAY;
  const week = events.filter((e) => e.at > start && e.at <= end).sort((a, b) => b.at - a.at);
  const perDay = Array.from({ length: LETTER_DAYS }, (_, i) => ({ day: dayKey(end - (LETTER_DAYS - 1 - i) * DAY), minutes: 0 }));
  const slot = new Map(perDay.map((d) => [d.day, d]));
  for (const e of week) if (e.type === 'minutes') {
    const d = slot.get(dayKey(e.at));
    if (d) d.minutes += e.minutes ?? 0;
  }
  for (const d of perDay) d.minutes = Math.round(d.minutes);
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
    from: perDay[0].day,
    to: dayKey(end),
    minutes,
    activeDays,
    lessons: done.slice(0, LETTER_MAX_LESSONS),
    lessonCount: done.length,
    checksPassed,
    books,
    bySubject: CORE_SUBJECTS.filter((s) => per.has(s)).map((s) => ({ subject: s, lessons: per.get(s)! })),
    summary: reportSummary(reports, now),
    quietWeek: !week.some((e) => LEARNING.has(e.type)),
    weeksAgo: ago,
    perDay,
  };
}

/**
 * Round 10 (D-112): a printable month view of the progress letter: the last four weeks (28 days,
 * ending today), oldest week first, with the learning minutes of every day and the lessons finished
 * per core subject in each week. Pure and offline, from the same events as the weekly letter.
 */
export const MONTH_WEEKS = 4;

export interface MonthWeek {
  from: string;
  to: string;
  /** Minutes of each of the seven days, oldest first. */
  days: { day: string; minutes: number }[];
  minutes: number;
  /** Distinct lessons finished in the week per core subject (every subject, zero included). */
  bySubject: Record<CoreSubject, number>;
  /** Distinct lessons finished in the week, in any area. */
  lessons: number;
}

export interface ProgressMonth {
  from: string;
  to: string;
  weeks: MonthWeek[];
  minutes: number;
  activeDays: number;
  lessons: number;
  /** Lessons per core subject over the four weeks (every subject). */
  bySubject: Record<CoreSubject, number>;
  /** The most minutes on any one day (for the shading scale). */
  maxDay: number;
  quiet: boolean;
  /** Round 11 (D-117): ladder steps passed in the four weeks, per core subject (every subject). */
  steps: MonthSteps[];
  /** All steps passed in the four weeks. */
  stepCount: number;
}

export interface MonthSteps {
  subject: CoreSubject;
  /** Steps first passed in each week, oldest week first. */
  perWeek: number[];
  total: number;
  /** Titles of the steps passed, oldest first, at most MONTH_STEP_TITLES. */
  titles: string[];
}
/** At most this many step titles per subject are printed (the rest are counted), to stay one page. */
export const MONTH_STEP_TITLES = 3;

/**
 * Round 11 (D-117): a step counts as passed in the four weeks when its first passed mastery check
 * (3 of 4 or better on one of its lessons or practice items, since the latest starting check) falls
 * in them. Steps only placed by a starting check, assumed from age or implied by a later step are
 * not counted: the letter reports what the learner showed in these weeks.
 */
export function stepsPassed(ladders: LadderMeta[], events: ProgressEvent[], band: AgeBand, weekEnds: number[]): MonthSteps[] {
  const start = weekEnds[0] - LETTER_DAYS * DAY;
  const end = weekEnds[weekEnds.length - 1];
  return CORE_SUBJECTS.map((subject) => {
    const ladder = ladders.find((l) => l.subject === subject);
    const perWeek = weekEnds.map(() => 0);
    const passed: { at: number; title: string }[] = [];
    if (ladder) {
      const status = ladderStatus(ladder, events, band);
      for (const st of ladder.steps) {
        const times = status.passes.get(st.id);
        if (!times?.length) continue;
        const first = Math.min(...times);
        if (first <= start || first > end) continue;
        const w = weekEnds.findIndex((e) => first <= e);
        perWeek[w]++;
        passed.push({ at: first, title: st.title });
      }
    }
    passed.sort((a, b) => a.at - b.at);
    return { subject, perWeek, total: passed.length, titles: passed.slice(0, MONTH_STEP_TITLES).map((p) => p.title) };
  });
}

const zeroSubjects = () => Object.fromEntries(CORE_SUBJECTS.map((s) => [s, 0])) as Record<CoreSubject, number>;

export function progressMonth(
  events: ProgressEvent[],
  items: Map<string, { title: string; subject?: string }>,
  now = Date.now(),
  ladders: LadderMeta[] = [],
  band: AgeBand = '9-11',
): ProgressMonth {
  const weeks: MonthWeek[] = [];
  const total = zeroSubjects();
  let lessons = 0;
  for (let w = MONTH_WEEKS - 1; w >= 0; w--) {
    const end = now - w * LETTER_DAYS * DAY;
    const start = end - LETTER_DAYS * DAY;
    const week = events.filter((e) => e.at > start && e.at <= end);
    const days = Array.from({ length: LETTER_DAYS }, (_, i) => ({ day: dayKey(end - (LETTER_DAYS - 1 - i) * DAY), minutes: 0 }));
    const slot = new Map(days.map((d) => [d.day, d]));
    for (const e of week)
      if (e.type === 'minutes') {
        const d = slot.get(dayKey(e.at));
        if (d) d.minutes += e.minutes ?? 0;
      }
    for (const d of days) d.minutes = Math.round(d.minutes);
    const by = zeroSubjects();
    const seen = new Set<string>();
    for (const e of week)
      if (e.type === 'completed' && e.itemId && !seen.has(e.itemId)) {
        seen.add(e.itemId);
        const s = items.get(e.itemId)?.subject;
        if (s && (CORE_SUBJECTS as readonly string[]).includes(s)) by[s as CoreSubject]++;
      }
    for (const s of CORE_SUBJECTS) total[s] += by[s];
    lessons += seen.size;
    weeks.push({ from: days[0].day, to: days[LETTER_DAYS - 1].day, days, minutes: days.reduce((n, d) => n + d.minutes, 0), bySubject: by, lessons: seen.size });
  }
  const start = now - MONTH_WEEKS * LETTER_DAYS * DAY;
  const month = events.filter((e) => e.at > start && e.at <= now && LEARNING.has(e.type));
  const allDays = weeks.flatMap((w) => w.days);
  const weekEnds = Array.from({ length: MONTH_WEEKS }, (_, i) => now - (MONTH_WEEKS - 1 - i) * LETTER_DAYS * DAY);
  const steps = stepsPassed(ladders, events, band, weekEnds);
  return {
    from: weeks[0].from,
    to: weeks[weeks.length - 1].to,
    weeks,
    minutes: weeks.reduce((n, w) => n + w.minutes, 0),
    activeDays: new Set(month.map((e) => dayKey(e.at))).size,
    lessons,
    bySubject: total,
    maxDay: Math.max(0, ...allDays.map((d) => d.minutes)),
    quiet: !month.length,
    steps,
    stepCount: steps.reduce((n, x) => n + x.total, 0),
  };
}
