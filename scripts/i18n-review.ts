/**
 * Round 13 (D-127): the translation review workflow for a native speaker.
 *
 *   npx tsx scripts/i18n-review.ts export <hi|gu> [outDir]      one CSV per area (default outDir: i18n-review)
 *   npx tsx scripts/i18n-review.ts import <file.csv> [--dry-run] reads a corrected CSV back into the JSON files
 *
 * Areas: ui (the app's screens), titles (item titles and summaries), lessons (the top items' lessons and
 * every LEARN IT lesson), practice (the practice items of the ladder steps), steps (ladder step
 * titles, and since rounds 16 and 17 their key words, mistakes, things to say, idea and how to teach
 * it) and, since round 17, activities (the activity text of the life-skills and projects items; since
 * round 18 also nature and animals, physical education, environment and financial literacy) and,
 * since round 18, careers (the 55 careers and their families, subjects and interests) and, since round
 * 19, books (why each of the 389 books is suggested, its note for adults and the genre labels; round 19
 * also adds technology and AI, civics, languages and philosophy to activities) and, since round 20,
 * country-lessons (the full lesson text of the country history items that had only their titles,
 * D-155; round 20 also adds special interests, arts, the careers area and independent learning to
 * activities). Each row holds one text: area, item, field, the English, the translation, an empty note
 * column for the reviewer, and the file and JSON pointer it came from. The reviewer changes only the
 * translation column (and may write in the note column), in Excel, LibreOffice or Google Sheets, and
 * saves the file as CSV (UTF-8).
 *
 * The import only ever replaces an existing text: it cannot add, remove or move anything, so the
 * shape of a file never changes. Each changed text is checked in memory first with the checks the
 * validator uses (the same function for lessons and practice items: script, tokens, translated), plus
 * numbers kept and, for the screens, the locale rules; a row whose English changed since the export is
 * skipped and listed. Only then are the files written, the whole content validator runs, and if it
 * finds anything the old files are put back. Nothing is written with --dry-run.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources } from './content-source';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from './lesson-i18n';
import { practiceSkeleton } from './practice-i18n';
import { validateAll } from './validate-content';
import { treeTexts } from './area-i18n';
import { activitySkeleton, checkActivityTranslation } from './activity-i18n';
import { careerSkeleton, careerWords, readCareers } from './career-i18n';
import { bookGenres, bookSkeleton, readBooks } from './book-i18n';
import type { Book, Career, CourseBook } from '../src/core/content-types';
import { chapterSkeleton as courseChapterSkeleton, checkChapterTranslation, readBooks as readCourseBooks } from './course-i18n';

export const REVIEW_LANGS = ['hi', 'gu'] as const;
export const AREAS = ['ui', 'titles', 'lessons', 'practice', 'steps', 'activities', 'careers', 'books', 'country-lessons', 'class-book'] as const;
export type Area = (typeof AREAS)[number];
export const CSV_HEADER = ['area', 'item', 'field', 'english', 'translation', 'note', 'file', 'path'];

const FILE_AREAS: [RegExp, Area][] = [
  [/^src\/i18n\/locales\/(hi|gu)\.json$/, 'ui'],
  [/^content\/i18n\/(hi|gu)\.json$/, 'titles'],
  // Round 14 (D-131): the other core items' titles and summaries, the same shape as <lang>.json.
  [/^content\/i18n\/catalog\/(hi|gu)-catalog-[a-z]+\.json$/, 'titles'],
  [/^content\/i18n\/(hi|gu)-lessons\.json$/, 'lessons'],
  [/^content\/i18n\/lessons\/(hi|gu)-[a-z0-9-]+\.json$/, 'lessons'],
  [/^content\/i18n\/practice\/(hi|gu)-[a-z0-9-]+\.json$/, 'practice'],
  [/^content\/i18n\/steps\/(hi|gu)-steps\.json$/, 'steps'],
  // Round 16 (D-138): the items outside the core subjects (same shape as the catalogue chunks) and the
  // skill tree names (/trees/<tree>/title and /trees/<tree>/nodes/<node>) are titles too.
  [/^content\/i18n\/areas\/(hi|gu)-area-[a-z-]+\.json$/, 'titles'],
  [/^content\/i18n\/areas\/(hi|gu)-trees\.json$/, 'titles'],
  // Round 16 (D-139): the key words, mistakes and things to say of the steps (/steps/<id>/<field>/<n>).
  [/^content\/i18n\/steps\/(hi|gu)-step-fields-[a-z]+\.json$/, 'steps'],
  // Round 17 (D-141): the idea and how to teach it of the steps (/steps/<id>/idea, /steps/<id>/teach).
  [/^content\/i18n\/steps\/(hi|gu)-step-teach-[a-z]+\.json$/, 'steps'],
  // Round 17 (D-142): the activity text of the life-skills and projects items (/items/<id>/...).
  [/^content\/i18n\/activities\/(hi|gu)-activity-[a-z-]+\.json$/, 'activities'],
  // Round 18 (D-147): the careers (/careers/<id>/title, description, tryAtHome/<n>) and the words
  // around them (/families/<word>, /subjects/<word>, /interests/<word>).
  [/^content\/i18n\/careers\/(hi|gu)-careers\.json$/, 'careers'],
  // Round 19 (D-151): the books (/books/<id>/why, /books/<id>/contentNotes) and the genre labels (/genres/<word>).
  [/^content\/i18n\/books\/(hi|gu)-books\.json$/, 'books'],
  // Round 20 (D-155): the lesson text of the country history items (/items/<id>/..., the activity shape);
  // round 21 the geography country items (D-158) and the core items without a country (<lang>-core.json, D-159).
  [/^content\/i18n\/catalog-lessons\/(hi|gu)-[a-z]+(?:-[a-z]{2})?\.json$/, 'country-lessons'],
  // Round 24 (D-170): the class books (/intro, /chapters/<id>/<field>..., the chapter skeleton of scripts/course-i18n.ts).
  [/^content\/i18n\/course\/(hi|gu)-[a-z]+-\d+-\d+\.json$/, 'class-book'],
];

/** The area and language of a translation file (repo-relative path), or undefined for any other file. */
export function fileArea(file: string): { area: Area; lang: string } | undefined {
  const f = file.replace(/\\/g, '/');
  for (const [re, area] of FILE_AREAS) {
    const m = f.match(re);
    if (m) return { area, lang: m[1] };
  }
  return undefined;
}

/** Every translation file of a language, repo-relative with forward slashes, in a fixed order. */
export function translationFiles(root: string, lang: string): string[] {
  const list = (dir: string) =>
    existsSync(join(root, dir))
      ? readdirSync(join(root, dir))
          .filter((f) => f.startsWith(`${lang}-`) && f.endsWith('.json'))
          .sort()
          .map((f) => `${dir}/${f}`)
      : [];
  return [
    `src/i18n/locales/${lang}.json`,
    `content/i18n/${lang}.json`,
    ...list('content/i18n/catalog'),
    ...list('content/i18n/areas'),
    `content/i18n/${lang}-lessons.json`,
    ...list('content/i18n/lessons'),
    ...list('content/i18n/practice'),
    ...list('content/i18n/steps'),
    ...list('content/i18n/activities'),
    ...list('content/i18n/careers'),
    ...list('content/i18n/books'),
    ...list('content/i18n/catalog-lessons'),
    ...list('content/i18n/course'),
  ].filter((f) => existsSync(join(root, f)) && fileArea(f)?.lang === lang);
}

// ---- JSON pointers (RFC 6901) ----
const esc = (k: string) => k.replace(/~/g, '~0').replace(/\//g, '~1');
const unesc = (k: string) => k.replace(/~1/g, '/').replace(/~0/g, '~');
export const pointerParts = (ptr: string) => (ptr === '' ? [] : ptr.split('/').slice(1).map(unesc));
export const toPointer = (parts: (string | number)[]) => parts.map((p) => '/' + esc(String(p))).join('');

/** Every string leaf of a JSON value with its pointer. */
export function leaves(v: unknown, parts: (string | number)[] = [], out: [string, string][] = []): [string, string][] {
  if (typeof v === 'string') out.push([toPointer(parts), v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, [...parts, i], out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, [...parts, k], out);
  return out;
}

export function getAt(doc: unknown, parts: string[]): unknown {
  let cur: any = doc;
  for (const p of parts) {
    if (cur === null || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, p)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function setAt(doc: unknown, parts: string[], value: string) {
  const parent: any = getAt(doc, parts.slice(0, -1));
  parent[parts[parts.length - 1]] = value;
}

// ---- English sources ----
export interface Sources {
  en: Record<string, string>;
  items: Map<string, ContentItem>;
  stepTitles: Map<string, string>;
  /** Round 16: the English key words, mistakes and things to say of every step. */
  stepFields: Map<string, Record<string, string[]>>;
  /** Round 16: the English skill tree names, tree id -> { title, nodes }. */
  trees: Map<string, { title: string; nodes: Map<string, string> }>;
  /** Round 17: the English idea and how to teach it of every step. */
  stepTeach: Map<string, Record<string, string>>;
  /** Round 18: the careers by id, and the family, subject and interest words. */
  careers: Map<string, Career>;
  careerWords: Record<string, Set<string>>;
  /** Round 19: the books by id, and the genre words. */
  books: Map<string, Book>;
  genres: Set<string>;
  /** Round 24: the class books by key (<subject>-<band>). */
  courseBooks: Map<string, CourseBook>;
}

export function loadSources(root: string): Sources {
  const src = readSources(root);
  return {
    en: JSON.parse(readFileSync(join(root, 'src', 'i18n', 'locales', 'en.json'), 'utf8')),
    items: new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i])),
    stepTitles: new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, s.title] as [string, string]))),
    stepFields: new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, { words: s.words, mistakes: s.mistakes, say: s.say }] as [string, Record<string, string[]>]))),
    trees: treeTexts(src),
    stepTeach: new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, { idea: s.idea, teach: s.teach }] as [string, Record<string, string>]))),
    ...careerSources(root),
    ...bookSources(root),
    courseBooks: readCourseBooks(root),
  };
}

function bookSources(root: string): Pick<Sources, 'books' | 'genres'> {
  const books = readBooks(root);
  return { books: new Map(books.map((b) => [b.id, b])), genres: new Set(bookGenres(books)) };
}

function careerSources(root: string): Pick<Sources, 'careers' | 'careerWords'> {
  const careers = readCareers(root);
  const w = careerWords(careers);
  return { careers: new Map(careers.map((c) => [c.id, c])), careerWords: { families: new Set(w.families), subjects: new Set(w.subjects), interests: new Set(w.interests) } };
}

/**
 * Round 24 (D-170): the English of a class-book text: /intro of the file's book, or
 * /chapters/<id>/<path> in the chapter's skeleton (contents, lessons, test).
 */
export function courseEnglishFor(s: Sources, file: string, ptr: string): string | undefined {
  const key = file.replace(/\\/g, '/').match(/(?:hi|gu)-([a-z]+-\d+-\d+)\.json$/)?.[1];
  const book = key ? s.courseBooks.get(key) : undefined;
  if (!book) return undefined;
  const parts = pointerParts(ptr);
  if (parts.length === 1 && parts[0] === 'intro') return book.intro;
  if (parts[0] !== 'chapters' || parts.length < 3) return undefined;
  const ch = book.chapters.find((c) => c.id === parts[1]);
  const v = ch ? getAt(courseChapterSkeleton(ch), parts.slice(2)) : undefined;
  return typeof v === 'string' ? v : undefined;
}

/** The English of a text in a translation file (any area). */
export function englishOf(s: Sources, file: string, area: Area, ptr: string): string | undefined {
  return area === 'class-book' ? courseEnglishFor(s, file, ptr) : englishFor(s, area, ptr);
}

/** The English text a translated text at `ptr` of a file of `area` stands for, or undefined. */
export function englishFor(s: Sources, area: Area, ptr: string): string | undefined {
  const parts = pointerParts(ptr);
  if (area === 'ui') return parts.length === 1 ? s.en[parts[0]] : undefined;
  if (area === 'steps') {
    if (parts[0] !== 'steps') return undefined;
    if (parts.length === 2) return s.stepTitles.get(parts[1]);
    // Round 16 (D-139): /steps/<id>/<words|mistakes|say>/<n>.
    if (parts.length === 4 && /^\d+$/.test(parts[3])) return s.stepFields.get(parts[1])?.[parts[2]]?.[Number(parts[3])];
    // Round 17 (D-141): /steps/<id>/idea and /steps/<id>/teach.
    if (parts.length === 3 && (parts[2] === 'idea' || parts[2] === 'teach')) return s.stepTeach.get(parts[1])?.[parts[2]];
    return undefined;
  }
  if (area === 'careers') {
    // Round 18 (D-147): /careers/<id>/<field>[/<n>], or /<families|subjects|interests>/<word> (the word is its own English).
    if (parts[0] === 'careers' && parts.length >= 3) {
      const c = s.careers.get(parts[1]);
      const v = c ? getAt(careerSkeleton(c), parts.slice(2)) : undefined;
      return typeof v === 'string' ? v : undefined;
    }
    return parts.length === 2 && s.careerWords[parts[0]]?.has(parts[1]) ? parts[1] : undefined;
  }
  if (area === 'books') {
    // Round 19 (D-151): /books/<id>/<why|contentNotes>, or /genres/<word> (the word is its own English).
    if (parts[0] === 'books' && parts.length === 3) {
      const b = s.books.get(parts[1]);
      const v = b ? getAt(bookSkeleton(b), parts.slice(2)) : undefined;
      return typeof v === 'string' ? v : undefined;
    }
    return parts.length === 2 && parts[0] === 'genres' && s.genres.has(parts[1]) ? parts[1] : undefined;
  }
  if (area === 'titles' && parts[0] === 'trees') {
    // Round 16 (D-138): /trees/<tree>/title and /trees/<tree>/nodes/<node>.
    const tree = s.trees.get(parts[1]);
    if (parts.length === 3 && parts[2] === 'title') return tree?.title;
    if (parts.length === 4 && parts[2] === 'nodes') return tree?.nodes.get(parts[3]);
    return undefined;
  }
  if (parts[0] !== 'items' || parts.length < 3) return undefined;
  const item = s.items.get(parts[1]);
  if (!item) return undefined;
  const rest = parts.slice(2);
  if (area === 'titles') return rest.length === 1 && (rest[0] === 'title' || rest[0] === 'summary') ? (item[rest[0]] as string | undefined) : undefined;
  const sk = area === 'practice' ? practiceSkeleton(item) : area === 'activities' || area === 'country-lessons' ? activitySkeleton(item) : lessonSkeleton(item);
  const v = getAt(sk, rest);
  return typeof v === 'string' ? v : undefined;
}

/** Item and a readable field name for a row (array positions counted from 1). */
function itemField(area: Area, ptr: string): [string, string] {
  const parts = pointerParts(ptr);
  if (area === 'ui') return [parts[0], ''];
  if (area === 'careers' && parts[0] !== 'careers') return [parts[0], parts[1]];
  if (area === 'books' && parts[0] !== 'books') return [parts[0], parts[1]];
  if (area === 'class-book' && parts[0] === 'intro') return ['intro', ''];
  const rest = parts.slice(2).map((p) => (/^\d+$/.test(p) ? String(Number(p) + 1) : p));
  return [parts[1], rest.join(' ')];
}

// ---- CSV (RFC 4180; UTF-8 with a byte-order mark and CRLF so spreadsheets read the script right) ----
export function toCsv(rows: string[][]): string {
  const cell = (s: string) => '"' + s.replace(/"/g, '""') + '"';
  return '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export function parseCsv(text: string): string[][] {
  const t = text.replace(/^﻿/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) {
      if (c === '"') {
        if (t[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
      continue;
    }
    if (c === '"' && cell === '') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ''));
}

// ---- Export ----
export function exportRows(root: string, lang: string, s = loadSources(root)): Record<Area, string[][]> {
  const out = Object.fromEntries(AREAS.map((a) => [a, [] as string[][]])) as Record<Area, string[][]>;
  for (const file of translationFiles(root, lang)) {
    const area = fileArea(file)!.area;
    const doc = JSON.parse(readFileSync(join(root, file), 'utf8'));
    for (const [ptr, text] of leaves(doc)) {
      // Only the translated texts: every screen string, the step titles, and the items (never `language` or a file `note`).
      if (area === 'class-book' ? ptr === '/language' || ptr === '/book' : area === 'careers' || area === 'books' ? ptr === '/language' : area !== 'ui' && !ptr.startsWith(area === 'steps' ? '/steps/' : '/items/') && !(area === 'titles' && ptr.startsWith('/trees/'))) continue;
      const english = englishOf(s, file, area, ptr);
      if (english === undefined) throw new Error(`${file} ${ptr}: no English text for it (run npm run validate)`);
      const [item, field] = itemField(area, ptr);
      out[area].push([area, item, field, english, text, '', file, ptr]);
    }
  }
  return out;
}

export function exportCsv(root: string, lang: string, outDir: string): Record<Area, number> {
  mkdirSync(outDir, { recursive: true });
  const rows = exportRows(root, lang);
  const counts = {} as Record<Area, number>;
  for (const area of AREAS) {
    writeFileSync(join(outDir, `${lang}-${area}.csv`), toCsv([CSV_HEADER, ...rows[area]]));
    counts[area] = rows[area].length;
  }
  return counts;
}

// ---- Import ----
const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).sort().join(' ');
const hasWords = (s: string) => /\p{L}{2,}/u.test(s.replace(/\{\w+\}/g, '').replace(/\b\d+[a-z]{1,3}\b/g, ''));

/** The screen-string rules of the locale test: every key, no extra keys, the same placeholders, mostly translated. */
export function checkUiLocale(en: Record<string, string>, loc: Record<string, string>, file = 'ui'): string[] {
  const errors: string[] = [];
  const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const k of Object.keys(en)) {
    if (typeof loc[k] !== 'string' || !loc[k].trim()) errors.push(`${file} ${k}: text required`);
    else if (vars(en[k]) !== vars(loc[k])) errors.push(`${file} ${k}: must keep the placeholders of the English`);
  }
  for (const k of Object.keys(loc)) if (!(k in en)) errors.push(`${file} ${k}: not a key of en.json`);
  const same = Object.keys(en).filter((k) => loc[k] === en[k] && /[a-z]{3}/i.test(en[k]));
  if (same.length / Object.keys(en).length >= 0.05) errors.push(`${file}: too many texts left in English (${same.length})`);
  return errors;
}

export interface ImportResult {
  changed: Map<string, unknown>;
  applied: number;
  unchanged: number;
  skipped: string[];
  errors: string[];
}

/** Applies corrected rows in memory and checks every changed text; writes nothing. */
export function importRows(root: string, table: string[][], s = loadSources(root)): ImportResult {
  const res: ImportResult = { changed: new Map(), applied: 0, unchanged: 0, skipped: [], errors: [] };
  const [header, ...rows] = table;
  const col = (name: string) => (header ?? []).indexOf(name);
  const [cFile, cPath, cEn, cTr] = ['file', 'path', 'english', 'translation'].map(col);
  if ([cFile, cPath, cEn, cTr].some((c) => c < 0)) {
    res.errors.push(`the CSV needs the columns ${CSV_HEADER.join(', ')} (export it again with scripts/i18n-review.ts)`);
    return res;
  }
  const docs = new Map<string, unknown>();
  const seen = new Map<string, string>();
  const touchedItems = new Map<string, Set<string>>();
  rows.forEach((r, n) => {
    const line = `row ${n + 2}`;
    const file = (r[cFile] ?? '').trim().replace(/\\/g, '/');
    const ptr = (r[cPath] ?? '').trim();
    const english = (r[cEn] ?? '').replace(/\r\n/g, '\n');
    const text = (r[cTr] ?? '').replace(/\r\n/g, '\n').trim();
    const fa = fileArea(file);
    if (!fa || !existsSync(join(root, file))) return void res.errors.push(`${line}: ${file || '(no file)'} is not a translation file`);
    if (!docs.has(file)) docs.set(file, JSON.parse(readFileSync(join(root, file), 'utf8')));
    const doc = docs.get(file);
    const parts = pointerParts(ptr);
    const old = ptr === '/language' ? undefined : getAt(doc, parts);
    if (typeof old !== 'string') return void res.errors.push(`${line}: ${file} ${ptr} is not a text of that file`);
    const key = `${file}#${ptr}`;
    if (seen.has(key) && seen.get(key) !== text) return void res.errors.push(`${line}: ${file} ${ptr} appears twice with different translations`);
    seen.set(key, text);
    const current = englishOf(s, file, fa.area, ptr);
    if (current === undefined) return void res.errors.push(`${line}: ${file} ${ptr} has no English text`);
    if (current !== english) return void res.skipped.push(`${line}: ${file} ${ptr}: the English changed since the export (export again for this text)`);
    if (!text || text === old) return void res.unchanged++;
    // Checks on the one text (all areas): tokens kept, numbers kept, translated into the script.
    const where = `${line}: ${file} ${ptr}`;
    if (tokens(text) !== tokens(current)) return void res.errors.push(`${where}: must keep the tokens of the English (${tokens(current) || 'none'})`);
    if (nums(old) === nums(current) && nums(text) !== nums(current)) return void res.errors.push(`${where}: must keep the numbers of the English (${nums(current) || 'none'})`);
    if (fa.area !== 'ui' && hasWords(current) && (text === current || !LESSON_SCRIPTS[fa.lang].test(text))) return void res.errors.push(`${where}: must be written in the ${fa.lang === 'hi' ? 'Devanagari' : 'Gujarati'} script`);
    setAt(doc, parts, text);
    res.changed.set(file, doc);
    res.applied++;
    if (fa.area === 'lessons' || fa.area === 'practice' || fa.area === 'activities' || fa.area === 'country-lessons' || (fa.area === 'careers' && parts[0] === 'careers') || (fa.area === 'books' && parts[0] === 'books') || (fa.area === 'class-book' && parts[0] === 'chapters')) {
      if (!touchedItems.has(file)) touchedItems.set(file, new Set());
      touchedItems.get(file)!.add(parts[1]);
    }
  });
  // Whole-text checks with the validator's own functions on everything a correction touched.
  for (const [file, doc] of res.changed) {
    const fa = fileArea(file)!;
    if (fa.area === 'ui') res.errors.push(...checkUiLocale(s.en, doc as Record<string, string>, file));
    for (const id of touchedItems.get(file) ?? []) {
      const errs: string[] = [];
      if (fa.area === 'careers') {
        checkActivityTranslation(careerSkeleton(s.careers.get(id)!), (doc as any).careers[id], id, LESSON_SCRIPTS[fa.lang], errs);
        res.errors.push(...errs.map((e) => `${file} ${e}`));
        continue;
      }
      if (fa.area === 'books') {
        checkActivityTranslation(bookSkeleton(s.books.get(id)!), (doc as any).books[id], id, LESSON_SCRIPTS[fa.lang], errs);
        res.errors.push(...errs.map((e) => `${file} ${e}`));
        continue;
      }
      if (fa.area === 'class-book') {
        const key = file.match(/(?:hi|gu)-([a-z]+-\d+-\d+)\.json$/)![1];
        const ch = s.courseBooks.get(key)!.chapters.find((c) => c.id === id)!;
        checkChapterTranslation(ch, (doc as any).chapters[id], id, fa.lang, errs);
        res.errors.push(...errs.map((e) => `${file} ${e}`));
        continue;
      }
      const item = s.items.get(id)!;
      if (fa.area === 'activities' || fa.area === 'country-lessons') checkActivityTranslation(activitySkeleton(item), (doc as any).items[id], id, LESSON_SCRIPTS[fa.lang], errs);
      else checkLessonTranslation(fa.area === 'practice' ? practiceSkeleton(item) : lessonSkeleton(item), (doc as any).items[id], id, LESSON_SCRIPTS[fa.lang], errs);
      res.errors.push(...errs.map((e) => `${file} ${e}`));
    }
  }
  return res;
}

const fmt = (doc: unknown) => JSON.stringify(doc, null, 2) + '\n';

if (process.argv[1]?.endsWith('i18n-review.ts')) {
  const root = join(__dirname, '..');
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'export' && (REVIEW_LANGS as readonly string[]).includes(arg)) {
    const outDir = process.argv[4] ?? join(root, 'i18n-review');
    const counts = exportCsv(root, arg, outDir);
    for (const a of AREAS) console.log(`${join(outDir, `${arg}-${a}.csv`)}: ${counts[a]} texts`);
  } else if (cmd === 'import' && arg) {
    const dry = process.argv.includes('--dry-run');
    const res = importRows(root, parseCsv(readFileSync(arg, 'utf8')));
    for (const x of res.skipped) console.log('skipped', x);
    if (res.errors.length) {
      console.error(res.errors.slice(0, 100).join('\n'));
      console.error(`${res.errors.length} error(s): nothing was written. Fix the rows above and import again.`);
      process.exit(1);
    }
    console.log(`${res.applied} text(s) to change in ${res.changed.size} file(s), ${res.unchanged} unchanged, ${res.skipped.length} skipped`);
    if (dry || !res.changed.size) {
      console.log(dry ? 'dry run: nothing written' : 'nothing to write');
      process.exit(0);
    }
    const before = new Map([...res.changed.keys()].map((f) => [f, readFileSync(join(root, f))]));
    for (const [f, doc] of res.changed) writeFileSync(join(root, f), fmt(doc));
    // The whole content validator, and the screen-string rules, on the files as written.
    const errors = validateAll(root).errors;
    const s = loadSources(root);
    for (const f of res.changed.keys()) if (fileArea(f)!.area === 'ui') errors.push(...checkUiLocale(s.en, JSON.parse(readFileSync(join(root, f), 'utf8')), f));
    if (errors.length) {
      for (const [f, raw] of before) writeFileSync(join(root, f), raw);
      console.error(errors.slice(0, 100).join('\n'));
      console.error(`${errors.length} error(s) from the validator: the old files were put back.`);
      process.exit(1);
    }
    console.log('written and validated:', [...res.changed.keys()].join(', '));
  } else {
    console.error('usage: npx tsx scripts/i18n-review.ts export <hi|gu> [outDir]\n       npx tsx scripts/i18n-review.ts import <file.csv> [--dry-run]');
    process.exit(2);
  }
}
