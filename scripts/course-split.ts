/**
 * Round 25 (D-174): the served class books are split, so a book opens quickly however many chapters
 * are written. The source books stay one file each (content/course/<subject>-<band>.json, and their
 * Hindi and Gujarati files content/i18n/course/<lang>-<subject>-<band>.json); scripts/build-content.ts
 * writes, for each book:
 *
 *   public/content/course/<book>.json                    the contents: every chapter without its lessons
 *                                                        and test; a written chapter gets an outline
 *                                                        (its lessons' id, title, minutes and goal and
 *                                                        the number of test questions)
 *   public/content/course/<book>/<chapter id>.json       one written chapter's part: { id, lessons, test }
 *   public/content/course/<lang>/<book>.json             the translation's contents: intro and every
 *                                                        chapter's contents; a chapter translated in full
 *                                                        gets an outline (its lessons' title and goal)
 *   public/content/course/<lang>/<book>/<chapter id>.json  a chapter translated in full: { lessons, test }
 *
 * The app loads the contents when a book opens and a chapter's part (in English and, for a chapter
 * translated in full, in the family language) when the chapter or one of its lessons opens. Download for
 * offline saves every part (src/content/loader.web.ts). Joining the parts gives back the source book
 * exactly (tests/round25.test.ts).
 */
import type { CourseBook, CourseChapter, CourseChapterPart } from '../src/core/content-types';
import { chapterTextIsFull, type CourseBookText } from '../src/i18n/course-text';

export interface SplitBook {
  contents: CourseBook;
  parts: CourseChapterPart[];
}

/** The order of a contents chapter's fields (the outline where lessons and test were). */
const CHAPTER_ORDER = ['id', 'n', 'title', 'bigIdea', 'learn', 'plan', 'words', 'boards', 'needs', 'steps', 'hardPart', 'teachTip', 'country', 'outline'];

/** Split a whole English book into its contents and one part per written chapter. */
export function splitBook(book: CourseBook): SplitBook {
  const parts: CourseChapterPart[] = [];
  const chapters = book.chapters.map((ch) => {
    const { lessons, test, outline: _old, ...rest } = ch;
    if (!lessons?.length) return rest as CourseChapter;
    parts.push({ id: ch.id, lessons, test: test ?? [] });
    const out: Record<string, unknown> = {
      ...rest,
      outline: { lessons: lessons.map((l) => ({ id: l.id, title: l.title, minutes: l.minutes, goal: l.goal })), test: test?.length ?? 0 },
    };
    return Object.fromEntries(CHAPTER_ORDER.filter((k) => out[k] !== undefined).map((k) => [k, out[k]])) as unknown as CourseChapter;
  });
  return { contents: { ...book, chapters }, parts };
}

export interface SplitBookText {
  contents: CourseBookText;
  /** Chapter id -> the translated lessons and test of a chapter translated in full. */
  parts: Record<string, { lessons: unknown[]; test: unknown[] }>;
}

/**
 * Split a book's translation the same way. Only a chapter translated in full (every lesson and the test,
 * D-170) gets a part and an outline; any partial lesson text is left out, as the app shows such a chapter
 * in English anyway.
 */
export function splitBookText(text: CourseBookText, book: CourseBook): SplitBookText {
  const parts: SplitBookText['parts'] = {};
  const chapters: CourseBookText['chapters'] = {};
  for (const [id, tr] of Object.entries(text.chapters ?? {})) {
    const { lessons, test, outline: _old, ...toc } = tr;
    const ch = book.chapters.find((c) => c.id === id);
    if (ch && chapterTextIsFull(ch, tr)) {
      parts[id] = { lessons: lessons as unknown[], test: test as unknown[] };
      const ls = lessons as { title?: unknown; goal?: unknown }[];
      chapters[id] = { ...toc, outline: { lessons: ls.map((l) => ({ title: l?.title, goal: l?.goal })) } };
    } else chapters[id] = toc;
  }
  return { contents: { ...text, chapters }, parts };
}

/** Put the parts back into the contents: the whole book again (for tests and tools). */
export function joinBook(split: SplitBook): CourseBook {
  const byId = new Map(split.parts.map((p) => [p.id, p]));
  return {
    ...split.contents,
    chapters: split.contents.chapters.map((ch) => {
      const p = byId.get(ch.id);
      const { outline: _o, ...rest } = ch;
      return p ? { ...rest, lessons: p.lessons, test: p.test } : rest;
    }),
  };
}
