/**
 * Round 14 (D-131): Hindi and Gujarati titles and one-line summaries for the core items that the
 * other translation files do not cover: items that are not a LEARN IT lesson, not on any ladder step
 * (as a lesson or a practice item) and not among the most recommended items of content/i18n/<lang>.json.
 * They are mostly the country history and geography items of the explore lists. One small lazy
 * chunk per language and core subject: content/i18n/catalog/<lang>-catalog-<subject>.json, in the
 * same { language, items: { <id>: { title, summary } } } shape as content/i18n/<lang>.json, so the
 * review workflow treats them as titles (scripts/i18n-review.ts).
 *
 * Run: npx tsx scripts/catalog-i18n.ts skeleton <outDir>     English skeletons still to translate
 *      npx tsx scripts/catalog-i18n.ts check [lang]          checks the chunks
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { coreSubjectOf } from '../src/core/subjects';
import { readSources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const CATALOG_LANGS = ['hi', 'gu'];
export const CATALOG_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];
export const catalogChunkName = (lang: string, subject: string) => `content/i18n/catalog/${lang}-catalog-${subject}.json`;

/** Every number written with digits in a text, in order (3.5, 12:30 and 1,000 count as one). */
export const numbersIn = (s: string) => (s.match(/\d+(?:[.,:]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ''));
const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

/** The core item ids per core subject that a catalogue chunk must translate. */
export function catalogIds(root: string, src = readSources(root)): Map<string, string[]> {
  const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi.json'), 'utf8')).items ?? {};
  const onLadder = new Set<string>();
  for (const l of src.ladders) for (const s of l.steps) for (const id of [...(s.lessons ?? []), ...(s.practice ?? [])]) onLadder.add(id);
  const out = new Map<string, string[]>(CATALOG_SUBJECTS.map((s) => [s, []]));
  for (const i of src.packs.flatMap((p) => p.items)) {
    const subject = coreSubjectOf(i);
    if (!subject || i.learn || onLadder.has(i.id) || i.id in top) continue;
    out.get(subject)!.push(i.id);
  }
  for (const ids of out.values()) ids.sort();
  return out;
}

/** Errors in one language's catalogue chunks; fills `done` with the item ids they translate. */
export function checkCatalogChunks(root: string, lang: string, done: Set<string>, src = readSources(root)): string[] {
  const errors: string[] = [];
  const items = new Map<string, ContentItem>(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const script = LESSON_SCRIPTS[lang];
  for (const [subject, ids] of catalogIds(root, src)) {
    const name = catalogChunkName(lang, subject);
    const f = join(root, name);
    if (!ids.length) {
      if (existsSync(f)) errors.push(`${name}: no item of ${subject} needs it, remove the file and its loader`);
      continue;
    }
    if (!existsSync(f)) {
      errors.push(`${name} missing (${ids.length} ${subject} items need titles)`);
      continue;
    }
    let data: { language?: string; items?: Record<string, { title?: unknown; summary?: unknown }> };
    try {
      data = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
    const want = new Set(ids);
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      if (!want.has(id)) {
        errors.push(`${name}: ${id} does not belong here (not a ${subject} item left to translate)`);
        continue;
      }
      const en = items.get(id)!;
      const bad = errors.length;
      for (const field of ['title', 'summary'] as const) {
        const e = en[field];
        const t = tr?.[field];
        if (e === undefined) {
          if (t !== undefined) errors.push(`${name}: ${id}.${field} is not in the English`);
          continue;
        }
        if (typeof t !== 'string' || !t.trim()) errors.push(`${name}: ${id}.${field} required`);
        else if (!script.test(t)) errors.push(`${name}: ${id}.${field} is not in the ${lang} script`);
        else if (tokens(t) !== tokens(e)) errors.push(`${name}: ${id}.${field} must keep the tokens of the English`);
        else if (numbersIn(t).join(' ') !== numbersIn(e).join(' ')) errors.push(`${name}: ${id}.${field} must keep the numbers of the English (${numbersIn(e).join(' ') || 'none'})`);
      }
      for (const k of Object.keys(tr ?? {})) if (k !== 'title' && k !== 'summary') errors.push(`${name}: ${id}.${k} is not a translatable field`);
      if (errors.length === bad) done.add(id);
    }
    for (const id of ids) if (!(id in (data.items ?? {}))) errors.push(`${name}: ${id} has no translation`);
  }
  return errors;
}

if (process.argv[1]?.endsWith('catalog-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
    for (const [subject, ids] of catalogIds(root, src)) {
      if (!ids.length) continue;
      const sk = Object.fromEntries(ids.map((id) => [id, { title: items.get(id)!.title, ...(items.get(id)!.summary ? { summary: items.get(id)!.summary } : {}) }]));
      const ctx = Object.fromEntries(ids.map((id) => { const i = items.get(id)!; return [id, { bands: i.ageBands, country: (i as any).countries ?? (i as any).country, emoji: i.emoji }]; }));
      writeFileSync(join(out, `${subject}.json`), JSON.stringify({ items: sk }, null, 2) + '\n');
      writeFileSync(join(out, `${subject}.context.json`), JSON.stringify(ctx, null, 2) + '\n');
      console.log(subject, ids.length);
    }
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : CATALOG_LANGS) {
      const done = new Set<string>();
      const errs = checkCatalogChunks(root, lang, done, src);
      console.log(`${lang}: ${done.size} catalogue titles`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 60).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
