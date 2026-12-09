/**
 * Round 12 (D-122): Hindi and Gujarati titles of the ladder steps, one small lazy chunk per language
 * (content/i18n/steps/<lang>-steps.json, { language, steps: { <step id>: title } }), shown wherever
 * the ladder screens, the ladder report and the letters show a step title (src/i18n/steps.ts). Every
 * step must have a title in the language's script; ids that are not steps are errors.
 *
 * Run: npx tsx scripts/step-i18n.ts check [lang]
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readSources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const STEP_TITLE_LANGS = ['hi', 'gu'];
export const stepChunkName = (lang: string) => `content/i18n/steps/${lang}-steps.json`;

/** Errors in the step-title chunk of one language; fills `done` with the step ids it titles. */
export function checkStepTitles(root: string, lang: string, done: Set<string>, src = readSources(root)): string[] {
  const errors: string[] = [];
  const name = stepChunkName(lang);
  const f = join(root, name);
  if (!existsSync(f)) return [`${name} missing (src/i18n/steps.ts imports it)`];
  let data: { language?: string; steps?: Record<string, unknown> };
  try {
    data = JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    return [`${name} is not valid JSON: ${(e as Error).message}`];
  }
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  const steps = new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, s.title] as const)));
  const script = LESSON_SCRIPTS[lang];
  for (const [id, title] of Object.entries(data.steps ?? {})) {
    if (!steps.has(id)) {
      errors.push(`${name}: ${id} is not a ladder step`);
      continue;
    }
    if (typeof title !== 'string' || !title.trim()) errors.push(`${name}: ${id} needs a title`);
    else if (!script.test(title)) errors.push(`${name}: ${id} is not in the ${lang} script`);
    else if (/[{}]/.test(title) !== /[{}]/.test(steps.get(id)!)) errors.push(`${name}: ${id} must keep the tokens of the English`);
    else done.add(id);
  }
  for (const id of steps.keys()) if (!(id in (data.steps ?? {}))) errors.push(`${name}: ${id} has no title`);
  return errors;
}

if (process.argv[1]?.endsWith('step-i18n.ts') && process.argv[2] === 'check') {
  const root = join(__dirname, '..');
  const src = readSources(root);
  let bad = 0;
  for (const lang of process.argv[3] ? [process.argv[3]] : STEP_TITLE_LANGS) {
    const done = new Set<string>();
    const errs = checkStepTitles(root, lang, done, src);
    console.log(`${lang}: ${done.size} step titles`);
    if (errs.length) {
      bad += errs.length;
      console.error(errs.slice(0, 60).join('\n'));
    }
  }
  if (bad) process.exit(1);
  console.log('ok');
}
