/**
 * Round 16 (D-138): Hindi and Gujarati titles and one-line summaries for every item outside the six
 * core subjects (life skills, health, first aid, projects, simulations and the other areas) that no
 * other translation file covers, and the names of the skill trees and their nodes.
 *
 * - content/i18n/areas/<lang>-area-<area>.json: { language, items: { <id>: { title, summary } } },
 *   one small lazy chunk per language and area, in the same shape as the catalogue chunks (D-131),
 *   so the review workflow treats them as titles (scripts/i18n-review.ts);
 * - content/i18n/areas/<lang>-trees.json: { language, trees: { <tree id>: { title, nodes: { <node id>: title } } } },
 *   one chunk per language for every skill tree of every area (the skills screen shows them all).
 *
 * An item belongs to an area chunk when it has no core subject (coreSubjectOf) and is not among the
 * most recommended items of content/i18n/<lang>.json. The check: exactly those ids, both fields, the
 * language's script, the tokens of the English and the same numbers in the same order.
 *
 * Run: npx tsx scripts/area-i18n.ts skeleton <outDir>     English skeletons (and context) to translate
 *      npx tsx scripts/area-i18n.ts check [lang]          checks the chunks
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { coreSubjectOf } from '../src/core/subjects';
import { readSources, type Sources } from './content-source';
import { numbersIn } from './catalog-i18n';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const AREA_LANGS = ['hi', 'gu'];
export const areaChunkName = (lang: string, area: string) => `content/i18n/areas/${lang}-area-${area}.json`;
export const treeChunkName = (lang: string) => `content/i18n/areas/${lang}-trees.json`;

const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
const hasWords = (s: string) => /\p{L}{2,}/u.test(s.replace(/\{\w+\}/g, ''));

/** The item ids per area that an area chunk must translate (areas with none are left out). */
export function areaIds(root: string, src: Sources = readSources(root)): Map<string, string[]> {
  const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi.json'), 'utf8')).items ?? {};
  const out = new Map<string, string[]>();
  for (const p of src.packs)
    for (const i of p.items) {
      if (coreSubjectOf(i) || i.id in top) continue;
      if (!out.has(i.area)) out.set(i.area, []);
      out.get(i.area)!.push(i.id);
    }
  for (const ids of out.values()) ids.sort();
  return out;
}

/** One text against its English: required, in the script when the English has words, tokens and numbers kept. */
function checkText(en: string, tr: unknown, where: string, script: RegExp, errors: string[]) {
  if (typeof tr !== 'string' || !tr.trim()) errors.push(`${where} required`);
  else if (hasWords(en) && (tr === en || !script.test(tr))) errors.push(`${where} is not in the script of the language`);
  else if (tokens(tr) !== tokens(en)) errors.push(`${where} must keep the tokens of the English`);
  else if (numbersIn(tr).join(' ') !== numbersIn(en).join(' ')) errors.push(`${where} must keep the numbers of the English in the same order (${numbersIn(en).join(' ') || 'none'})`);
}

/** Errors in one language's area chunks; fills `done` with the item ids they translate. */
export function checkAreaChunks(root: string, lang: string, done: Set<string>, src: Sources = readSources(root)): string[] {
  const errors: string[] = [];
  const items = new Map<string, ContentItem>(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const ids = areaIds(root, src);
  const dir = join(root, 'content', 'i18n', 'areas');
  if (existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-area-([a-z-]+)\.json$/);
      if (m && m[1] === lang && !ids.has(m[2])) errors.push(`content/i18n/areas/${f}: no item of ${m[2]} needs it, remove the file and its loader`);
    }
  for (const [area, list] of ids) {
    const name = areaChunkName(lang, area);
    const f = join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing (${list.length} ${area} items need titles)`);
      continue;
    }
    let data: AreaFile;
    try {
      data = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    errors.push(...checkAreaData(name, lang, area, list, data, items, done));
  }
  return errors;
}

type AreaFile = { language?: string; items?: Record<string, { title?: unknown; summary?: unknown }> };

/** Errors of one area chunk's data (pure: the tests run it on an in-memory copy); fills `done`. */
export function checkAreaData(name: string, lang: string, area: string, list: string[], data: AreaFile, items: Map<string, ContentItem>, done = new Set<string>()): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  const want = new Set(list);
  for (const [id, tr] of Object.entries(data.items ?? {})) {
    if (!want.has(id)) {
      errors.push(`${name}: ${id} does not belong here (not a ${area} item left to translate)`);
      continue;
    }
    const en = items.get(id)!;
    const bad = errors.length;
    for (const field of ['title', 'summary'] as const) {
      const e = en[field];
      if (e === undefined) {
        if (tr?.[field] !== undefined) errors.push(`${name}: ${id}.${field} is not in the English`);
        continue;
      }
      checkText(e, tr?.[field], `${name}: ${id}.${field}`, script, errors);
    }
    for (const k of Object.keys(tr ?? {})) if (k !== 'title' && k !== 'summary') errors.push(`${name}: ${id}.${k} is not a translatable field`);
    if (errors.length === bad) done.add(id);
  }
  for (const id of list) if (!(id in (data.items ?? {}))) errors.push(`${name}: ${id} has no translation`);
  return errors;
}

/** The skill trees of every area: tree id -> { title, nodes: node id -> title }. */
export function treeTexts(src: Sources): Map<string, { title: string; nodes: Map<string, string> }> {
  const out = new Map<string, { title: string; nodes: Map<string, string> }>();
  for (const p of src.packs) for (const t of p.skillTrees) out.set(t.id, { title: t.title, nodes: new Map(t.nodes.map((n) => [n.id, n.title])) });
  return out;
}

/** Errors in one language's tree chunk; fills `done` with `tree` and `tree/node` keys it names. */
export function checkTreeChunk(root: string, lang: string, done: Set<string>, src: Sources = readSources(root)): string[] {
  const errors: string[] = [];
  const name = treeChunkName(lang);
  const f = join(root, name);
  if (!existsSync(f)) return [`${name} missing (src/i18n/areas.ts imports it)`];
  let data: { language?: string; trees?: Record<string, { title?: unknown; nodes?: Record<string, unknown> }> };
  try {
    data = JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    return [`${name} is not valid JSON: ${(e as Error).message}`];
  }
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  const script = LESSON_SCRIPTS[lang];
  const trees = treeTexts(src);
  for (const [id, tr] of Object.entries(data.trees ?? {})) {
    const en = trees.get(id);
    if (!en) {
      errors.push(`${name}: ${id} is not a skill tree`);
      continue;
    }
    for (const k of Object.keys(tr ?? {})) if (k !== 'title' && k !== 'nodes') errors.push(`${name}: ${id}.${k} is not a translatable field`);
    const bad = errors.length;
    checkText(en.title, tr?.title, `${name}: ${id}.title`, script, errors);
    if (errors.length === bad) done.add(id);
    for (const [node, title] of Object.entries(tr?.nodes ?? {})) {
      const e = en.nodes.get(node);
      if (e === undefined) {
        errors.push(`${name}: ${id}.nodes.${node} is not a node of the tree`);
        continue;
      }
      const b = errors.length;
      checkText(e, title, `${name}: ${id}.nodes.${node}`, script, errors);
      if (errors.length === b) done.add(`${id}/${node}`);
    }
    for (const node of en.nodes.keys()) if (!(node in (tr?.nodes ?? {}))) errors.push(`${name}: ${id}.nodes.${node} has no translation`);
  }
  for (const id of trees.keys()) if (!(id in (data.trees ?? {}))) errors.push(`${name}: ${id} has no translation`);
  return errors;
}

if (process.argv[1]?.endsWith('area-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
    for (const [area, ids] of areaIds(root, src)) {
      const sk = Object.fromEntries(ids.map((id) => [id, { title: items.get(id)!.title, ...(items.get(id)!.summary !== undefined ? { summary: items.get(id)!.summary } : {}) }]));
      const ctx = Object.fromEntries(
        ids.map((id) => {
          const i = items.get(id)!;
          return [id, { kind: i.kind, subject: i.subject, bands: i.ageBands, hook: i.hook?.text, steps: i.steps?.slice(0, 3) }];
        }),
      );
      writeFileSync(join(out, `area-${area}.json`), JSON.stringify({ items: sk }, null, 2) + '\n');
      writeFileSync(join(out, `area-${area}.context.json`), JSON.stringify(ctx, null, 2) + '\n');
      console.log(area, ids.length);
    }
    const trees = Object.fromEntries([...treeTexts(src)].map(([id, t]) => [id, { title: t.title, nodes: Object.fromEntries(t.nodes) }]));
    writeFileSync(join(out, 'trees.json'), JSON.stringify({ trees }, null, 2) + '\n');
    console.log('trees', Object.keys(trees).length);
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : AREA_LANGS) {
      const done = new Set<string>();
      const errs = [...checkAreaChunks(root, lang, done, src), ...checkTreeChunk(root, lang, done, src)];
      console.log(`${lang}: ${done.size} area titles and tree names`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 60).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
