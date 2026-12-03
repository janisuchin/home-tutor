/**
 * Teach together (D-067): turns a content item into the steps the adult walks through. The adult
 * sees everything (notes, safety, the answer key); childView() picks out only what the child's
 * device may show, and the server strips anything else again (lesson-room.ts sanitizeView).
 */
import type { ContentItem } from './content-types';
import type { LessonView } from './lesson-room';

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

export function lessonSteps(item: ContentItem): LessonStep[] {
  const out: LessonStep[] = [];
  if (item.hook) out.push({ kind: 'hook', text: item.hook.text });
  for (const s of item.steps) out.push({ kind: 'step', text: s });
  if (item.game) out.push({ kind: 'game', text: item.title, game: item.game });
  if (item.kind !== 'simulation')
    (item.check ?? []).forEach((c, q) => out.push({ kind: 'question', text: c.question, q, options: c.options, answer: c.answer, explain: c.explain }));
  return out;
}

export function childView(item: Pick<ContentItem, 'title' | 'emoji'>, steps: LessonStep[], i: number, flags: { paused?: boolean; done?: boolean } = {}): LessonView {
  const s = steps[Math.max(0, Math.min(steps.length - 1, i))];
  const view: LessonView = { title: item.title, emoji: item.emoji, step: i, steps: steps.length, text: s?.kind === 'question' ? '' : (s?.text ?? ''), paused: !!flags.paused, done: !!flags.done };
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
