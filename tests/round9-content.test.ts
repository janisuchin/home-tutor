/**
 * Round 9 content: the 9-11 maths gap steps (D-105) and the Hindi and Gujarati LEARN IT lessons of
 * the 15-17 band (D-106).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkLessonChunks, foundationIdsInBands, LESSON_CHUNKS_1517 } from '../scripts/lesson-i18n';

const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const maths = src.ladders.find((l) => l.subject === 'mathematics')!;
const GAP = ['mf-percentages', 'mf-percent-of-amount', 'mf-perimeter', 'mf-area-rectangles', 'mf-angles', 'mf-bar-line-graphs', 'mf-budget', 'mf-24-hour-timetables', 'mf-chance'];
const BANDS = ['3-5', '6-8', '9-11', '12-14', '15-17'];

describe('9-11 maths gap steps (D-105)', () => {
  it('every maths milestone of every band is served by a ladder step', () => {
    const served = new Set(maths.steps.map((s) => s.milestone));
    const all = (src.spine?.milestones ?? []).filter((m) => m.subject === 'mathematics');
    expect(all.filter((m) => !served.has(m.id)).map((m) => m.id)).toEqual([]);
  });

  it('each new step: a LEARN IT lesson in both framings, a probe, key words, mistakes and two practice items', () => {
    const lessons = new Map((src.foundations.get('mathematics') ?? []).map((l) => [l.id, l]));
    for (const id of GAP) {
      const s = maths.steps.find((x) => x.id === id)!;
      expect(s, id).toBeTruthy();
      expect(s.band).toBe('9-11');
      const l = lessons.get(s.lessons[0])!;
      expect(l.young.title).not.toBe(l.older.title);
      expect(s.probe.options[s.probe.answer], id).toBeTruthy();
      expect(s.words.length, id).toBeGreaterThan(2);
      expect(s.mistakes.length, id).toBeGreaterThan(1);
      const practice = new Set(s.practice.filter((x) => allById.has(x) && !s.lessons.includes(x)));
      expect(practice.size, id).toBeGreaterThanOrEqual(2);
      for (const p of practice) expect(allById.get(p)!.ageBands, p).toContain('9-11');
    }
  });

  it('teaching order: the new steps come before every 12-14 step, and the graph stays acyclic', () => {
    const at = new Map(maths.steps.map((s, i) => [s.id, i]));
    const firstTeen = maths.steps.findIndex((s) => s.band === '12-14');
    for (const id of GAP) expect(at.get(id)!, id).toBeLessThan(firstTeen);
    const seen = new Set<string>();
    for (const s of maths.steps) {
      for (const n of s.needs) expect(seen.has(n), `${s.id} needs ${n}`).toBe(true);
      seen.add(s.id);
    }
    // Bands never go down along the maths ladder after the 9-11 steps begin.
    const bands = maths.steps.slice(firstTeen).map((s) => BANDS.indexOf(s.band));
    expect(bands).toEqual([...bands].sort((a, b) => a - b));
  });

  it('teen steps build on the new steps where they need them', () => {
    const need = (id: string) => maths.steps.find((s) => s.id === id)!.needs;
    expect(need('mf-percent-change')).toContain('mf-percent-of-amount');
    expect(need('mf-circles')).toContain('mf-area-rectangles');
    expect(need('mf-probability')).toContain('mf-chance');
    expect(need('mf-averages-range')).toContain('mf-bar-line-graphs');
    expect(need('mf-unit-price-interest')).toContain('mf-budget');
  });

  it('every new lesson has a step card', () => {
    const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { links: string[] }[];
    const linked = new Set(photos.flatMap((p) => p.links));
    expect(GAP.map((s) => `mf-l-${s.slice(3)}`).filter((id) => !linked.has(id))).toEqual([]);
  });
});

describe('Hindi and Gujarati LEARN IT lessons of the 15-17 band (D-106)', async () => {
  const { lessonText, loadLessonChunk } = await import('../src/i18n/lessons');
  for (const lang of ['hi', 'gu'])
    it(`${lang}: every 15-17 lesson translated in its subject's 15-17 chunk, each chunk under 60 KB gzip, answers unchanged`, async () => {
      const done = new Set<string>();
      expect(checkLessonChunks(root, lang, allById, done)).toEqual([]);
      const ids = foundationIdsInBands(src, ['15-17']);
      expect(ids.length).toBeGreaterThanOrEqual(50);
      expect(ids.filter((id) => !done.has(id))).toEqual([]);
      // The new 9-11 maths lessons too.
      expect(GAP.map((s) => `mf-l-${s.slice(3)}`).filter((id) => !done.has(id))).toEqual([]);
      const band = new Set(ids);
      for (const chunk of LESSON_CHUNKS_1517) {
        const raw = readFileSync(join(root, 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`));
        expect(gzipSync(raw, { level: 9 }).length).toBeLessThan(60_000);
        for (const id of Object.keys(JSON.parse(raw.toString('utf8')).items)) expect(band.has(id), id).toBe(true);
      }
      for (const [id, chunk] of [
        ['mf-l-quadratic-equations', 'mathematics-3-1517'],
        ['mf-l-percentages', 'mathematics-2-911'],
      ]) {
        const en = allById.get(id)!;
        await loadLessonChunk(lang, chunk);
        const out = lessonText(en, lang);
        expect(out.learn!.older.title).not.toBe(en.learn!.older.title);
        expect(out.learn!.older.check.map((q) => q.answer)).toEqual(en.learn!.older.check.map((q) => q.answer));
      }
    });
});
