/**
 * Round 6: the printable ladder report (secure, assumed, next, last reviewed) and the class summary
 * at the end of a class-mode lesson (one answer chart per question, no names or device ids).
 */
import { describe, expect, it } from 'vitest';
import { NOW } from './helpers';
import type { AgeBand } from '../src/core/content-types';
import { startText, type LadderMeta } from '../src/core/engine/ladder';
import { ladderReport } from '../src/core/engine/ladder-report';
import { createRoom } from '../src/core/classroom-room';
import { answer, classSummary, joinLesson, lessonHostView, setLessonMode, setView } from '../src/core/lesson-room';
import { summaryRows, type LessonStep } from '../src/core/lesson-plan';
import type { ProgressEvent } from '../src/core/model';

const DAY = 86_400_000;
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: `Step ${id}`, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
const toy: LadderMeta = {
  subject: 'science',
  steps: [step('a', '3-5'), step('b', '3-5', ['a']), step('c', '6-8', ['b']), step('d', '9-11', ['c']), step('e', '9-11', ['d']), step('f', '12-14', ['e'])],
};
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });

describe('ladder report', () => {
  it('without a starting check: lower bands assumed, the next step marked, nothing reviewed', () => {
    const r = ladderReport(toy, [], '9-11');
    expect(r.placed).toBe(false);
    expect(r.rows.map((x) => x.state)).toEqual(['assumed', 'assumed', 'assumed', 'next', 'later', 'later']);
    expect(r.counts).toMatchObject({ assumed: 3, next: 1, secure: 0, later: 2 });
    expect(r.next).toEqual({ id: 'd', title: 'Step d' });
    expect(r.rows.every((x) => x.lastReviewed === undefined)).toBe(true);
    expect(r.lastActivity).toBeUndefined();
  });

  it('a passed check makes a step secure (not assumed), dates its last review and schedules a spaced review', () => {
    const at = NOW - 10 * DAY;
    const events = [ev({ itemId: 'l-d', score: 1, at }), ev({ type: 'completed', itemId: 'p-c', at: at - DAY })];
    const r = ladderReport(toy, events, '9-11');
    const d = r.rows.find((x) => x.id === 'd')!;
    expect(d).toMatchObject({ state: 'secure', passed: true, lastReviewed: at, reviewDue: at + 3 * DAY });
    // Practice on an assumed step dates it but leaves it assumed (never checked).
    expect(r.rows.find((x) => x.id === 'c')).toMatchObject({ state: 'assumed', passed: false, lastReviewed: at - DAY });
    expect(r.next?.id).toBe('e');
    expect(r.lastActivity).toBe(at);
  });

  it('a starting check replaces the assumption: placed steps are secure, not passed', () => {
    const r = ladderReport(toy, [ev({ type: 'step', text: startText('science', 'c') })], '12-14');
    expect(r.placed).toBe(true);
    expect(r.rows.map((x) => x.state)).toEqual(['secure', 'secure', 'next', 'later', 'later', 'later']);
    expect(r.rows[0]).toMatchObject({ passed: false, reviewDue: undefined });
  });

  it('a failed check does not make a step secure; two failures show the step gone back from', () => {
    const events = [ev({ type: 'step', text: startText('science', 'd'), at: NOW - 3 }), ev({ itemId: 'l-d', score: 0.25, at: NOW - 2 }), ev({ itemId: 'l-d', score: 0.5, at: NOW - 1 })];
    const r = ladderReport(toy, events, '9-11');
    expect(r.backFrom?.id).toBe('d');
    expect(r.next?.id).toBe('c');
    expect(r.rows.find((x) => x.id === 'd')?.state).toBe('learning');
  });
});

const dev = (i: number) => (0x1000000000 + i).toString(16).padStart(20, 'a');
const must = (r: any) => {
  expect(r.ok).toBe(true);
  return r.room;
};
const view = (s: number, question?: { q: number; text: string; options: string[] }) => ({ title: 'Halves', emoji: '🍕', step: s, steps: 5, text: question ? '' : `Step ${s}`, ...(question ? { question } : {}) });
const q0 = { q: 0, text: 'Half of 8?', options: ['2', '4', '6'] };
const q1 = { q: 1, text: 'Half of 10?', options: ['5', '10'] };

describe('class summary', () => {
  it('keeps one answer chart per question asked, in order, counts only', () => {
    let room = must(setLessonMode(createRoom('ABCDEF', 'h', 0, 'lesson'), 'class'));
    for (let i = 0; i < 4; i++) room = must(joinLesson(room, dev(i), i));
    room = must(setView(room, view(0)));
    room = must(setView(room, view(1, q0)));
    room = must(answer(room, dev(0), 0, 1, 10));
    room = must(answer(room, dev(1), 0, 1, 11));
    room = must(answer(room, dev(2), 0, 0, 12));
    room = must(setView(room, view(2, q1)));
    room = must(answer(room, dev(0), 1, 0, 20));
    const s = classSummary(room.lesson);
    expect(s.map((x) => [x.step, x.question, x.counts])).toEqual([
      [1, 'Half of 8?', [1, 2, 0]],
      [2, 'Half of 10?', [1, 0]],
    ]);
    const host = lessonHostView(room) as any;
    expect(host.summary).toEqual(s);
    // No names and no device ids in the summary.
    const text = JSON.stringify(s);
    for (let i = 0; i < 4; i++) expect(text).not.toContain(dev(i));
    expect(text).not.toContain('#1');
    // Going back to a question replaces its tally instead of adding a second one.
    room = must(setView(room, view(1, q0)));
    room = must(answer(room, dev(3), 0, 2, 30));
    room = must(setView(room, view(3)));
    expect(classSummary(room.lesson).map((x) => [x.step, x.counts])).toEqual([
      [2, [1, 0]],
      [1, [0, 0, 1]],
    ]);
  });

  it('a family lesson keeps no history and shows no summary', () => {
    let room = must(joinLesson(createRoom('ABCDEF', 'h', 0, 'lesson'), dev(0), 0));
    room = must(setView(room, view(0, q0)));
    room = must(setView(room, view(1)));
    expect(room.lesson.history).toBeUndefined();
    expect((lessonHostView(room) as any).summary).toBeUndefined();
  });

  it('summary rows add totals and mark the right answer from the adult plan', () => {
    const steps: LessonStep[] = [
      { kind: 'hook', text: 'Pizza' },
      { kind: 'question', text: 'Half of 8?', q: 0, options: ['2', '4', '6'], answer: 1, explain: '' },
    ];
    const [r] = summaryRows([{ step: 1, q: 0, title: 'Halves', question: 'Half of 8?', options: ['2', '4', '6'], counts: [1, 3, 0] }], steps);
    expect(r).toMatchObject({ answered: 4, right: 1, rightPct: 75 });
    const [x] = summaryRows([{ step: 0, q: 0, title: 'Halves', question: 'Old?', options: ['a', 'b'], counts: [0, 0] }], steps);
    expect(x).toMatchObject({ answered: 0, right: undefined, rightPct: undefined });
  });
});

describe('Hindi and Gujarati LEARN IT lessons of the young bands (lazy per subject)', async () => {
  const { root } = await import('./helpers');
  const { readSources } = await import('../scripts/content-source');
  const { checkLessonChunks, foundationIdsYoung } = await import('../scripts/lesson-i18n');
  const { chunksFor, lessonText, loadLessonChunk } = await import('../src/i18n/lessons');
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const src = readSources(root);
  const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));

  it('maps each LEARN IT lesson to its subject chunks and nothing else', () => {
    // Round 7 (D-093): the subject's 9-11 chunk loads alongside.
    // Round 9: the 9-11 maths gap chunk and the 15-17 chunks too.
    expect(chunksFor('mf-l-count-to-10')).toEqual(['mathematics', 'mathematics-2', 'mathematics-2-911', 'mathematics-4-911', 'mathematics-3-1214', 'mathematics-3-1517']);
    expect(chunksFor('mf-l-count-to-10', ['3-5'])).toEqual(['mathematics', 'mathematics-2']);
    expect(chunksFor('rf-l-listen-to-sounds')).toEqual(['reading', 'reading-911', 'reading-1214', 'reading-1517']);
    expect(chunksFor('ma-paper-ball-scores')).toEqual([]);
  });

  for (const lang of ['hi', 'gu'])
    it(`${lang}: every 3-5 and 6-8 LEARN IT lesson is translated, valid, and laid over the English without changing answers`, async () => {
      const done = new Set<string>();
      expect(checkLessonChunks(root, lang, allById, done)).toEqual([]);
      const top = Object.keys(JSON.parse(readFileSync(join(root, 'content', 'i18n', `${lang}-lessons.json`), 'utf8')).items);
      const missing = foundationIdsYoung(src).filter((id) => !done.has(id) && !top.includes(id));
      expect(missing).toEqual([]);
      const en = allById.get('mf-l-count-to-10')!;
      expect(lessonText(en, lang)).toBe(en); // not loaded yet: English
      await loadLessonChunk(lang, 'mathematics');
      const out = lessonText(en, lang);
      expect(out.learn!.young.title).not.toBe(en.learn!.young.title);
      expect(out.learn!.young.check.map((q) => q.answer)).toEqual(en.learn!.young.check.map((q) => q.answer));
      expect(out.learn!.older.check.map((q) => q.answer)).toEqual(en.learn!.older.check.map((q) => q.answer));
    });
});
