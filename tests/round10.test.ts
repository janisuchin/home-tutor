/**
 * Round 10: the class progress letter for the last 30 days or this term (D-111), the month view of
 * the progress letter (D-112), and which practice chunk an item loads (D-110). The translations and
 * the new young practice items are checked in round10-content.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { NOW } from './helpers';
import type { AgeBand } from '../src/core/content-types';
import type { LadderMeta } from '../src/core/engine/ladder';
import { progressMonth, MONTH_WEEKS, LETTER_DAYS } from '../src/core/engine/progress-letter';
import { classLadder } from '../src/core/engine/class-ladder';
import { classLetter, termStart } from '../src/core/engine/class-letter';
import { makeClassNote } from '../src/core/class-notes';
import { dayKey } from '../src/core/screen-time';
import type { ProgressEvent } from '../src/core/model';
import { practiceChunkFor } from '../src/i18n/lessons';

const DAY = 86_400_000;
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: `Step ${id}`, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
const toy: LadderMeta = { subject: 'mathematics', steps: [step('a', '3-5'), step('b', '3-5', ['a'])] };
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();

describe('class letter: last 30 days or this term', () => {
  it('a term starts on 1 January, 1 May or 1 September', () => {
    expect(termStart(at(2026, 12, 7))).toBe('2026-09-01');
    expect(termStart(at(2026, 9, 1))).toBe('2026-09-01');
    expect(termStart(at(2026, 8, 31))).toBe('2026-05-01');
    expect(termStart(at(2026, 4, 30))).toBe('2026-01-01');
    expect(termStart(at(2027, 1, 1))).toBe('2027-01-01');
  });
  const note = (id: string, day: string, counts: number[], title: string) =>
    makeClassNote([{ question: 'q', options: ['a', 'b'], counts, right: 0 }], { id, itemId: 'i', title, day, groupId: 'g1', now: NOW });
  it('this term counts every class note since the term began and keeps the whole trend', () => {
    const now = at(2026, 12, 7);
    const notes = [
      note('n1', '2026-08-30', [4, 0], 'Summer'), // before the term
      note('n2', '2026-09-03', [1, 3], 'Rocks'),
      note('n3', '2026-10-01', [2, 2], 'Maps'),
      note('n4', '2026-12-05', [3, 1], 'Fractions'),
    ];
    const ladder = classLadder(toy, []);
    const days30 = classLetter([ladder], notes, 'g1', now);
    expect(days30.period).toBe('days30');
    expect(days30.lessonCount).toBe(1);
    expect(days30.trend).toHaveLength(1);
    const term = classLetter([ladder], notes, 'g1', now, 'term');
    expect(term.period).toBe('term');
    expect(term.from).toBe('2026-09-01');
    expect(term.to).toBe('2026-12-07');
    expect(term.lessonCount).toBe(3);
    expect(term.lessons).toEqual(['Fractions', 'Maps', 'Rocks']);
    expect(term.trend.map((p) => p.pct)).toEqual([25, 50, 75]);
    expect(term.firstPct).toBe(25);
    expect(term.lastPct).toBe(75);
    // Counts only, as before.
    expect(JSON.stringify(term)).not.toMatch(/n2|c1|device/);
  });
  it('a term with more than 30 days of class notes keeps them all in the chart', () => {
    const now = at(2026, 12, 20);
    const notes = Array.from({ length: 70 }, (_, i) => note(`d${i}`, dayKey(at(2026, 9, 2) + i * DAY), [1, 1], `L${i}`));
    expect(classLetter([classLadder(toy, [])], notes, 'g1', now, 'term').trend).toHaveLength(70);
  });
});

describe('progress letter: the month view', () => {
  const items = new Map([
    ['m1', { title: 'Maths 1', subject: 'mathematics' }],
    ['s1', { title: 'Science 1', subject: 'science' }],
    ['x1', { title: 'Cooking', subject: undefined }],
  ]);
  const events = [
    ev({ type: 'minutes', minutes: 20, at: NOW }),
    ev({ type: 'minutes', minutes: 10.4, at: NOW - 1 * DAY }),
    ev({ type: 'completed', itemId: 'm1', at: NOW - 1 * DAY }),
    ev({ type: 'completed', itemId: 'm1', at: NOW - 2 * DAY }), // the same lesson again in the same week
    ev({ type: 'completed', itemId: 's1', at: NOW - 10 * DAY }),
    ev({ type: 'completed', itemId: 'x1', at: NOW - 10 * DAY }),
    ev({ type: 'minutes', minutes: 30, at: NOW - 27 * DAY }),
    ev({ type: 'minutes', minutes: 99, at: NOW - 30 * DAY }), // before the four weeks
  ];
  it('four weeks of seven days, oldest first, with minutes per day and lessons per subject', () => {
    const m = progressMonth(events, items, NOW);
    expect(m.weeks).toHaveLength(MONTH_WEEKS);
    expect(m.weeks.every((w) => w.days.length === LETTER_DAYS)).toBe(true);
    expect(m.weeks[3].days[6].day).toBe(dayKey(NOW));
    expect(m.from).toBe(dayKey(NOW - 27 * DAY));
    expect(m.weeks[3].days[6].minutes).toBe(20);
    expect(m.weeks[3].days[5].minutes).toBe(10);
    expect(m.weeks[0].days[0].minutes).toBe(30);
    expect(m.minutes).toBe(60);
    expect(m.maxDay).toBe(30);
    expect(m.weeks[3].bySubject.mathematics).toBe(1);
    expect(m.weeks[2].bySubject.science).toBe(1);
    expect(m.weeks[2].lessons).toBe(2); // the non-subject lesson counts in the total only
    expect(m.bySubject).toMatchObject({ mathematics: 1, science: 1, reading: 0, writing: 0, history: 0, geography: 0 });
    expect(m.lessons).toBe(3);
    expect(m.activeDays).toBe(5);
    expect(m.quiet).toBe(false);
  });
  it('a quiet month', () => {
    const m = progressMonth([], items, NOW);
    expect(m.quiet).toBe(true);
    expect(m.minutes).toBe(0);
    expect(m.weeks.flatMap((w) => w.days)).toHaveLength(28);
  });
});

describe('practice chunks (D-110)', () => {
  it('ordinary core items of 6-8 and 9-11 load their subject chunk; LEARN IT lessons and others do not', () => {
    expect(practiceChunkFor({ id: 'sc-911-water-cycle-bag', subject: 'science', ageBands: ['9-11'] })).toEqual(['practice-science']);
    // Round 13 (D-126): 6-8 items also load their 6-8 young chunk, and 3-5 items their 3-5 chunk.
    expect(practiceChunkFor({ id: 'ma-roti-fraction-pizza', subject: 'mathematics', ageBands: ['6-8'] })).toEqual(['practice-mathematics', 'practice-mathematics-68']);
    expect(practiceChunkFor({ id: 'sc-35-x', subject: 'science', ageBands: ['3-5'] })).toEqual(['practice-science-35']);
    expect(practiceChunkFor({ id: 'sf-l-weather', subject: 'science', ageBands: ['9-11'] })).toEqual([]);
    expect(practiceChunkFor({ id: 'x', subject: 'science', ageBands: ['9-11'], learn: {} })).toEqual([]);
    expect(practiceChunkFor({ id: 'life-x', ageBands: ['9-11'] })).toEqual([]);
  });
});
