/**
 * Round 23 (D-166): the class book on the device. Loads one book (subject and age band), fills the
 * {cur}, {curName} and {country} tokens with the family's own, and keeps it for the session.
 * Round 24 (D-170): in Hindi or Gujarati the book's translation is loaded too and laid over the
 * English book before the tokens are filled; `full` lists the written chapters translated in full.
 * Round 25 (D-174): the books are served split. The book's contents load first; given a chapter id (the
 * chapter page, a lesson), that written chapter's part (its lessons and test) loads too, and in Hindi or
 * Gujarati the translated part of a chapter translated in full, before the overlay.
 */
import { useEffect, useMemo, useState } from 'react';
import type { AgeBand, CourseBook, CourseSubject } from '../core/content-types';
import { learnerCountries, localise } from '../core/places';
import { loadCourseBook, loadCourseBookText, loadCourseChapter, loadCourseChapterText } from '../content/loader';
import { bookWithPart, hasFullText, isWritten } from '../core/course';
import { getLanguage, useT } from '../i18n';
import { COURSE_TEXT_LANGS, courseTextNotice, translateBook, type CourseBookText, type CourseTextNotice, type TranslatedBook } from '../i18n/course-text';
import { useAppState } from './store';
import { keepTrying } from '../core/keep-trying';

export interface CourseBookState {
  book?: CourseBook;
  loading: boolean;
  /** The translated book (language and the chapters translated in full); undefined while loading. */
  text?: TranslatedBook;
  /** What to tell the family about the language of the book, or of `chapterId`'s chapter. */
  notice: (chapterId?: string) => CourseTextNotice;
}

/**
 * Load a book's contents (and its translation), and for `chapterId` that chapter's part: the English
 * lessons and test and, when the translation lists the chapter as translated in full, its translated
 * lessons and test, laid into the book and the translation. Round 48 (D-273): `failed` is the error
 * when a part could not be downloaded; what did come is shown, and the hook tries again.
 */
async function loadBook(lang: string, subject: CourseSubject, band: AgeBand, chapterId?: string): Promise<{ book?: CourseBook; text?: CourseBookText; failed?: unknown }> {
  let failed: unknown;
  const tried = <T,>(p: Promise<T>): Promise<T | undefined> =>
    p.catch((e: unknown) => {
      failed ??= e;
      return undefined;
    });
  const translated = COURSE_TEXT_LANGS.includes(lang);
  const [contents, text] = await Promise.all([tried(loadCourseBook(subject, band)), translated ? tried(loadCourseBookText(lang, subject, band)) : undefined]);
  const ch = chapterId ? contents?.chapters.find((c) => c.id === chapterId) : undefined;
  if (!contents || !ch || !isWritten(ch) || hasFullText(ch)) return { book: contents, text, failed };
  const trCh = text?.chapters?.[ch.id];
  const [part, trPart] = await Promise.all([
    tried(loadCourseChapter(subject, band, ch.id)),
    trCh && 'outline' in trCh ? tried(loadCourseChapterText(lang, subject, band, ch.id)) : undefined,
  ]);
  const book = bookWithPart(contents, part);
  if (!text || !trCh || !trPart) return { book, text, failed };
  return { book, text: { ...text, chapters: { ...text.chapters, [ch.id]: { ...trCh, lessons: trPart.lessons, test: trPart.test } } }, failed };
}

export function useCourseBook(subject: CourseSubject | undefined, band: AgeBand | undefined, childCountry?: string, chapterId?: string): CourseBookState {
  const family = useAppState((s) => s.family);
  useT(); // re-render when the language changes
  const lang = getLanguage();
  const [state, setState] = useState<{ key: string; book?: CourseBook; text?: CourseBookText; loading: boolean }>({ key: '', loading: true });
  const key = subject && band ? `${lang}:${subject}-${band}:${chapterId ?? ''}` : '';
  useEffect(() => {
    if (!subject || !band) return;
    let live = true;
    setState({ key, loading: true });
    const stop = keepTrying(
      async () => {
        const { book: b, text, failed } = await loadBook(lang, subject, band, chapterId);
        // Nothing came at all: the page stays on Loading, with the Try again line, and does not say that there is no such book.
        if (live) setState({ key, book: b, text, loading: !!failed && !b });
        // The error itself, so that a download that stood still shows the line at once.
        if (failed) throw failed;
      },
      () => {},
    );
    return () => {
      live = false;
      stop();
    };
  }, [key]);
  const home = learnerCountries(childCountry, family?.country, family?.heritageCountry).home;
  const translated = useMemo(() => (state.key === key && state.book ? translateBook(state.book, state.text) : undefined), [state, key]);
  const book = useMemo(() => (translated ? localise(translated.book, home) : undefined), [translated, home]);
  return { book, loading: state.key !== key || state.loading, text: translated, notice: (chapterId?: string) => courseTextNotice(lang, translated, chapterId) };
}
