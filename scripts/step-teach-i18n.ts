/**
 * Round 17 (D-141): the idea and how to teach it of every ladder step in Hindi and Gujarati, shown in
 * the ladder view (the adult's how-to-teach notes, and the idea of the step the child is on) and on
 * the starting check. One lazy chunk per language and core subject, beside the step fields (D-139):
 * content/i18n/steps/<lang>-step-teach-<subject>.json, { language, steps: { <step id>: { idea, teach } } }.
 *
 * The check: every step of the subject, both texts, each in the language's script, the tokens kept
 * and the same numbers in the same order. English words that a reading or writing step studies stay
 * in Latin letters with a gloss in the script, as the lessons and the step fields do: cat (बिल्ली).
 *
 * Run: npx tsx scripts/step-teach-i18n.ts skeleton <outDir>   English skeletons (and context) to translate
 *      npx tsx scripts/step-teach-i18n.ts check [lang]        checks the chunks
 *      npx tsx scripts/step-teach-i18n.ts check-file <lang> <subject> <file>   checks a draft of one chunk
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readSources, type Sources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';
import { checkFieldText, STEP_FIELD_LANGS, STEP_FIELD_SUBJECTS, stepFieldSources, stepFieldsChunkName } from './step-fields-i18n';

export const STEP_TEACH_LANGS = STEP_FIELD_LANGS;
export const STEP_TEACH_SUBJECTS = STEP_FIELD_SUBJECTS;
export const STEP_TEACH_FIELDS = ['idea', 'teach'] as const;
export type StepTeach = Record<(typeof STEP_TEACH_FIELDS)[number], string>;
export const stepTeachChunkName = (lang: string, subject: string) => `content/i18n/steps/${lang}-step-teach-${subject}.json`;

/** Errors in one language's idea-and-teach chunks; fills `done` with the step ids they translate in full. */
export function checkStepTeachChunks(root: string, lang: string, done: Set<string>, src: Sources = readSources(root), only?: { subject: string; file: string }): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const dir = join(root, 'content', 'i18n', 'steps');
  if (existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-step-teach-([a-z]+)\.json$/);
      if (m && m[1] === lang && !STEP_TEACH_SUBJECTS.includes(m[2])) errors.push(`content/i18n/steps/${f}: not a core subject`);
    }
  for (const [subject, steps] of stepFieldSources(src)) {
    if (only && only.subject !== subject) continue;
    const name = only ? only.file : stepTeachChunkName(lang, subject);
    const f = only ? only.file : join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing (${steps.size} ${subject} steps need their idea and how to teach it)`);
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
      for (const k of Object.keys(tr ?? {})) if (!(STEP_TEACH_FIELDS as readonly string[]).includes(k)) errors.push(`${name}: ${id}.${k} is not a translatable field`);
      for (const field of STEP_TEACH_FIELDS) checkFieldText(en[field], tr?.[field], `${name}: ${id}.${field}`, script, errors);
      if (errors.length === bad) done.add(id);
    }
    for (const id of steps.keys()) if (!(id in (data.steps ?? {}))) errors.push(`${name}: ${id} has no translation`);
  }
  return errors;
}

if (process.argv[1]?.endsWith('step-teach-i18n.ts')) {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const read = (f: string) => (existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), 'utf8')) : {});
    for (const [subject, steps] of stepFieldSources(src)) {
      const sk = Object.fromEntries([...steps].map(([id, s]) => [id, { idea: s.idea, teach: s.teach }]));
      writeFileSync(join(out, `teach-${subject}.json`), JSON.stringify({ steps: sk }, null, 2) + '\n');
      // Context per language: the English step and the translations that already exist for it, so the
      // new texts use the same words (the step title, its key words and things to say).
      for (const lang of STEP_TEACH_LANGS) {
        const titles = read(`content/i18n/steps/${lang}-steps.json`).steps ?? {};
        const fields = read(stepFieldsChunkName(lang, subject)).steps ?? {};
        const ctx = Object.fromEntries(
          [...steps].map(([id, s]) => [
            id,
            { band: s.band, title: s.title, words: s.words, say: s.say, [`title_${lang}`]: titles[id], [`words_${lang}`]: fields[id]?.words, [`say_${lang}`]: fields[id]?.say },
          ]),
        );
        writeFileSync(join(out, `teach-${subject}.context-${lang}.json`), JSON.stringify(ctx, null, 2) + '\n');
      }
      console.log(subject, steps.size);
    }
  } else if (cmd === 'check-file') {
    // For a draft outside the repo: check-file <lang> <subject> <file>
    const [lang, subject, file] = process.argv.slice(3);
    const done = new Set<string>();
    const errs = checkStepTeachChunks(root, lang, done, src, { subject, file });
    console.log(`${lang} ${subject}: ${done.size} steps translated in full`);
    if (errs.length) {
      console.error(errs.slice(0, 80).join('\n'));
      process.exit(1);
    }
    console.log('ok');
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : STEP_TEACH_LANGS) {
      const done = new Set<string>();
      const errs = checkStepTeachChunks(root, lang, done, src);
      console.log(`${lang}: ${done.size} steps with the idea and how to teach it`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 80).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
