/**
 * Round-4 curriculum rules (D-060 to D-063):
 *  - the spine's milestones are unique and point at real skill-tree nodes;
 *  - every core-subject item links to a milestone of its subject and band and to that milestone's node;
 *  - every core-subject item opens with a hook, uses things found at home and has a short check;
 *  - the older bands use real-world problems; games, hooks and countries use known values;
 *  - coverage: every milestone has an item, minimum items per subject and band, every history and
 *    geography milestone has a country-neutral item, and full India and UAE packs.
 */
import {
  AGE_BANDS,
  CORE_SUBJECTS,
  GAME_IDS,
  HOOK_KINDS,
  type AgeBand,
  type ContentItem,
  type CoreSubject,
  type CurriculumSpine,
} from '../src/core/content-types';
import { coreSubjectOf } from '../src/core/subjects';

/** Minimum items per band for each subject (owner goal 1c). */
export const MIN_PER_BAND: Record<CoreSubject, number> = {
  mathematics: 10,
  science: 8,
  reading: 6,
  writing: 6,
  history: 6,
  geography: 6,
};
/** Countries with a full history and geography pack this round (goal 3c): items per band. */
export const NATIVE_PACKS: Record<string, number> = { IN: 6, AE: 6, GB: 6, US: 6, PK: 6 };
const OLDER: AgeBand[] = ['12-14', '15-17'];

export function validateCurriculum(
  items: ContentItem[],
  trees: Map<string, Set<string>>,
  spine: CurriculumSpine | undefined,
  stats: Record<string, number>,
): string[] {
  const e: string[] = [];
  for (const it of items) {
    const w = `item ${it.id}`;
    if (it.game !== undefined && !(GAME_IDS as readonly string[]).includes(it.game?.id)) e.push(`${w}: unknown game ${it.game?.id}`);
    if (it.hook !== undefined && (!HOOK_KINDS.includes(it.hook?.kind) || !it.hook?.text?.trim())) e.push(`${w}: hook needs a kind and text`);
    if (it.countries !== undefined && (!Array.isArray(it.countries) || !it.countries.length || it.countries.some((c) => !/^[A-Z]{2}$/.test(c))))
      e.push(`${w}: countries must be ISO alpha-2 codes`);
    if (it.homeObjects !== undefined && !Array.isArray(it.homeObjects)) e.push(`${w}: homeObjects must be an array`);
  }
  if (!spine) return e;

  const ms = new Map(spine.milestones.map((m) => [m.id, m]));
  if (ms.size !== spine.milestones.length) e.push('spine: duplicate milestone ids');
  for (const m of spine.milestones) {
    if (!(CORE_SUBJECTS as readonly string[]).includes(m.subject)) e.push(`milestone ${m.id}: unknown subject ${m.subject}`);
    if (!AGE_BANDS.includes(m.band)) e.push(`milestone ${m.id}: unknown band ${m.band}`);
    if (!trees.get(m.node?.tree)?.has(m.node?.node)) e.push(`milestone ${m.id}: unknown skill-tree node ${m.node?.tree}/${m.node?.node}`);
    if (!m.title?.trim()) e.push(`milestone ${m.id}: title required`);
  }

  const core = items.filter((i) => coreSubjectOf(i));
  const covered = new Set<string>();
  const neutral = new Set<string>();
  const perBand = new Map<string, number>();
  const native = new Map<string, number>();
  for (const it of core) {
    const subject = coreSubjectOf(it)!;
    const w = `item ${it.id}`;
    const m = it.milestone ? ms.get(it.milestone) : undefined;
    if (!it.milestone) e.push(`${w}: core ${subject} item needs a curriculum milestone`);
    else if (!m) e.push(`${w}: unknown milestone ${it.milestone}`);
    else {
      if (m.subject !== subject) e.push(`${w}: milestone ${m.id} is ${m.subject}, item is ${subject}`);
      if (!it.ageBands.includes(m.band)) e.push(`${w}: milestone ${m.id} is for ${m.band}, not in the item's bands`);
      if (!it.skills.some((s) => s.tree === m.node.tree && s.node === m.node.node))
        e.push(`${w}: skills must include the milestone node ${m.node.tree}/${m.node.node}`);
      covered.add(m.id);
      if (!it.countries) neutral.add(m.id);
      // Round 5 (goal 3): every country-native history and geography item names its sources.
      else if ((subject === 'history' || subject === 'geography') && !(it.sources ?? []).some((u) => /^https:\/\//.test(typeof u === 'string' ? u : (u as { url?: string }).url ?? '')))
        e.push(`${w}: country history and geography items need at least one https source`);
    }
    if (!it.skills.length) e.push(`${w}: needs a skill-tree node`);
    if (!it.hook) e.push(`${w}: needs a hook (game, story, puzzle, challenge or object)`);
    if (!it.homeObjects?.length) e.push(`${w}: needs homeObjects (things found at home)`);
    if (!it.check?.length && it.kind !== 'simulation' && it.kind !== 'project') e.push(`${w}: needs a short check`);
    for (const q of it.check ?? []) if (!q.explain?.trim()) e.push(`${w}: every check question needs a kind explanation`);
    if (it.ageBands.every((b) => OLDER.includes(b)) && (subject === 'mathematics' || subject === 'science') && !it.realWorld?.trim())
      e.push(`${w}: 12-17 maths and science items need a realWorld context`);
    for (const b of it.ageBands) perBand.set(`${subject}:${b}`, (perBand.get(`${subject}:${b}`) ?? 0) + 1);
    for (const c of it.countries ?? []) for (const b of it.ageBands) native.set(`${c}:${b}`, (native.get(`${c}:${b}`) ?? 0) + 1);
  }
  for (const m of spine.milestones) {
    if (!covered.has(m.id)) e.push(`milestone ${m.id}: no item teaches it yet`);
    else if ((m.subject === 'history' || m.subject === 'geography') && !neutral.has(m.id))
      e.push(`milestone ${m.id}: needs a country-neutral item so every child has history and geography`);
  }
  for (const s of CORE_SUBJECTS)
    for (const b of AGE_BANDS) {
      const n = perBand.get(`${s}:${b}`) ?? 0;
      stats[`${s}:${b}`] = n;
      if (n < MIN_PER_BAND[s]) e.push(`coverage: ${s} has ${n} items for ${b} (at least ${MIN_PER_BAND[s]})`);
    }
  for (const [c, min] of Object.entries(NATIVE_PACKS))
    for (const b of AGE_BANDS) {
      const n = native.get(`${c}:${b}`) ?? 0;
      stats[`native:${c}:${b}`] = n;
      if (n < min) e.push(`coverage: ${c} history and geography pack has ${n} items for ${b} (at least ${min})`);
    }
  stats.coreItems = core.length;
  stats.milestones = spine.milestones.length;
  stats.withGames = items.filter((i) => i.game).length;
  return e;
}
