/**
 * Round 17 (D-142): the activity text of every life-skills and projects item in Hindi and Gujarati:
 * the steps, the safety lines (hazards and the safety note), the Basic / Better / Advanced versions
 * (cost, materials, description), the substitutions, the adult note, the certification note, the
 * check questions and, for the one simulation, its scenario, prompts, choices and feedback. Their
 * titles and summaries are already in the area chunks (D-138) or in content/i18n/<lang>.json.
 * Round 18 (D-146): the same for nature and animals, physical education, environment and financial
 * literacy. Round 19 (D-150): technology and AI, civics, languages and philosophy. Round 20 (D-154):
 * special interests, arts and creativity, the careers area and independent learning, the last areas
 * outside the core subjects; only health and first aid stay English (the medical review).
 *
 * One lazy chunk per language and area, content/i18n/activities/<lang>-activity-<area>.json,
 * { language, items: { <id>: <the skeleton below, translated> } }, laid over the English item by
 * src/i18n/lessons.ts like a lesson translation: strings replace strings, lists keep their length,
 * and answers, ratings, the correct flags and sources never change. Health and first aid stay
 * English until the medical review (they are other areas).
 *
 * The check: every item of the area, the whole skeleton (every text present, lists as long as the
 * English), each text in the language's script when the English has words, the tokens kept and the
 * same numbers in the same order.
 *
 * Run: npx tsx scripts/activity-i18n.ts skeleton <outDir>   English skeletons (and context) to translate
 *      npx tsx scripts/activity-i18n.ts check [lang]        checks the chunks
 *      npx tsx scripts/activity-i18n.ts check-file <lang> <area> <file>   checks a draft of one chunk
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources, type Sources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';
import { checkFieldText } from './step-fields-i18n';

export const ACTIVITY_LANGS = ['hi', 'gu'];
export const ACTIVITY_AREAS = ['life-skills', 'projects', 'nature-animals', 'physical-education', 'environment', 'financial-literacy', 'technology-ai', 'civics-social', 'languages', 'philosophy-worldviews', 'special-interests', 'arts-creativity', 'careers', 'independent-learning'];
export const activityChunkName = (lang: string, area: string) => `content/i18n/activities/${lang}-activity-${area}.json`;

const q = (c: { question: string; options: string[]; explain: string }) => ({ question: c.question, options: c.options, explain: c.explain });

/** The English activity text of an item, in the shape a translation must have. */
export function activitySkeleton(item: ContentItem): Record<string, unknown> {
  const sk: Record<string, unknown> = { steps: item.steps };
  if (item.hook?.text) sk.hook = { text: item.hook.text };
  if (item.safety) sk.safety = { hazards: item.safety.hazards, notes: item.safety.notes };
  if (item.versions)
    sk.versions = Object.fromEntries(
      Object.entries(item.versions).map(([k, v]) => [k, { cost: v.cost, materials: v.materials, description: v.description }]),
    );
  if (item.substitutions?.length) sk.substitutions = item.substitutions.map((s) => ({ instead: s.instead, use: s.use }));
  if (item.adultNote) sk.adultNote = item.adultNote;
  if (item.homeObjects?.length) sk.homeObjects = item.homeObjects; // Round 48 (D-274)
  if (item.certificationNote) sk.certificationNote = item.certificationNote;
  if (item.check?.length) sk.check = item.check.map(q);
  if (item.simulation)
    sk.simulation = {
      scenario: item.simulation.scenario,
      steps: item.simulation.steps.map((s) => ({ prompt: s.prompt, options: s.options.map((o) => ({ text: o.text, feedback: o.feedback })) })),
    };
  return sk;
}

/** The items per area that an activity chunk must translate. */
export function activityItems(src: Sources): Map<string, ContentItem[]> {
  const out = new Map<string, ContentItem[]>(ACTIVITY_AREAS.map((a) => [a, []]));
  for (const p of src.packs) for (const i of p.items) out.get(i.area)?.push(i);
  return out;
}

/** Errors of a translation against the English skeleton: the same shape in full, every text checked. */
export function checkActivityTranslation(en: unknown, tr: unknown, where: string, script: RegExp, errors: string[]): void {
  if (typeof en === 'string') return checkFieldText(en, tr, where, script, errors);
  if (Array.isArray(en)) {
    if (!Array.isArray(tr) || tr.length !== en.length) return void errors.push(`${where}: needs ${en.length} entries`);
    return en.forEach((x, i) => checkActivityTranslation(x, tr[i], `${where}[${i}]`, script, errors));
  }
  if (en && typeof en === 'object') {
    if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return void errors.push(`${where}: object required`);
    for (const k of Object.keys(tr)) if (!(k in en)) errors.push(`${where}.${k}: not a translatable field`);
    for (const [k, v] of Object.entries(en)) {
      if (!(k in (tr as object))) errors.push(`${where}.${k}: missing`);
      else checkActivityTranslation(v, (tr as Record<string, unknown>)[k], `${where}.${k}`, script, errors);
    }
  }
}

/** Errors in one language's activity chunks; fills `done` with the item ids they translate in full. */
export function checkActivityChunks(root: string, lang: string, done: Set<string>, src: Sources = readSources(root), only?: { area: string; file: string }): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const dir = join(root, 'content', 'i18n', 'activities');
  if (existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-activity-([a-z-]+)\.json$/);
      if (!m) errors.push(`content/i18n/activities/${f}: not an activity chunk name`);
      else if (m[1] === lang && !ACTIVITY_AREAS.includes(m[2])) errors.push(`content/i18n/activities/${f}: not an area with activity text`);
    }
  for (const [area, items] of activityItems(src)) {
    if (only && only.area !== area) continue;
    const name = only ? only.file : activityChunkName(lang, area);
    const f = only ? only.file : join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing (${items.length} ${area} items need their activity text)`);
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
        errors.push(`${name}: ${id} is not a ${area} item`);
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

if (process.argv[1]?.endsWith('activity-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const read = (f: string) => (existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), 'utf8')) : {});
    for (const [area, items] of activityItems(src)) {
      const sk = Object.fromEntries(items.map((i) => [i.id, activitySkeleton(i)]));
      writeFileSync(join(out, `activity-${area}.json`), JSON.stringify({ items: sk }, null, 2) + '\n');
      for (const lang of ACTIVITY_LANGS) {
        const titles = { ...(read(`content/i18n/${lang}.json`).items ?? {}), ...(read(`content/i18n/areas/${lang}-area-${area}.json`).items ?? {}) };
        const ctx = Object.fromEntries(
          items.map((i) => [i.id, { kind: i.kind, ageBands: i.ageBands, title: i.title, summary: i.summary, [`title_${lang}`]: titles[i.id]?.title, [`summary_${lang}`]: titles[i.id]?.summary }]),
        );
        writeFileSync(join(out, `activity-${area}.context-${lang}.json`), JSON.stringify(ctx, null, 2) + '\n');
      }
      console.log(area, items.length);
    }
  } else if (cmd === 'check-file') {
    // For a draft outside the repo: check-file <lang> <area> <file>
    const [lang, area, file] = process.argv.slice(3);
    const done = new Set<string>();
    const errs = checkActivityChunks(root, lang, done, src, { area, file });
    console.log(`${lang} ${area}: ${done.size} items translated in full`);
    if (errs.length) {
      console.error(errs.slice(0, 80).join('\n'));
      process.exit(1);
    }
    console.log('ok');
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : ACTIVITY_LANGS) {
      const done = new Set<string>();
      const errs = checkActivityChunks(root, lang, done, src);
      console.log(`${lang}: ${done.size} items with their activity text`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 80).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
