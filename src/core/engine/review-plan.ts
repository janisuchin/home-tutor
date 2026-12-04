/**
 * Spaced review driven by the ladders and the node level model (round 5, goal 7; D-078).
 *
 * Two sources decide what comes back for a short review, on top of the per-item gaps of D-056:
 *  - LADDER STEPS: a step the learner really passed (not one only assumed or placed by a starting
 *    check) comes back after growing gaps counted from its passes: 3, 7, 21, 60 and 120 days. Its
 *    first LEARN IT lesson is the refresher. Practice items of the step count as passes too, so
 *    a child who keeps using a step does not get it back.
 *  - SKILL-TREE NODES: a secure or mastered node not practised for 45 days (node-levels.ts) brings
 *    back one item the learner already did on that node: the ladder lesson for the node if there
 *    is one, else the done item with the best check score, else the most recent done item.
 * Pure and offline. The engine marks these as reviews; Today keeps at most one review a day.
 */
import type { Catalog } from '../catalog';
import type { ProgressEvent } from '../model';
import type { ChildProgress } from './progress';
import { REVIEW_GAPS_DAYS } from './spaced';
import { nodeKey, nodeLevels, nodesToReview } from './node-levels';
import type { LadderMap } from './recommend';
import type { Reason } from './recommend';

const DAY = 86_400_000;

export interface ReviewTarget {
  itemId: string;
  /** When it became due (for ordering: most overdue first). */
  dueAt: number;
  reason: Reason;
  source: 'step' | 'node';
}

/** When a passed step is next due for review, or undefined if it was never really passed. */
export function stepReviewAt(passes: number[] | undefined): number | undefined {
  if (!passes?.length) return undefined;
  const last = Math.max(...passes);
  return last + REVIEW_GAPS_DAYS[Math.min(passes.length, REVIEW_GAPS_DAYS.length) - 1] * DAY;
}

export function reviewTargets(catalog: Catalog, events: ProgressEvent[], progress: ChildProgress, ladders: LadderMap, childId: string, now: number): Map<string, ReviewTarget> {
  const out = new Map<string, ReviewTarget>();
  const add = (t: ReviewTarget) => {
    const had = out.get(t.itemId);
    if (!had || t.dueAt < had.dueAt) out.set(t.itemId, t);
  };
  // Ladder steps, from their own passes.
  const stepLessonForNode = new Map<string, string>();
  for (const { meta, status } of ladders.values()) {
    for (const s of meta.steps) {
      if (status.states.get(s.id) !== 'done' || !s.lessons[0]) continue;
      stepLessonForNode.set(nodeKey(s.node.tree, s.node.node), s.lessons[0]);
      const at = stepReviewAt(status.passes.get(s.id));
      if (at !== undefined && now >= at) add({ itemId: s.lessons[0], dueAt: at, reason: { key: 'reason.reviewStep', vars: { step: s.title } }, source: 'step' });
    }
  }
  // Skill-tree nodes not practised for a while.
  const due = nodesToReview(nodeLevels(events, catalog, childId, now, progress.subjectLevels));
  if (due.length) {
    const onNode = new Map<string, string[]>();
    for (const i of catalog.items)
      if (progress.completed.get(i.id)) for (const s of i.skills) onNode.set(nodeKey(s.tree, s.node), [...(onNode.get(nodeKey(s.tree, s.node)) ?? []), i.id]);
    for (const n of due) {
      const k = nodeKey(n.tree, n.node);
      const done = onNode.get(k) ?? [];
      const lesson = stepLessonForNode.get(k);
      const pick =
        (lesson && progress.completed.get(lesson) ? lesson : undefined) ??
        [...done].sort((a, b) => (progress.checkScores.get(b) ?? -1) - (progress.checkScores.get(a) ?? -1) || (progress.lastDone.get(b) ?? 0) - (progress.lastDone.get(a) ?? 0))[0];
      if (!pick) continue;
      const subject = catalog.items.find((i) => i.id === pick)?.subject ?? '';
      add({ itemId: pick, dueAt: (n.lastPractised ?? 0) + 45 * DAY, reason: { key: 'reason.reviewNode', vars: { subject } }, source: 'node' });
    }
  }
  return out;
}
