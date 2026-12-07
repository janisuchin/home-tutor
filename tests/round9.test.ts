/**
 * Round 9: the progress letter for this week or last week with minutes per day (D-108), and the
 * class progress letter per group built on the class ladder and the class notes (D-107, counts only).
 * The 9-11 maths gap steps and the 15-17 translations are checked in round9-content.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { NOW } from './helpers';
import type { AgeBand } from '../src/core/content-types';
import type { LadderMeta } from '../src/core/engine/ladder';
import { ladderReport } from '../src/core/engine/ladder-report';
import { progressLetter, LETTER_DAYS } from '../src/core/engine/progress-letter';
import { classLadder } from '../src/core/engine/class-ladder';
import { classLetter, CLASS_LETTER_MAX_LESSONS } from '../src/core/engine/class-letter';
import { makeClassNote } from '../src/core/class-notes';
import { dayKey } from '../src/core/screen-time';
import type { ProgressEvent } from '../src/core/model';

const DAY = 86_400_000;
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: `Step ${id}`, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
const toy: LadderMeta = { subject: 'mathematics', steps: [step('a', '3-5'), step('b', '3-5', ['a']), step('c', '6-8', ['b']), step('d', '6-8', ['c'])] };
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });

describe('progress letter: this week or last week, minutes per day', () => {
  const items = new Map([
    ['new', { title: 'New lesson', subject: 'mathematics' }],
    ['old', { title: 'Old lesson', subject: 'science' }],
  ]);
  const events = [
    ev({ type: 'minutes', minutes: 20, at: NOW - 1 * DAY }),
    ev({ type: 'minutes', minutes: 10, at: NOW - 1 * DAY }),
    ev({ type: 'minutes', minutes: 15, at: NOW - 3 * DAY }),
    ev({ type: 'completed', itemId: 'new', at: NOW - 1 * DAY }),
    ev({ type: 'completed', itemId: 'old', at: NOW - 9 * DAY }),
    ev({ type: 'minutes', minutes: 12.4, at: NOW - 8 * DAY }),
    ev({ type: 'minutes', minutes: 40, at: NOW - 20 * DAY }), // three weeks ago: in neither
  ];
  it('this week: seven days oldest first, the minutes of each day', () => {
    const l = progressLetter([ladderReport(toy, events, '6-8')], events, items, NOW);
    expect(l.weeksAgo).toBe(0);
    expect(l.perDay).toHaveLength(LETTER_DAYS);
    expect(l.perDay[6].day).toBe(dayKey(NOW));
    expect(l.perDay[0].day).toBe(l.from);
    expect(l.perDay.find((d) => d.day === dayKey(NOW - DAY))?.minutes).toBe(30);
    expect(l.perDay.find((d) => d.day === dayKey(NOW - 3 * DAY))?.minutes).toBe(15);
    expect(l.perDay.reduce((s, d) => s + d.minutes, 0)).toBe(l.minutes);
    expect(l.lessons.map((x) => x.title)).toEqual(['New lesson']);
  });
  it('last week: the seven days before, with its own lessons and minutes', () => {
    const l = progressLetter([ladderReport(toy, events, '6-8')], events, items, NOW, 1);
    expect(l.weeksAgo).toBe(1);
    expect(l.to).toBe(dayKey(NOW - 7 * DAY));
    expect(l.perDay[6].day).toBe(dayKey(NOW - 7 * DAY));
    expect(l.perDay[0].day).toBe(dayKey(NOW - 13 * DAY));
    expect(l.minutes).toBe(12);
    expect(l.perDay.find((d) => d.day === dayKey(NOW - 8 * DAY))?.minutes).toBe(12);
    expect(l.lessons.map((x) => x.title)).toEqual(['Old lesson']);
    expect(l.quietWeek).toBe(false);
    // Any other value means this week.
    expect(progressLetter([], events, items, NOW, 5).weeksAgo).toBe(0);
  });
  it('a quiet week has seven empty days', () => {
    const l = progressLetter([], [], items, NOW, 1);
    expect(l.quietWeek).toBe(true);
    expect(l.perDay.every((d) => d.minutes === 0)).toBe(true);
  });
});

describe('class progress letter', () => {
  const passed = (child: string, id: string, at = NOW - DAY): ProgressEvent => ({ id: `${child}-${id}`, childId: child, at, type: 'check', itemId: `l-${id}`, score: 1, by: 'child' });
  const learners = [
    { band: '3-5' as AgeBand, events: [passed('Asha', 'a'), passed('Asha', 'b'), passed('Asha', 'c')] },
    { band: '3-5' as AgeBand, events: [passed('Ben', 'a'), passed('Ben', 'b')] },
    { band: '3-5' as AgeBand, events: [passed('Cara', 'a')] },
    { band: '3-5' as AgeBand, events: [] },
  ];
  const note = (id: string, day: string, counts: number[], groupId = 'g1', title = 'Water cycle') =>
    makeClassNote([{ question: 'q', options: ['a', 'b'], counts, right: 0 }], { id, itemId: 'i', title, day, groupId, now: NOW });
  it('per subject the step most are secure on and the step most need next; lessons and trend of 30 days', () => {
    const ladder = classLadder(toy, learners);
    const notes = [
      note('n1', dayKey(NOW - 20 * DAY), [1, 3]),
      note('n2', dayKey(NOW - 2 * DAY), [3, 1], 'g1', 'Fractions'),
      note('n3', dayKey(NOW - 40 * DAY), [4, 0]), // too old
      note('n4', dayKey(NOW - 2 * DAY), [0, 4], 'g2'), // another group
      { ...note('n5', dayKey(NOW - 1 * DAY), [4, 0]), deleted: true },
    ];
    const l = classLetter([ladder], notes, 'g1', NOW);
    expect(l.learners).toBe(4);
    expect(l.subjects).toHaveLength(1);
    // a: 3 of 4 secure, b: 2 of 4 secure (half), c: 1 of 4: so the class is secure up to b.
    expect(l.subjects[0].strong).toEqual({ title: 'Step b', learners: 2 });
    expect(l.subjects[0].next?.title).toBeDefined();
    expect(l.lessonCount).toBe(2);
    expect(l.lessons).toEqual(['Fractions', 'Water cycle']);
    expect(l.firstPct).toBe(25);
    expect(l.lastPct).toBe(75);
    const text = JSON.stringify(l);
    for (const x of ['Asha', 'Ben', 'Cara', 'c1', 'g2', 'n1', 'device']) expect(text).not.toContain(x);
  });
  it('an empty group and a group with no notes', () => {
    const l = classLetter([classLadder(toy, [])], [], 'g1', NOW);
    expect(l.learners).toBe(0);
    expect(l.subjects[0].strong).toBeUndefined();
    expect(l.lessonCount).toBe(0);
    expect(l.firstPct).toBeUndefined();
    const many = Array.from({ length: 10 }, (_, i) => note(`m${i}`, dayKey(NOW - i * DAY), [1, 1], 'g1', `Lesson ${i}`));
    expect(classLetter([classLadder(toy, learners)], many, 'g1', NOW).lessons).toHaveLength(CLASS_LETTER_MAX_LESSONS);
  });
});
