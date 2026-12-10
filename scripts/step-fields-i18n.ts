/**
 * Round 16 (D-139): the three teaching fields of every ladder step in Hindi and Gujarati: the key
 * words, the common mistakes and the things to say. They are shown on the drawn step card (D-134)
 * and in the adult's ladder view. One lazy chunk per language and core subject:
 * content/i18n/steps/<lang>-step-fields-<subject>.json, { language, steps: { <step id>: { words, mistakes, say } } }.
 *
 * The check: every step of the subject, the three lists with as many entries as the English, each
 * text in the language's script when the English has words (a bare 0, + or 1/2 may stay as it is),
 * the tokens kept and the same numbers in the same order. English words that a reading or writing
 * step studies stay in Latin letters with a gloss in the script, as the lessons do: cat (बिल्ली).
 *
 * Run: npx tsx scripts/step-fields-i18n.ts skeleton <outDir>   English skeletons (and context) to translate
 *      npx tsx scripts/step-fields-i18n.ts check [lang]        checks the chunks
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LadderStep } from '../src/core/content-types';
import { readSources, type Sources } from './content-source';
import { numbersIn } from './catalog-i18n';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const STEP_FIELD_LANGS = ['hi', 'gu'];
export const STEP_FIELD_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];
export const STEP_FIELDS = ['words', 'mistakes', 'say'] as const;
export type StepFields = Record<(typeof STEP_FIELDS)[number], string[]>;
export const stepFieldsChunkName = (lang: string, subject: string) => `content/i18n/steps/${lang}-step-fields-${subject}.json`;

const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
const hasWords = (s: string) => /\p{L}{2,}/u.test(s.replace(/\{\w+\}/g, '').replace(/\b\d+[a-z]{1,3}\b/g, ''));

/** The English fields of every step, per core subject (the maths ladder is split over three files). */
export function stepFieldSources(src: Sources): Map<string, Map<string, LadderStep>> {
  const out = new Map<string, Map<string, LadderStep>>(STEP_FIELD_SUBJECTS.map((s) => [s, new Map()]));
  for (const l of src.ladders) for (const s of l.steps) out.get(l.subject)?.set(s.id, s);
  return out;
}

/** Errors of one translated text against its English. */
export function checkFieldText(en: string, tr: unknown, where: string, script: RegExp, errors: string[]) {
  if (typeof tr !== 'string' || !tr.trim()) errors.push(`${where}: text required`);
  else if (tokens(tr) !== tokens(en)) errors.push(`${where}: must keep the tokens of the English`);
  else if (hasWords(en) && (tr === en || !script.test(tr))) errors.push(`${where}: not translated (must be in the script of the language)`);
  else if (numbersIn(tr).join(' ') !== numbersIn(en).join(' ')) errors.push(`${where}: must keep the numbers of the English in the same order (${numbersIn(en).join(' ') || 'none'})`);
}

/** Errors in one language's step-field chunks; fills `done` with the step ids they translate in full. */
export function checkStepFieldChunks(root: string, lang: string, done: Set<string>, src: Sources = readSources(root)): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const dir = join(root, 'content', 'i18n', 'steps');
  if (existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-step-fields-([a-z]+)\.json$/);
      if (m && m[1] === lang && !STEP_FIELD_SUBJECTS.includes(m[2])) errors.push(`content/i18n/steps/${f}: not a core subject`);
    }
  for (const [subject, steps] of stepFieldSources(src)) {
    const name = stepFieldsChunkName(lang, subject);
    const f = join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing (${steps.size} ${subject} steps need their key words, mistakes and things to say)`);
      continue;
    }
    let data: { language?: string; steps?: Record<string, Partial<Record<string, unknown>>> };
    try {
      data = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
    for (const [id, tr] of Object.entries(data.steps ?? {})) {
      const en = steps.get(id);
      if (!en) {
        errors.push(`${name}: ${id} is not a ${subject} ladder step`);
        continue;
      }
      const bad = errors.length;
      for (const k of Object.keys(tr ?? {})) if (!(STEP_FIELDS as readonly string[]).includes(k)) errors.push(`${name}: ${id}.${k} is not a translatable field`);
      for (const field of STEP_FIELDS) {
        const e = en[field];
        const t = tr?.[field];
        if (!Array.isArray(t) || t.length !== e.length) {
          errors.push(`${name}: ${id}.${field} needs ${e.length} entries`);
          continue;
        }
        e.forEach((x, i) => checkFieldText(x, t[i], `${name}: ${id}.${field}[${i}]`, script, errors));
      }
      if (errors.length === bad) done.add(id);
    }
    for (const id of steps.keys()) if (!(id in (data.steps ?? {}))) errors.push(`${name}: ${id} has no translation`);
  }
  return errors;
}

if (process.argv[1]?.endsWith('step-fields-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    for (const [subject, steps] of stepFieldSources(src)) {
      const sk = Object.fromEntries([...steps].map(([id, s]) => [id, { words: s.words, mistakes: s.mistakes, say: s.say }]));
      const ctx = Object.fromEntries([...steps].map(([id, s]) => [id, { title: s.title, band: s.band, idea: s.idea, teach: s.teach, lessons: s.lessons }]));
      writeFileSync(join(out, `steps-${subject}.json`), JSON.stringify({ steps: sk }, null, 2) + '\n');
      writeFileSync(join(out, `steps-${subject}.context.json`), JSON.stringify(ctx, null, 2) + '\n');
      console.log(subject, steps.size);
    }
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : STEP_FIELD_LANGS) {
      const done = new Set<string>();
      const errs = checkStepFieldChunks(root, lang, done, src);
      console.log(`${lang}: ${done.size} steps with key words, mistakes and things to say`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 60).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
