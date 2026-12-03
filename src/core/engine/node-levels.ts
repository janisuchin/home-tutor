/**
 * Level model per skill-tree node (round 4, goal 5b; D-069). A subject level says "maths level 5";
 * a node model says what the child can do inside it: counting is secure, fractions are still new.
 *
 * For every node the child has touched, from the event log only (pure, offline):
 *  - level: one above the highest item level passed on the node (never below the subject level
 *    the child started from), capped at 10. Levels stay separate from age (brief section 24).
 *  - mastery 0..1: a weighted mix of the evidence. Recent evidence counts more (half-life 60 days).
 *    Check and simulation scores count fully, a game counts half (it practises, it does not test),
 *    a completion with no check counts 0.6, and an adult-confirmed stage counts 1 and lifts the
 *    floor (an adult saw it done).
 *  - state: new (no evidence) -> learning -> secure (mastery 0.7 and 2+ pieces of evidence) ->
 *    mastered (0.85 and 3+ pieces, or adult-confirmed can-apply / can-teach).
 *  - review: a secure or mastered node not practised for 45 days is due for a short review. The
 *    state never drops on its own (a child keeps what they reached), the review flag just asks.
 */
import type { Catalog, ItemMeta } from '../catalog';
import type { ProgressEvent } from '../model';
import { STAGES } from '../model';

export type NodeState = 'new' | 'learning' | 'secure' | 'mastered';
export interface NodeLevel {
  tree: string;
  node: string;
  level: number;
  mastery: number;
  evidence: number;
  state: NodeState;
  lastPractised?: number;
  review: boolean;
  adultConfirmed: boolean;
}

const DAY = 86_400_000;
const HALF_LIFE = 60 * DAY;
const REVIEW_AFTER = 45 * DAY;
const PASS = 0.67;

export const nodeKey = (tree: string, node: string) => `${tree}/${node}`;

interface Acc {
  tree: string;
  node: string;
  weightSum: number;
  scoreSum: number;
  evidence: number;
  best: number; // highest item level passed
  last?: number;
  adult: number; // highest adult-confirmed stage index
}

/**
 * @param baseLevels the subject level each node starts from (usually the child's subject level), by subject.
 */
export function nodeLevels(events: ProgressEvent[], catalog: Catalog, childId: string, now = Date.now(), baseLevels: Map<string, number> = new Map()): Map<string, NodeLevel> {
  const byId = new Map<string, ItemMeta>(catalog.items.map((i) => [i.id, i]));
  const compToNodes = new Map<string, { tree: string; node: string; item: ItemMeta }[]>();
  for (const i of catalog.items) for (const c of i.competencies) for (const s of i.skills) {
    const list = compToNodes.get(c) ?? [];
    list.push({ ...s, item: i });
    compToNodes.set(c, list);
  }
  const acc = new Map<string, Acc>();
  const subjectOfNode = new Map<string, string>();
  const get = (tree: string, node: string, subject: string) => {
    const k = nodeKey(tree, node);
    if (!subjectOfNode.has(k)) subjectOfNode.set(k, subject);
    let a = acc.get(k);
    if (!a) acc.set(k, (a = { tree, node, weightSum: 0, scoreSum: 0, evidence: 0, best: 0, adult: -1 }));
    return a;
  };
  const add = (a: Acc, score: number, weight: number, at: number, level?: number) => {
    const w = weight * Math.pow(0.5, Math.max(0, now - at) / HALF_LIFE);
    a.weightSum += w;
    a.scoreSum += w * score;
    a.evidence++;
    a.last = Math.max(a.last ?? 0, at);
    if (level !== undefined && score >= PASS) a.best = Math.max(a.best, level);
  };

  const mine = events.filter((e) => e.childId === childId).sort((x, y) => x.at - y.at);
  // Completions without a check score count once the log is read (a later check replaces them).
  const checked = new Set(mine.filter((e) => (e.type === 'check' || e.type === 'simulation') && e.itemId).map((e) => e.itemId!));
  for (const e of mine) {
    const item = e.itemId ? byId.get(e.itemId) : undefined;
    if (e.type === 'stage' && e.competencyId && e.stage) {
      const idx = STAGES.indexOf(e.stage);
      if (idx < 2 || e.by === 'child') continue; // only adult-confirmed stages
      const targets = item ? item.skills.map((s) => ({ ...s, item })) : (compToNodes.get(e.competencyId) ?? []).slice(0, 3);
      for (const t of targets) {
        const a = get(t.tree, t.node, t.item.subject);
        add(a, 1, 1, e.at, t.item.level);
        a.adult = Math.max(a.adult, idx);
      }
      continue;
    }
    if (!item || !item.skills.length) continue;
    for (const s of item.skills) {
      const a = get(s.tree, s.node, item.subject);
      if ((e.type === 'check' || e.type === 'simulation') && e.score !== undefined) add(a, e.score, 1, e.at, item.level);
      else if (e.type === 'game' && e.score !== undefined) add(a, e.score, 0.5, e.at);
      else if (e.type === 'completed' && !checked.has(item.id)) add(a, 0.6, 0.6, e.at, item.level);
    }
  }

  const out = new Map<string, NodeLevel>();
  for (const [k, a] of acc) {
    let mastery = a.weightSum > 0 ? a.scoreSum / a.weightSum : 0;
    // Little evidence keeps mastery modest: one perfect check is a good start, not mastery.
    mastery *= Math.min(1, 0.55 + 0.15 * a.evidence);
    if (a.adult >= 2) mastery = Math.max(mastery, a.adult >= 3 ? 0.9 : 0.75);
    mastery = Math.round(Math.min(1, mastery) * 100) / 100;
    const state: NodeState =
      a.evidence === 0 ? 'new' : a.adult >= 3 || (mastery >= 0.85 && a.evidence >= 3) ? 'mastered' : mastery >= 0.7 && a.evidence >= 2 ? 'secure' : 'learning';
    const base = baseLevels.get(subjectOfNode.get(k) ?? '') ?? 1;
    const level = Math.min(10, Math.max(base, a.best ? a.best + 1 : base));
    const review = (state === 'secure' || state === 'mastered') && a.last !== undefined && now - a.last > REVIEW_AFTER;
    out.set(k, { tree: a.tree, node: a.node, level, mastery, evidence: a.evidence, state, lastPractised: a.last, review, adultConfirmed: a.adult >= 2 });
  }
  return out;
}

/** Nodes due for a short review, oldest first (used to suggest a refresher). */
export function nodesToReview(levels: Map<string, NodeLevel>): NodeLevel[] {
  return [...levels.values()].filter((n) => n.review).sort((a, b) => (a.lastPractised ?? 0) - (b.lastPractised ?? 0));
}
