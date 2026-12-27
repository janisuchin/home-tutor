/**
 * Round 34: the round 33 follow-ups (D-217), twelve English chapters and their contents in Hindi and Gujarati,
 * and chapter 11 of history and geography 6-17 and chapter 10 of maths and science 12-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const books = new Map(
  readdirSync(join(root, 'content', 'course'))
    .filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'))
    .map((f) => [f.replace(/\.json$/, ''), read<CourseBook>(`content/course/${f}`)]),
);
type Tr = { chapters: Record<string, unknown> };
const text = (lang: string, key: string) => read<Tr>(`content/i18n/course/${lang}-${key}.json`);
/** English and translated strings at the same place of two objects of the same shape. */
const pairs = (en: unknown, tr: unknown, out: [string, string][] = []): [string, string][] => {
  if (typeof en === 'string' && typeof tr === 'string') out.push([en, tr]);
  else if (en && tr && typeof en === 'object' && typeof tr === 'object')
    for (const k of Object.keys(tr as object)) pairs((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], out);
  return out;
};
/** Every English/translated pair of the class book in one language. */
const allPairs = (lang: 'hi' | 'gu') => {
  const out: { id: string; en: string; tr: string }[] = [];
  for (const [key, book] of books) {
    const tr = text(lang, key).chapters;
    for (const c of book.chapters) if (tr[c.id]) for (const [en, t] of pairs(c, tr[c.id])) out.push({ id: c.id, en, tr: t });
  }
  return out;
};
type Q = { question: string; explain: string };
type L = { pages: { text: string }[]; tutor: { prepare: string } };
const chapterText = (lang: string, id: string) =>
  text(lang, keyOf(id)).chapters[id] as { lessons: L[]; test: Q[] };

describe('round 34: follow-ups of round 33 (D-217)', () => {
  it('write a million without a digit as एक मिलियन / એક મિલિયન, never दस लाख / દસ લાખ (the lakh lesson of maths 9-11 aside)', () => {
    let seen = 0;
    for (const lang of ['hi', 'gu'] as const)
      for (const { id, en, tr } of allPairs(lang)) {
        if (!/\bmillion\b/i.test(en) || /lakh|crore/i.test(en)) continue;
        seen++;
        expect(tr, `${lang} ${id}: ${en}`).not.toMatch(/दस लाख|દસ લાખ/u);
      }
    expect(seen).toBeGreaterThan(100);
    expect(JSON.stringify(text('hi', 'history-12-14').chapters['hi-1214-c04'])).toMatch(/एक मिलियन से भी कम मंगोल/);
  });

  it('write Juma as जुमा in Hindi, and keep जोमो for Jomo Kenyatta', () => {
    let juma = 0;
    for (const { id, en, tr } of allPairs('hi')) {
      if (/\bJuma\b/.test(en)) {
        juma++;
        expect(tr, `${id}: ${en}`).toMatch(/जुमा/);
        expect(tr, `${id}: ${en}`).not.toMatch(/जोमो/);
      }
      if (/\bJomo\b/.test(en)) expect(tr, `${id}: ${en}`).toMatch(/जोमो/);
    }
    expect(juma).toBeGreaterThanOrEqual(8);
  });

  it('ask what an asylum seeker is with the English word in geography 15-17 chapter 8, glossed once on the page (D-206)', () => {
    for (const lang of ['hi', 'gu']) {
      const c = chapterText(lang, 'ge-1517-c08');
      expect(c.test[9].question, lang).toMatch(/asylum seeker/);
      expect(c.test[9].question, lang).not.toMatch(/शरण चाहने वाला कौन|આશ્રય માગનાર કોણ/u);
      expect(c.lessons[4].pages[1].text, lang).toMatch(/\((अंग्रेज़ी में|અંગ્રેજીમાં) asylum seeker\)/u);
    }
  });

  it('let either of you stop at any time to talk in the geography 15-17 chapter 10 tutor note, in all three languages', () => {
    const en = books.get('geography-15-17')!.chapters.find((c) => c.id === 'ge-1517-c10')!.lessons![1].tutor.prepare;
    expect(en).toMatch(/either of you can stop at any time to talk about it/);
    expect(en).not.toMatch(/if the student wants to talk about it/);
    expect(chapterText('hi', 'ge-1517-c10').lessons[1].tutor.prepare).toMatch(/किसी भी समय रुककर इस बारे में बात कर सकता है/);
    expect(chapterText('gu', 'ge-1517-c10').lessons[1].tutor.prepare).toMatch(/ગમે ત્યારે અટકીને તે વિશે વાત કરી શકે/);
  });

  it('call the adult कोई बड़ा in the Hindi science books, never बड़ा व्यक्ति (D-211)', () => {
    for (const key of books.keys())
      if (key.startsWith('science-')) expect(JSON.stringify(text('hi', key)), key).not.toMatch(/बड़ा व्यक्ति|बड़े व्यक्ति/);
  });
});
