/**
 * Round 7 (D-096): the class ladder overview for a classroom group. For every step of one subject's
 * ladder: how many learners of the group are secure on it (passed, placed or implied by a later
 * step; assumed-from-age counted apart) and how many have it as their next step. Counts only: the
 * result holds no child ids or names, so it is safe on a projector. Pure and offline.
 */
import type { AgeBand } from '../content-types';
import type { ProgressEvent } from '../model';
import { ladderStatus, type LadderMeta } from './ladder';

export interface ClassLadderRow {
  id: string;
  title: string;
  band: AgeBand;
  /** Learners secure on the step by a check, a starting check or a later secure step. */
  secure: number;
  /** Learners for whom the step is only assumed from their age (never checked). */
  assumed: number;
  /** Learners whose next step this is. */
  next: number;
}

export interface ClassLadder {
  subject: LadderMeta['subject'];
  learners: number;
  rows: ClassLadderRow[];
  /** The step most learners have as their next step (ties: the earlier step). */
  focus?: { id: string; title: string; learners: number };
}

export function classLadder(meta: LadderMeta, learners: { band: AgeBand; events: ProgressEvent[] }[]): ClassLadder {
  const rows: ClassLadderRow[] = meta.steps.map((s) => ({ id: s.id, title: s.title, band: s.band, secure: 0, assumed: 0, next: 0 }));
  const at = new Map(meta.steps.map((s, i) => [s.id, i]));
  for (const l of learners) {
    const st = ladderStatus(meta, l.events, l.band);
    for (const id of st.secure) {
      const r = rows[at.get(id)!];
      if (st.assumed.has(id)) r.assumed++;
      else r.secure++;
    }
    if (st.next) rows[at.get(st.next.id)!].next++;
  }
  let focus: ClassLadder['focus'];
  for (const r of rows) if (r.next > 0 && (!focus || r.next > focus.learners)) focus = { id: r.id, title: r.title, learners: r.next };
  return { subject: meta.subject, learners: learners.length, rows, focus };
}
