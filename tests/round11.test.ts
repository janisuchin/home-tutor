/**
 * Round 11: the class letter's term follows the group's own school calendar (D-116); the month view
 * of the progress letter lists the ladder steps passed in the four weeks per subject (D-117); the
 * 12-14 practice chunks load for 12-14 and 15-17 items (D-115).
 */
import { describe, expect, it } from 'vitest';
import { classLetter, DEFAULT_SCHOOL_CALENDAR, termStart, validCalendar } from '../src/core/engine/class-letter';
import { progressMonth, stepsPassed, MONTH_STEP_TITLES } from '../src/core/engine/progress-letter';
import type { LadderMeta } from '../src/core/engine/ladder';
import type { ProgressEvent } from '../src/core/model';
import { practiceChunkFor, PRACTICE_BANDS } from '../src/i18n/lessons';
import { PRACTICE_TIERS } from '../scripts/practice-i18n';

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();

describe('school calendar per classroom group (D-116)', () => {
  it('without a calendar the terms are the round 10 blocks: 1 January, 1 May, 1 September', () => {
    expect(termStart(at(2026, 3, 15))).toBe('2026-01-01');
    expect(termStart(at(2026, 5, 1, 8))).toBe('2026-05-01');
    expect(termStart(at(2026, 12, 9))).toBe('2026-09-01');
    expect(termStart(at(2026, 12, 9), DEFAULT_SCHOOL_CALENDAR)).toBe('2026-09-01');
  });
  it('a school year from 1 June with two terms of six months', () => {
    const cal = { yearStart: '06-01', termMonths: 6 };
    expect(termStart(at(2026, 11, 30), cal)).toBe('2026-06-01');
    expect(termStart(at(2026, 12, 1, 7), cal)).toBe('2026-12-01');
    expect(termStart(at(2026, 12, 9), cal)).toBe('2026-12-01');
    expect(termStart(at(2027, 3, 20), cal)).toBe('2026-12-01');
    expect(termStart(at(2027, 6, 1), cal)).toBe('2027-06-01');
  });
  it('a school year from 1 April with three-month terms (the last term ends when the next year starts)', () => {
    const cal = { yearStart: '04-01', termMonths: 3 };
    expect(termStart(at(2026, 4, 1), cal)).toBe('2026-04-01');
    expect(termStart(at(2026, 9, 30), cal)).toBe('2026-07-01');
    expect(termStart(at(2026, 12, 9), cal)).toBe('2026-10-01');
    expect(termStart(at(2027, 2, 10), cal)).toBe('2027-01-01');
    expect(termStart(at(2027, 3, 31), cal)).toBe('2027-01-01');
  });
  it('a school year from 4 September with four-month terms, and a whole-year term', () => {
    expect(termStart(at(2026, 9, 3), { yearStart: '09-04', termMonths: 4 })).toBe('2026-05-04');
    expect(termStart(at(2026, 12, 9), { yearStart: '09-04', termMonths: 4 })).toBe('2026-09-04');
    expect(termStart(at(2027, 1, 4), { yearStart: '09-04', termMonths: 4 })).toBe('2027-01-04');
    expect(termStart(at(2027, 8, 1), { yearStart: '09-04', termMonths: 12 })).toBe('2026-09-04');
  });
  it('a start day past the end of a month is clamped to the last day of that month', () => {
    expect(termStart(at(2027, 3, 1), { yearStart: '08-31', termMonths: 6 })).toBe('2027-02-28');
  });
  it('a broken calendar from a synced record is ignored', () => {
    expect(validCalendar({ yearStart: '13-01', termMonths: 4 })).toBeUndefined();
    expect(validCalendar({ yearStart: '06-01', termMonths: 5 })).toBeUndefined();
    expect(validCalendar({ yearStart: 'June', termMonths: 4 })).toBeUndefined();
    expect(validCalendar(null)).toBeUndefined();
    expect(termStart(at(2026, 12, 9), { yearStart: 'x', termMonths: 7 })).toBe('2026-09-01');
  });
  it('the class letter uses the calendar for This term only', () => {
    const now = at(2026, 12, 9);
    const notes = [
      { id: 'n1', groupId: 'g', day: '2026-06-10', title: 'Old', itemId: 'i', rows: [{ question: 'q', options: ['a', 'b'], counts: [2, 2], right: 0 }], createdAt: at(2026, 6, 10), updatedAt: 1 },
      { id: 'n2', groupId: 'g', day: '2026-11-20', title: 'Recent', itemId: 'i', rows: [{ question: 'q', options: ['a', 'b'], counts: [3, 1], right: 0 }], createdAt: at(2026, 11, 20), updatedAt: 1 },
    ] as any;
    const june = { yearStart: '06-01', termMonths: 12 };
    const term = classLetter([], notes, 'g', now, 'term', june);
    expect(term.from).toBe('2026-06-01');
    expect(term.lessonCount).toBe(2);
    expect(classLetter([], notes, 'g', now, 'term').from).toBe('2026-09-01');
    expect(classLetter([], notes, 'g', now, 'term').lessonCount).toBe(1);
    expect(classLetter([], notes, 'g', now, 'days30', june).lessonCount).toBe(1);
  });
});

describe('steps passed in the month view (D-117)', () => {
  const DAY = 86_400_000;
  const NOW = at(2026, 12, 9, 18);
  const ladder: LadderMeta = {
    subject: 'mathematics',
    steps: ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({
      id,
      title: `Step ${id.toUpperCase()}`,
      band: '9-11' as const,
      needs: i ? [['a', 'b', 'c', 'd', 'e'][i - 1]] : [],
      milestone: 'm',
      node: { tree: 't', node: 'n' },
      lessons: [`l-${id}`],
      practice: [`p-${id}`],
    })),
  };
  const ev = (id: string, itemId: string, daysAgo: number, score: number): ProgressEvent => ({ id, childId: 'c', at: NOW - daysAgo * DAY, type: 'check', itemId, score, by: 'child' });
  const items = new Map<string, { title: string; subject?: string }>();

  it('counts a step in the week of its first passed check and lists its title', () => {
    const events = [
      ev('1', 'l-a', 40, 1), // before the four weeks: not counted
      ev('2', 'l-a', 3, 1), // a second pass of A inside: still not new
      ev('3', 'p-b', 25, 0.75), // week 1
      ev('4', 'l-c', 10, 0.5), // a miss does not count
      ev('5', 'l-c', 2, 1), // week 4
      ev('6', 'l-d', 1, 1), // week 4
    ];
    const m = progressMonth(events, items, NOW, [ladder], '9-11');
    const maths = m.steps.find((s) => s.subject === 'mathematics')!;
    expect(maths.perWeek).toEqual([1, 0, 0, 2]);
    expect(maths.total).toBe(3);
    expect(maths.titles).toEqual(['Step B', 'Step C', 'Step D']);
    expect(m.stepCount).toBe(3);
    expect(m.steps.map((s) => s.subject)).toEqual(['mathematics', 'science', 'reading', 'writing', 'history', 'geography']);
    expect(m.steps.filter((s) => s.subject !== 'mathematics').every((s) => s.total === 0)).toBe(true);
  });
  it('steps placed by a starting check, assumed from age or implied by a later step are not counted', () => {
    const events: ProgressEvent[] = [
      { id: 's', childId: 'c', at: NOW - 5 * DAY, type: 'step', text: 'start:mathematics:c', by: 'parent' },
      ev('7', 'l-e', 1, 1),
    ];
    const m = progressMonth(events, items, NOW, [ladder], '12-14');
    const maths = m.steps.find((s) => s.subject === 'mathematics')!;
    expect(maths.total).toBe(1); // only E; A and B came with the placement, D is implied by E
    expect(maths.titles).toEqual(['Step E']);
  });
  it(`prints at most ${MONTH_STEP_TITLES} titles per subject and counts the rest`, () => {
    const events = ['a', 'b', 'c', 'd', 'e'].map((x, i) => ev(`e${x}`, `l-${x}`, 20 - i, 1));
    const [maths] = stepsPassed([ladder], events, '9-11', [0, 1, 2, 3].map((i) => NOW - (3 - i) * 7 * DAY));
    expect(maths.total).toBe(5);
    expect(maths.titles).toHaveLength(MONTH_STEP_TITLES);
  });
  it('without ladders the month view still works and has no steps', () => {
    const m = progressMonth([], items, NOW);
    expect(m.stepCount).toBe(0);
    expect(m.steps.every((s) => s.total === 0 && s.perWeek.length === 4)).toBe(true);
  });
});

describe('practice chunk tiers (D-115)', () => {
  // Round 12 (D-120): 15-17 items now load their own 15-17 tier instead of the 12-14 one.
  it('12-14 items load the 12-14 chunk of their subject (15-17 items their own tier); younger items keep the 9-11 chunk', () => {
    expect(practiceChunkFor({ id: 'ma-1214-x', subject: 'mathematics', ageBands: ['12-14'] })).toEqual(['practice-mathematics-1214']);
    expect(practiceChunkFor({ id: 'hi-1517-x', subject: 'history', ageBands: ['15-17'] })).toEqual(['practice-history-1517']);
    expect(practiceChunkFor({ id: 'sc-911-x', subject: 'science', ageBands: ['9-11'] })).toEqual(['practice-science']);
    expect(practiceChunkFor({ id: 'x', subject: 'science', ageBands: ['9-11', '12-14'] })).toEqual(['practice-science', 'practice-science-1214']);
    expect(practiceChunkFor({ id: 'x', subject: 'science', ageBands: ['12-14'], learn: {} })).toEqual([]);
    expect(PRACTICE_BANDS).toEqual(['6-8', '9-11', '12-14', '15-17', '3-5']); // round 13 adds the young tiers
  });
  it('the app and the checker agree on the bands of each tier', () => {
    expect(PRACTICE_TIERS['911'].items).toEqual(['6-8', '9-11']);
    expect(PRACTICE_TIERS['1214'].items).toEqual(['12-14']);
  });
});
