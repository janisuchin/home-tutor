/**
 * Round 10 (D-110): Hindi and Gujarati for the practice items linked from the ladder steps of the
 * 9-11 band: title, summary, steps, hook and check, one lazy chunk per language and subject,
 * content/i18n/practice/<lang>-<subject>-911.json. Laid over the English item like the lesson
 * chunks (src/i18n/lessons.ts), so answers and numbers never change. LEARN IT lessons and the round-5
 * top items are translated elsewhere and are not repeated here.
 *
 * Run: npx tsx scripts/practice-i18n.ts skeleton <outDir>   English skeletons still to translate
 *      npx tsx scripts/practice-i18n.ts check [lang]          checks the chunks
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources } from './content-source';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from './lesson-i18n';

export const PRACTICE_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];
export const practiceChunkName = (lang: string, subject: string) => `content/i18n/practice/${lang}-${subject}-911.json`;

/** The English translatable parts of a practice item: title, summary, steps, hook text and check. */
export function practiceSkeleton(item: ContentItem): Record<string, unknown> {
  return { title: item.title, ...(item.summary ? { summary: item.summary } : {}), ...lessonSkeleton(item) };
}

/**
 * Practice item ids per subject that a 9-11 chunk must translate: every practice item of a 9-11
 * ladder step, except LEARN IT lessons (their own chunks) and items in the round-5 top file.
 */
export function practiceIds911(root: string, src = readSources(root)): Map<string, string[]> {
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi-lessons.json'), 'utf8')).items ?? {};
  const out = new Map<string, string[]>();
  for (const l of src.ladders) {
    const ids = new Set<string>();
    for (const s of l.steps) if (s.band === '9-11') for (const p of s.practice ?? []) ids.add(p);
    out.set(
      l.subject,
      [...ids].filter((i) => items.get(i) && !items.get(i)!.learn && !(i in top)),
    );
  }
  return out;
}

/** Errors in the practice chunks of one language; fills `done` with the ids translated. */
export function checkPracticeChunks(root: string, lang: string, allById: Map<string, ContentItem>, done: Set<string>, src = readSources(root)): string[] {
  const errors: string[] = [];
  const want = practiceIds911(root, src);
  for (const subject of PRACTICE_SUBJECTS) {
    const name = practiceChunkName(lang, subject);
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
    const allowed = new Set(want.get(subject) ?? []);
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      const it = allById.get(id);
      if (!allowed.has(id) || !it) {
        errors.push(`${name}: ${id} is not a practice item of a 9-11 ${subject} step still to translate`);
        continue;
      }
      // The app loads a practice chunk only for items of these bands (src/i18n/lessons.ts).
      if (!it.ageBands.some((b) => ['6-8', '9-11'].includes(b))) errors.push(`${name}: ${id} must be a 6-8 or 9-11 item to be loaded`);
      const sk = practiceSkeleton(it);
      const errs: string[] = [];
      checkLessonTranslation(sk, tr, id, LESSON_SCRIPTS[lang], errs);
      // The whole item is translated: every field of the skeleton must be there.
      for (const k of Object.keys(sk)) if (!tr || typeof tr !== 'object' || !(k in (tr as object))) errs.push(`${id}: ${k} missing`);
      errors.push(...errs.map((x) => `${name} ${x}`));
      done.add(id);
    }
    for (const id of allowed) if (!(id in (data.items ?? {}))) errors.push(`${name}: ${id} not translated`);
  }
  return errors;
}

if (process.argv[1]?.endsWith('practice-i18n.ts') && process.argv[2] === 'skeleton') {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const out = process.argv[3];
  mkdirSync(out, { recursive: true });
  for (const [subject, ids] of practiceIds911(root, src)) {
    writeFileSync(join(out, `${subject}-911.en.json`), JSON.stringify(Object.fromEntries(ids.map((id) => [id, practiceSkeleton(items.get(id)!)])), null, 2) + '\n');
    console.log(subject, ids.length);
  }
}

if (process.argv[1]?.endsWith('practice-i18n.ts') && process.argv[2] === 'check') {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  let bad = 0;
  for (const lang of process.argv[3] ? [process.argv[3]] : ['hi', 'gu']) {
    const done = new Set<string>();
    const errs = checkPracticeChunks(root, lang, allById, done, src);
    console.log(`${lang}: ${done.size} practice items translated`);
    if (errs.length) {
      bad += errs.length;
      console.error(errs.slice(0, 80).join('\n'));
      console.error(`${errs.length} error(s)`);
    }
  }
  if (bad) process.exit(1);
  console.log('ok');
}
