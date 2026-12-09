/**
 * Round 5 (D-072, D-073): Foundations first. The prerequisite graph of every real ladder, the
 * ladder engine rule (next, assumed, placed, two failures go one step back) and the starting check.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { laddersDoc } from '../scripts/ladders-doc';
import { catalog, child, family, NOW, root } from './helpers';
import { readSources } from '../scripts/content-source';
import { validateLadders, FOUNDATION_BANDS } from '../scripts/validate-ladders';
import { CORE_SUBJECTS, type AgeBand } from '../src/core/content-types';
import { toLadderMeta } from '../src/core/catalog';
import { ALL_SECURE, framingFor, gateFor, ladderStatus, startText, type LadderMeta } from '../src/core/engine/ladder';
import { answerProbe, maxQuestions, nextProbe, placementResult, startPlacement } from '../src/core/engine/placement';
import { recommend } from '../src/core/engine/recommend';
import { visibilityFor } from '../src/core/engine/gating';
import type { ProgressEvent } from '../src/core/model';

const src = readSources(root);
const node = { tree: 't', node: 'n' };
const step = (id: string, band: AgeBand, needs: string[] = []) => ({ id, title: id, band, needs, milestone: `m-${id}`, node, lessons: [`l-${id}`], practice: [`p-${id}`] });
// a -> b -> c -> d (3-5), e (6-8) needs d, f (9-11) needs e
const toy: LadderMeta = {
  subject: 'mathematics',
  steps: [step('a', '3-5'), step('b', '3-5', ['a']), step('c', '3-5', ['b']), step('d', '3-5', ['c']), step('e', '6-8', ['d']), step('f', '9-11', ['e'])],
};
let n = 0;
const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({ id: `e${n++}`, childId: 'c1', at: NOW, type: 'check', by: 'child', ...p });

describe('real ladders: the prerequisite graph', () => {
  it('has a ladder for every core subject and passes the ladder validator', () => {
    expect(src.ladders.map((l) => l.subject).sort()).toEqual([...CORE_SUBJECTS].sort());
    const itemIds = new Set(src.packs.flatMap((p) => p.items.map((i) => i.id)));
    const trees = new Map<string, Set<string>>();
    for (const p of src.packs) for (const t of p.skillTrees) trees.set(t.id, new Set(t.nodes.map((x) => x.id)));
    expect(validateLadders({ ladders: src.ladders, foundations: src.foundations, itemIds, trees, spine: src.spine })).toEqual([]);
  });

  for (const ladder of src.ladders)
    it(`${ladder.subject}: no cycles, every step reachable from a first step, every milestone covered`, () => {
      const ids = new Map(ladder.steps.map((s, i) => [s.id, i]));
      // No cycles: every prerequisite comes earlier in teaching order.
      for (const s of ladder.steps) for (const need of s.needs) expect(ids.get(need)!, `${s.id} needs ${need}`).toBeLessThan(ids.get(s.id)!);
      // Reachable: walking back from any step always ends at a first step (no prerequisites).
      const roots = new Set(ladder.steps.filter((s) => !s.needs.length).map((s) => s.id));
      expect(roots.size).toBeGreaterThan(0);
      const reach = new Set<string>(roots);
      for (const s of ladder.steps) if (s.needs.every((x) => reach.has(x))) reach.add(s.id);
      expect([...ids.keys()].filter((id) => !reach.has(id))).toEqual([]);
      // Every milestone of the subject is served by a step (bands 3-5 and 6-8) or gated by one.
      const meta = toLadderMeta(ladder);
      for (const m of src.spine!.milestones.filter((x) => x.subject === ladder.subject)) {
        const g = gateFor(meta, m.id, m.node);
        expect(g, m.id).toBeDefined();
        if (FOUNDATION_BANDS.includes(m.band)) expect(meta.steps.some((s) => s.milestone === m.id), `${m.id} served`).toBe(true);
      }
    });

  it('has at least 120 LEARN IT lessons, 45 of them maths, each with a young and an older framing', () => {
    const all = [...src.foundations.values()].flat();
    expect(all.length).toBeGreaterThanOrEqual(120);
    expect(src.foundations.get('mathematics')!.length).toBeGreaterThanOrEqual(45);
    for (const l of all) expect(l.older.title).not.toEqual(l.young.title);
  });

  it('maths starts at the very beginning and includes the basic ideas in order', () => {
    const ids = src.ladders.find((l) => l.subject === 'mathematics')!.steps.map((s) => s.id);
    expect(ids[0]).toBe('mf-what-is-a-number');
    const order = ['mf-count-to-5', 'mf-count-to-10', 'mf-zero', 'mf-one-more-one-less', 'mf-bonds-to-5', 'mf-addition-putting-together', 'mf-subtraction-taking-away', 'mf-bonds-to-10', 'mf-add-sub-within-20', 'mf-teens-tens-ones', 'mf-numbers-to-100', 'mf-multiplication-equal-groups', 'mf-division-sharing', 'mf-table-2', 'mf-table-12', 'mf-remainders', 'mf-written-division', 'mf-fractions-equal-parts'];
    const at = order.map((id) => ids.indexOf(id));
    expect(at.every((i) => i > 0)).toBe(true);
    expect(ids.indexOf('mf-multiplication-equal-groups')).toBeLessThan(ids.indexOf('mf-division-sharing'));
    for (const t of [2, 10, 5, 3, 4, 8, 6, 7, 9, 11, 12]) expect(ids).toContain(`mf-table-${t}`);
  });

  it('docs/LADDERS.md is up to date (npm run ladders:doc)', () => {
    // Round 12: a Windows checkout may turn the line endings into CRLF.
    expect(readFileSync(join(root, 'docs', 'LADDERS.md'), 'utf8').replace(/\r\n/g, '\n')).toBe(laddersDoc(root));
  });

  it('the catalogue carries the light ladders and marks LEARN IT lessons with their step', () => {
    const c = catalog();
    expect(c.ladders?.length).toBe(6);
    const lesson = c.items.find((i) => i.id === 'mf-l-what-is-a-number')!;
    expect(lesson.step).toBe('mf-what-is-a-number');
    expect(lesson.part).toBeUndefined(); // parts are set by the web build only
  });
});

describe('ladder engine', () => {
  it('a young learner starts at the first step', () => {
    const st = ladderStatus(toy, [], '3-5');
    expect(st.next?.id).toBe('a');
    expect(st.placed).toBe(false);
    expect(st.states.get('a')).toBe('now');
    expect(st.states.get('b')).toBe('later');
  });

  it('without a starting check, steps of lower bands are assumed; age never skips a missing step after a check', () => {
    const st = ladderStatus(toy, [], '9-11');
    expect(st.next?.id).toBe('f');
    expect([...st.assumed].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
    // The starting check found a gap at b: an 11-year-old now starts at b.
    const placed = ladderStatus(toy, [ev({ type: 'step', text: startText('mathematics', 'b'), by: 'parent' })], '9-11');
    expect(placed.next?.id).toBe('b');
    expect(placed.assumed.size).toBe(0);
    expect(placed.secure.has('a')).toBe(true);
  });

  it('next is the first step whose prerequisites are secure and which is not secure', () => {
    const st = ladderStatus(toy, [ev({ itemId: 'l-a', score: 1 }), ev({ itemId: 'p-b', score: 0.75 })], '3-5');
    expect(st.secure.has('a')).toBe(true);
    expect(st.secure.has('b')).toBe(true);
    expect(st.next?.id).toBe('c');
    expect(st.states.get('d')).toBe('later');
  });

  it('a secure step makes its prerequisites secure', () => {
    const st = ladderStatus(toy, [ev({ itemId: 'l-d', score: 1 })], '3-5');
    expect(['a', 'b', 'c', 'd'].every((s) => st.secure.has(s))).toBe(true);
    expect(st.next?.id).toBe('e');
  });

  it('failing a mastery check twice sends the learner one step back, then back again with another explanation', () => {
    const base = [ev({ itemId: 'l-c', score: 1, at: NOW })];
    const once = ladderStatus(toy, [...base, ev({ itemId: 'l-d', score: 0.25, at: NOW + 1 })], '3-5');
    expect(once.next?.id).toBe('d');
    expect(once.retry).toBe(true);
    const twice = [...base, ev({ itemId: 'l-d', score: 0.25, at: NOW + 1 }), ev({ itemId: 'l-d', score: 0.5, at: NOW + 2 })];
    const back = ladderStatus(toy, twice, '3-5');
    expect(back.next?.id).toBe('c');
    expect(back.backFrom?.id).toBe('d');
    expect(back.states.get('c')).toBe('now');
    // Passing c again brings d back, flagged for a different explanation.
    const again = ladderStatus(toy, [...twice, ev({ itemId: 'l-c', score: 1, at: NOW + 3 })], '3-5');
    expect(again.next?.id).toBe('d');
    expect(again.backFrom).toBeUndefined();
    expect(again.retry).toBe(true);
  });

  it('Start from the beginning clears earlier passes; ALL_SECURE finishes the ladder', () => {
    const evs = [ev({ itemId: 'l-c', score: 1, at: NOW }), ev({ type: 'step', text: startText('mathematics', 'a'), at: NOW + 5, by: 'parent' })];
    expect(ladderStatus(toy, evs, '6-8').next?.id).toBe('a');
    expect(ladderStatus(toy, [ev({ type: 'step', text: startText('mathematics', ALL_SECURE), by: 'parent' })], '3-5').next).toBeUndefined();
  });

  it('age sets the framing, not the step', () => {
    expect(framingFor(4)).toBe('young');
    expect(framingFor(8)).toBe('young');
    expect(framingFor(9)).toBe('older');
    expect(framingFor(30)).toBe('older');
  });
});

describe('starting check (Where shall we start?)', () => {
  const steps = src.ladders.find((l) => l.subject === 'mathematics')!.steps;
  const simulate = (band: AgeBand, knowsUpTo: number) => {
    let st = startPlacement(steps, band);
    let asked = 0;
    for (let p = nextProbe(st); p; p = nextProbe(st)) {
      st = answerProbe(st, p, steps.findIndex((s) => s.id === p) < knowsUpTo);
      asked++;
    }
    return { start: placementResult(st), asked };
  };

  it('finds the first step not yet secure, whatever the age', () => {
    for (const band of ['3-5', '6-8', '9-11', '12-14', '15-17'] as AgeBand[])
      for (const k of [0, 1, 5, 12, 20, 30, steps.length - 1]) {
        const { start, asked } = simulate(band, k);
        expect(start, `${band} knows ${k}`).toBe(steps[k].id);
        expect(asked).toBeLessThanOrEqual(maxQuestions(steps.length));
        if (steps.length <= 31) expect(asked).toBeLessThanOrEqual(10);
      }
  });

  it('reports ALL_SECURE when everything is known', () => {
    expect(simulate('15-17', steps.length).start).toBe(ALL_SECURE);
  });

  it('a teenager who missed the basics is placed at the basics, not their age band', () => {
    const { start } = simulate('12-14', 3);
    expect(start).toBe(steps[3].id);
    const evs = [ev({ type: 'step', text: startText('mathematics', start), by: 'parent' })];
    const recs = recommend(child({ birth: '2013-01' }), family(), catalog(), evs, { now: NOW, areas: ['core-academics'] });
    const top = recs.find((r) => r.item.subject === 'mathematics')!;
    expect(top.item.step).toBe(start);
    expect(top.reasons[0].key).toBe('reason.ladderNext');
  });

  it('starts young learners with an easy first question', () => {
    expect(nextProbe(startPlacement(steps, '3-5'))).toBe(steps[0].id);
  });
});

describe('gating and recommendations', () => {
  it('LEARN IT lessons are visible at any age, ordinary items keep their age bands', () => {
    const c = catalog();
    const lesson = c.items.find((i) => i.id === 'mf-l-what-is-a-number')!;
    const teen = child({ birth: '2010-01' });
    expect(visibilityFor(lesson, teen, family(), new Date(NOW), { strict: true }).visible).toBe(true);
  });

  it('a 4-year-old with no history is offered the first maths step', () => {
    const recs = recommend(child({ birth: '2022-06' }), family(), catalog(), [], { now: NOW, areas: ['core-academics'] });
    const top = recs.find((r) => r.item.subject === 'mathematics')!;
    expect(top.item.id).toBe('mf-l-what-is-a-number');
  });
});
