/**
 * Teach together (D-067): turns a content item into the steps the adult walks through. The adult
 * sees everything (notes, safety, the answer key); childView() picks out only what the child's
 * device may show, and the server strips anything else again (lesson-room.ts sanitizeView).
 */
import type { QuestionTally } from './lesson-room';
import type { ContentItem } from './content-types';
import type { LessonTextLang, LessonView } from './lesson-room';

export interface LessonStep {
  kind: 'hook' | 'step' | 'question' | 'game';
  text: string;
  /** Question steps: index into item.check. */
  q?: number;
  options?: string[];
  answer?: number;
  explain?: string;
  game?: ContentItem['game'];
}

/** A LEARN IT lesson in one framing (D-072): its title, summary, steps, check and hook come from there. Any other item as it is. */
export function inFraming<T extends ContentItem>(item: T, framing: 'young' | 'older'): T {
  const f = item.learn?.[framing];
  return f ? { ...item, title: f.title, summary: f.summary, check: f.check, steps: [f.see, f.draw, f.write], hook: item.hook ? { ...item.hook, text: f.why } : undefined } : item;
}

export function lessonSteps(item: ContentItem): LessonStep[] {
  const out: LessonStep[] = [];
  if (item.hook) out.push({ kind: 'hook', text: item.hook.text });
  for (const s of item.steps) out.push({ kind: 'step', text: s });
  if (item.game) out.push({ kind: 'game', text: item.title, game: item.game });
  if (item.kind !== 'simulation')
    (item.check ?? []).forEach((c, q) => out.push({ kind: 'question', text: c.question, q, options: c.options, answer: c.answer, explain: c.explain }));
  return out;
}

export function childView(item: Pick<ContentItem, 'title' | 'emoji'>, steps: LessonStep[], i: number, flags: { paused?: boolean; done?: boolean; lang?: LessonTextLang } = {}): LessonView {
  const s = steps[Math.max(0, Math.min(steps.length - 1, i))];
  const view: LessonView = { title: item.title, emoji: item.emoji, step: i, steps: steps.length, text: s?.kind === 'question' ? '' : (s?.text ?? ''), paused: !!flags.paused, done: !!flags.done };
  if (flags.lang) view.lang = flags.lang;
  if (s?.kind === 'question' && s.options) view.question = { q: s.q ?? 0, text: s.text, options: s.options };
  if (s?.kind === 'game' && s.game) view.game = { id: s.game.id, params: s.game.params ?? {} };
  return view;
}

/** Score for the check questions from each device's answers (adult-confirmed before it is saved). */
export function checkScore(steps: LessonStep[], answers: Map<number, number>): number | undefined {
  const qs = steps.filter((s) => s.kind === 'question');
  if (!qs.length) return undefined;
  const right = qs.filter((s) => answers.get(s.q!) === s.answer).length;
  return right / qs.length;
}

/** Round 6: a class-summary row (see src/ui/ClassSummary.tsx). */
export interface SummaryRow extends QuestionTally {
  answered: number;
  right?: number;
  /** Share who chose the right answer, 0..100 (when the plan knows the answer). */
  rightPct?: number;
}

/** Pure: add totals and the right answer (from the adult's plan) to each tally. */
export function summaryRows(tallies: QuestionTally[], steps: LessonStep[]): SummaryRow[] {
  return tallies.map((x) => {
    const s = steps[x.step];
    const answered = x.counts.reduce((a, b) => a + b, 0);
    const right = s?.kind === 'question' && s.q === x.q && s.answer !== undefined && s.answer < x.options.length ? s.answer : undefined;
    return { ...x, answered, right, rightPct: right !== undefined && answered ? Math.round((x.counts[right] / answered) * 100) : undefined };
  });
}

