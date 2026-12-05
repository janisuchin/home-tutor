/**
 * Round 7 (D-094): a class summary saved as a dated class note. Only the question texts, the options
 * and how many devices chose each option are kept, with the right answer from the adult's plan:
 * no names, no join numbers, no device ids. Synced as an ordinary record (kind classNote).
 */
import type { SummaryRow } from './lesson-plan';

export interface ClassNoteRow {
  question: string;
  options: string[];
  counts: number[];
  /** Index of the right option, when the adult's plan knows it. */
  right?: number;
}

export interface ClassNote {
  id: string;
  /** Local day the class took place, YYYY-MM-DD. */
  day: string;
  itemId: string;
  /** Lesson title with its emoji, as shown at the time. */
  title: string;
  /** Optional classroom group the note belongs to. */
  groupId?: string;
  rows: ClassNoteRow[];
  createdAt: number;
  updatedAt: number;
  deleted?: boolean;
}

/** At most this many questions are kept in one note (the room keeps at most 60). */
export const MAX_NOTE_ROWS = 60;
const clip = (s: unknown, n: number) => String(s ?? '').slice(0, n);

/** Build a note from the summary rows; strips everything except texts and counts. */
export function makeClassNote(
  rows: Pick<SummaryRow, 'question' | 'options' | 'counts' | 'right'>[],
  o: { id: string; itemId: string; title: string; day: string; groupId?: string; now: number },
): ClassNote {
  return {
    id: o.id,
    day: o.day,
    itemId: o.itemId,
    title: clip(o.title, 120),
    ...(o.groupId ? { groupId: o.groupId } : {}),
    rows: rows.slice(0, MAX_NOTE_ROWS).map((r) => {
      const options = r.options.slice(0, 6).map((x) => clip(x, 120));
      return {
        question: clip(r.question, 300),
        options,
        counts: options.map((_, i) => Math.max(0, Math.floor(Number(r.counts[i]) || 0))),
        ...(r.right !== undefined && r.right < options.length ? { right: r.right } : {}),
      };
    }),
    createdAt: o.now,
    updatedAt: o.now,
  };
}

/** A note from sync is used only when it has the expected shape. */
export function isClassNote(x: unknown): x is ClassNote {
  const n = x as ClassNote;
  return (
    !!n &&
    typeof n.id === 'string' &&
    typeof n.day === 'string' &&
    typeof n.title === 'string' &&
    Array.isArray(n.rows) &&
    n.rows.every((r) => r && typeof r.question === 'string' && Array.isArray(r.options) && Array.isArray(r.counts))
  );
}

/** Totals for the list: questions asked and the average share right (where the right answer is known). */
export function noteTotals(n: ClassNote): { questions: number; answers: number; rightPct?: number } {
  let answers = 0;
  let right = 0;
  let known = 0;
  for (const r of n.rows) {
    const a = r.counts.reduce((x, y) => x + y, 0);
    answers += a;
    if (r.right !== undefined && a) {
      right += r.counts[r.right] ?? 0;
      known += a;
    }
  }
  return { questions: n.rows.length, answers, rightPct: known ? Math.round((right / known) * 100) : undefined };
}
