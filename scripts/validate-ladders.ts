/**
 * Round-5 ladder rules (D-072, Foundations first):
 *  - every step has an id with its subject prefix, a title, an idea, a band, words, mistakes, a
 *    teaching note, things to say, a starting-check probe, at least one LEARN IT lesson and one practice;
 *  - prerequisites come earlier in the file (so there are no cycles and file order is a teaching order);
 *  - a step serves a real milestone of its subject and band and uses that milestone's skill-tree node;
 *  - every milestone of the first two bands (3-5, 6-8) is served by a step;
 *  - every LEARN IT lesson has a young and an older framing, each concrete, pictorial and abstract,
 *    a worked example, a try-together, try-alone questions and a 4-question mastery check.
 *
 * Run for one subject while writing content: npx tsx scripts/validate-ladders.ts mathematics
 */
import { join } from 'node:path';
import {
  AGE_BANDS,
  GAME_IDS,
  HOOK_KINDS,
  type CheckQuestion,
  type CurriculumSpine,
  type FoundationLesson,
  type Ladder,
  type LearnFraming,
} from '../src/core/content-types';

export const STEP_PREFIX: Record<string, string> = {
  mathematics: 'mf-',
  reading: 'rf-',
  writing: 'wf-',
  science: 'sf-',
  history: 'hf-',
  geography: 'gf-',
};
/** Bands whose every milestone must be served by a ladder step. */
export const FOUNDATION_BANDS = ['3-5', '6-8'];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

function checkQ(where: string, q: CheckQuestion | undefined, e: string[]) {
  if (!q || !str(q.question)) return void e.push(`${where}: question text required`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4 || !q.options.every(str))
    e.push(`${where}: 2-4 non-empty options`);
  else if (new Set(q.options).size !== q.options.length) e.push(`${where}: options must differ`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) e.push(`${where}: answer must index an option`);
  if (!str(q.explain)) e.push(`${where}: kind explanation required`);
}

function checkFraming(where: string, f: LearnFraming | undefined, e: string[]) {
  if (!f) return void e.push(`${where}: framing missing`);
  for (const k of ['title', 'summary', 'why', 'see', 'draw', 'write'] as const) if (!str(f[k])) e.push(`${where}: ${k} required`);
  if (!f.example || !str(f.example.problem) || !Array.isArray(f.example.steps) || f.example.steps.length < 2 || !f.example.steps.every(str) || !str(f.example.answer))
    e.push(`${where}: example needs a problem, at least 2 steps and an answer`);
  checkQ(`${where} together`, f.together, e);
  if (!Array.isArray(f.alone) || f.alone.length < 1) e.push(`${where}: at least one try-alone question`);
  else f.alone.forEach((q, i) => checkQ(`${where} alone ${i}`, q, e));
  if (!Array.isArray(f.check) || f.check.length !== 4) e.push(`${where}: mastery check must have exactly 4 questions`);
  else f.check.forEach((q, i) => checkQ(`${where} check ${i}`, q, e));
}

export interface LadderInput {
  ladders: Ladder[];
  foundations: Map<string, FoundationLesson[]>;
  /** Every item id in the content (for practice links). */
  itemIds: Set<string>;
  trees: Map<string, Set<string>>;
  spine?: CurriculumSpine;
  /** Only report this subject (while writing content); also skips cross-subject coverage. */
  only?: string;
}

export function validateLadders(input: LadderInput, stats: Record<string, number> = {}): string[] {
  const e: string[] = [];
  const ms = new Map((input.spine?.milestones ?? []).map((m) => [m.id, m]));
  const lessonIds = new Set<string>();
  for (const ladder of input.ladders) {
    if (input.only && ladder.subject !== input.only) continue;
    const prefix = STEP_PREFIX[ladder.subject];
    const seen = new Set<string>();
    const lessons = input.foundations.get(ladder.subject) ?? [];
    const lessonById = new Map(lessons.map((l) => [l.id, l]));
    if (lessonById.size !== lessons.length) e.push(`${ladder.subject}: duplicate LEARN IT lesson ids`);
    const served = new Set<string>();
    for (const s of ladder.steps) {
      const w = `step ${s?.id ?? '(no id)'}`;
      if (!str(s.id) || !ID_RE.test(s.id) || !s.id.startsWith(prefix)) e.push(`${w}: id must be kebab-case and start with ${prefix}`);
      if (seen.has(s.id)) e.push(`${w}: duplicate step id`);
      for (const k of ['title', 'idea', 'teach'] as const) if (!str(s[k])) e.push(`${w}: ${k} required`);
      if (!AGE_BANDS.includes(s.band)) e.push(`${w}: unknown band ${s.band}`);
      if (!Array.isArray(s.needs)) e.push(`${w}: needs must be a list`);
      else
        for (const n of s.needs)
          if (!seen.has(n)) e.push(`${w}: needs ${n}, which must be an earlier step of the same ladder`);
      for (const k of ['words', 'mistakes', 'say'] as const) if (!Array.isArray(s[k]) || !s[k].length || !s[k].every(str)) e.push(`${w}: ${k} needs at least one entry`);
      const m = ms.get(s.milestone);
      if (!m) e.push(`${w}: unknown milestone ${s.milestone}`);
      else {
        if (m.subject !== ladder.subject) e.push(`${w}: milestone ${m.id} is ${m.subject}`);
        if (m.band !== s.band) e.push(`${w}: milestone ${m.id} is for ${m.band}, the step says ${s.band}`);
        if (s.node?.tree !== m.node.tree || s.node?.node !== m.node.node) e.push(`${w}: node must be the milestone node ${m.node.tree}/${m.node.node}`);
        served.add(m.id);
      }
      if (!input.trees.get(s.node?.tree)?.has(s.node?.node)) e.push(`${w}: unknown skill-tree node`);
      checkQ(`${w} probe`, s.probe, e);
      if (!Array.isArray(s.lessons) || !s.lessons.length) e.push(`${w}: at least one LEARN IT lesson`);
      else
        for (const id of s.lessons) {
          const l = lessonById.get(id);
          if (!l) e.push(`${w}: LEARN IT lesson ${id} not found in foundations/${ladder.subject}`);
          else if (l.step !== s.id) e.push(`${w}: lesson ${id} says it teaches ${l.step}`);
        }
      if (!Array.isArray(s.practice) || !s.practice.length) e.push(`${w}: at least one practice item or game`);
      else for (const id of s.practice) if (!input.itemIds.has(id)) e.push(`${w}: practice item ${id} does not exist`);
      seen.add(s.id);
    }
    const roots = ladder.steps.filter((s) => !s.needs?.length);
    if (!roots.length) e.push(`${ladder.subject}: the ladder needs a first step with no prerequisites`);
    for (const l of lessons) {
      const w = `lesson ${l?.id ?? '(no id)'}`;
      if (!str(l.id) || !ID_RE.test(l.id)) e.push(`${w}: id must be kebab-case`);
      if (lessonIds.has(l.id)) e.push(`${w}: duplicate lesson id`);
      lessonIds.add(l.id);
      if (!seen.has(l.step)) e.push(`${w}: unknown step ${l.step}`);
      else if (!ladder.steps.find((s) => s.id === l.step)?.lessons.includes(l.id)) e.push(`${w}: its step does not list it`);
      if (!str(l.emoji)) e.push(`${w}: emoji required`);
      if (!Number.isInteger(l.level) || l.level < 1 || l.level > 10) e.push(`${w}: level 1-10`);
      if (!Number.isInteger(l.minutes) || l.minutes < 3 || l.minutes > 40) e.push(`${w}: minutes 3-40`);
      if (!HOOK_KINDS.includes(l.hookKind)) e.push(`${w}: hookKind must be one of ${HOOK_KINDS.join(', ')}`);
      if (!Array.isArray(l.homeObjects) || !l.homeObjects.length) e.push(`${w}: homeObjects required`);
      if (!Array.isArray(l.interests)) e.push(`${w}: interests must be a list`);
      if (!str(l.adultNote)) e.push(`${w}: adultNote required`);
      if (!str(l.another)) e.push(`${w}: another (a different explanation) required`);
      if (l.game && !(GAME_IDS as readonly string[]).includes(l.game.id)) e.push(`${w}: unknown game ${l.game.id}`);
      checkFraming(`${w} young`, l.young, e);
      checkFraming(`${w} older`, l.older, e);
      if (l.young?.title && l.young.title === l.older?.title) e.push(`${w}: the older framing needs its own title`);
    }
    if (input.spine)
      for (const m of input.spine.milestones)
        if (m.subject === ladder.subject && FOUNDATION_BANDS.includes(m.band) && !served.has(m.id))
          e.push(`${ladder.subject}: milestone ${m.id} (${m.band}) is not served by any ladder step`);
    stats[`ladder:${ladder.subject}`] = ladder.steps.length;
    stats[`foundations:${ladder.subject}`] = lessons.length;
  }
  return e;
}

if (require.main === module) {
  // Standalone: npx tsx scripts/validate-ladders.ts [subject]
  const { readSources } = require('./content-source') as typeof import('./content-source');
  const root = join(__dirname, '..');
  const src = readSources(root);
  const only = process.argv[2];
  const itemIds = new Set(src.packs.flatMap((p) => p.items.map((i) => i.id)));
  const trees = new Map<string, Set<string>>();
  for (const p of src.packs) for (const t of p.skillTrees) trees.set(t.id, new Set(t.nodes.map((n) => n.id)));
  const stats: Record<string, number> = {};
  const errors = [...src.errors, ...validateLadders({ ladders: src.ladders, foundations: src.foundations, itemIds, trees, spine: src.spine, only }, stats)];
  console.log(stats);
  if (errors.length) {
    console.error(errors.slice(0, 200).join('\n'));
    console.error(`${errors.length} error(s)`);
    process.exit(1);
  }
  console.log('ladders ok');
}
