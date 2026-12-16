/**
 * Builds the offline content packs:
 *  - public/content/catalog.json      light index used by the what-next engine (loaded at start)
 *  - public/content/areas/<area>.json full packs, fetched on demand and cached by the service worker
 *  - public/content/{emergency-numbers,careers}.json and languages/<code>.json
 *  - src/content-generated/index.ts   the same data bundled for native builds (works with no network)
 *  - src/content-generated/search/    the explore search index per language and group (D-135)
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { AREA_IDS, type AreaPack } from '../src/core/content-types';
import { readSources } from './content-source';
import { buildCatalog } from '../src/core/catalog';
import { writeSearchIndex } from './search-index';
import { splitBook, splitBookText } from './course-split';
import type { CourseBook } from '../src/core/content-types';
import type { CourseBookText } from '../src/i18n/course-text';

const root = join(__dirname, '..');
const out = join(root, 'public', 'content');
const gen = join(root, 'src', 'content-generated');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'areas'), { recursive: true });
mkdirSync(join(out, 'languages'), { recursive: true });
mkdirSync(join(out, 'course'), { recursive: true });
mkdirSync(gen, { recursive: true });

const src = readSources(root);
if (src.errors.length) throw new Error(src.errors.join('\n'));
const packs: AreaPack[] = src.packs;
// Round 4 (D-060): curriculum items ship as one web chunk per subject, so opening one lesson does
// not download every core lesson. The catalogue records which part holds each item.
const partOf = new Map<string, string>();
for (const [name, items] of src.curriculumItems) for (const i of items) partOf.set(i.id, `core-academics--${name}`);
const hash = createHash('sha256');
for (const p of packs) hash.update(JSON.stringify(p));
if (src.spine) hash.update(JSON.stringify(src.spine));
hash.update(JSON.stringify(src.ladders));
const extras = ['emergency-numbers', 'careers', 'books', 'photos'];
for (const e of extras) hash.update(readFileSync(join(root, 'content', `${e}.json`), 'utf8'));
const langFiles = readdirSync(join(root, 'content', 'languages')).filter((f) => f.endsWith('.json'));
for (const f of langFiles) hash.update(readFileSync(join(root, 'content', 'languages', f), 'utf8'));
// Round 23 (D-166): the class books, one file per subject and age band.
const courseDir = join(root, 'content', 'course');
const courseFiles = readdirSync(courseDir).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'));
for (const f of courseFiles) hash.update(readFileSync(join(courseDir, f), 'utf8'));
// Round 24 (D-170): the class books in Hindi and Gujarati (content/i18n/course/<lang>-<subject>-<band>.json),
// laid over the English book by the app; served as public/content/course/<lang>/<subject>-<band>.json.
const courseTextDir = join(root, 'content', 'i18n', 'course');
const courseTextFiles = existsSync(courseTextDir) ? readdirSync(courseTextDir).filter((f) => /^(hi|gu)-[a-z]+-\d+-\d+\.json$/.test(f)).sort() : [];
for (const f of courseTextFiles) hash.update(readFileSync(join(courseTextDir, f), 'utf8'));
const version = hash.digest('hex').slice(0, 12);

const catalog = buildCatalog(packs, version, partOf, src.ladders);
writeFileSync(join(out, 'catalog.json'), JSON.stringify(catalog));
const parts = new Map<string, AreaPack>();
for (const p of packs) {
  const own = p.items.filter((i) => !partOf.has(i.id));
  writeFileSync(join(out, 'areas', `${p.area}.json`), JSON.stringify({ ...p, items: own }));
  for (const i of p.items) {
    const part = partOf.get(i.id);
    if (!part) continue;
    if (!parts.has(part)) parts.set(part, { ...p, skillTrees: [], competencies: [], pathways: [], items: [] });
    parts.get(part)!.items.push(i);
  }
}
for (const [name, p] of parts) writeFileSync(join(out, 'areas', `${name}.json`), JSON.stringify(p));
if (src.spine) writeFileSync(join(out, 'spine.json'), JSON.stringify(src.spine));
writeFileSync(join(out, 'ladders.json'), JSON.stringify(src.ladders));
for (const e of extras) writeFileSync(join(out, `${e}.json`), JSON.stringify(JSON.parse(readFileSync(join(root, 'content', `${e}.json`), 'utf8'))));
for (const f of langFiles)
  writeFileSync(join(out, 'languages', f), JSON.stringify(JSON.parse(readFileSync(join(root, 'content', 'languages', f), 'utf8'))));

// Round 25 (D-174): every book is served split: its contents (outlines for the written chapters) and one
// part per written chapter, in English and, for chapters translated in full, in Hindi and Gujarati
// (scripts/course-split.ts). The whole course folder is written afresh, so no stale part is left.
rmSync(join(out, 'course'), { recursive: true, force: true });
mkdirSync(join(out, 'course'), { recursive: true });
const courseBooks = new Map<string, CourseBook>();
const coursePartKeys: string[] = [];
for (const f of courseFiles) {
  const key = f.replace(/\.json$/, '');
  const book = JSON.parse(readFileSync(join(courseDir, f), 'utf8')) as CourseBook;
  courseBooks.set(key, book);
  const split = splitBook(book);
  writeFileSync(join(out, 'course', f), JSON.stringify(split.contents));
  if (split.parts.length) mkdirSync(join(out, 'course', key), { recursive: true });
  for (const part of split.parts) {
    writeFileSync(join(out, 'course', key, `${part.id}.json`), JSON.stringify(part));
    coursePartKeys.push(`${key}/${part.id}`);
  }
}
const courseTextKeys: string[] = [];
const courseTextPartKeys: string[] = [];
for (const f of courseTextFiles) {
  const [, lang, key] = f.match(/^(hi|gu)-(.+)\.json$/)!;
  const text = JSON.parse(readFileSync(join(courseTextDir, f), 'utf8')) as CourseBookText;
  const book = courseBooks.get(key);
  const split = book ? splitBookText(text, book) : { contents: text, parts: {} };
  mkdirSync(join(out, 'course', lang), { recursive: true });
  writeFileSync(join(out, 'course', lang, `${key}.json`), JSON.stringify(split.contents));
  courseTextKeys.push(`${lang}/${key}`);
  const ids = Object.keys(split.parts);
  if (ids.length) mkdirSync(join(out, 'course', lang, key), { recursive: true });
  for (const id of ids) {
    writeFileSync(join(out, 'course', lang, key, `${id}.json`), JSON.stringify(split.parts[id]));
    courseTextPartKeys.push(`${lang}/${key}/${id}`);
  }
}

const langCodes = langFiles.map((f) => f.replace(/\.json$/, ''));
const lines = [
  '// Generated by scripts/build-content.ts. Do not edit.',
  `export const version = ${JSON.stringify(version)};`,
  `export const catalog = require('../../public/content/catalog.json');`,
  'export const packs: Record<string, any> = {',
  ...AREA_IDS.map((a) => `  ${JSON.stringify(a)}: require('../../public/content/areas/${a}.json'),`),
  ...[...parts.keys()].map((a) => `  ${JSON.stringify(a)}: require('../../public/content/areas/${a}.json'),`),
  '};',
  `export const spine = require('../../public/content/spine.json');`,
  `export const ladders = require('../../public/content/ladders.json');`,
  `export const emergencyNumbers = require('../../public/content/emergency-numbers.json');`,
  `export const careers = require('../../public/content/careers.json');`,
  `export const books = require('../../public/content/books.json');`,
  `export const photos = require('../../public/content/photos.json');`,
  'export const languages: Record<string, any> = {',
  ...langCodes.map((c) => `  ${JSON.stringify(c)}: require('../../public/content/languages/${c}.json'),`),
  '};',
  'export const course: Record<string, any> = {',
  ...courseFiles.map((f) => `  ${JSON.stringify(f.replace(/\.json$/, ''))}: require('../../public/content/course/${f}'),`),
  '};',
  '// Round 25 (D-174): the parts of the written chapters, keyed <subject>-<band>/<chapter id>.',
  'export const courseParts: Record<string, any> = {',
  ...coursePartKeys.map((k) => `  ${JSON.stringify(k)}: require('../../public/content/course/${k}.json'),`),
  '};',
  '// Round 24 (D-170): the class books in Hindi and Gujarati, keyed <lang>/<subject>-<band>.',
  'export const courseText: Record<string, any> = {',
  ...courseTextKeys.map((k) => `  ${JSON.stringify(k)}: require('../../public/content/course/${k}.json'),`),
  '};',
  '// Round 25 (D-174): the chapters translated in full, keyed <lang>/<subject>-<band>/<chapter id>.',
  'export const courseTextParts: Record<string, any> = {',
  ...courseTextPartKeys.map((k) => `  ${JSON.stringify(k)}: require('../../public/content/course/${k}.json'),`),
  '};',
  '',
];
writeFileSync(join(gen, 'index.ts'), lines.join('\n'));
// Round 15 (D-135): the explore list's search index, one lazy chunk per language and group.
const searchFiles = writeSearchIndex(root, src);
const size = JSON.stringify(catalog).length;
console.log(`content ${version}: ${catalog.items.length} items, catalog ${Math.round(size / 1024)} KB, ${langCodes.length} languages, ${courseFiles.length} class books (${coursePartKeys.length} chapter parts; ${courseTextFiles.length} in Hindi or Gujarati, ${courseTextPartKeys.length} chapter parts), ${searchFiles.length} search files`);
