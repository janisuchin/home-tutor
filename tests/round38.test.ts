/**
 * Round 38: the round 37 leftovers (D-238), twelve English chapters (chapter 15 of maths and science 9-17 and
 * chapter 14 of history and geography 9-17) with their contents in Hindi and Gujarati, and chapter 14 of maths
 * and science 6-17 and chapter 13 of history and geography 12-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
/** Every string of a value, with its JSON path. */
const strings = (o: unknown, p = '', out: [string, string][] = []): [string, string][] => {
  if (typeof o === 'string') out.push([p, o]);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) strings(v, `${p}/${k}`, out);
  return out;
};
const courseFiles = (lang: string, prefix = '') =>
  readdirSync(join(root, 'content', 'i18n', 'course')).filter((f) => f.startsWith(`${lang}-${prefix}`) && f.endsWith('.json'));
const courseStrings = (lang: string, prefix = '') =>
  courseFiles(lang, prefix).flatMap((f) => strings(read<Tr>(`content/i18n/course/${f}`).chapters, f));
const books = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json')).map((f) => read<CourseBook>(`content/course/${f}`));

const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
const trChapter = (lang: string, id: string) => read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id];

describe('round 38: the round 37 leftovers (D-238)', () => {
  it('write the Berbers as Amazigh (Berbers) in Hindi and Gujarati, never bare बर्बर / બર્બર', () => {
    for (const [p, s] of courseStrings('hi')) expect(s.replace(/अमाज़ीग़ \(बर्बर\)/g, ''), p).not.toMatch(/बर्बर/);
    for (const [p, s] of courseStrings('gu')) expect(s.replace(/અમાઝીગ \(બર્બર\)/g, ''), p).not.toMatch(/બર્બર/);
  });
  it('never put Ling and Lena in one lesson (both are लीना in Hindi)', () => {
    for (const b of books())
      for (const c of b.chapters)
        for (const l of c.lessons ?? []) {
          const s = JSON.stringify(l);
          expect(/\bLing\b/.test(s) && /\bLena\b/.test(s), l.id).toBe(false);
        }
  });
  it('write उलटा in Hindi science 15-17 chapter 13, one spelling', () => {
    expect(JSON.stringify(trChapter('hi', 'sc-1517-c13'))).not.toMatch(/उल्ट/);
  });
  it('gloss the Hindi conserve key word of geography 6-8 chapter 13', () => {
    const w = (trChapter('hi', 'ge-68-c13') as { words: { word: string }[] }).words.map((x) => x.word);
    expect(w).toContain('बचाकर रखना (conserve)');
  });
  it('let the flag option say what the explanation shows (history 6-8 chapter 13)', () => {
    const q = chapter('hi-68-c13').test![11];
    expect(q.options[q.answer]).toBe('Green does not mean exactly the same thing on each flag');
  });
});
