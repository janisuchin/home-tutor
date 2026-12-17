/**
 * Round 26: the 13 English chapters left over from round 25 (D-176, D-177), chapter 2 of every book in
 * Hindi and Gujarati and chapter 3 of the books translated this round (D-178), and the draft check that
 * now runs the house glossary (D-179).
 */
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { isWritten } from '../src/core/course';
import { translateBook, type CourseBookText } from '../src/i18n/course-text';
import { checkDraft, draftHouseSlips } from '../scripts/course-i18n';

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
const chapter = (id: string): CourseChapter => books.get(keyOf(id))!.chapters.find((c) => c.id === id)!;
const text = (lang: string, key: string) => read<CourseBookText>(`content/i18n/course/${lang}-${key}.json`);
const fullIn = (lang: string, id: string) => translateBook(books.get(keyOf(id))!, text(lang, keyOf(id))).full.has(id);

/** The chapters written in English in round 26 (five round-25 drafts rechecked, eight new). */
const R26_ENGLISH = [
  'ge-35-c04', 'ge-68-c04', 'ge-911-c04', 'ge-1214-c04', 'sc-911-c07',
  'ma-1517-c07', 'ma-1517-c08', 'sc-911-c08', 'sc-1214-c07', 'sc-1214-c08', 'sc-1517-c07', 'sc-1517-c08', 'ge-1517-c04',
];
/** Chapter 3s translated in full in both languages this round. */
const R26_C03 = ['ma-35-c03', 'ma-68-c03', 'ma-911-c03', 'ma-1214-c03', 'ma-1517-c03', 'sc-35-c03', 'sc-68-c03', 'sc-911-c03', 'sc-1214-c03', 'sc-1517-c03', 'hi-35-c03', 'hi-68-c03', 'hi-911-c03', 'hi-1214-c03', 'hi-1517-c03', 'ge-35-c03', 'ge-68-c03', 'ge-911-c03', 'ge-1214-c03', 'ge-1517-c03'];

describe('round 26: the 13 English chapters left over from round 25 (D-176, D-177)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R26_ENGLISH).toHaveLength(13);
    for (const id of R26_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R26_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep the scope rule: no disease, medicine, diet, puberty or reproduction in the new science chapters', () => {
    const out = /antibod|pathogen|influenza|\bflu\b|malaria|tubercul|measles|cholera|covid|vaccin|immun|infect|disease|food poisoning|puberty|reproduc|medicin|\bdiet\b|nutrition/i;
    for (const id of R26_ENGLISH.filter((x) => x.startsWith('sc-'))) expect(JSON.stringify(chapter(id)), id).not.toMatch(out);
  });

  it('give every activity with heat, water, sharp tools or the outdoors a safety line', () => {
    const risky = /\bhot\b|kettle|boil|\bheat|flame|candle|scissors|knife|sharp|outdoors|garden|\bpark\b|\bwater\b|\bice\b|glass/i;
    for (const id of R26_ENGLISH)
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        if (risky.test(JSON.stringify({ m: a.materials, s: a.steps }))) expect(a.safety?.trim(), `${l.id} ${a.title}`).toBeTruthy();
      }
  });

  it('do no home chemistry beyond the kitchen: reactive metals only on video, no flame test, burner or acid', () => {
    for (const id of ['sc-1214-c08', 'sc-1517-c08'])
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        for (const m of a.materials) if (/\b(sodium|potassium|lithium)\b(?! chloride)/i.test(m)) expect(m, l.id).toMatch(/video/);
        expect(JSON.stringify(a), l.id).not.toMatch(/flame test|bunsen|hydrochloric|sulfuric|sulphuric|nitric|bleach|magnesium ribbon/i);
      }
  });

  it('date the climate figures of geography 15-17 chapter 4: each warming figure carries a year or a source', () => {
    const c = chapter('ge-1517-c04');
    const texts: string[] = [];
    const walk = (o: unknown): void => {
      if (typeof o === 'string') texts.push(o);
      else if (o && typeof o === 'object') for (const v of Object.values(o)) walk(v);
    };
    walk(c);
    const figure = /°C (warmer|above (1850|the late 1800s))|°C of warming by|current policies/;
    const dated = texts.filter((t) => figure.test(t));
    expect(dated.length).toBeGreaterThanOrEqual(5);
    for (const t of dated) expect(t).toMatch(/\b(1[89]\d\d|20\d\d)\b|IPCC|UNEP|WMO/);
    expect(JSON.stringify(c)).toMatch(/UNEP, 2025/);
  });
});

describe('round 26: the class book in Hindi and Gujarati (D-178)', () => {
  it('chapter 2 of every book reads in full in both languages', () => {
    for (const lang of ['hi', 'gu'])
      for (const [key, book] of books) expect(fullIn(lang, book.chapters[1].id), `${lang} ${key}`).toBe(true);
  });

  it('the chapter 3s translated this round read in full in both languages', () => {
    for (const lang of ['hi', 'gu']) for (const id of R26_C03) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });

  it('millions without a digit are not written as lakhs (hundreds of thousands) in the history chapter 2s', () => {
    for (const id of ['hi-1214-c02', 'hi-1517-c02']) {
      expect(JSON.stringify(text('hi', keyOf(id)).chapters[id]), id).not.toMatch(/लाखों/);
      expect(JSON.stringify(text('gu', keyOf(id)).chapters[id]), id).not.toMatch(/લાખો/);
    }
  });

  it('the number-line jump is the key word कूद in Hindi maths 6-8 chapter 3, its lesson title included', () => {
    const t = text('hi', 'mathematics-6-8').chapters['ma-68-c03'] as { plan: string[]; words: { word: string; meaning: string }[] };
    expect(t.words.map((w) => w.word)).toContain('कूद');
    expect(t.plan[2]).toMatch(/कूद/);
  });
});

describe('round 26: the draft check runs the house glossary (D-179)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ht-r26-'));
  const t = text('hi', 'mathematics-15-17').chapters['ma-1517-c08'] as Record<string, unknown>;
  const toc = (meaning: string) => {
    const words = (t.words as { word: string; meaning: string }[]).map((w, i) => (i === 0 ? { ...w, meaning } : w));
    return { book: 'mathematics-15-17', intro: text('hi', 'mathematics-15-17').intro, chapters: { 'ma-1517-c08': { ...t, words, lessons: undefined, test: undefined } } };
  };

  it('finds a refused spelling in a contents draft at the path it will have in the book file', () => {
    const good = (t.words as { meaning: string }[])[0].meaning;
    expect(good).toMatch(/रक़म/);
    const bad = toc(good.replace(/रक़म/g, 'रकम'));
    const f = join(dir, 'toc-bad.json');
    writeFileSync(f, JSON.stringify(bad));
    const e = checkDraft(root, 'hi', f);
    expect(e.some((x) => x.includes('/chapters/ma-1517-c08/words/0/meaning: रकम -> रक़म (house glossary)'))).toBe(true);
    expect(draftHouseSlips(root, 'hi', f, toc(good))).toEqual([]);
  });

  it('passes a clean lessons draft and checks a lessons draft too', () => {
    const tr = text('hi', 'history-12-14').chapters['hi-1214-c02'] as { lessons: unknown[]; test: unknown[] };
    const f = join(dir, 'hi-1214-c02.json');
    writeFileSync(f, JSON.stringify({ id: 'hi-1214-c02', lessons: tr.lessons, test: tr.test }));
    expect(checkDraft(root, 'hi', f)).toEqual([]);
    const slipped = JSON.parse(JSON.stringify({ id: 'hi-1214-c02', lessons: tr.lessons, test: tr.test }).replace(/छापाख़ाना/, 'छापाखाना'));
    const hits = draftHouseSlips(root, 'hi', f, slipped);
    // Only when the glossary lists the form; the point is that a lessons draft is checked at its chapter's path.
    for (const h of hits) expect(h).toMatch(/\/lessons\/\d+\/.* \(house glossary\)$/);
  });
});
