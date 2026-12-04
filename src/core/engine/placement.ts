/**
 * Where shall we start? (round 5, D-073) A short adaptive starting check per subject, done with the
 * adult. It finds the first step that is not yet secure, whatever the learner's age:
 *  1. it first asks the last step before the learner's own band (an easy question for most);
 *  2. if that is secure it climbs (1, 2, 4, 8 ... steps ahead) until a step is not secure, and if it
 *     is not secure it searches below; then it narrows down by halving;
 *  3. a 'not yet' below a 'yes' wins (the learner starts at the lowest gap found).
 * At most maxQuestions(steps) questions: 10 for a ladder of up to 31 steps, 12 for the 60-step maths
 * ladder (a climb and a halving each need about log2 of the length). The result is the start step,
 * or ALL_SECURE.
 */
import { AGE_BANDS, type AgeBand } from '../content-types';
import { ALL_SECURE } from './ladder';

export const MAX_QUESTIONS = 10;
/** The question limit for a ladder of n steps (never below MAX_QUESTIONS). */
export function maxQuestions(n: number): number {
  return Math.max(MAX_QUESTIONS, Math.ceil(2 * Math.log2(n + 1)));
}

export interface PlacementState {
  /** Step ids in teaching order. */
  order: string[];
  answers: { step: string; ok: boolean }[];
  /** First index probed (the climb starts from here). */
  first: number;
}

export function startPlacement(steps: { id: string; band: AgeBand }[], band: AgeBand): PlacementState {
  const bi = AGE_BANDS.indexOf(band);
  const g = steps.findIndex((s) => AGE_BANDS.indexOf(s.band) >= bi);
  const firstOwn = g < 0 ? steps.length : g;
  return { order: steps.map((s) => s.id), answers: [], first: Math.max(0, firstOwn - 1) };
}

/** The interval that still holds the first gap: [lo, hi] where hi = order.length means none. */
function bounds(st: PlacementState): { lo: number; hi: number } {
  const idx = (id: string) => st.order.indexOf(id);
  const fails = st.answers.filter((a) => !a.ok).map((a) => idx(a.step));
  const hi = fails.length ? Math.min(...fails) : st.order.length;
  const passes = st.answers.filter((a) => a.ok && idx(a.step) < hi).map((a) => idx(a.step));
  const lo = passes.length ? Math.max(...passes) + 1 : 0;
  return { lo, hi };
}

/** The next step to ask about, or undefined when the check is finished. */
export function nextProbe(st: PlacementState): string | undefined {
  const n = st.order.length;
  if (!n || st.answers.length >= maxQuestions(n)) return undefined;
  if (!st.answers.length) return st.order[st.first];
  const { lo, hi } = bounds(st);
  if (lo >= hi) return undefined;
  const asked = new Set(st.answers.map((a) => a.step));
  const failed = st.answers.some((a) => !a.ok);
  let i: number;
  if (!failed) {
    // Climb: 1, 2, 4, 8 ... steps past the highest yes.
    const climbs = st.answers.length; // every answer so far was a yes
    i = Math.min(n - 1, lo - 1 + 2 ** (climbs - 1));
    if (i < lo) i = lo;
  } else i = Math.floor((lo + hi - 1) / 2);
  if (asked.has(st.order[i])) i = [...Array(hi - lo).keys()].map((k) => lo + k).find((k) => !asked.has(st.order[k])) ?? -1;
  return i >= 0 ? st.order[i] : undefined;
}

export function answerProbe(st: PlacementState, step: string, ok: boolean): PlacementState {
  return { ...st, answers: [...st.answers, { step, ok }] };
}

/** The start step once finished (or now, if the adult stops early): the lowest gap found so far. */
export function placementResult(st: PlacementState): string {
  const { lo } = bounds(st);
  return lo >= st.order.length ? ALL_SECURE : st.order[lo];
}
