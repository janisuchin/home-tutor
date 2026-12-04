/** Spaced review driven by ladder steps and the node level model (round 5, goal 7; D-078). */
import { describe, expect, it } from 'vitest';
import { catalog, child, family, NOW } from './helpers';
import { stepReviewAt, reviewTargets } from '../src/core/engine/review-plan';
import { ladderStatuses, recommend, todayPlan } from '../src/core/engine/recommend';
import { deriveProgress } from '../src/core/engine/progress';
import { startText } from '../src/core/engine/ladder';
import type { ProgressEvent } from '../src/core/model';

const DAY = 86_400_000;
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `r${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });
const passStep = (lesson: string, at: number) => [ev({ type: 'completed', itemId: lesson, at }), ev({ itemId: lesson, score: 1, at })];

describe('step review gaps', () => {
  it('grows with each pass: 3, 7, 21, 60, then 120 days', () => {
    expect(stepReviewAt(undefined)).toBeUndefined();
    expect(stepReviewAt([0])).toBe(3 * DAY);
    expect(stepReviewAt([0, 10])).toBe(10 + 7 * DAY);
    expect(stepReviewAt([0, 1, 2, 3, 4, 5, 6])).toBe(6 + 120 * DAY);
  });
});

describe('review targets', () => {
  const c = catalog();
  const kid = child({ birth: '2021-01' });
  const plan = (evs: ProgressEvent[], now: number) => {
    const progress = deriveProgress(kid, evs, c, now);
    return reviewTargets(c, evs, progress, ladderStatuses(c, evs, '3-5'), kid.id, now);
  };
  const start = ev({ type: 'step', text: startText('mathematics', 'mf-what-is-a-number'), at: NOW - 30 * DAY, by: 'parent' });

  it('a step passed once comes back after 3 days, with its first LEARN IT lesson', () => {
    const evs = [start, ...passStep('mf-l-what-is-a-number', NOW - 20 * DAY)];
    const t = plan(evs, NOW).get('mf-l-what-is-a-number');
    expect(t).toMatchObject({ source: 'step', reason: { key: 'reason.reviewStep' } });
    expect(plan(evs, NOW - 18 * DAY).has('mf-l-what-is-a-number')).toBe(false);
  });

  it('steps only placed by a starting check or assumed from age are not reviewed', () => {
    const placed = ev({ type: 'step', text: startText('mathematics', 'mf-count-to-10'), at: NOW - 100 * DAY, by: 'parent' });
    const t = plan([placed], NOW);
    expect([...t.values()].filter((x) => x.source === 'step')).toEqual([]);
  });

  it('a node not practised for 45 days brings back something the learner already did on it', () => {
    const it0 = c.items.find((i) => i.id === 'mf-l-what-is-a-number')!;
    const old = NOW - 200 * DAY;
    const evs = [start, ...passStep(it0.id, old), ...passStep(it0.id, old + DAY), ...passStep(it0.id, old + 2 * DAY)];
    const t = [...plan(evs, NOW).values()];
    expect(t.some((x) => x.itemId === it0.id)).toBe(true);
    const recs = recommend(kid, family(), c, evs, { now: NOW });
    const r = recs.find((x) => x.item.id === it0.id)!;
    expect(r.review).toBe(true);
    expect(r.reasons.some((x) => x.key === 'reason.reviewStep' || x.key === 'reason.reviewNode')).toBe(true);
  });

  it('Today keeps at most one review a day', () => {
    const old = NOW - 90 * DAY;
    const evs = [start, ...['mf-l-what-is-a-number', 'mf-l-count-to-5'].flatMap((id, i) => passStep(id, old + i))];
    const today = todayPlan(kid, family(), c, evs, NOW);
    expect(today.filter((r) => r.review).length).toBeLessThanOrEqual(1);
  });
});
