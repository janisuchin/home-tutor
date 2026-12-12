/**
 * Round 19 (D-151): the 389 books in Hindi and Gujarati where a family reads them. One lazy chunk per
 * language, content/i18n/books/<lang>-books.json (checked by scripts/book-i18n.ts), loaded only when
 * the UI is in that language: the books screens load it when they open, the explore search on the
 * first search, a book card on its own when it shows. It is a translation chunk like the others
 * (cached with the language, never precached).
 *
 * The chunk is laid over the English book: why it is suggested and its note for adults are replaced,
 * and the genre pill is looked up by its English word. The type pill (story or information) is a UI
 * string already. Titles, authors, years, ids, bands, types, interests, countries, languages and links
 * never change, so sorting, suggestions and the passport stay the same. Until the chunk has loaded (or
 * offline before it was cached) everything shows in English, never an error.
 */
import { useEffect, useSyncExternalStore } from 'react';
import type { Book } from '../core/content-types';
import type { SearchTexts } from '../core/search';

export type BookChunk = {
  language: string;
  books: Record<string, { why?: string; contentNotes?: string }>;
  genres: Record<string, string>;
};
const file = (m: any) => (m.default ?? m) as BookChunk;
/** Static imports, so the bundler makes one chunk per language (named after the file). */
const loaders: Record<string, () => Promise<BookChunk>> = {
  hi: () => import('../../content/i18n/books/hi-books.json').then(file),
  gu: () => import('../../content/i18n/books/gu-books.json').then(file),
};
export const BOOK_LANGS = Object.keys(loaders);

const loaded: Record<string, BookChunk> = {};
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

/** Loads the books chunk of `lang` once (nothing for English or a language without one). */
export function loadBookTexts(lang: string): Promise<void> {
  if (!loaders[lang] || loaded[lang]) return Promise.resolve();
  const p =
    pending.get(lang) ??
    loaders[lang]()
      .then((f) => {
        loaded[lang] = f;
        version++;
        listeners.forEach((l) => l());
      })
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      })
      .finally(() => pending.delete(lang));
  pending.set(lang, p);
  return p;
}

/** The loaded chunk of `lang`, or undefined (English, or not loaded yet). */
export const bookChunk = (lang: string): BookChunk | undefined => loaded[lang];

/** For tests: forget the loaded chunks. */
export function resetBookTexts() {
  for (const k of Object.keys(loaded)) delete loaded[k];
  version++;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The books chunk of the UI language, loading it when `active`; re-renders when it arrives. */
export function useBookChunk(lang: string, active = true): BookChunk | undefined {
  useSyncExternalStore(subscribe, () => version, () => version);
  useEffect(() => {
    if (active) void loadBookTexts(lang);
  }, [lang, active]);
  return loaded[lang];
}

/** A book in the chunk's language: why it is suggested and its note for adults replaced when present. */
export function bookText(b: Book, chunk: BookChunk | undefined): Book {
  const tr = chunk?.books[b.id];
  if (!tr) return b;
  const s = (v: unknown, base: string) => (typeof v === 'string' && v.trim() ? v : base);
  const out: Book = { ...b, why: s(tr.why, b.why) };
  if (b.contentNotes) out.contentNotes = s(tr.contentNotes, b.contentNotes);
  return out;
}

/** The genre pill: the translation, else the English word. */
export const genreLabel = (genre: string, chunk: BookChunk | undefined): string => chunk?.genres[genre] || genre;

/**
 * The texts the explore search looks in for the books in the chunk's language (src/core/search.ts),
 * like the English ones: the title and author as published (so a family can still type them), why
 * the book is suggested, and (searched, not shown) its genre plus the words `labels` gives for it in
 * the UI language (the type pill and the interests). The note for adults is not searched, as in
 * English. Empty when the chunk is not loaded.
 */
export function localBookSearchTexts(books: readonly Book[], chunk: BookChunk | undefined, labels: (b: Book) => string[] = () => []): SearchTexts {
  if (!chunk) return {};
  const out: SearchTexts = {};
  for (const b of books) {
    if (!chunk.books[b.id]) continue;
    out[b.id] = [`${b.title} · ${b.author}`, bookText(b, chunk).why, [genreLabel(b.genre, chunk), ...labels(b)].filter(Boolean).join(' · ')];
  }
  return out;
}
