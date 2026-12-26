/**
 * Round 33: the round 32 one-word leftovers (D-212), twelve English chapters (D-213, D-214) and their contents in
 * Hindi and Gujarati, and chapter 10 of the books in Hindi and Gujarati (D-215).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const courseText = (f: string) => readFileSync(join(root, 'content', 'i18n', 'course', f), 'utf8');
const i18nFiles = readdirSync(join(root, 'content', 'i18n', 'course')).filter((f) => f.endsWith('.json'));
type Q = { question: string; options: string[] };
type L = { pages: { text: string; check?: Q }[]; warmUp?: Q; practice: Q[] };
const lessons = (lang: string, key: string, id: string) =>
  (read<{ chapters: Record<string, { lessons: L[] }> }>(`content/i18n/course/${lang}-${key}.json`).chapters[id]).lessons;

describe('round 33: one-word leftovers of round 32 (D-212)', () => {
  it('ask about exothermic and run-off with the English word in Gujarati, glossed once on the page (D-206)', () => {
    const sc = lessons('gu', 'science-15-17', 'sc-1517-c04')[2];
    expect(sc.pages[0].text).toMatch(/ઉષ્માક્ષેપક \(exothermic\)/);
    expect(sc.practice[2].question).toMatch(/^શ્વસન exothermic છે/);
    const c08 = lessons('gu', 'geography-9-11', 'ge-911-c08')[2];
    expect(c08.pages[3].text).toMatch(/સપાટી પરનું વહેણ \(run-off\)/);
    expect(c08.practice[2].question).toMatch(/^run-off/);
    expect(lessons('gu', 'geography-9-11', 'ge-911-c09')[0].warmUp!.question).toMatch(/^run-off/);
  });

  it('ask about the Sino-Soviet split with the English word in both languages', () => {
    for (const lang of ['hi', 'gu']) {
      const p = lessons(lang, 'history-15-17', 'hi-1517-c09')[2].pages[0];
      expect(p.check!.question, lang).toMatch(/^Sino-Soviet split/);
      expect(p.text, lang).toMatch(/Sino-Soviet split/);
    }
  });

  it('spell Cuba ક્યૂબા and the Yangtze યાંગ્ત્સે everywhere in Gujarati, and the glossary refuses the other forms', () => {
    const glossary = read<{ gu: { spellings: Record<string, string>; terms: { use: string; avoid: string[] }[] } }>('content/house-glossary.json');
    expect(glossary.gu.spellings['ક્યુબા']).toBe('ક્યૂબા');
    expect(glossary.gu.terms.find((t) => t.use === 'યાંગ્ત્સે')?.avoid).toContain('યાંગત્સે');
    for (const f of i18nFiles.filter((x) => x.startsWith('gu-'))) expect(courseText(f), f).not.toMatch(/ક્યુબા|યાંગત્સે/u);
  });

  it('write a Hindi decade as N के दशक, and only a decade ending in 00 as N वाले दशक, so it never reads as a century', () => {
    const notHundred = /(?<![0-9])([0-9]*[1-9][0-9]|[0-9]*[0-9][1-9]|[1-9]0) वाले दशक/u;
    for (const f of i18nFiles.filter((x) => x.startsWith('hi-'))) expect(courseText(f), f).not.toMatch(notHundred);
    const h = courseText('hi-history-15-17.json');
    expect(h).toMatch(/1970 के दशक/);
    expect(h).toMatch(/1930 के दशक/);
  });
});
