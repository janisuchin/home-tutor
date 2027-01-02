/**
 * Round 53: a lesson's Hindi or Gujarati text is asked for beside the lesson and shows when its own file is in (D-290), and the
 * check questions of every lesson and activity were read in three languages (D-291).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readSources } from '../scripts/content-source';
import { lessonLanguage, lessonText, loadLessonChunk, prefetchLessonText, TOP_LESSON_IDS } from '../src/i18n/lessons';

const root = join(__dirname, '..');
const items = readSources(root).packs.flatMap((p) => p.items);
const get = (id: string) => items.find((i) => i.id === id)!;
const LANGS = ['hi', 'gu'] as const;

describe('a lesson loads only the files it needs (D-290)', () => {
  it('the list of top lessons is the list in both files', () => {
    for (const l of LANGS) expect(Object.keys(JSON.parse(readFileSync(join(root, `content/i18n/${l}-lessons.json`), 'utf8')).items).sort()).toEqual([...TOP_LESSON_IDS].sort());
  });
  it('an ordinary lesson is translated as soon as its own file is in, without the file of the top lessons', async () => {
    const i = get('sf-l-circuits');
    expect(TOP_LESSON_IDS as readonly string[]).not.toContain(i.id);
    expect(lessonLanguage(i, 'hi')).toBe('loading');
    await loadLessonChunk('hi', 'science-911');
    expect(lessonLanguage(i, 'hi')).toBe('translated');
    expect(lessonText(i, 'hi').learn!.young.title).not.toBe(i.learn!.young.title);
  });
  it('the text can be asked for from the catalogue entry alone, before the lesson is here; a top lesson loads its file', async () => {
    for (const id of ['gf-l-migration', 'mf-l-what-is-a-number', 'env-weather-watch', 'hi-gb-victorian-children']) {
      const { subject, area, ageBands } = get(id);
      for (const l of LANGS) {
        prefetchLessonText({ id, subject, area, ageBands }, l);
        await expect.poll(() => lessonLanguage(get(id), l), { timeout: 20_000 }).toBe('translated');
      }
    }
  });
  it('English asks for nothing, and a health lesson stays English', () => {
    expect(() => prefetchLessonText(get('sf-l-circuits'), 'en')).not.toThrow();
    expect(lessonLanguage(items.find((i) => i.area === 'first-aid')!, 'hi')).toBe('medical');
  });
});

describe('the check questions (D-291)', () => {
  type Q = { question: string; options: string[]; explain?: string };
  const questions = items.flatMap((i) => [i.check, i.learn?.young?.check, i.learn?.older?.check].flatMap((c) => (c ?? []) as Q[]).map((q) => ({ id: i.id, q })));
  it('no explanation names an option by its place: the app shuffles them', () => {
    expect(questions.length).toBeGreaterThan(3000);
    const bad = questions.filter(({ q }) => /(^|\. )The (first|second|third|fourth|last) (option|answer|one|gives|is)\b/.test(q.explain ?? ''));
    expect(bad.map((b) => `${b.id}: ${b.q.explain}`)).toEqual([]);
  });
  it('a question about spelling does not print the spelling it asks for', () => {
    for (const f of ['young', 'older'] as const)
      for (const q of get('wf-l-segment-spell').learn![f].check as (Q & { answer: number })[]) {
        const right = q.options[q.answer].toLowerCase();
        if (/^[a-z]{4,}$/.test(right)) expect(q.question.toLowerCase(), q.question).not.toContain(right);
      }
  });
  it('the corrected ones: one right answer for the puppet and for Windrush, Canada chose the leaf, and the sealed bag', () => {
    expect(get('art-sock-puppet').check![1].explain).not.toMatch(/any answer/i);
    expect(get('hi-gb-windrush-and-migration').check![1].options[1]).toMatch(/^Britain/);
    expect(get('hf-l-national-symbols').check![1].explain).toMatch(/leaf of the maple/);
    expect(get('sc-1517-sealed-bag-mass').check![1].question).not.toMatch(/cup/);
  });
});
