/**
 * Round 39: the round 38 leftovers (D-242), twelve English chapters (chapter 16 of maths and science 9-17 and
 * chapter 15 of history and geography 9-17) with their contents in Hindi and Gujarati, and chapter 15 of maths
 * and science 9-17 and chapter 14 of history and geography 9-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const bookKeys = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus')).map((f) => f.replace(/\.json$/, ''));
const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
const trChapter = (lang: string, id: string) => read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id];
/** Pairs of [English, translation] strings at the same place, per translated chapter of every book. */
const pairsByChapter = (lang: string) => {
  const out: Record<string, [string, string][]> = {};
  for (const k of bookKeys()) {
    const en = read<CourseBook>(`content/course/${k}.json`);
    const tr = read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters;
    for (const c of en.chapters) {
      if (!tr[c.id]) continue;
      const acc: [string, string][] = [];
      const walk = (e: unknown, t: unknown) => {
        if (typeof e === 'string' && typeof t === 'string') acc.push([e, t]);
        else if (e && t && typeof e === 'object' && typeof t === 'object')
          for (const key of Object.keys(t as object)) walk((e as Record<string, unknown>)[key], (t as Record<string, unknown>)[key]);
      };
      walk(c, tr[c.id]);
      out[c.id] = acc;
    }
  }
  return out;
};

describe('round 39: the round 38 leftovers (D-242)', () => {
  it('write a ramp one way in each chapter (Hindi रैंप or ढलान, Gujarati રૅમ્પ or ઢાળ / ઢોળાવ)', () => {
    const forms: Record<string, [RegExp, RegExp]> = { hi: [/रैंप/, /ढलान/], gu: [/રૅમ્પ|રેમ્પ/, /ઢાળ|ઢોળાવ/] };
    for (const [lang, [loan, native]] of Object.entries(forms))
      for (const [id, pairs] of Object.entries(pairsByChapter(lang))) {
        const ramp = pairs.filter(([e]) => /\bramps?\b/i.test(e)).map(([, t]) => t);
        const withLoan = ramp.filter((t) => loan.test(t)).length;
        const nativeOnly = ramp.filter((t) => native.test(t) && !loan.test(t)).length;
        expect(withLoan > 0 && nativeOnly > 0, `${lang} ${id}`).toBe(false);
      }
  });
  it('write the unit options of science 15-17 chapter 14 with the full name and the symbol in Hindi too', () => {
    const c = trChapter('hi', 'sc-1517-c14') as { lessons: { practice: { options: string[] }[] }[] };
    expect(c.lessons[1].practice[0].options).toEqual(['मीटर प्रति सेकंड वर्ग (मी/से²)', 'मीटर प्रति सेकंड (मी/से)', 'न्यूटन प्रति किलोग्राम वर्ग (N/kg²)']);
    expect(c.lessons[4].practice[1].options).toEqual(['न्यूटन प्रति मीटर (N/m)', 'न्यूटन मीटर (N m)', 'जूल प्रति किलोग्राम (J/kg)']);
  });
  it('write the Hindi kJ after a number as kJ wherever the English writes kJ', () => {
    for (const pairs of Object.values(pairsByChapter('hi')))
      for (const [e, t] of pairs) if (/\d kJ\b/.test(e) && !/kilojoule/i.test(e)) expect(t, e).not.toMatch(/\d\s*किलोजूल/);
  });
  it('keep the Gujarati pillar key word apart from a table column in geography 15-17 chapter 13', () => {
    for (const [e, t] of pairsByChapter('gu')['ge-1517-c13']) if (/\bcolumns?\b/i.test(e)) expect(t, e).not.toMatch(/સ્તંભ/);
  });
  it('write Ade अदे in Hindi, the HDR in full for ages 12-14, and no ओझा for a spirit medium', () => {
    for (const pairs of Object.values(pairsByChapter('hi')))
      for (const [e, t] of pairs) {
        if (/\bAde\b/.test(e)) expect(t, e).not.toMatch(/अडे/);
        if (/spirit medium/i.test(e)) expect(t, e).not.toMatch(/ओझा/);
      }
    for (const [e, t] of pairsByChapter('hi')['ge-1214-c13']) if (/\bHDR\b/.test(e)) expect(t, e).not.toMatch(/HDR/);
  });
  it('write the Gujarati plotting compass પ્લોટિંગ હોકાયંત્ર in every science book', () => {
    for (const k of ['science-12-14', 'science-15-17'])
      expect(JSON.stringify(read<Tr>(`content/i18n/course/gu-${k}.json`).chapters)).not.toMatch(/પ્લોટિંગ કંપાસ/);
  });
});
