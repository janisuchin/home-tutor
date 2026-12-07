/**
 * Round 8: the class notes trend per group (share right over time, counts only), the progress letter
 * (the ladder summary with the week's minutes and lessons), and lesson chunks picked by band.
 * The teen maths ladder and the 12-14 translations are checked in round8-content.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { NOW } from './helpers';
import type { AgeBand } from '../src/core/content-types';
import type { LadderMeta } from '../src/core/engine/ladder';
import { ladderReport } from '../src/core/engine/ladder-report';
import { LETTER_MAX_LESSONS, progressLetter } from '../src/core/engine/progress-letter';
import { makeClassNote, noteTrend, MAX_TREND_POINTS } from '../src/core/class-notes';
import type { ProgressEvent } from '../src/core/model';

const DAY = 86_400_000;
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: `Step ${id}`, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
const toy: LadderMeta = { subject: 'mathematics', steps: [step('a', '3-5'), step('b', '3-5', ['a']), step('c', '6-8', ['b'])] };
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });

describe('class notes trend', () => {
  const note = (id: string, day: string, counts: number[], groupId?: string, right = 0) =>
    makeClassNote([{ question: 'q', options: ['a', 'b'], counts, right }], { id, itemId: 'i', title: 't', day, groupId, now: NOW });
  it('pools the notes of one day by answers, oldest first, one group only', () => {
    const notes = [
      note('n1', '2026-12-03', [3, 1], 'g1'), // 3 of 4
      note('n2', '2026-12-01', [1, 3], 'g1'), // 1 of 4
      note('n3', '2026-12-03', [1, 5], 'g1'), // 1 of 6 -> day: 4 of 10
      note('n4', '2026-12-02', [9, 0], 'g2'),
      { ...note('n5', '2026-12-04', [5, 0], 'g1'), deleted: true },
      makeClassNote([{ question: 'q', options: ['a', 'b'], counts: [2, 2] }], { id: 'n6', itemId: 'i', title: 't', day: '2026-12-04', groupId: 'g1', now: NOW }), // no right answer known
    ];
    expect(noteTrend(notes, 'g1')).toEqual([
      { day: '2026-12-01', pct: 25, answers: 4, notes: 1 },
      { day: '2026-12-03', pct: 40, answers: 10, notes: 2 },
    ]);
    expect(noteTrend(notes).map((p) => p.day)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(JSON.stringify(noteTrend(notes, 'g1'))).not.toMatch(/n1|g1|device/);
  });
  it('keeps the latest days only', () => {
    const many = Array.from({ length: MAX_TREND_POINTS + 5 }, (_, i) => note(`m${i}`, `2026-10-${String(i + 1).padStart(2, '0')}`, [1, 1], 'g'));
    const pts = noteTrend(many, 'g');
    expect(pts).toHaveLength(MAX_TREND_POINTS);
    expect(pts[0].day).toBe('2026-10-06');
  });
});

describe('progress letter', () => {
  const items = new Map([
    ['l-a', { title: 'Counting', subject: 'mathematics' }],
    ['sc-1', { title: 'Floating and sinking', subject: 'science' }],
    ['pe-1', { title: 'Skipping', subject: 'physical-education' }],
    ['old', { title: 'Old lesson', subject: 'mathematics' }],
  ]);
  it('the week: minutes, days, lessons by subject, checks and books, with the ladder summary', () => {
    const events = [
      ev({ type: 'minutes', minutes: 20, at: NOW - 1 * DAY }),
      ev({ type: 'minutes', minutes: 15, at: NOW - 3 * DAY }),
      ev({ type: 'completed', itemId: 'l-a', at: NOW - 1 * DAY }),
      ev({ type: 'completed', itemId: 'l-a', at: NOW - 2 * DAY }), // the same lesson twice counts once
      ev({ type: 'completed', itemId: 'sc-1', at: NOW - 3 * DAY }),
      ev({ type: 'completed', itemId: 'pe-1', at: NOW - 3 * DAY }),
      ev({ type: 'check', itemId: 'l-a', score: 1, at: NOW - 1 * DAY }),
      ev({ type: 'check', itemId: 'sc-1', score: 0.5, at: NOW - 3 * DAY }),
      ev({ type: 'book', bookId: 'b1', at: NOW - 2 * DAY }),
      ev({ type: 'completed', itemId: 'old', at: NOW - 9 * DAY }), // last week: not counted
      ev({ type: 'minutes', minutes: 99, at: NOW - 8 * DAY }),
    ];
    const reports = [ladderReport(toy, events, '6-8')];
    const l = progressLetter(reports, events, items, NOW);
    expect(l.minutes).toBe(35);
    expect(l.activeDays).toBe(3);
    expect(l.lessonCount).toBe(3);
    expect(l.lessons.map((x) => x.title)).toEqual(['Counting', 'Floating and sinking', 'Skipping']);
    expect(l.bySubject).toEqual([
      { subject: 'mathematics', lessons: 1 },
      { subject: 'science', lessons: 1 },
    ]);
    expect(l.checksPassed).toBe(1);
    expect(l.books).toBe(1);
    expect(l.quietWeek).toBe(false);
    expect(l.summary.wins.map((w) => w.title)).toEqual(['Step a']);
    expect(l.to > l.from).toBe(true);
  });
  it('a quiet week says so, and long weeks list at most a few lessons', () => {
    const quiet = progressLetter([ladderReport(toy, [], '6-8')], [], items, NOW);
    expect(quiet.quietWeek).toBe(true);
    expect(quiet.minutes).toBe(0);
    expect(quiet.summary.nothingYet).toBe(true);
    const many = new Map(Array.from({ length: 12 }, (_, i) => [`x${i}`, { title: `X${i}`, subject: 'reading' }]));
    const evs = Array.from({ length: 12 }, (_, i) => ev({ type: 'completed', itemId: `x${i}`, at: NOW - i * 3_600_000 }));
    const busy = progressLetter([], evs, many, NOW);
    expect(busy.lessons).toHaveLength(LETTER_MAX_LESSONS);
    expect(busy.lessonCount).toBe(12);
    expect(busy.lessons[0].title).toBe('X0');
  });
});

describe('lesson chunks by band', () => {
  it('a LEARN IT lesson loads only the chunk of its band', async () => {
    const { chunksFor } = await import('../src/i18n/lessons');
    expect(chunksFor('sf-l-x', ['9-11'])).toEqual(['science-911']);
    expect(chunksFor('sf-l-x', ['12-14'])).toEqual(['science-1214']);
    expect(chunksFor('mf-l-x', ['12-14'])).toEqual(['mathematics-3-1214']);
    expect(chunksFor('mf-l-x', ['6-8'])).toEqual(['mathematics', 'mathematics-2']);
    // Round 9 (D-106): 15-17 lessons have their own chunk now.
    expect(chunksFor('mf-l-x', ['15-17'])).toEqual(['mathematics-3-1517']);
    expect(chunksFor('ma-x', ['12-14'])).toEqual([]);
  });
});
