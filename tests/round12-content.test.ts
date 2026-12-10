/**
 * Round 12 content: the maths ladder for 3-8 checked like the other subjects (every step with a LEARN
 * IT lesson, a probe and two practice items of its own, every milestone served, teaching in band
 * order; D-123); the Hindi and Gujarati practice items of the 15-17 steps (D-120); the ladder step
 * titles in Hindi and Gujarati (D-122).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkPracticeChunks, practiceChunkName, practiceIds, PRACTICE_SUBJECTS } from '../scripts/practice-i18n';
import { checkStepTitles, stepChunkName } from '../scripts/step-i18n';
import { practiceChunkFor } from '../src/i18n/lessons';

const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const BANDS = ['3-5', '6-8', '9-11', '12-14', '15-17'];
const maths = src.ladders.find((l) => l.subject === 'mathematics')!;

describe('maths ladder for 3-8 (D-123)', () => {
  const young = maths.steps.filter((s) => s.band === '3-5' || s.band === '6-8');
  it('every 3-5 and 6-8 maths milestone is served by a step of its band', () => {
    const all = (src.spine?.milestones ?? []).filter((m) => m.subject === 'mathematics' && (m.band === '3-5' || m.band === '6-8'));
    expect(all.length).toBeGreaterThan(0);
    for (const m of all) expect(maths.steps.some((s) => s.milestone === m.id && s.band === m.band), m.id).toBe(true);
  });
  it('every 3-8 maths step has a LEARN IT lesson, a probe and at least two practice items of its own', () => {
    const lessons = new Set((src.foundations.get('mathematics') ?? []).map((l) => l.id));
    expect(young.length).toBe(46);
    for (const s of young) {
      expect(s.lessons.some((l) => lessons.has(l)), s.id).toBe(true);
      expect(s.probe?.options?.[s.probe.answer], s.id).toBeTruthy();
      const practice = s.practice.filter((p) => allById.has(p) && !allById.get(p)!.learn);
      expect(practice.length, s.id).toBeGreaterThanOrEqual(2);
      for (const p of practice) {
        const it = allById.get(p)!;
        expect(it.area, `${s.id} ${p}`).toBe('core-academics');
        expect(it.subject, `${s.id} ${p}`).toBe('mathematics');
      }
    }
  });
  it('the whole maths ladder is acyclic and teaches in band order', () => {
    const index = new Map(maths.steps.map((s, i) => [s.id, i]));
    for (const [i, s] of maths.steps.entries()) for (const n of s.needs) expect(index.get(n)! < i, `${s.id} needs ${n}`).toBe(true);
    const order = maths.steps.map((s) => BANDS.indexOf(s.band));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it('the new young maths items are country-neutral, non-practical, match their step and have valid checks', () => {
    let n = 0;
    for (const s of young)
      for (const p of s.practice.filter((x) => /^ma-(35|68)-/.test(x))) {
        const it = allById.get(p)!;
        n++;
        expect(it.countries, p).toBeUndefined();
        expect(it.practical, p).toBe(false);
        expect(it.ageBands, p).toEqual([s.band]);
        expect((it as any).milestone, p).toBe(s.milestone);
        expect(it.skills.some((k) => k.tree === s.node.tree && k.node === s.node.node), p).toBe(true);
        expect((it.check ?? []).length, p).toBeGreaterThanOrEqual(2);
        for (const c of it.check ?? []) expect(c.options[c.answer], p).toBeTruthy();
        // Money without a currency name: amounts carry the {cur} token only.
        expect(JSON.stringify(it).match(/\{(?!cur\}|curName\})\w+\}/), p).toBeNull();
      }
    // 42 since round 13: Paper hundreds, tens and ones replaced a 9-11 item on the place-value-to-1000 step (D-126).
    expect(n).toBe(42);
  });
});

describe('Hindi and Gujarati practice items of the 15-17 steps (D-120)', () => {
  const want = practiceIds(root, '1517', src);
  it('covers the practice items of every subject, none already in an earlier tier, all 15-17 items', () => {
    const earlier = new Set([...practiceIds(root, '911', src).values(), ...practiceIds(root, '1214', src).values()].flat());
    expect(PRACTICE_SUBJECTS.every((s) => (want.get(s) ?? []).length > 0)).toBe(true);
    expect([...want.values()].flat().length).toBe(95);
    for (const [subject, ids] of want)
      for (const id of ids) {
        expect(earlier.has(id), id).toBe(false);
        expect(practiceChunkFor(allById.get(id)!), id).toEqual([`practice-${subject}-1517`]);
      }
  });
  for (const lang of ['hi', 'gu']) {
    it(`${lang}: every one is translated, shaped like the English, and each chunk is under 60 KB gzip`, () => {
      const done = new Set<string>();
      expect(checkPracticeChunks(root, lang, allById, done, src, '1517')).toEqual([]);
      expect(done.size).toBe([...want.values()].flat().length);
      for (const s of PRACTICE_SUBJECTS) {
        const raw = readFileSync(join(root, practiceChunkName(lang, s, '1517')));
        expect(gzipSync(raw).length, s).toBeLessThan(60 * 1024);
      }
    });
  }
  it('numbers and option order in the maths items are kept', () => {
    for (const lang of ['hi', 'gu']) {
      const items = JSON.parse(readFileSync(join(root, practiceChunkName(lang, 'mathematics', '1517')), 'utf8')).items;
      for (const [id, tr] of Object.entries<any>(items)) {
        const en = allById.get(id)!;
        const nums = (x: string) => (x.match(/\d+(?:[.,]\d+)?/g) ?? []).sort().join(' ');
        (en.check ?? []).forEach((c, i) => c.options.forEach((o, j) => expect(nums(tr.check[i].options[j]), `${lang} ${id} ${i} ${j}`).toBe(nums(o))));
      }
    }
  });
});

describe('ladder step titles in Hindi and Gujarati (D-122)', () => {
  const steps = src.ladders.flatMap((l) => l.steps);
  for (const lang of ['hi', 'gu']) {
    it(`${lang}: a title for every one of the ${steps.length} steps, in the script, in a small chunk`, () => {
      const done = new Set<string>();
      expect(checkStepTitles(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(steps.length);
      const raw = readFileSync(join(root, stepChunkName(lang)));
      expect(gzipSync(raw).length).toBeLessThan(20 * 1024);
      // Numbers in a title stay as in the English (1 to 5, 6 to 10, 100, 1000).
      const titles = JSON.parse(raw.toString('utf8')).steps;
      const nums = (x: string) => (x.match(/\d+/g) ?? []).sort().join(' ');
      for (const s of steps.filter((x) => /\d/.test(x.title) && !/teen/i.test(x.title))) expect(nums(titles[s.id]), `${lang} ${s.id}`).toBe(nums(s.title));
    });
  }
});
