/**
 * Round 7: class notes (a saved class summary, counts only), the class ladder overview (counts per
 * step, no names) and the plain-language summary at the top of the ladder report.
 */
import { describe, expect, it } from 'vitest';
import { NOW } from './helpers';
import type { AgeBand } from '../src/core/content-types';
import { startText, type LadderMeta } from '../src/core/engine/ladder';
import { ladderReport, reportSummary } from '../src/core/engine/ladder-report';
import { classLadder } from '../src/core/engine/class-ladder';
import { isClassNote, makeClassNote, noteTotals, MAX_NOTE_ROWS } from '../src/core/class-notes';
import type { ProgressEvent } from '../src/core/model';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';

const DAY = 86_400_000;
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: `Step ${id}`, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
const toy = (subject: LadderMeta['subject']): LadderMeta => ({
  subject,
  steps: [step('a', '3-5'), step('b', '3-5', ['a']), step('c', '6-8', ['b']), step('d', '9-11', ['c']), step('e', '9-11', ['d']), step('f', '12-14', ['e'])],
});
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });

describe('class notes', () => {
  const rows = [
    { question: 'Which is a liquid?', options: ['ice', 'water', 'steam'], counts: [1, 7, 2], right: 1, device: 'abc', names: ['Asha'] },
    { question: 'Open question', options: ['yes', 'no'], counts: [3, 0] },
  ];
  it('keeps only texts and counts, with the date and the right answer', () => {
    const note = makeClassNote(rows as any, { id: 'n1', itemId: 'sc-1', title: '🧊 States', day: '2026-12-05', groupId: 'g1', now: NOW });
    expect(note).toEqual({
      id: 'n1',
      day: '2026-12-05',
      itemId: 'sc-1',
      title: '🧊 States',
      groupId: 'g1',
      rows: [
        { question: 'Which is a liquid?', options: ['ice', 'water', 'steam'], counts: [1, 7, 2], right: 1 },
        { question: 'Open question', options: ['yes', 'no'], counts: [3, 0] },
      ],
      createdAt: NOW,
      updatedAt: NOW,
    });
    // Nothing that could name a learner or a device survives.
    expect(JSON.stringify(note)).not.toMatch(/Asha|abc|device/);
    expect(isClassNote(note)).toBe(true);
  });
  it('totals: questions, answers and the share right where the right answer is known', () => {
    const note = makeClassNote(rows, { id: 'n1', itemId: 'i', title: 't', day: '2026-12-05', now: NOW });
    expect(noteTotals(note)).toEqual({ questions: 2, answers: 13, rightPct: 70 });
    expect(noteTotals({ ...note, rows: [note.rows[1]] }).rightPct).toBeUndefined();
  });
  it('caps rows and cleans counts; rejects malformed notes from sync', () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ question: `q${i}`, options: ['a', 'b'], counts: [-1, 2.7] }));
    const note = makeClassNote(many, { id: 'n', itemId: 'i', title: 't', day: 'd', now: NOW });
    expect(note.rows).toHaveLength(MAX_NOTE_ROWS);
    expect(note.rows[0].counts).toEqual([0, 2]);
    expect(isClassNote({ id: 'x', day: 'd', title: 't', rows: [{ question: 1 }] })).toBe(false);
    expect(isClassNote(null)).toBe(false);
  });
  it('syncs through the API as an ordinary record (no migration)', async () => {
    const env: Env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
    const call = async (path: string, body: unknown, token?: string) => {
      const r = await handleApi(
        new Request(`http://localhost/api${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.9.9', ...(token ? { authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify(body),
        }),
        env,
      );
      return (await r.json()) as any;
    };
    const s = await call('/auth/signup', { email: 'notes@example.org', password: 'a long family password', consent: true });
    const note = makeClassNote(rows, { id: 'n1', itemId: 'i', title: 't', day: '2026-12-05', now: NOW });
    const r = await call('/sync', { cursor: 0, changes: [{ kind: 'classNote', id: 'n1', updatedAt: NOW, data: note }] }, s.token);
    expect(r.rejected).toBe(0);
    expect(r.changes).toEqual([{ kind: 'classNote', id: 'n1', updatedAt: NOW, deleted: false, data: note }]);
  });
});

describe('class ladder overview', () => {
  it('counts secure, assumed and next per step, with no child ids in the result', () => {
    const meta = toy('science');
    const learners = [
      // 9-11, no starting check: a-c assumed, d next.
      { band: '9-11' as AgeBand, events: [] },
      // placed at c, then passed d: a, b secure (placed), c implied by d, d secure, e next.
      { band: '9-11' as AgeBand, events: [ev({ type: 'step', text: startText('science', 'c'), at: NOW - 2 }), ev({ childId: 'c2', itemId: 'l-d', score: 1, at: NOW - 1 })] },
      // started from the beginning: a next.
      { band: '6-8' as AgeBand, events: [ev({ childId: 'c3', type: 'step', text: startText('science', 'a') })] },
    ];
    const c = classLadder(meta, learners);
    expect(c.learners).toBe(3);
    const by = Object.fromEntries(c.rows.map((r) => [r.id, [r.secure, r.assumed, r.next]]));
    expect(by).toEqual({ a: [1, 1, 1], b: [1, 1, 0], c: [1, 1, 0], d: [1, 0, 1], e: [0, 0, 1], f: [0, 0, 0] });
    expect(c.focus).toEqual({ id: 'a', title: 'Step a', learners: 1 });
    expect(JSON.stringify(c)).not.toMatch(/c1|c2|c3/);
  });
  it('an empty group has no focus', () => {
    expect(classLadder(toy('history'), [])).toMatchObject({ learners: 0, focus: undefined });
  });
});

describe('ladder report summary', () => {
  it('nothing checked yet suggests the starting check', () => {
    const s = reportSummary([ladderReport(toy('science'), [], '9-11')]);
    expect(s.nothingYet).toBe(true);
    expect(s.wins).toEqual([]);
    expect(s.next).toEqual([{ subject: 'science', title: 'Step d' }]);
  });
  it('wins are the most recent passed steps; a due review and the next steps follow', () => {
    const events = [ev({ itemId: 'l-d', score: 1, at: NOW - 10 * DAY }), ev({ itemId: 'l-e', score: 0.75, at: NOW - DAY })];
    const sci = ladderReport(toy('science'), events, '9-11');
    const his = ladderReport(toy('history'), [], '9-11');
    const s = reportSummary([sci, his], NOW);
    expect(s.nothingYet).toBe(false);
    expect(s.wins).toEqual([
      { subject: 'science', title: 'Step e' },
      { subject: 'science', title: 'Step d' },
    ]);
    expect(s.strongest).toEqual({ subject: 'science', secure: 2, total: 6 });
    // d was passed 10 days ago: its 3-day review is due; e (1 day ago) is not yet.
    expect(s.due).toEqual([{ subject: 'science', title: 'Step d' }]);
    // History has had no work, so it comes first.
    expect(s.next).toEqual([
      { subject: 'history', title: 'Step d' },
      { subject: 'science', title: 'Step f' },
    ]);
  });
});

describe('content depth (round 7)', async () => {
  const { root } = await import('./helpers');
  const { readSources } = await import('../scripts/content-source');
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const src = readSources(root);
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));

  it('every 9-17 ladder step of science, history, geography, reading and writing has a LEARN IT lesson and at least two practice items', () => {
    const thin: string[] = [];
    for (const l of src.ladders.filter((x) => ['science', 'history', 'geography', 'reading', 'writing'].includes(x.subject)))
      for (const s of l.steps.filter((x) => ['9-11', '12-14', '15-17'].includes(x.band))) {
        const practice = s.practice.filter((id) => items.has(id) && !s.lessons.includes(id));
        if (!s.lessons.length || new Set(practice).size < 2) thin.push(s.id);
      }
    expect(thin).toEqual([]);
  });

  it('every LEARN IT lesson and every core curriculum item has a picture', () => {
    const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { links: string[] }[];
    const linked = new Set(photos.flatMap((p) => p.links));
    const lessons = [...src.foundations.values()].flat().map((l) => l.id);
    expect(lessons.filter((id) => !linked.has(id))).toEqual([]);
    const core = src.packs.flatMap((p) => p.items).filter((i) => i.milestone && !i.learn);
    expect(core.filter((i) => !linked.has(i.id)).map((i) => i.id)).toEqual([]);
  });
});

describe('Hindi and Gujarati LEARN IT lessons of the 9-11 band (D-093)', async () => {
  const { root } = await import('./helpers');
  const { readSources } = await import('../scripts/content-source');
  const { checkLessonChunks, foundationIdsInBands } = await import('../scripts/lesson-i18n');
  const { lessonText, loadLessonChunk } = await import('../src/i18n/lessons');
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { gzipSync } = await import('node:zlib');
  const src = readSources(root);
  const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  for (const lang of ['hi', 'gu'])
    it(`${lang}: every 9-11 lesson translated in its subject's 9-11 chunk, each chunk under 60 KB gzip, answers unchanged`, async () => {
      const done = new Set<string>();
      expect(checkLessonChunks(root, lang, allById, done)).toEqual([]);
      const ids = foundationIdsInBands(src, ['9-11']);
      expect(ids.length).toBe(60); // round 9: 9 maths gap lessons (D-105)
      expect(ids.filter((id) => !done.has(id))).toEqual([]);
      for (const f of ['mathematics-2', 'science', 'reading', 'writing', 'history', 'geography']) {
        const raw = readFileSync(join(root, 'content', 'i18n', 'lessons', `${lang}-${f}-911.json`));
        expect(gzipSync(raw, { level: 9 }).length).toBeLessThan(60_000);
      }
      const en = allById.get('sf-l-water-cycle')!;
      await loadLessonChunk(lang, 'science-911');
      const out = lessonText(en, lang);
      expect(out.learn!.older.title).not.toBe(en.learn!.older.title);
      expect(out.learn!.older.check.map((q) => q.answer)).toEqual(en.learn!.older.check.map((q) => q.answer));
    });
});
