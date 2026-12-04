/**
 * Foundations first (round 5, D-072): where each learner is on the ladder of every core subject.
 *
 * Rules (pure, offline, from the event log):
 *  - a step is secure when a mastery check of one of its lessons or practice items scored 3 of 4 or
 *    better, when a starting check placed the learner after it, or when a later step is secure (a
 *    secure step implies its prerequisites);
 *  - without any starting check, steps of the bands below the learner's own band count as assumed,
 *    so nothing changes for a child at their level; the starting check or Start from the beginning
 *    replaces the assumption with what the learner really knows, whatever their age;
 *  - next = the first step (in teaching order) whose prerequisites are secure and which is not secure;
 *  - failing a mastery check of the next step twice sends the learner one step back (its last
 *    prerequisite), and when that is passed again the step comes back with a different explanation.
 *
 * Age sets the look and the framing (young 3-8, older 9 and up), never the step.
 */
import { AGE_BANDS, type AgeBand, type CoreSubject } from '../content-types';
import type { ProgressEvent } from '../model';

/** 3 of 4 right is secure. */
export const SECURE_SCORE = 0.75;

/** The light ladder data the engine needs; it ships in the catalogue (titles only, no teaching text). */
export interface StepMeta {
  id: string;
  title: string;
  band: AgeBand;
  needs: string[];
  milestone: string;
  node: { tree: string; node: string };
  lessons: string[];
  practice: string[];
}
export interface LadderMeta {
  subject: CoreSubject;
  steps: StepMeta[];
}

export type StepState = 'done' | 'now' | 'ready' | 'later';

export interface LadderStatus {
  subject: CoreSubject;
  /** Secure step ids (passed, placed or assumed). */
  secure: Set<string>;
  /** Of those, the ones only assumed from age (no starting check yet). */
  assumed: Set<string>;
  /** True once a starting check (or Start from the beginning) was recorded. */
  placed: boolean;
  /** The step to learn now. Undefined when the whole ladder is secure. */
  next?: StepMeta;
  /** Set when the learner went one step back: the step they will return to. */
  backFrom?: StepMeta;
  /** The next step was failed before: show the different explanation first. */
  retry: boolean;
  states: Map<string, StepState>;
  /** Times of passed mastery checks per step since the latest start (for spaced review, D-078). */
  passes: Map<string, number[]>;
}

/** Event text of a starting-check result or Start from the beginning: start:<subject>:<stepId>. */
export const startText = (subject: string, stepId: string) => `start:${subject}:${stepId}`;
/** Start text for a ladder that is secure to the end. */
export const ALL_SECURE = '*';

export function framingFor(age: number): 'young' | 'older' {
  return age <= 8 ? 'young' : 'older';
}

function latestStart(ladder: LadderMeta, events: ProgressEvent[]): { at: number; step: string } | undefined {
  const prefix = `start:${ladder.subject}:`;
  let best: { at: number; step: string } | undefined;
  for (const e of events)
    if (e.type === 'step' && e.text?.startsWith(prefix) && (!best || e.at >= best.at)) best = { at: e.at, step: e.text.slice(prefix.length) };
  return best;
}

export function ladderStatus(ladder: LadderMeta, events: ProgressEvent[], band: AgeBand): LadderStatus {
  const steps = ladder.steps;
  const index = new Map(steps.map((s, i) => [s.id, i]));
  const byId = new Map(steps.map((s) => [s.id, s]));
  const start = latestStart(ladder, events);
  const since = start?.at ?? -Infinity;
  const secure = new Set<string>();
  const assumed = new Set<string>();

  // Placement: everything before the start step (teaching order) is secure.
  if (start) {
    const at = start.step === ALL_SECURE ? steps.length : index.get(start.step) ?? 0;
    for (let i = 0; i < at; i++) secure.add(steps[i].id);
  } else {
    const bi = AGE_BANDS.indexOf(band);
    for (const s of steps)
      if (AGE_BANDS.indexOf(s.band) < bi) {
        secure.add(s.id);
        assumed.add(s.id);
      }
  }

  // Mastery checks after the latest start.
  const itemSteps = new Map<string, string[]>();
  for (const s of steps)
    for (const id of [...s.lessons, ...s.practice]) itemSteps.set(id, [...(itemSteps.get(id) ?? []), s.id]);
  const lastPass = new Map<string, number>();
  const passes = new Map<string, number[]>();
  const fails = new Map<string, number[]>();
  for (const e of events) {
    if (e.type !== 'check' || !e.itemId || e.at < since || e.score === undefined) continue;
    for (const sid of itemSteps.get(e.itemId) ?? []) {
      if (e.score >= SECURE_SCORE) {
        lastPass.set(sid, Math.max(lastPass.get(sid) ?? -Infinity, e.at));
        passes.set(sid, [...(passes.get(sid) ?? []), e.at]);
      }
      else if (byId.get(sid)!.lessons.includes(e.itemId)) fails.set(sid, [...(fails.get(sid) ?? []), e.at]);
    }
  }
  for (const sid of lastPass.keys()) secure.add(sid);
  // A secure step implies its prerequisites (walk back through needs).
  const stack = [...secure];
  while (stack.length) {
    const s = byId.get(stack.pop()!);
    for (const n of s?.needs ?? [])
      if (!secure.has(n)) {
        secure.add(n);
        stack.push(n);
      }
  }
  for (const s of secure) if (lastPass.has(s)) assumed.delete(s);

  const ready = (s: StepMeta) => !secure.has(s.id) && s.needs.every((n) => secure.has(n));
  let next = steps.find(ready);
  let backFrom: StepMeta | undefined;
  let retry = false;
  if (next) {
    const anchor = Math.max(since, ...next.needs.map((n) => lastPass.get(n) ?? -Infinity));
    const failed = (fails.get(next.id) ?? []).filter((t) => t > anchor).length;
    if (failed >= 2 && next.needs.length) {
      const back = [...next.needs].sort((a, b) => (index.get(b) ?? 0) - (index.get(a) ?? 0))[0];
      backFrom = next;
      next = byId.get(back);
    } else retry = (fails.get(next.id) ?? []).length > 0;
  }
  const states = new Map<string, StepState>();
  for (const s of steps)
    states.set(s.id, s.id === next?.id ? 'now' : s.id === backFrom?.id ? 'ready' : secure.has(s.id) ? 'done' : ready(s) ? 'ready' : 'later');
  return { subject: ladder.subject, secure, assumed, placed: !!start, next, backFrom, retry, states, passes };
}

/**
 * Is an item of this milestone open on the ladder? A milestone served by steps opens when one of
 * those steps is ready, now or done; a later milestone opens when the last step on the same
 * skill-tree node (else the last step of the ladder) is secure.
 */
export function milestoneOpen(ladder: LadderMeta, status: LadderStatus, milestone: string, node?: { tree: string; node: string }): boolean {
  const serving = ladder.steps.filter((s) => s.milestone === milestone);
  if (serving.length) return serving.some((s) => status.states.get(s.id) !== 'later');
  const gate = [...ladder.steps].reverse().find((s) => node && s.node.tree === node.tree && s.node.node === node.node) ?? ladder.steps[ladder.steps.length - 1];
  return !gate || status.secure.has(gate.id);
}

/** Steps whose milestone gate covers a milestone (for the 'every milestone covered' test). */
export function gateFor(ladder: LadderMeta, milestone: string, node: { tree: string; node: string }): StepMeta | undefined {
  const serving = ladder.steps.find((s) => s.milestone === milestone);
  if (serving) return serving;
  return [...ladder.steps].reverse().find((s) => s.node.tree === node.tree && s.node.node === node.node) ?? ladder.steps[ladder.steps.length - 1];
}
