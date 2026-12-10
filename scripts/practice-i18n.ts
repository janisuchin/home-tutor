/**
 * Round 10 (D-110): Hindi and Gujarati for the practice items linked from the ladder steps of the
 * 9-11 band: title, summary, steps, hook and check, one lazy chunk per language and subject,
 * content/i18n/practice/<lang>-<subject>-911.json. Laid over the English item like the lesson
 * chunks (src/i18n/lessons.ts), so answers and numbers never change. LEARN IT lessons and the round-5
 * top items are translated elsewhere and are not repeated here.
 *
 * Run: npx tsx scripts/practice-i18n.ts skeleton <outDir> [911|1214|1517]   English skeletons still to translate
 *      npx tsx scripts/practice-i18n.ts check [lang]          checks the chunks
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources } from './content-source';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from './lesson-i18n';

export const PRACTICE_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];
/**
 * Round 11 (D-115): a second tier of chunks for the practice items of the 12-14 steps,
 * content/i18n/practice/<lang>-<subject>-1214.json. `steps` is the ladder band whose practice
 * items the tier holds; `items` are the item bands the app loads that tier's chunk for
 * (src/i18n/lessons.ts PRACTICE_TIERS must match).
 * Round 12 (D-120): a third tier for the practice items of the 15-17 steps (<lang>-<subject>-1517.json);
 * every practice item of a 12-14 or 15-17 step is an item of its step's band, so the 12-14 tier now
 * loads for 12-14 items only and a 15-17 learner downloads only the 15-17 chunk.
 */
export const PRACTICE_TIERS = {
  '911': { steps: '9-11', items: ['6-8', '9-11'] },
  '1214': { steps: '12-14', items: ['12-14'] },
  '1517': { steps: '15-17', items: ['15-17'] },
  // Round 13 (D-126): the young tiers, the practice items of the 3-5 and 6-8 steps, one tier per band
  // so a 4-year-old downloads only the 3-5 chunk. They come last, so items an older tier already
  // holds stay where they are.
  '35': { steps: '3-5', items: ['3-5'] },
  '68': { steps: '6-8', items: ['6-8'] },
} as const;
export type PracticeTier = keyof typeof PRACTICE_TIERS;
/**
 * The tiers in order (earlier tiers keep their items). An explicit list, not Object.keys: JavaScript
 * puts number-like keys such as '35' before '911', which would move the young tiers to the front.
 */
export const TIER_IDS: PracticeTier[] = ['911', '1214', '1517', '35', '68'];
export const practiceChunkName = (lang: string, subject: string, tier: PracticeTier = '911') => `content/i18n/practice/${lang}-${subject}-${tier}.json`;

/** The English translatable parts of a practice item: title, summary, steps, hook text and check. */
export function practiceSkeleton(item: ContentItem): Record<string, unknown> {
  return { title: item.title, ...(item.summary ? { summary: item.summary } : {}), ...lessonSkeleton(item) };
}

/**
 * Practice item ids per subject that a 9-11 chunk must translate: every practice item of a 9-11
 * ladder step, except LEARN IT lessons (their own chunks) and items in the round-5 top file.
 */
export function practiceIds911(root: string, src = readSources(root)): Map<string, string[]> {
  return practiceIds(root, '911', src);
}

/**
 * Practice item ids per subject that a tier's chunks must translate. An item goes to the first tier
 * (in TIER_IDS order) whose steps list it and whose chunk the app loads for the item's band. Round 13
 * (D-126): a 6-8 item that is practice of a 3-5 step and of a 6-8 step goes to the 6-8 tier, where
 * a 6-8 learner downloads it; an item no tier can load stays in the first tier whose steps list it,
 * and the checker reports it there.
 */
export function practiceIds(root: string, tier: PracticeTier, src = readSources(root)): Map<string, string[]> {
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'hi-lessons.json'), 'utf8')).items ?? {};
  const wanted = (i: string) => !!items.get(i) && !items.get(i)!.learn && !(i in top);
  const listed = (t: PracticeTier) => {
    const ids = new Set<string>();
    for (const l of src.ladders) for (const s of l.steps) if (s.band === PRACTICE_TIERS[t].steps) for (const p of s.practice ?? []) if (wanted(p)) ids.add(p);
    return ids;
  };
  const byTier = new Map(TIER_IDS.map((t) => [t, listed(t)]));
  const fits = (t: PracticeTier, i: string) => items.get(i)!.ageBands.some((b) => (PRACTICE_TIERS[t].items as readonly string[]).includes(b));
  const home = (i: string) => {
    const tiers = TIER_IDS.filter((t) => byTier.get(t)!.has(i));
    return tiers.find((t) => fits(t, i)) ?? tiers[0];
  };
  const out = new Map<string, string[]>();
  for (const l of src.ladders) {
    const ids = new Set<string>();
    for (const s of l.steps) if (s.band === PRACTICE_TIERS[tier].steps) for (const p of s.practice ?? []) ids.add(p);
    out.set(
      l.subject,
      [...ids].filter((i) => wanted(i) && home(i) === tier),
    );
  }
  return out;
}

/** Errors in the practice chunks of one language; fills `done` with the ids translated. */
export function checkPracticeChunks(root: string, lang: string, allById: Map<string, ContentItem>, done: Set<string>, src = readSources(root), tier: PracticeTier = '911'): string[] {
  const errors: string[] = [];
  const want = practiceIds(root, tier, src);
  const bands: readonly string[] = PRACTICE_TIERS[tier].items;
  for (const subject of PRACTICE_SUBJECTS) {
    const name = practiceChunkName(lang, subject, tier);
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
        errors.push(`${name}: ${id} is not a practice item of a ${PRACTICE_TIERS[tier].steps} ${subject} step still to translate`);
        continue;
      }
      // The app loads a practice chunk only for items of these bands (src/i18n/lessons.ts).
      if (!it.ageBands.some((b) => bands.includes(b))) errors.push(`${name}: ${id} must be a ${bands.join(' or ')} item to be loaded`);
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
  const tier = (process.argv[4] ?? '911') as PracticeTier;
  const have = (subject: string) => {
    for (const lang of ['hi', 'gu']) {
      const f = join(root, practiceChunkName(lang, subject, tier));
      if (existsSync(f)) return new Set(Object.keys(JSON.parse(readFileSync(f, 'utf8')).items ?? {}));
    }
    return new Set<string>();
  };
  for (const [subject, ids] of practiceIds(root, tier, src)) {
    const todo = ids.filter((id) => !have(subject).has(id));
    writeFileSync(join(out, `${subject}-${tier}.en.json`), JSON.stringify(Object.fromEntries(todo.map((id) => [id, practiceSkeleton(items.get(id)!)])), null, 2) + '\n');
    console.log(subject, tier, todo.length);
  }
}

if (process.argv[1]?.endsWith('practice-i18n.ts') && process.argv[2] === 'check') {
  const root = join(__dirname, '..');
  const src = readSources(root);
  const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  let bad = 0;
  for (const lang of process.argv[3] ? [process.argv[3]] : ['hi', 'gu']) {
    const done = new Set<string>();
    const errs = TIER_IDS.flatMap((t) => checkPracticeChunks(root, lang, allById, done, src, t));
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
