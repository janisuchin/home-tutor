/**
 * Round 10 content: science, reading and writing ladders serve every milestone of every band, each
 * step with a LEARN IT lesson, a probe and two practice items (D-113); and the Hindi and Gujarati
 * practice items of the 9-11 ladder steps (D-110).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkPracticeChunks, practiceChunkName, practiceIds911, PRACTICE_SUBJECTS } from '../scripts/practice-i18n';
import { practiceChunkFor } from '../src/i18n/lessons';

const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const BANDS = ['3-5', '6-8', '9-11', '12-14', '15-17'];

describe('science, reading and writing ladders (D-113)', () => {
  for (const subject of ['science', 'reading', 'writing']) {
    const ladder = src.ladders.find((l) => l.subject === subject)!;
    it(`${subject}: every milestone of every band is served by a step of its band`, () => {
      const all = (src.spine?.milestones ?? []).filter((m) => m.subject === subject);
      for (const band of BANDS) expect(all.filter((m) => m.band === band).length, `${subject} ${band}`).toBeGreaterThan(0);
      const served = new Map(ladder.steps.map((s) => [s.milestone, s.band]));
      expect(all.filter((m) => served.get(m.id) !== m.band).map((m) => m.id)).toEqual([]);
    });
    it(`${subject}: every step has a LEARN IT lesson, a probe and at least two practice items of its own`, () => {
      const lessons = new Set((src.foundations.get(subject) ?? []).map((l) => l.id));
      for (const s of ladder.steps) {
        expect(s.lessons.some((l) => lessons.has(l)), s.id).toBe(true);
        expect(s.probe?.options?.[s.probe.answer], s.id).toBeTruthy();
        const practice = s.practice.filter((p) => allById.has(p) && !allById.get(p)!.learn);
        expect(practice.length, s.id).toBeGreaterThanOrEqual(2);
        for (const p of practice) expect(allById.get(p)!.subject ?? subject, `${s.id} ${p}`).toBe(subject);
      }
    });
    it(`${subject}: the graph is acyclic and teaches in band order`, () => {
      const index = new Map(ladder.steps.map((s, i) => [s.id, i]));
      for (const [i, s] of ladder.steps.entries()) for (const n of s.needs) expect(index.get(n)! < i, `${s.id} needs ${n}`).toBe(true);
      const order = ladder.steps.map((s) => BANDS.indexOf(s.band));
      expect([...order].sort((a, b) => a - b)).toEqual(order);
    });
  }
});

describe('Hindi and Gujarati practice items of the 9-11 steps (D-110)', () => {
  const want = practiceIds911(root, src);
  it('covers the practice items of every subject', () => {
    expect(PRACTICE_SUBJECTS.every((s) => (want.get(s) ?? []).length > 0)).toBe(true);
    // Each of them loads its subject chunk in the app.
    for (const [subject, ids] of want) for (const id of ids) expect(practiceChunkFor(allById.get(id)!), id).toEqual([`practice-${subject}`]);
  });
  for (const lang of ['hi', 'gu']) {
    it(`${lang}: every one is translated, shaped like the English, and each chunk is under 60 KB gzip`, () => {
      const done = new Set<string>();
      expect(checkPracticeChunks(root, lang, allById, done, src)).toEqual([]);
      expect(done.size).toBe([...want.values()].flat().length);
      for (const s of PRACTICE_SUBJECTS) {
        const raw = readFileSync(join(root, practiceChunkName(lang, s)));
        expect(gzipSync(raw).length, s).toBeLessThan(60 * 1024);
      }
    });
  }
  it('numbers in the maths items are kept', () => {
    for (const lang of ['hi', 'gu']) {
      const items = JSON.parse(readFileSync(join(root, practiceChunkName(lang, 'mathematics')), 'utf8')).items;
      for (const [id, tr] of Object.entries<any>(items)) {
        const en = allById.get(id)!;
        const nums = (x: string) => (x.match(/\d+(?:[.,]\d+)?/g) ?? []).sort().join(' ');
        (en.check ?? []).forEach((c, i) => c.options.forEach((o, j) => expect(nums(tr.check[i].options[j]), `${lang} ${id} ${i} ${j}`).toBe(nums(o))));
      }
    }
  });
});
