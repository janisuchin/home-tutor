/**
 * Round 11 content: the history and geography ladders serve every milestone of every band, each step
 * with a LEARN IT lesson, a probe and two practice items of its own, in band order (D-118); and the
 * Hindi and Gujarati practice items of the 12-14 ladder steps (D-115).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkPracticeChunks, practiceChunkName, practiceIds, PRACTICE_SUBJECTS } from '../scripts/practice-i18n';
import { practiceChunkFor } from '../src/i18n/lessons';

const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const BANDS = ['3-5', '6-8', '9-11', '12-14', '15-17'];

describe('history and geography ladders (D-118)', () => {
  for (const subject of ['history', 'geography']) {
    const ladder = src.ladders.find((l) => l.subject === subject)!;
    it(`${subject}: every milestone of every band is served by a step of its band`, () => {
      const all = (src.spine?.milestones ?? []).filter((m) => m.subject === subject);
      for (const band of BANDS) expect(all.filter((m) => m.band === band).length, `${subject} ${band}`).toBeGreaterThan(0);
      for (const m of all) expect(ladder.steps.some((s) => s.milestone === m.id && s.band === m.band), m.id).toBe(true);
    });
    it(`${subject}: every step has a LEARN IT lesson, a probe and at least two practice items of its own`, () => {
      const lessons = new Set((src.foundations.get(subject) ?? []).map((l) => l.id));
      for (const s of ladder.steps) {
        expect(s.lessons.some((l) => lessons.has(l)), s.id).toBe(true);
        expect(s.probe?.options?.[s.probe.answer], s.id).toBeTruthy();
        const practice = s.practice.filter((p) => allById.has(p) && !allById.get(p)!.learn);
        expect(practice.length, s.id).toBeGreaterThanOrEqual(2);
        for (const p of practice) {
          const it = allById.get(p)!;
          expect(it.area, `${s.id} ${p}`).toBe('core-academics');
          expect(it.subject, `${s.id} ${p}`).toBe(subject);
        }
      }
    });
    it(`${subject}: the graph is acyclic and teaches in band order`, () => {
      const index = new Map(ladder.steps.map((s, i) => [s.id, i]));
      for (const [i, s] of ladder.steps.entries()) for (const n of s.needs) expect(index.get(n)! < i, `${s.id} needs ${n}`).toBe(true);
      const order = ladder.steps.map((s) => BANDS.indexOf(s.band));
      expect([...order].sort((a, b) => a - b)).toEqual(order);
    });
  }
  it('the new young items are country-neutral, non-practical and match their step', () => {
    for (const subject of ['history', 'geography']) {
      const ladder = src.ladders.find((l) => l.subject === subject)!;
      for (const s of ladder.steps.filter((x) => x.band === '3-5' || x.band === '6-8'))
        for (const p of s.practice.filter((x) => /^(hi|ge)-(35|68)-/.test(x))) {
          const it = allById.get(p)!;
          expect(it.countries, p).toBeUndefined();
          expect(it.practical, p).toBe(false);
          expect(it.ageBands, p).toEqual([s.band]);
          expect((it as any).milestone, p).toBe(s.milestone);
          for (const c of it.check ?? []) expect(c.options[c.answer], p).toBeTruthy();
        }
    }
  });
});

describe('Hindi and Gujarati practice items of the 12-14 steps (D-115)', () => {
  const want = practiceIds(root, '1214', src);
  it('covers the practice items of every subject, none already in a 9-11 chunk', () => {
    const in911 = new Set([...practiceIds(root, '911', src).values()].flat());
    expect(PRACTICE_SUBJECTS.every((s) => (want.get(s) ?? []).length > 0)).toBe(true);
    for (const [subject, ids] of want)
      for (const id of ids) {
        expect(in911.has(id), id).toBe(false);
        expect(practiceChunkFor(allById.get(id)!), id).toContain(`practice-${subject}-1214`);
      }
  });
  for (const lang of ['hi', 'gu']) {
    it(`${lang}: every one is translated, shaped like the English, and each chunk is under 60 KB gzip`, () => {
      const done = new Set<string>();
      expect(checkPracticeChunks(root, lang, allById, done, src, '1214')).toEqual([]);
      expect(done.size).toBe([...want.values()].flat().length);
      for (const s of PRACTICE_SUBJECTS) {
        const raw = readFileSync(join(root, practiceChunkName(lang, s, '1214')));
        expect(gzipSync(raw).length, s).toBeLessThan(60 * 1024);
      }
    });
  }
  it('numbers and option order in the maths items are kept', () => {
    for (const lang of ['hi', 'gu']) {
      const items = JSON.parse(readFileSync(join(root, practiceChunkName(lang, 'mathematics', '1214')), 'utf8')).items;
      for (const [id, tr] of Object.entries<any>(items)) {
        const en = allById.get(id)!;
        const nums = (x: string) => (x.match(/\d+(?:[.,]\d+)?/g) ?? []).sort().join(' ');
        (en.check ?? []).forEach((c, i) => c.options.forEach((o, j) => expect(nums(tr.check[i].options[j]), `${lang} ${id} ${i} ${j}`).toBe(nums(o))));
      }
    }
  });
});
