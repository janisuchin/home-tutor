/**
 * Round 18 (D-147): the 55 careers in Hindi and Gujarati: each career's title, description and the
 * things to try at home, plus the words the careers screen and the search show or match around them
 * (the career families that head the screen's sections, the school subjects on the pills, and the
 * interests a career is matched by).
 *
 * One lazy chunk per language, content/i18n/careers/<lang>-careers.json,
 * { language, careers: { <id>: { title, description, tryAtHome: [] } }, families: { <family>: text },
 *   subjects: { <subject>: text }, interests: { <interest>: text } },
 * loaded by src/i18n/careers.ts only when the UI is in that language and laid over the English list:
 * the ids, emoji, age bands and the English family, subject and interest keys never change.
 *
 * The check: every career, every family, subject and interest of content/careers.json, nothing else;
 * every list as long as the English; each text in the language's script, the tokens kept and the same
 * numbers in the same order (the same check as the step fields and the activities).
 *
 * Run: npx tsx scripts/career-i18n.ts skeleton <outDir>         English skeleton (and context) to translate
 *      npx tsx scripts/career-i18n.ts check [lang]              checks the chunks
 *      npx tsx scripts/career-i18n.ts check-file <lang> <file>  checks a draft of one chunk
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Career } from '../src/core/content-types';
import { LESSON_SCRIPTS } from './lesson-i18n';
import { checkFieldText } from './step-fields-i18n';
import { checkActivityTranslation } from './activity-i18n';

export const CAREER_LANGS = ['hi', 'gu'];
export const careerChunkName = (lang: string) => `content/i18n/careers/${lang}-careers.json`;

export type CareerChunk = {
  language: string;
  careers: Record<string, { title: string; description: string; tryAtHome: string[] }>;
  families: Record<string, string>;
  subjects: Record<string, string>;
  interests: Record<string, string>;
};

export const readCareers = (root: string): Career[] => JSON.parse(readFileSync(join(root, 'content', 'careers.json'), 'utf8'));

/** The English text of one career, in the shape a translation must have. */
export const careerSkeleton = (c: Career) => ({ title: c.title, description: c.description, tryAtHome: c.tryAtHome });

/** The English words around the careers (keys and texts are the same English word). */
export function careerWords(careers: readonly Career[]): { families: string[]; subjects: string[]; interests: string[] } {
  const uniq = (xs: string[]) => [...new Set(xs)];
  return {
    families: uniq(careers.map((c) => c.family)),
    subjects: uniq(careers.flatMap((c) => c.subjects)),
    interests: uniq(careers.flatMap((c) => c.interests)),
  };
}

/** Errors in one language's careers chunk (or a draft of it); fills `done` with the career ids translated in full. */
export function checkCareerChunk(root: string, lang: string, done: Set<string>, careers: readonly Career[] = readCareers(root), file?: string): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const dir = join(root, 'content', 'i18n', 'careers');
  if (!file && existsSync(dir))
    for (const f of readdirSync(dir)) if (!/^(hi|gu)-careers\.json$/.test(f)) errors.push(`content/i18n/careers/${f}: not a careers chunk name`);
  const name = file ?? careerChunkName(lang);
  const f = file ?? join(root, name);
  if (!existsSync(f)) return [`${name} missing (${careers.length} careers need their title, description and things to try at home)`];
  let data: Partial<CareerChunk>;
  try {
    data = JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    return [`${name} is not valid JSON: ${(e as Error).message}`];
  }
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  const byId = new Map(careers.map((c) => [c.id, c]));
  const tr = data.careers ?? {};
  for (const [id, t] of Object.entries(tr)) {
    const c = byId.get(id);
    if (!c) {
      errors.push(`${name}: ${id} is not a career`);
      continue;
    }
    const bad = errors.length;
    checkActivityTranslation(careerSkeleton(c), t, `${name}: ${id}`, script, errors);
    if (errors.length === bad) done.add(id);
  }
  for (const id of byId.keys()) if (!(id in tr)) errors.push(`${name}: ${id} has no translation`);
  const words = careerWords(careers);
  for (const group of ['families', 'subjects', 'interests'] as const) {
    const got = data[group] ?? {};
    for (const k of Object.keys(got)) if (!words[group].includes(k)) errors.push(`${name}: ${group}.${k} is not used by any career`);
    for (const k of words[group]) {
      if (!(k in got)) errors.push(`${name}: ${group}.${k} missing`);
      else checkFieldText(k, got[k], `${name}: ${group}.${k}`, script, errors);
    }
  }
  return errors;
}

if (process.argv[1]?.endsWith('career-i18n.ts')) {
  const root = join(__dirname, '..');
  const careers = readCareers(root);
  const cmd = process.argv[2];
  if (cmd === 'skeleton') {
    const out = process.argv[3];
    if (!out) throw new Error('usage: skeleton <outDir>');
    mkdirSync(out, { recursive: true });
    const words = careerWords(careers);
    const same = (xs: string[]) => Object.fromEntries(xs.map((x) => [x, x]));
    writeFileSync(
      join(out, 'careers.json'),
      JSON.stringify(
        { careers: Object.fromEntries(careers.map((c) => [c.id, careerSkeleton(c)])), families: same(words.families), subjects: same(words.subjects), interests: same(words.interests) },
        null,
        2,
      ) + '\n',
    );
    for (const lang of CAREER_LANGS) {
      // Context: the words the app already uses for interests and the six core subjects in that language.
      const ui = JSON.parse(readFileSync(join(root, 'src', 'i18n', 'locales', `${lang}.json`), 'utf8')) as Record<string, string>;
      const ctx = {
        interests: Object.fromEntries(words.interests.map((i) => [i, ui[`interest.${i}`]]).filter(([, v]) => v)),
        subjects: Object.fromEntries(words.subjects.map((s) => [s, ui[`subject.${s}`]]).filter(([, v]) => v)),
        ageBands: Object.fromEntries(careers.map((c) => [c.id, c.ageBands.join(' ')])),
        screen: { title: ui['careers.title'], intro: ui['careers.intro'], try: ui['careers.try'] },
      };
      writeFileSync(join(out, `careers.context-${lang}.json`), JSON.stringify(ctx, null, 2) + '\n');
    }
    console.log('careers', careers.length);
  } else if (cmd === 'check-file') {
    const [lang, file] = process.argv.slice(3);
    const done = new Set<string>();
    const errs = checkCareerChunk(root, lang, done, careers, file);
    console.log(`${lang}: ${done.size} of ${careers.length} careers translated in full`);
    if (errs.length) {
      console.error(errs.slice(0, 80).join('\n'));
      process.exit(1);
    }
    console.log('ok');
  } else if (cmd === 'check') {
    let bad = 0;
    for (const lang of process.argv[3] ? [process.argv[3]] : CAREER_LANGS) {
      const done = new Set<string>();
      const errs = checkCareerChunk(root, lang, done, careers);
      console.log(`${lang}: ${done.size} careers with their text`);
      if (errs.length) {
        bad += errs.length;
        console.error(errs.slice(0, 80).join('\n'));
      }
    }
    if (bad) process.exit(1);
    console.log('ok');
  }
}
