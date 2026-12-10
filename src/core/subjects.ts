/**
 * Core subjects (round 4, D-060): Mathematics, Science, Reading, Writing, History and Geography are
 * first-class. Items live in the core-academics area; their `subject` maps to one core subject.
 */
import { CORE_SUBJECTS, type AgeBand, type CoreSubject } from './content-types';
import type { ItemMeta } from './catalog';

const SUBJECT_MAP: Record<string, CoreSubject> = {
  mathematics: 'mathematics',
  maths: 'mathematics',
  science: 'science',
  physics: 'science',
  chemistry: 'science',
  biology: 'science',
  reading: 'reading',
  writing: 'writing',
  history: 'history',
  geography: 'geography',
};

export const SUBJECT_EMOJI: Record<CoreSubject, string> = {
  mathematics: '🔢',
  science: '🔬',
  reading: '📖',
  writing: '✏️',
  history: '🏛️',
  geography: '🌍',
};

/** The core subject a content subject belongs to (biology, physics and chemistry are science), or undefined. */
export function coreSubjectName(subject: string): CoreSubject | undefined {
  return SUBJECT_MAP[subject.toLowerCase()];
}

export function coreSubjectOf(item: Pick<ItemMeta, 'area' | 'subject'>): CoreSubject | undefined {
  if (item.area !== 'core-academics') return undefined;
  return SUBJECT_MAP[item.subject.toLowerCase()];
}

export function isCoreSubject(s: string): s is CoreSubject {
  return (CORE_SUBJECTS as readonly string[]).includes(s);
}

export interface SubjectProgress {
  subject: CoreSubject;
  /** Items the child may see in this subject (their band and the neighbours). */
  available: number;
  /** Of those, items completed at least once. */
  done: number;
  /** Items in the child's own band. */
  inBand: number;
  doneInBand: number;
}

/** Progress per core subject from the catalogue and the completed set (pure, offline). */
export function subjectProgress(
  items: ItemMeta[],
  band: AgeBand,
  completed: { has(id: string): boolean },
  visible: (i: ItemMeta) => boolean = () => true,
): SubjectProgress[] {
  return CORE_SUBJECTS.map((subject) => {
    const mine = items.filter((i) => coreSubjectOf(i) === subject && visible(i));
    const inBand = mine.filter((i) => i.ageBands.includes(band));
    return {
      subject,
      available: mine.length,
      done: mine.filter((i) => completed.has(i.id)).length,
      inBand: inBand.length,
      doneInBand: inBand.filter((i) => completed.has(i.id)).length,
    };
  });
}
