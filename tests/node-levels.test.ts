import { describe, expect, it } from 'vitest';
import { nodeKey, nodeLevels, nodesToReview } from '../src/core/engine/node-levels';
import type { Catalog } from '../src/core/catalog';
import type { ProgressEvent } from '../src/core/model';

const DAY = 86_400_000;
const NOW = 1_800_000_000_000;
const cat = {
  items: [
    { id: 'a', subject: 'mathematics', area: 'core-academics', level: 3, competencies: ['count'], skills: [{ tree: 'ac-maths', node: 'counting' }] },
    { id: 'b', subject: 'mathematics', area: 'core-academics', level: 5, competencies: ['count'], skills: [{ tree: 'ac-maths', node: 'counting' }] },
    { id: 'f', subject: 'mathematics', area: 'core-academics', level: 6, competencies: ['frac'], skills: [{ tree: 'ac-maths', node: 'fractions' }] },
  ],
} as unknown as Catalog;
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c', at: NOW, by: 'child', type: 'completed', ...p });
const K = nodeKey('ac-maths', 'counting');

describe('node level model', () => {
  it('is empty without evidence, and ignores other children', () => {
    expect(nodeLevels([ev({ childId: 'other', itemId: 'a' })], cat, 'c', NOW).size).toBe(0);
  });
  it('one good check is a start (learning), not mastery', () => {
    const m = nodeLevels([ev({ itemId: 'a' }), ev({ type: 'check', itemId: 'a', score: 1 })], cat, 'c', NOW);
    expect(m.get(K)).toMatchObject({ state: 'learning', level: 4, evidence: 1 });
    expect(m.get(K)!.mastery).toBeLessThan(0.85);
  });
  it('becomes secure, then mastered, with more good evidence; level rises above the best passed item', () => {
    const e = [ev({ type: 'check', itemId: 'a', score: 1 }), ev({ type: 'check', itemId: 'b', score: 0.9 })];
    expect(nodeLevels(e, cat, 'c', NOW).get(K)).toMatchObject({ state: 'secure', level: 6 });
    e.push(ev({ type: 'check', itemId: 'b', score: 1 }));
    expect(nodeLevels(e, cat, 'c', NOW).get(K)!.state).toBe('mastered');
  });
  it('a failed check does not raise the level; games count but do not set the level', () => {
    const m = nodeLevels([ev({ type: 'check', itemId: 'b', score: 0.3 }), ev({ type: 'game', itemId: 'b', score: 1, text: 'number-line' })], cat, 'c', NOW, new Map([['mathematics', 2]]));
    expect(m.get(K)!.level).toBe(2);
    expect(m.get(K)!.state).toBe('learning');
  });
  it('an adult-confirmed stage lifts the floor; a child cannot confirm it', () => {
    const child = nodeLevels([ev({ type: 'stage', competencyId: 'frac', stage: 'can-apply', by: 'child' })], cat, 'c', NOW);
    expect(child.size).toBe(0);
    const adult = nodeLevels([ev({ type: 'stage', competencyId: 'frac', stage: 'can-apply', by: 'parent' })], cat, 'c', NOW);
    expect(adult.get(nodeKey('ac-maths', 'fractions'))).toMatchObject({ state: 'mastered', adultConfirmed: true, level: 7 });
  });
  it('old evidence counts less, and a secure node unused for 45 days asks for a review without dropping', () => {
    const old = [ev({ type: 'check', itemId: 'a', score: 1, at: NOW - 100 * DAY }), ev({ type: 'check', itemId: 'b', score: 1, at: NOW - 90 * DAY }), ev({ type: 'check', itemId: 'b', score: 1, at: NOW - 80 * DAY })];
    const m = nodeLevels(old, cat, 'c', NOW);
    expect(m.get(K)).toMatchObject({ state: 'mastered', review: true });
    expect(nodesToReview(m).map((x) => x.node)).toEqual(['counting']);
    // a recent poor score outweighs old good ones
    const mixed = nodeLevels([...old, ev({ type: 'check', itemId: 'b', score: 0, at: NOW })], cat, 'c', NOW);
    expect(mixed.get(K)!.mastery).toBeLessThan(m.get(K)!.mastery);
  });
});
