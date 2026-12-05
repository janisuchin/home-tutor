/**
 * Round 8 content: the teen maths ladder (D-099) and the Hindi and Gujarati LEARN IT lessons of the
 * 12-14 band (D-100).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkLessonChunks, foundationIdsInBands, LESSON_CHUNKS_1214 } from '../scripts/lesson-i18n';

const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const maths = src.ladders.find((l) => l.subject === 'mathematics')!;

describe('teen maths ladder (D-099)', () => {
  for (const band of ['12-14', '15-17'] as const)
    it(`${band}: about 12 steps, each with a LEARN IT lesson (both framings, real-world context), a probe and two practice items`, () => {
      const steps = maths.steps.filter((s) => s.band === band);
      expect(steps.length).toBeGreaterThanOrEqual(12);
      const lessons = new Map((src.foundations.get('mathematics') ?? []).map((l) => [l.id, l]));
      for (const s of steps) {
        expect(s.lessons.length, s.id).toBeGreaterThan(0);
        const l = lessons.get(s.lessons[0])!;
        expect(l.young.title).not.toBe(l.older.title);
        expect(l.realWorld, s.id).toBeTruthy();
        expect(s.probe.options[s.probe.answer], s.id).toBeTruthy();
        expect(s.words.length, s.id).toBeGreaterThan(2);
        expect(s.mistakes.length, s.id).toBeGreaterThan(1);
        const practice = new Set(s.practice.filter((id) => allById.has(id) && !s.lessons.includes(id)));
        expect(practice.size, s.id).toBeGreaterThanOrEqual(2);
      }
    });

  it('covers algebra, ratio and proportion, geometry and measures, statistics and probability, and number', () => {
    const milestones = new Set(maths.steps.filter((s) => s.band === '12-14' || s.band === '15-17').map((s) => s.milestone));
    const teen = (src.spine?.milestones ?? []).filter((m) => m.subject === 'mathematics' && (m.band === '12-14' || m.band === '15-17'));
    expect(teen.filter((m) => !milestones.has(m.id)).map((m) => m.id)).toEqual([]);
  });

  it('the whole maths graph stays acyclic: every prerequisite is an earlier step', () => {
    const seen = new Set<string>();
    for (const s of maths.steps) {
      for (const n of s.needs) expect(seen.has(n), `${s.id} needs ${n}`).toBe(true);
      seen.add(s.id);
    }
  });

  it('every new LEARN IT lesson has a step card', () => {
    const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { links: string[] }[];
    const linked = new Set(photos.flatMap((p) => p.links));
    const teen = maths.steps.filter((s) => s.band === '12-14' || s.band === '15-17').flatMap((s) => s.lessons);
    expect(teen.filter((id) => !linked.has(id))).toEqual([]);
  });
});

describe('Hindi and Gujarati LEARN IT lessons of the 12-14 band (D-100)', async () => {
  const { lessonText, loadLessonChunk } = await import('../src/i18n/lessons');
  for (const lang of ['hi', 'gu'])
    it(`${lang}: every 12-14 lesson translated in its subject's 12-14 chunk, each chunk under 60 KB gzip, answers unchanged`, async () => {
      const done = new Set<string>();
      expect(checkLessonChunks(root, lang, allById, done)).toEqual([]);
      const ids = foundationIdsInBands(src, ['12-14']);
      expect(ids.length).toBeGreaterThanOrEqual(52);
      expect(ids.filter((id) => !done.has(id))).toEqual([]);
      const band = new Set(ids);
      for (const chunk of LESSON_CHUNKS_1214) {
        const raw = readFileSync(join(root, 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`));
        expect(gzipSync(raw, { level: 9 }).length).toBeLessThan(60_000);
        for (const id of Object.keys(JSON.parse(raw.toString('utf8')).items)) expect(band.has(id), id).toBe(true);
      }
      for (const [id, chunk] of [
        ['sf-l-scientific-method', 'science-1214'],
        ['mf-l-negative-numbers', 'mathematics-3-1214'],
      ]) {
        const en = allById.get(id)!;
        await loadLessonChunk(lang, chunk);
        const out = lessonText(en, lang);
        expect(out.learn!.older.title).not.toBe(en.learn!.older.title);
        expect(out.learn!.older.check.map((q) => q.answer)).toEqual(en.learn!.older.check.map((q) => q.answer));
      }
    });
});
