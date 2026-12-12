/**
 * Round 19 (D-151): the 389 books in Hindi and Gujarati where a family reads them: why each book is
 * suggested, its note for adults (when it has one) and its genre label. The type label (story or
 * information) is already a UI string (books.fiction, books.nonFiction). The book titles and authors
 * stay as published: the list holds the editions verified on Open Library, and no Hindi or Gujarati
 * edition title is verified there, so none is invented (D-151).
 *
 * One lazy chunk per language, content/i18n/books/<lang>-books.json,
 * { language, books: { <id>: { why, contentNotes? } }, genres: { <genre>: text } },
 * loaded by src/i18n/books.ts only when the UI is in that language and laid over the English book:
 * ids, titles, authors, years, bands, types, interests, countries, languages and links never change.
 *
 * The check: every book, a note exactly when the English book has one, every genre the books use and
 * nothing else; each text in the language's script, the tokens kept and the same numbers in the same
 * order (the same check as the careers and the activities).
 *
 * Run: npx tsx scripts/book-i18n.ts skeleton <outDir>         English skeleton (and context) to translate
 *      npx tsx scripts/book-i18n.ts check [lang]              checks the chunks
 *      npx tsx scripts/book-i18n.ts check-file <lang> <file>  checks a draft of one chunk
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Book } from '../src/core/content-types';
import { LESSON_SCRIPTS } from './lesson-i18n';
import { checkFieldText } from './step-fields-i18n';
import { checkActivityTranslation } from './activity-i18n';

export const BOOK_LANGS = ['hi', 'gu'];
export const bookChunkName = (lang: string) => `content/i18n/books/${lang}-books.json`;

export type BookChunk = {
  language: string;
  books: Record<string, { why: string; contentNotes?: string }>;
  genres: Record<string, string>;
};

export const readBooks = (root: string): Book[] => JSON.parse(readFileSync(join(root, 'content', 'books.json'), 'utf8'));

/** The English text of one book, in the shape a translation must have. */
export const bookSkeleton = (b: Book): { why: string; contentNotes?: string } => (b.contentNotes ? { why: b.why, contentNotes: b.contentNotes } : { why: b.why });

/** Every genre the books use (keys and English texts are the same word). */
export const bookGenres = (books: readonly Book[]): string[] => [...new Set(books.map((b) => b.genre))];

/** Errors in one language's books chunk (or a draft of it); fills `done` with the book ids translated in full. */
export function checkBookChunk(root: string, lang: string, done: Set<string>, books: readonly Book[] = readBooks(root), file?: string): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const dir = join(root, 'content', 'i18n', 'books');
  if (!file && existsSync(dir))
    for (const f of readdirSync(dir)) if (!/^(hi|gu)-books\.json$/.test(f)) errors.push(`content/i18n/books/${f}: not a books chunk name`);
  const name = file ?? bookChunkName(lang);
  const f = file ?? join(root, name);
  if (!existsSync(f)) return [`${name} missing (${books.length} books need why they are suggested and their genre)`];
  let data: Partial<BookChunk>;
  try {
    data = JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    return [`${name} is not valid JSON: ${(e as Error).message}`];
  }
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  const byId = new Map(books.map((b) => [b.id, b]));
  const tr = data.books ?? {};
  for (const [id, t] of Object.entries(tr)) {
    const b = byId.get(id);
    if (!b) {
      errors.push(`${name}: ${id} is not a book`);
      continue;
    }
    const bad = errors.length;
    checkActivityTranslation(bookSkeleton(b), t, `${name}: ${id}`, script, errors);
    if (errors.length === bad) done.add(id);
  }
  for (const id of byId.keys()) if (!(id in tr)) errors.push(`${name}: ${id} has no translation`);
  const genres = bookGenres(books);
  const got = data.genres ?? {};
  for (const k of Object.keys(got)) if (!genres.includes(k)) errors.push(`${name}: genres.${k} is not used by any book`);
  for (const k of genres) {
    if (!(k in got)) errors.push(`${name}: genres.${k} missing`);
    else checkFieldText(k, got[k], `${name}: genres.${k}`, script, errors);
  }
  return errors;
}

if (process.argv[1]?.endsWith('book-i18n.ts')) {
  const root = join(__dirname, '..');
  const books = readBooks(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const same = (xs: string[]) => Object.fromEntries(xs.map((x) => [x, x]));
    writeFileSync(join(out, 'books.json'), JSON.stringify({ books: Object.fromEntries(books.map((b) => [b.id, bookSkeleton(b)])), genres: same(bookGenres(books)) }, null, 2) + '\n');
    for (const lang of BOOK_LANGS) {
      // Context: who the book is for and what it is, plus the words the app already uses.
      const ui = JSON.parse(readFileSync(join(root, 'src', 'i18n', 'locales', `${lang}.json`), 'utf8')) as Record<string, string>;
      const ctx = {
        screen: { fiction: ui['books.fiction'], nonFiction: ui['books.nonFiction'], contentNote: ui['books.contentNote'], intro: ui['books.intro'] },
        interests: Object.fromEntries([...new Set(books.flatMap((b) => b.interests))].map((i) => [i, ui[`interest.${i}`]]).filter(([, v]) => v)),
        books: Object.fromEntries(books.map((b) => [b.id, { title: b.title, author: b.author, year: b.year, band: b.band, type: b.type, genre: b.genre, origin: b.origin }])),
      };
      writeFileSync(join(out, `books.context-${lang}.json`), JSON.stringify(ctx, null, 2) + '\n');
    }
    console.log('books', books.length, 'genres', bookGenres(books).length);
  } else if (cmd === 'check-file') {
    const [lang, file] = process.argv.slice(3);
    const done = new Set<string>();
    const errs = checkBookChunk(root, lang, done, books, file);
    console.log(`${lang}: ${done.size} of ${books.length} books translated in full`);
    if (errs.length) {
      console.error(errs.slice(0, 80).join('\n'));
      process.exit(1);
    }
    console.log('ok');
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : BOOK_LANGS) {
      const done = new Set<string>();
      const errs = checkBookChunk(root, lang, done, books);
      console.log(`${lang}: ${done.size} books with their text`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 80).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
