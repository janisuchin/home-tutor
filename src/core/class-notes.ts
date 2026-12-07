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

/** One point of a group's trend: the share right on one day (round 8, D-101). */
export interface TrendPoint {
  day: string;
  /** Share of answers right that day, 0-100, over questions whose right answer is known. */
  pct: number;
  /** Answers counted for the share. */
  answers: number;
  /** Class notes saved that day. */
  notes: number;
}

/** At most this many days are drawn in a trend line (the latest ones). */
export const MAX_TREND_POINTS = 30;

/**
 * Round 8 (D-101): the share right over time for one classroom group (or every note when groupId is
 * undefined). Notes of the same day are pooled (answers weighted, not averaged per note); notes with no
 * known right answer are left out. Counts only, oldest first, the latest MAX_TREND_POINTS days.
 */
export function noteTrend(notes: ClassNote[], groupId?: string, max = MAX_TREND_POINTS): TrendPoint[] {
  const byDay = new Map<string, { right: number; known: number; notes: number }>();
  for (const n of notes) {
    if (n.deleted || (groupId !== undefined && n.groupId !== groupId)) continue;
    let right = 0;
    let known = 0;
    for (const r of n.rows) {
      const a = r.counts.reduce((x, y) => x + y, 0);
      if (r.right === undefined || !a) continue;
      right += r.counts[r.right] ?? 0;
      known += a;
    }
    if (!known) continue;
    const d = byDay.get(n.day) ?? { right: 0, known: 0, notes: 0 };
    d.right += right;
    d.known += known;
    d.notes++;
    byDay.set(n.day, d);
  }
  return [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-max)
    .map(([day, d]) => ({ day, pct: Math.round((d.right / d.known) * 100), answers: d.known, notes: d.notes }));
}
