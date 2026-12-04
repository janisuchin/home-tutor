/**
 * Hindi and Gujarati lesson steps and checks (round 5, goal 6; D-080). The translatable parts of an
 * item: its steps, hook text and check (questions, options, kind explanations); for a LEARN IT
 * lesson, both framings and the other explanation. A translation file mirrors that shape and is laid
 * over the English item (see src/i18n/lessons.ts); numbers such as the answer index never change.
 *
 * Run: npx tsx scripts/lesson-i18n.ts skeleton <count>   prints the English skeleton of the top items
 */
import { join } from 'node:path';
import type { ContentItem } from '../src/core/content-types';
import { readSources } from './content-source';
import { topItems } from './top-items';

const q = (c: { question: string; options: string[]; explain: string }) => ({ question: c.question, options: c.options, explain: c.explain });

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
    return { learn: { young: f(item.learn.young), older: f(item.learn.older), another: item.learn.another } };
  }
  return { steps: item.steps, ...(item.hook ? { hook: { text: item.hook.text } } : {}), ...(item.check?.length ? { check: item.check.map(q) } : {}) };
}

const hasWords = (s: string) => /\p{L}{2,}/u.test(s.replace(/\{\w+\}/g, ''));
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
    for (const [k, v] of Object.entries(en)) if (k in (tr as object)) checkLessonTranslation(v, (tr as any)[k], `${path}.${k}`, script, errors);
  }
}

if (process.argv[1]?.endsWith('lesson-i18n.ts') && process.argv[2] === 'skeleton') {
  const root = join(__dirname, '..');
  const items = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const ids = topItems(root, Number(process.argv[3] ?? 30));
  console.log(JSON.stringify(Object.fromEntries(ids.map((id) => [id, lessonSkeleton(items.get(id)!)])), null, 2));
}
