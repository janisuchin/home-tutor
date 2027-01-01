/**
 * Hindi and Gujarati lesson steps and checks (round 5, goal 6; D-080). The translatable parts of an
 * item: its steps, hook text and check (questions, options, kind explanations); for a LEARN IT
 * lesson, both framings and the other explanation. A translation file mirrors that shape and is laid
 * over the English item (see src/i18n/lessons.ts); numbers such as the answer index never change.
 *
 * Run: npx tsx scripts/lesson-i18n.ts skeleton <count>   prints the English skeleton of the top items
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources } from './content-source';
import { topItems } from './top-items';

const q = (c: { question: string; options: string[]; explain: string }) => ({ question: c.question, options: c.options, explain: c.explain });

/** Round 48 (D-274): the things you need at home, of a LEARN IT lesson and of every other core item. */
export const things = (item: ContentItem) => (item.homeObjects?.length ? { homeObjects: item.homeObjects } : {});

/**
 * Round 50 (D-282): the safety line, the three versions, the substitutions and the notes for the adult of a hands-on item,
 * so that a missing one is a build error. The same parts for a lesson, a practice item and an activity.
 */
export function practicalParts(item: ContentItem): Record<string, unknown> {
  const sk: Record<string, unknown> = {};
  if (item.safety) sk.safety = { hazards: item.safety.hazards, notes: item.safety.notes };
  if (item.versions)
    sk.versions = Object.fromEntries(Object.entries(item.versions).map(([k, v]) => [k, { cost: v.cost, materials: v.materials, description: v.description }]));
  if (item.substitutions?.length) sk.substitutions = item.substitutions.map((s) => ({ instead: s.instead, use: s.use }));
  if (item.adultNote) sk.adultNote = item.adultNote;
  if (item.certificationNote) sk.certificationNote = item.certificationNote;
  return sk;
}

/** The English translatable parts of an item, in the shape a translation must have. */
export function lessonSkeleton(item: ContentItem): Record<string, unknown> {
  if (item.learn) {
    const f = (x: NonNullable<ContentItem['learn']>['young']) => ({
      title: x.title,
      summary: x.summary,
      why: x.why,
      see: x.see,
      draw: x.draw,
      write: x.write,
      example: { problem: x.example.problem, steps: x.example.steps, answer: x.example.answer },
      together: q(x.together),
      alone: x.alone.map(q),
      check: x.check.map(q),
    });
    // Round 47 (D-269): the note for the adult too, so that a missing one is a build error.
    return { learn: { young: f(item.learn.young), older: f(item.learn.older), another: item.learn.another }, ...practicalParts(item), ...things(item) };
  }
  return { steps: item.steps, ...(item.hook ? { hook: { text: item.hook.text } } : {}), ...(item.check?.length ? { check: item.check.map(q) } : {}), ...practicalParts(item), ...things(item) };
}

// Round 8: algebraic terms such as 9xy or 4p are maths, not words to translate.
const hasWords = (s: string) => /\p{L}{2,}/u.test(s.replace(/\{\w+\}/g, '').replace(/\b\d+[a-z]{1,3}\b/g, ''));
const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

/** Errors of a translation laid over the English skeleton: same shape, every text translated, tokens kept. */
export function checkLessonTranslation(en: unknown, tr: unknown, path: string, script: RegExp, errors: string[]): void {
  if (typeof en === 'string') {
    if (typeof tr !== 'string' || !tr.trim()) errors.push(`${path}: text required`);
    else if (tokens(tr) !== tokens(en)) errors.push(`${path}: must keep the tokens of the English`);
    else if (hasWords(en) && (tr === en || !script.test(tr))) errors.push(`${path}: not translated`);
    return;
  }
  if (Array.isArray(en)) {
    if (!Array.isArray(tr) || tr.length !== en.length) errors.push(`${path}: needs ${en.length} entries`);
    else en.forEach((x, i) => checkLessonTranslation(x, tr[i], `${path}[${i}]`, script, errors));
    return;
  }
  if (en && typeof en === 'object') {
    if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return void errors.push(`${path}: object required`);
    for (const k of Object.keys(tr)) if (!(k in en)) errors.push(`${path}.${k}: not a translatable field`);
    // Round 44 (D-258): a field left out was shown in English without a word; the 108 example answers of the Hindi maths and geography lessons were found that way.
    for (const [k, v] of Object.entries(en))
      if (k in (tr as object)) checkLessonTranslation(v, (tr as any)[k], `${path}.${k}`, script, errors);
      else if (v !== undefined) errors.push(`${path}.${k}: missing, so the English would show`);
  }
}

export const LESSON_SCRIPTS: Record<string, RegExp> = { hi: /[\u0900-\u097F]/, gu: /[\u0A80-\u0AFF]/ };
/** Round 6: the foundations files a lesson chunk may be named after (content/i18n/lessons/<lang>-<file>.json). */
export const LESSON_CHUNKS = ['mathematics', 'mathematics-2', 'science', 'reading', 'writing', 'history', 'geography'];
/**
 * Round 7 (D-093): the 9-11 LEARN IT lessons live in their own chunk per subject,
 * content/i18n/lessons/<lang>-<file>-911.json, so no chunk grows past the 60 KB budget.
 */
export const LESSON_CHUNKS_911 = ['mathematics-2', 'science', 'reading', 'writing', 'history', 'geography'].map((f) => `${f}-911`);
/**
 * Round 8 (D-100): the 12-14 LEARN IT lessons in their own chunk per subject,
 * content/i18n/lessons/<lang>-<file>-1214.json (the teen maths steps live in foundations/mathematics-3.json).
 */
export const LESSON_CHUNKS_1214 = ['mathematics-3', 'science', 'reading', 'writing', 'history', 'geography'].map((f) => `${f}-1214`);
/**
 * Round 9 (D-106): the 15-17 LEARN IT lessons in their own chunk per subject,
 * content/i18n/lessons/<lang>-<file>-1517.json (teen maths again in mathematics-3).
 */
export const LESSON_CHUNKS_1517 = ['mathematics-3', 'science', 'reading', 'writing', 'history', 'geography'].map((f) => `${f}-1517`);
/** The band a chunk may hold, by its suffix (undefined: the 3-5 and 6-8 base chunks). */
export const chunkBand = (chunk: string) =>
  chunk.endsWith('-911') ? '9-11' : chunk.endsWith('-1214') ? '12-14' : chunk.endsWith('-1517') ? '15-17' : undefined;
/** The foundations file a chunk name belongs to. */
export const chunkFile = (chunk: string) => chunk.replace(/-(911|1214|1517)$/, '');

/** LEARN IT lesson ids per foundations file, read straight from content/curriculum/foundations. */
export function foundationFileIds(root: string): Map<string, string[]> {
  const dir = join(root, 'content', 'curriculum', 'foundations');
  const out = new Map<string, string[]>();
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')))
    out.set(f.replace(/\.json$/, ''), (JSON.parse(readFileSync(join(dir, f), 'utf8')).lessons ?? []).map((l: { id: string }) => l.id));
  return out;
}

/** LEARN IT lesson ids whose step is in the 3-5 or 6-8 band (round 6 goal 3: all of these translated). */
export function foundationIdsYoung(src: ReturnType<typeof readSources>): string[] {
  const out: string[] = [];
  for (const ladder of src.ladders) {
    const band = new Map(ladder.steps.map((s) => [s.id, s.band]));
    for (const l of src.foundations.get(ladder.subject) ?? []) if (['3-5', '6-8'].includes(band.get(l.step) ?? '')) out.push(l.id);
  }
  return out;
}

/** Errors in the lesson chunks of one language; fills `done` with the lesson ids they translate. */
export function checkLessonChunks(root: string, lang: string, allById: Map<string, ContentItem>, done: Set<string>, onlyFile?: string): string[] {
  const errors: string[] = [];
  const byFile = foundationFileIds(root);
  const seen = new Map<string, string>();
  for (const chunk of [...LESSON_CHUNKS, ...LESSON_CHUNKS_911, ...LESSON_CHUNKS_1214, ...LESSON_CHUNKS_1517]) {
    const name = `content/i18n/lessons/${lang}-${chunk}.json`;
    if (onlyFile && !name.endsWith(onlyFile)) continue;
    const f = join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing (src/i18n/lessons.ts imports it)`);
      continue;
    }
    let data: { language: string; items: Record<string, unknown> };
    try {
      data = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
    const allowed = new Set(byFile.get(chunkFile(chunk)) ?? []);
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      const it = allById.get(id);
      if (!allowed.has(id) || !it?.learn) {
        errors.push(`${name}: ${id} is not a LEARN IT lesson of foundations/${chunkFile(chunk)}.json`);
        continue;
      }
      const errs: string[] = [];
      if (seen.has(id)) errs.push(`${id} is translated in ${seen.get(id)} too: keep one copy (D-257)`);
      seen.set(id, name);
      checkLessonTranslation(lessonSkeleton(it), tr, id, LESSON_SCRIPTS[lang], errs);
      // A chunk translates the whole lesson: both framings and the other explanation.
      for (const k of ['young', 'older', 'another']) if (!(tr as any)?.learn || !(k in (tr as any).learn)) errs.push(`${id}: learn.${k} missing`);
      errors.push(...errs.map((x) => `${name} ${x}`));
      done.add(id);
    }
  }
  return errors;
}

if (process.argv[1]?.endsWith('lesson-i18n.ts') && process.argv[2] === 'check') {
  // npx tsx scripts/lesson-i18n.ts check <lang> [file]   checks the round-6 lesson chunks
  const root = join(__dirname, '..');
  const allById = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const done = new Set<string>();
  const errs = checkLessonChunks(root, process.argv[3] ?? 'hi', allById, done, process.argv[4]);
  console.log(`${done.size} lessons translated`);
  if (errs.length) {
    console.error(errs.slice(0, 80).join('\n'));
    console.error(`${errs.length} error(s)`);
    process.exit(1);
  }
  console.log('ok');
}

if (process.argv[1]?.endsWith('lesson-i18n.ts') && process.argv[2] === 'young') {
  // npx tsx scripts/lesson-i18n.ts young <outDir>   writes the English skeletons still to translate, per foundations file
  const root = join(__dirname, '..');
  const src = readSources(root);
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const young = new Set(foundationIdsYoung(src));
  const { writeFileSync, mkdirSync } = require('node:fs') as typeof import('node:fs');
  const out = process.argv[3];
  mkdirSync(out, { recursive: true });
  for (const [file, ids] of foundationFileIds(root)) {
    for (const lang of ['hi', 'gu']) {
      const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', `${lang}-lessons.json`), 'utf8')).items ?? {};
      const todo = ids.filter((id) => young.has(id) && !(id in top));
      writeFileSync(join(out, `${lang}-${file}.en.json`), JSON.stringify(Object.fromEntries(todo.map((id) => [id, lessonSkeleton(items.get(id)!)])), null, 2) + '\n');
      console.log(lang, file, todo.length);
    }
  }
}

if (process.argv[1]?.endsWith('lesson-i18n.ts') && process.argv[2] === 'skeleton') {
  const root = join(__dirname, '..');
  const items = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const ids = topItems(root, Number(process.argv[3] ?? 30));
  console.log(JSON.stringify(Object.fromEntries(ids.map((id) => [id, lessonSkeleton(items.get(id)!)])), null, 2));
}

/** LEARN IT lesson ids whose step is in one of the given bands. */
export function foundationIdsInBands(src: ReturnType<typeof readSources>, bands: string[]): string[] {
  const out: string[] = [];
  for (const ladder of src.ladders) {
    const band = new Map(ladder.steps.map((s) => [s.id, s.band]));
    for (const l of src.foundations.get(ladder.subject) ?? []) if (bands.includes(band.get(l.step) ?? '')) out.push(l.id);
  }
  return out;
}

if (process.argv[1]?.endsWith('lesson-i18n.ts') && process.argv[2] === 'band') {
  // npx tsx scripts/lesson-i18n.ts band <band> <outDir>   writes the English skeletons of one band's LEARN IT lessons, per foundations file
  const root = join(__dirname, '..');
  const src = readSources(root);
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const want = new Set(foundationIdsInBands(src, [process.argv[3]]));
  const { writeFileSync, mkdirSync } = require('node:fs') as typeof import('node:fs');
  const out = process.argv[4];
  mkdirSync(out, { recursive: true });
  for (const [file, ids] of foundationFileIds(root)) {
    const todo = ids.filter((id) => want.has(id));
    if (!todo.length) continue;
    writeFileSync(join(out, `${file}.en.json`), JSON.stringify(Object.fromEntries(todo.map((id) => [id, lessonSkeleton(items.get(id)!)])), null, 2) + '\n');
    console.log(file, todo.length);
  }
}
