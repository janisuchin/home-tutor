/**
 * Round 20 (D-155): the full lesson text of the core items that so far had only their titles and
 * summaries in Hindi and Gujarati: the catalogue items (D-131, content/i18n/catalog) and the items whose
 * titles are among the most recommended (content/i18n/<lang>.json) but whose lesson text is in no other
 * translation file (not a LEARN IT lesson, not a top item lesson, not a practice item of a step). Round
 * 20 does history (99 catalogue items and 17 of those, 116 in all). Round 21 (D-158) adds geography (89
 * catalogue items and 18 of those, 107 in all, ids ge-<cc>-) and, in one more chunk per language
 * (<lang>-core.json, D-159), the 19 other core items without a country whose lesson text was in no
 * translation file (science, writing, maths, reading, money and one world geography item), so every
 * core item has its lesson text. The lesson text is the item's steps, hook, checks (questions,
 * options, explanations), adult note and, where an item has them, its safety lines, Basic / Better /
 * Advanced versions and substitutions: the same shape as an activity (scripts/activity-i18n.ts),
 * without the title and summary (they stay in the catalogue chunk).
 *
 * Every one of these items is a country item (one country each: AE, GB, IN, PK or US), and a family
 * sees only its own country and heritage country, so the chunks are lazy per language, subject and
 * country: content/i18n/catalog-lessons/<lang>-<subject>-<cc>.json, { language, items: { <id>: ... } }.
 * src/i18n/lessons.ts lays them over the English item on the item page; answers, ratings, the correct
 * flags and sources never change. They are translation chunks: never precached.
 *
 * The check: every item of the chunk, the whole skeleton, each text in the language's script when
 * the English has words, the tokens kept and the same numbers (years, dates, counts) in the same order.
 *
 * Run: npx tsx scripts/catalog-lessons-i18n.ts skeleton <outDir>          English skeletons and context
 *      npx tsx scripts/catalog-lessons-i18n.ts check [lang]               checks the chunks
 *      npx tsx scripts/catalog-lessons-i18n.ts check-file <lang> <subject>-<cc> <file>   checks a draft
 *      npx tsx scripts/catalog-lessons-i18n.ts check-file <lang> core <file>             the core chunk
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { activitySkeleton, checkActivityTranslation } from './activity-i18n';
import { catalogChunkName, catalogIds } from './catalog-i18n';
import { coreSubjectOf } from '../src/core/subjects';
import { readSources, type Sources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const CATALOG_LESSON_LANGS = ['hi', 'gu'];
/** The core subjects whose catalogue items have their lesson text (src/i18n/lessons.ts must match). */
export const CATALOG_LESSON_SUBJECTS = ['history', 'geography'];
/** The id prefix of a subject's country items (hi-<cc>-..., ge-<cc>-...): the app picks the chunk from it. */
export const CATALOG_LESSON_PREFIX: Record<string, string> = { history: 'hi', geography: 'ge' };
/** Round 21 (D-159): the chunk of the core items without a country whose lesson text is in no other file. */
export const CORE_LESSON_KEY = 'core';
/** The countries the catalogue items belong to (src/i18n/lessons.ts must match). */
export const CATALOG_LESSON_COUNTRIES = ['AE', 'GB', 'IN', 'PK', 'US'];
export const catalogLessonChunkName = (lang: string, subject: string, cc?: string) =>
  `content/i18n/catalog-lessons/${lang}-${subject}${cc ? `-${cc.toLowerCase()}` : ''}.json`;
/** A chunk key (`<subject>-<cc>` or `core`) and its file. */
const chunkFile = (lang: string, key: string) => {
  const [subject, cc] = key.split('-');
  return catalogLessonChunkName(lang, subject, cc);
};

/**
 * The core item ids per subject whose lesson text no other translation file holds: the catalogue items
 * first (in their order), then the items with a top title but no lesson elsewhere (sorted).
 */
export function catalogLessonIds(root: string, src: Sources = readSources(root)): Map<string, string[]> {
  const cat = catalogIds(root, src);
  const topLessons = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi-lessons.json'), 'utf8')).items ?? {};
  const onLadder = new Set<string>();
  for (const l of src.ladders) for (const s of l.steps) for (const id of [...(s.lessons ?? []), ...(s.practice ?? [])]) onLadder.add(id);
  const out = new Map<string, string[]>();
  for (const subject of CATALOG_LESSON_SUBJECTS) {
    const first = cat.get(subject) ?? [];
    const more = src.packs
      .flatMap((p) => p.items)
      .filter((i) => coreSubjectOf(i) === subject && !i.learn && !onLadder.has(i.id) && !(i.id in topLessons) && !first.includes(i.id))
      .map((i) => i.id)
      .sort();
    out.set(subject, [...first, ...more]);
  }
  return out;
}

/**
 * Round 21 (D-159): the core items (area core-academics, any subject) whose lesson text no other file
 * holds and that are no country item of a subject above: no LEARN IT lesson, on no ladder step, not a
 * top item lesson. In catalogue order (the packs' order). src/i18n/lessons.ts lists the same ids.
 */
export function coreLessonIds(root: string, src: Sources = readSources(root)): string[] {
  const topLessons = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi-lessons.json'), 'utf8')).items ?? {};
  const onLadder = new Set<string>();
  for (const l of src.ladders) for (const s of l.steps) for (const id of [...(s.lessons ?? []), ...(s.practice ?? [])]) onLadder.add(id);
  const countryItem = (i: ContentItem) => {
    const subject = coreSubjectOf(i);
    return !!subject && CATALOG_LESSON_SUBJECTS.includes(subject) && !!i.countries?.length;
  };
  return src.packs
    .flatMap((p) => p.items)
    .filter((i) => i.area === 'core-academics' && !i.learn && !onLadder.has(i.id) && !(i.id in topLessons) && !countryItem(i))
    .map((i) => i.id);
}

/** The items per chunk key (`<subject>-<cc>`, and `core`), and any item that cannot go in a chunk. */
export function catalogLessonItems(root: string, src: Sources = readSources(root)): { chunks: Map<string, ContentItem[]>; problems: string[] } {
  const byId = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const chunks = new Map<string, ContentItem[]>();
  const problems: string[] = [];
  const ids = catalogLessonIds(root, src);
  const core = new Set(coreLessonIds(root, src));
  for (const subject of CATALOG_LESSON_SUBJECTS) {
    for (const cc of CATALOG_LESSON_COUNTRIES) chunks.set(`${subject}-${cc.toLowerCase()}`, []);
    for (const id of ids.get(subject) ?? []) {
      const item = byId.get(id)!;
      // An item without a country (a world geography item) goes in the core chunk below (D-159).
      if (core.has(id)) continue;
      const cc = item.countries?.length === 1 ? item.countries[0] : undefined;
      if (!cc || !CATALOG_LESSON_COUNTRIES.includes(cc)) {
        problems.push(`${id}: a ${subject} catalogue item needs exactly one country of ${CATALOG_LESSON_COUNTRIES.join(', ')} to have its lesson text`);
        continue;
      }
      // The app picks the chunk from the id too (src/i18n/lessons.ts), so the id must say the country.
      const start = `${CATALOG_LESSON_PREFIX[subject]}-${cc.toLowerCase()}-`;
      if (!id.startsWith(start)) problems.push(`${id}: a ${subject} catalogue item of ${cc} must have an id starting ${start}`);
      chunks.get(`${subject}-${cc.toLowerCase()}`)!.push(item);
    }
  }
  chunks.set(CORE_LESSON_KEY, [...core].map((id) => byId.get(id)!));
  return { chunks, problems };
}

/** Errors in one language's catalogue lesson chunks; fills `done` with the ids they translate in full. */
export function checkCatalogLessonChunks(root: string, lang: string, done: Set<string>, src: Sources = readSources(root), only?: { key: string; file: string }): string[] {
  const script = LESSON_SCRIPTS[lang];
  const { chunks, problems } = catalogLessonItems(root, src);
  const errors = [...problems];
  const dir = join(root, 'content', 'i18n', 'catalog-lessons');
  if (!only && existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-([a-z]+)(?:-([a-z]{2}))?\.json$/);
      if (!m) errors.push(`content/i18n/catalog-lessons/${f}: not a catalogue lesson chunk name`);
      else if (m[1] === lang && !chunks.has(m[3] ? `${m[2]}-${m[3]}` : m[2])) errors.push(`content/i18n/catalog-lessons/${f}: no subject and country with catalogue lesson text`);
    }
  for (const [key, items] of chunks) {
    if (only && only.key !== key) continue;
    const [subject, cc] = key.split('-');
    const what = cc ? `${subject} catalogue item of ${cc.toUpperCase()}` : 'core item without a country';
    const name = only ? only.file : chunkFile(lang, key);
    const f = only ? only.file : join(root, name);
    if (!items.length) {
      if (existsSync(f)) errors.push(`${name}: no ${what} needs it`);
      continue;
    }
    if (!existsSync(f)) {
      errors.push(`${name} missing (${items.length} of each ${what} need their lesson text)`);
      continue;
    }
    let data: { language?: string; items?: Record<string, unknown> };
    try {
      data = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
    const byId = new Map(items.map((i) => [i.id, i]));
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      const item = byId.get(id);
      if (!item) {
        errors.push(`${name}: ${id} is not a ${what}`);
        continue;
      }
      const bad = errors.length;
      checkActivityTranslation(activitySkeleton(item), tr, `${name}: ${id}`, script, errors);
      if (errors.length === bad) done.add(id);
    }
    for (const id of byId.keys()) if (!(id in (data.items ?? {}))) errors.push(`${name}: ${id} has no translation`);
  }
  return errors;
}

if (process.argv[1]?.endsWith('catalog-lessons-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const read = (f: string) => (existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), 'utf8')) : {});
    const { chunks, problems } = catalogLessonItems(root, src);
    if (problems.length) throw new Error(problems.join('\n'));
    for (const [key, items] of chunks) {
      if (!items.length) continue;
      writeFileSync(join(out, `catalog-${key}.json`), JSON.stringify({ items: Object.fromEntries(items.map((i) => [i.id, activitySkeleton(i)])) }, null, 2) + '\n');
      for (const lang of CATALOG_LESSON_LANGS) {
        const subjects = [...new Set(items.map((i) => coreSubjectOf(i)).filter(Boolean))] as string[];
        // Titles: the top titles, the subjects' catalogue chunks and (money items) the core-academics area chunk.
        const titles = Object.assign(
          {},
          read(`content/i18n/areas/${lang}-area-core-academics.json`).items ?? {},
          read(`content/i18n/${lang}.json`).items ?? {},
          ...subjects.map((s) => read(catalogChunkName(lang, s)).items ?? {}),
        );
        const ctx = Object.fromEntries(
          items.map((i) => [
            i.id,
            { subject: i.subject, ageBands: i.ageBands, countries: i.countries, title: i.title, summary: i.summary, [`title_${lang}`]: titles[i.id]?.title, [`summary_${lang}`]: titles[i.id]?.summary },
          ]),
        );
        writeFileSync(join(out, `catalog-${key}.context-${lang}.json`), JSON.stringify(ctx, null, 2) + '\n');
      }
      console.log(key, items.length);
    }
  } else if (cmd === 'check-file') {
    const [lang, key, file] = process.argv.slice(3);
    const done = new Set<string>();
    const errs = checkCatalogLessonChunks(root, lang, done, src, { key, file });
    console.log(`${lang} ${key}: ${done.size} items translated in full`);
    if (errs.length) {
      console.error(errs.slice(0, 80).join('\n'));
      process.exit(1);
    }
    console.log('ok');
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : CATALOG_LESSON_LANGS) {
      const done = new Set<string>();
      const errs = checkCatalogLessonChunks(root, lang, done, src);
      console.log(`${lang}: ${done.size} catalogue items with their lesson text`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 80).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
