/**
 * Round 35: the round 34 follow-ups (D-222 to D-224), twelve English chapters and their contents in Hindi and
 * Gujarati, and chapter 11 of maths and science 6-17 and chapter 12 of history and geography 6-11 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';
import { translateBook, type CourseBookText } from '../src/i18n/course-text';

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

describe('round 35: follow-ups of round 34 (D-222 to D-224)', () => {
  it('write the Hindi alkali क्षार and base क्षारक (NCERT), never घुलनशील क्षार for an alkali', () => {
    let alk = 0;
    let base = 0;
    for (const { id, en, tr } of allPairs('hi')) {
      if (!id.startsWith('sc-')) continue;
      expect(tr, `${id}: ${en}`).not.toMatch(/(?<!अ)घुलनशील क्षार/u);
      if (/\balkalis?\b/i.test(en) && !/\bbases?\b|alkaline|alkali metal/i.test(en)) {
        alk++;
        expect(tr, `${id}: ${en}`).toMatch(/क्षार(?!क)/u);
      }
      if (/\b(insoluble )?bases?\b/i.test(en) && /acid|neutralis|oxide|hydroxide|salt/i.test(en) && !/alkali|base (of|line|units?)|database|based/i.test(en)) {
        base++;
        expect(tr, `${id}: ${en}`).toMatch(/क्षारक|आधार/u);
      }
    }
    expect(alk).toBeGreaterThan(20);
    expect(base).toBeGreaterThan(20);
    const files = (dir: string): string[] =>
      readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? files(join(dir, e.name)) : e.name.startsWith('hi') && e.name.endsWith('.json') ? [join(dir, e.name)] : [],
      );
    for (const f of files('content/i18n')) expect(readFileSync(join(root, f), 'utf8'), f).not.toMatch(/(?<!अ)घुलनशील क्षार/u);
  });

  it('write the Gujarati weak acid and weak alkali નિર્બળ (GSEB), as the strong ones are પ્રબળ', () => {
    let seen = 0;
    for (const { id, en, tr } of allPairs('gu')) {
      if (!id.startsWith('sc-') || !/\bweak(ly)? (acids?|alkalis?|acidic|alkaline)\b/i.test(en)) continue;
      seen++;
      expect(tr, `${id}: ${en}`).toMatch(/નિર્બળ/u);
      expect(tr, `${id}: ${en}`).not.toMatch(/નબળ(ો|ા|ું|ાં|ી) (ઍસિડ|આલ્કલી)/u);
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('keep the Gujarati UDHR Article 2 line marked as a translation (the official text is not quoted, D-224)', () => {
    const t = JSON.stringify(text('gu', 'history-15-17').chapters['hi-1517-c11']);
    expect(t).toMatch(/કલમ 2 કહે છે કે તેમાં ગણાવેલા અધિકારો દરેકને છે, ગુજરાતી અનુવાદમાં:/u);
  });
});
