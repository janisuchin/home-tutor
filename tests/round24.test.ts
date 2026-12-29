/**
 * Round 24: the class book in Hindi and Gujarati (D-170), one word per English key word (D-171) and
 * the new chapters (D-169).
 *  - The overlay: a book's translation is laid over the English book; answers, ids and counts stay
 *    English; a chapter is shown translated only when all its lessons and its test are.
 *  - The checker: a translation file must translate the whole contents, keep the numbers and tokens,
 *    and a full chapter's plan equals its lesson titles; drafts are checked and merged per chapter.
 *  - The key words: one word per English key word across the steps and the class books.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { root } from './helpers';
import type { CourseBook } from '../src/core/content-types';
import { chapterTextIsFull, courseTextNotice, translateBook, type CourseBookText } from '../src/i18n/course-text';
import { chapterSkeleton, checkBookTranslation, checkCourseI18n, checkDraft, courseI18nName, keyWordBase, lessonsSkeleton, mergeDrafts, readBooks, tocSkeleton, type CourseI18nStats } from '../scripts/course-i18n';
import { checkKeyWords, keyWordTable } from '../scripts/key-words';
import { languageSaveRanks, translationBases } from '../scripts/pwa-precache';

const books = readBooks(root);
/** Maths 9-11 with its last chapter made planned again (no lessons, no test), so the tests keep a planned chapter after every chapter is written (round 39). */
const ma911: CourseBook = structuredClone(books.get('mathematics-9-11')!);
{
  const last = ma911.chapters[ma911.chapters.length - 1] as Partial<CourseBook['chapters'][number]>;
  delete last.lessons;
  delete last.test;
}
/** Puts the fixture book into a temp copy of the content folder. */
const writeFixture = (dir: string) => writeFileSync(join(dir, 'content', 'course', 'mathematics-9-11.json'), JSON.stringify(ma911, null, 2));
const written = ma911.chapters.find((c) => c.lessons?.length)!;
const planned = ma911.chapters.find((c) => !c.lessons?.length)!;

/** A fake translation: every string gets a Devanagari word in front, numbers and tokens kept. */
function fake<T>(v: T): T {
  if (typeof v === 'string') return (/\p{L}{2,}/u.test(v.replace(/\{\w+\}/g, '')) ? `अनुवाद ${v}` : v) as T;
  if (Array.isArray(v)) return v.map(fake) as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fake(x)])) as T;
  return v;
}

function fakeBookText(book: CourseBook, fullIds: string[]): CourseBookText {
  const chapters: Record<string, Record<string, unknown>> = {};
  for (const ch of book.chapters) chapters[ch.id] = fake(fullIds.includes(ch.id) ? chapterSkeleton(ch) : tocSkeleton(ch));
  return { language: 'hi', book: `${book.subject}-${book.band}`, intro: fake(book.intro), chapters };
}

describe('round 24: the class book overlay (D-170)', () => {
  it('lays the contents and full chapters over the English book; answers and ids never move', () => {
    const text = fakeBookText(ma911, [written.id]);
    const t = translateBook(ma911, text);
    expect(t.language).toBe('hi');
    expect([...t.full]).toEqual([written.id]);
    expect(t.book.intro.startsWith('अनुवाद')).toBe(true);
    const ch = t.book.chapters.find((c) => c.id === written.id)!;
    expect(ch.title.startsWith('अनुवाद')).toBe(true);
    expect(ch.lessons![0].pages[0].text.startsWith('अनुवाद')).toBe(true);
    expect(ch.lessons![0].id).toBe(written.lessons![0].id);
    expect(ch.lessons![0].practice.map((q) => q.answer)).toEqual(written.lessons![0].practice.map((q) => q.answer));
    expect(ch.test!.map((q) => q.answer)).toEqual(written.test!.map((q) => q.answer));
    expect(ch.boards).toEqual(written.boards);
    expect(ch.steps).toEqual(written.steps);
    const p = t.book.chapters.find((c) => c.id === planned.id)!;
    expect(p.title.startsWith('अनुवाद')).toBe(true);
    expect(p.lessons).toBeUndefined();
    // The English book itself is unchanged.
    expect(ma911.chapters.find((c) => c.id === written.id)!.title.startsWith('अनुवाद')).toBe(false);
  });

  it('keeps a chapter English when its lessons are not all translated, and says so', () => {
    const text = fakeBookText(ma911, []);
    const other = ma911.chapters.filter((c) => c.lessons?.length)[1];
    // Only some of the lessons of one chapter: not full, so its lessons and test stay English.
    const sk = fake(chapterSkeleton(other)) as Record<string, unknown>;
    text.chapters[other.id] = { ...sk, lessons: (sk.lessons as unknown[]).slice(0, 1) };
    const t = translateBook(ma911, text);
    expect(t.full.has(other.id)).toBe(false);
    expect(chapterTextIsFull(other, text.chapters[other.id])).toBe(false);
    const ch = t.book.chapters.find((c) => c.id === other.id)!;
    expect(ch.title.startsWith('अनुवाद')).toBe(true);
    expect(ch.lessons![0].title).toBe(other.lessons![0].title);
    expect(courseTextNotice('hi', t)).toBe('some-english');
    expect(courseTextNotice('hi', t, other.id)).toBe('chapter-english');
    expect(courseTextNotice('hi', t, planned.id)).toBeUndefined();
    expect(courseTextNotice('en', t)).toBeUndefined();
    expect(courseTextNotice('hi', translateBook(ma911, undefined))).toBe('book-english');
    const all = translateBook(ma911, fakeBookText(ma911, ma911.chapters.filter((c) => c.lessons?.length).map((c) => c.id)));
    expect(courseTextNotice('hi', all)).toBeUndefined();
  });

  it('ignores a translation of another book', () => {
    const text = { ...fakeBookText(ma911, []), book: 'science-9-11' };
    expect(translateBook(ma911, text).language).toBeUndefined();
  });
});

describe('round 24: the class book checker (D-170)', () => {
  const tmp: string[] = [];
  afterEach(() => {
    for (const d of tmp.splice(0)) rmSync(d, { recursive: true, force: true });
  });

  it('accepts a whole translated contents with full chapters and counts them', () => {
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    const text = fakeBookText(ma911, [written.id]);
    const e = checkBookTranslation(ma911, { ...text, intro: text.intro! }, 'x', 'hi', st);
    expect(e).toEqual([]);
    expect(st).toMatchObject({ books: 1, chapters: ma911.chapters.length, fullChapters: 1, lessons: written.lessons!.length });
  });

  it('refuses a changed number, a lost token, English text, a missing chapter and a plan that is not the lesson titles', () => {
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    const text = fakeBookText(ma911, [written.id]);
    const ch = text.chapters[written.id] as any;
    const withNumber = (written.lessons![0].pages as { text: string }[]).findIndex((p) => /\d/.test(p.text));
    if (withNumber >= 0) ch.lessons[0].pages[withNumber].text = ch.lessons[0].pages[withNumber].text.replace(/\d+/, '999');
    ch.lessons[0].hook = written.lessons![0].hook; // English left in
    delete text.chapters[planned.id];
    const e = checkBookTranslation(ma911, { ...text, intro: text.intro! }, 'x', 'hi', st).join('\n');
    if (withNumber >= 0) expect(e).toMatch(/must keep the numbers/);
    expect(e).toMatch(/hook: not translated/);
    expect(e).toMatch(new RegExp(`${planned.id} missing`));
    expect(st.books).toBe(0);
    // A full chapter's plan must be its lesson titles.
    const text2 = fakeBookText(ma911, [written.id]);
    const ch2 = text2.chapters[written.id] as any;
    ch2.plan = [...ch2.plan].reverse();
    expect(checkBookTranslation(ma911, { ...text2, intro: text2.intro! }, 'x', 'hi', st).join('\n')).toMatch(/must be the same as the title of lesson/);
  });

  it('refuses a full translation of a chapter that is not written in English', () => {
    const errors: string[] = [];
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    const text = fakeBookText(ma911, []);
    text.chapters[planned.id] = { ...(text.chapters[planned.id] as object), lessons: [], test: [] };
    errors.push(...checkBookTranslation(ma911, { ...text, intro: text.intro! }, 'x', 'hi', st));
    expect(errors.join('\n')).toMatch(/has no lessons yet/);
  });

  it('checks chapter and contents drafts and merges them into a book file in book order', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-course-'));
    tmp.push(dir);
    cpSync(join(root, 'content', 'course'), join(dir, 'content', 'course'), { recursive: true });
    writeFixture(dir);
    mkdirSync(join(dir, 'drafts'));
    const chDraft = join(dir, 'drafts', `${written.id}.json`);
    writeFileSync(chDraft, JSON.stringify({ id: written.id, ...fake(chapterSkeleton(written)) }));
    const others = ma911.chapters.filter((c) => c.id !== written.id);
    const tocDraft = join(dir, 'drafts', 'toc.json');
    writeFileSync(tocDraft, JSON.stringify({ book: 'mathematics-9-11', intro: fake(ma911.intro), chapters: Object.fromEntries(others.map((c) => [c.id, fake(tocSkeleton(c))])) }));
    expect(checkDraft(dir, 'hi', chDraft)).toEqual([]);
    expect(checkDraft(dir, 'hi', tocDraft)).toEqual([]);
    // A written chapter's draft must carry its lessons.
    const tocOnly = join(dir, 'drafts', 'toc-only.json');
    writeFileSync(tocOnly, JSON.stringify({ id: written.id, ...fake(tocSkeleton(written)) }));
    expect(checkDraft(dir, 'hi', tocOnly).join('\n')).toMatch(/must translate its lessons and test too/);
    mergeDrafts(dir, 'hi', [chDraft, tocDraft]);
    const file = JSON.parse(readFileSync(join(dir, courseI18nName('hi', 'mathematics-9-11')), 'utf8'));
    expect(Object.keys(file.chapters)).toEqual(ma911.chapters.map((c) => c.id));
    expect(file.chapters[written.id].lessons.length).toBe(written.lessons!.length);
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    expect(checkCourseI18n(dir, 'hi', st)).toEqual([]);
    expect(st.books).toBe(1);
    expect(st.fullChapters).toBe(1);
    // Merging the contents again keeps the chapter's full text.
    mergeDrafts(dir, 'hi', [tocDraft]);
    const again = JSON.parse(readFileSync(join(dir, courseI18nName('hi', 'mathematics-9-11')), 'utf8'));
    expect(again.chapters[written.id].lessons.length).toBe(written.lessons!.length);
  });

  it('a lessons draft merges over the translated contents and its plan becomes the lesson titles', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-course-'));
    tmp.push(dir);
    cpSync(join(root, 'content', 'course'), join(dir, 'content', 'course'), { recursive: true });
    writeFixture(dir);
    mkdirSync(join(dir, 'drafts'));
    const tocDraft = join(dir, 'drafts', 'toc.json');
    writeFileSync(tocDraft, JSON.stringify({ book: 'mathematics-9-11', intro: fake(ma911.intro), chapters: Object.fromEntries(ma911.chapters.map((c) => [c.id, fake(tocSkeleton(c))])) }));
    const lessonsDraft = join(dir, 'drafts', `${written.id}.json`);
    const lessons = fake(lessonsSkeleton(written)) as { lessons: { title: string }[] };
    lessons.lessons[0].title = 'अनुवाद नया शीर्षक';
    writeFileSync(lessonsDraft, JSON.stringify({ id: written.id, ...lessons }));
    expect(checkDraft(dir, 'hi', lessonsDraft)).toEqual([]);
    // A lessons draft of a chapter with no English lessons is refused.
    const plannedDraft = join(dir, 'drafts', 'planned.json');
    writeFileSync(plannedDraft, JSON.stringify({ id: planned.id, lessons: [], test: [] }));
    expect(checkDraft(dir, 'hi', plannedDraft).join('\n')).toMatch(/no lessons in English yet/);
    // Without the chapter's contents the lessons cannot be merged.
    expect(() => mergeDrafts(dir, 'hi', [lessonsDraft])).toThrow(/contents/);
    mergeDrafts(dir, 'hi', [lessonsDraft, tocDraft]);
    const file = JSON.parse(readFileSync(join(dir, courseI18nName('hi', 'mathematics-9-11')), 'utf8'));
    expect(file.chapters[written.id].title.startsWith('अनुवाद')).toBe(true);
    expect(file.chapters[written.id].plan[0]).toBe('अनुवाद नया शीर्षक');
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    expect(checkCourseI18n(dir, 'hi', st)).toEqual([]);
    expect(st.fullChapters).toBe(1);
  });

  it('a key word base drops a gloss in brackets', () => {
    expect(keyWordBase('अंक (digit)')).toBe('अंक');
    expect(keyWordBase('अंश')).toBe('अंश');
  });

  it('the repository class-book translations pass the checker', () => {
    for (const lang of ['hi', 'gu']) expect(checkCourseI18n(root, lang), lang).toEqual([]);
  });
});

describe('round 24: one word per English key word (D-171)', () => {
  it('every English key word is written one way in each language, or its meanings are listed', () => {
    for (const lang of ['hi', 'gu']) expect(checkKeyWords(root, lang), lang).toEqual([]);
  });

  it('the table covers the step key words of every subject', () => {
    const t = keyWordTable(root, 'hi');
    expect(t.size).toBeGreaterThan(1000);
    expect(t.get('photosynthesis')).toBeDefined();
  });

  it('the new class-book translation files have the right names', () => {
    const dir = join(root, 'content', 'i18n', 'course');
    let files: string[] = [];
    try {
      files = readdirSync(dir);
    } catch {
      files = [];
    }
    for (const f of files) expect(f).toMatch(/^(hi|gu)-(mathematics|science|history|geography)-(3-5|6-8|9-11|12-14|15-17)\.json$/);
  });

  it('the class-book translations are fetched with their book, so the background save of a language leaves them out', () => {
    const bases = translationBases(root);
    const ranks = languageSaveRanks(root);
    for (const lang of ['hi', 'gu'] as const) {
      expect(bases[lang].has(`${lang}-mathematics-9-11`)).toBe(false);
      expect(bases[lang].has(`${lang}-mathematics-911`) || bases[lang].has(`${lang}-mathematics-2-911`)).toBe(true);
      for (const b of bases[lang]) expect(ranks.get(b), b).toBeLessThan(6);
    }
  });
});
