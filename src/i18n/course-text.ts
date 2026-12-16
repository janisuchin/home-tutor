/**
 * Round 24 (D-170): the class book in Hindi and Gujarati. A book's translation
 * (content/i18n/course/<lang>-<subject>-<band>.json, served as /content/course/<lang>/<subject>-<band>.json)
 * holds the intro and every chapter's contents, and the whole text of the written chapters translated so
 * far. It is laid over the English book: strings replace strings, a list must have the same length, and
 * anything whose shape does not match stays English. Answers, ids, boards, steps and minutes come from
 * the English book only, so a translation can never move a right answer.
 *
 * Round 25 (D-174): the served books are split. The translation's contents file gives each chapter
 * translated in full an `outline` (its lesson titles and goals); the lessons and test come in the
 * chapter's part (/content/course/<lang>/<book>/<chapter id>.json) when the chapter opens, and are laid
 * in as `lessons` and `test` before this overlay runs (src/data/course.ts).
 */
import type { CourseBook, CourseChapter } from '../core/content-types';
import { hasFullText, isWritten, lessonOutlines } from '../core/course';

/** Languages with class-book translations. */
export const COURSE_TEXT_LANGS: readonly string[] = ['hi', 'gu'];

export interface CourseBookText {
  language: string;
  book: string;
  intro?: string;
  chapters: Record<string, Record<string, unknown>>;
}

/** Lay a translation over a value of the same shape (as src/i18n/lessons.ts overlay). */
function lay<T>(base: T, tr: unknown): T {
  if (tr === undefined || tr === null) return base;
  if (typeof base === 'string') return (typeof tr === 'string' && tr.trim() ? tr : base) as T;
  if (Array.isArray(base)) return (Array.isArray(tr) && tr.length === base.length ? base.map((b, i) => lay(b, tr[i])) : base) as T;
  if (base && typeof base === 'object') {
    if (typeof tr !== 'object' || Array.isArray(tr)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(tr as Record<string, unknown>)) if (k in out) out[k] = lay(out[k], v);
    return out as T;
  }
  return base;
}

/**
 * True when a chapter's translation carries all of its lessons and its test (same counts as the English).
 * With the English lessons in memory the translated lessons and test must be there too; from a split
 * book's contents (an outline only) the translation's outline must list every lesson.
 */
export function chapterTextIsFull(ch: CourseChapter, tr: Record<string, unknown> | undefined): boolean {
  if (!tr || !isWritten(ch)) return false;
  if (hasFullText(ch)) {
    const lessons = tr.lessons;
    const test = tr.test;
    return Array.isArray(lessons) && lessons.length === ch.lessons!.length && Array.isArray(test) && test.length === (ch.test?.length ?? 0);
  }
  const outline = tr.outline as { lessons?: unknown } | undefined;
  return !!outline && Array.isArray(outline.lessons) && outline.lessons.length === lessonOutlines(ch).length;
}

export interface TranslatedBook {
  book: CourseBook;
  /** The language of the translation laid over it, if any. */
  language?: string;
  /** Written chapters whose lessons and test are translated in full. */
  full: Set<string>;
}

/** The English book with a translation laid over it (or unchanged without one). */
export function translateBook(book: CourseBook, text: CourseBookText | undefined): TranslatedBook {
  const full = new Set<string>();
  if (!text || text.book !== `${book.subject}-${book.band}`) return { book, full };
  const chapters = book.chapters.map((ch) => {
    const tr = text.chapters?.[ch.id];
    if (!tr) return ch;
    if (chapterTextIsFull(ch, tr)) full.add(ch.id);
    // A chapter whose lessons are not translated in full keeps its English lessons, test and outline.
    const { lessons, test, outline, ...toc } = tr;
    return lay(ch, full.has(ch.id) ? { ...toc, lessons, test, outline } : toc);
  });
  return { book: { ...book, intro: lay(book.intro, text.intro), chapters }, language: text.language, full };
}

/** What the screens say about the language of a book or chapter (undefined: nothing to say). */
export type CourseTextNotice = 'book-english' | 'some-english' | 'chapter-english' | undefined;

/** The notice for a book (chapterId undefined) or a chapter, in a language other than English. */
export function courseTextNotice(lang: string, t: TranslatedBook | undefined, chapterId?: string): CourseTextNotice {
  if (lang === 'en' || !t) return undefined;
  if (!t.language) return 'book-english';
  if (chapterId) {
    const ch = t.book.chapters.find((c) => c.id === chapterId);
    return ch && isWritten(ch) && !t.full.has(chapterId) ? 'chapter-english' : undefined;
  }
  return t.book.chapters.some((c) => isWritten(c) && !t.full.has(c.id)) ? 'some-english' : undefined;
}
