/**
 * Round 15 (D-134): step and activity cards in Hindi and Gujarati. The 286 cards made by
 * scripts/make-step-cards.py (D-098) are WebP images with English words baked in. When the UI is
 * Hindi or Gujarati the app draws the card itself instead, with the same layout and colours and the
 * words as real text, built only from translations that already exist:
 *
 * - a step card (`card-<step id>`): the step's title (the steps chunk, D-122), the big idea (the
 *   step's LEARN IT lesson summary in the learner's framing), See it with real things (the lesson's
 *   first two sentences of `see`) and Try it together (the lesson's together question and options);
 * - an activity card (`card-<item id>`): the item's title, the challenge (its hook and summary) and
 *   the quick check (its first check question and options), from the practice chunks.
 *
 * Nothing new is translated and no image is drawn per language, so the cards follow the native
 * review automatically and are cached with the language's chunks (never precached). When a part is
 * missing (offline before its chunk was cached) the English image is shown, never an error.
 */
import type { Catalog } from '../core/catalog';
import { chunksFor, loadedTranslation, practiceChunkFor } from './lessons';
import { translatedStepFields, translatedStepTitle } from './steps';
import { coreSubjectName } from '../core/subjects';

/** Languages that get the drawn card. English keeps the image. */
export const CARD_LANGS = ['hi', 'gu'];
export const CARD_PREFIX = 'card-';
export const isCardId = (id: string) => id.startsWith(CARD_PREFIX);

export type Framing = 'young' | 'older';
export interface CardText {
  id: string;
  kind: 'step' | 'activity';
  subject: string;
  band: string;
  title: string;
  /** Step: the big idea. Activity: the challenge. */
  idea: string;
  /** Step only: See it with real things. */
  see?: string;
  /** Step: Try it together. Activity: the quick check. */
  ask?: { question: string; options: string[] };
  /** Round 16 (D-139), step only: up to 10 key words, one mistake to watch out for, one thing to say (as the English card). */
  words?: string[];
  mistake?: string;
  say?: string;
}

export interface CardSource {
  kind: 'step' | 'activity';
  subject: string;
  band: string;
  /** The item whose translation fills the card: the step's LEARN IT lesson, or the activity itself. */
  itemId: string;
  stepId?: string;
  /** The translation chunks that hold that item. */
  chunks: string[];
}

/** Where a card's words come from, from the catalog alone (no pack needs to load). */
export function cardSource(cardId: string, catalog: Pick<Catalog, 'items' | 'ladders'>): CardSource | undefined {
  if (!isCardId(cardId)) return undefined;
  const id = cardId.slice(CARD_PREFIX.length);
  for (const l of catalog.ladders ?? []) {
    const step = l.steps.find((s) => s.id === id);
    if (!step) continue;
    const lesson = step.lessons[0];
    if (!lesson) return undefined;
    return { kind: 'step', subject: l.subject, band: step.band, itemId: lesson, stepId: step.id, chunks: chunksFor(lesson, [step.band]) };
  }
  const meta = catalog.items.find((i) => i.id === id);
  if (!meta) return undefined;
  const chunks = practiceChunkFor(meta);
  if (!chunks.length) return undefined;
  return { kind: 'activity', subject: coreSubjectName(meta.subject) ?? meta.subject, band: meta.ageBands[0] ?? '', itemId: id, chunks };
}

/** The band's own framing, for a card shown without a learner. */
export const framingForBand = (band: string): Framing => (band === '3-5' || band === '6-8' ? 'young' : 'older');

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/** The first `n` sentences (ending in . ! ? or the danda, followed by a space or the end). */
export function firstSentences(text: string, n = 2): string {
  const out: string[] = [];
  const re = /(.+?[.!?।])(\s+|$)/g;
  let m: RegExpExecArray | null;
  let used = 0;
  while (out.length < n && (m = re.exec(text))) {
    out.push(m[1]);
    used = re.lastIndex;
  }
  return out.length ? out.join(' ') : text.slice(used).trim() || text;
}

function question(v: unknown): CardText['ask'] {
  const q = v as { question?: unknown; options?: unknown } | undefined;
  const text = str(q?.question);
  const options = Array.isArray(q?.options) ? q!.options.map(str) : [];
  if (!text || !options.length || options.some((o) => !o)) return undefined;
  return { question: text, options: options as string[] };
}

/**
 * Round 16 (D-139): the step fields the English card shows (scripts/make-step-cards.py): the first 10
 * key words, the first mistake and the first thing to say that hold no {token}. Tokens are kept
 * exactly by every translation, so the same entries are picked in every language.
 */
export function cardFields(f: { words: string[]; mistakes: string[]; say: string[] }): { words: string[]; mistake: string; say: string } {
  const plain = (l: string[]) => l.find((x) => !x.includes('{')) ?? l[0];
  return { words: f.words.slice(0, 10), mistake: plain(f.mistakes), say: plain(f.say) };
}

/**
 * The card in `lang`, from the chunks already loaded, or undefined when any part is missing (then
 * the English image is shown). `framing` is the learner's (by age); without one, the band's.
 */
export function cardTextFor(cardId: string, catalog: Pick<Catalog, 'items' | 'ladders'>, lang: string, framing?: Framing): CardText | undefined {
  if (!CARD_LANGS.includes(lang)) return undefined;
  const src = cardSource(cardId, catalog);
  if (!src) return undefined;
  const tr = loadedTranslation(src.itemId, src.chunks, lang) as Record<string, any> | undefined;
  if (!tr) return undefined;
  if (src.kind === 'step') {
    const title = translatedStepTitle(src.stepId!, lang);
    const f = tr.learn?.[framing ?? framingForBand(src.band)];
    const idea = str(f?.summary);
    const see = str(f?.see);
    const ask = question(f?.together);
    const fields = translatedStepFields(src.stepId!, src.subject, lang);
    if (!title || !idea || !see || !ask || !fields) return undefined;
    return { id: cardId, kind: 'step', subject: src.subject, band: src.band, title, idea, see: firstSentences(see), ask, ...cardFields(fields) };
  }
  const title = str(tr.title);
  const summary = str(tr.summary);
  const hook = str(tr.hook?.text);
  const ask = question(Array.isArray(tr.check) ? tr.check[0] : undefined);
  if (!title || !summary || !hook || !ask) return undefined;
  return { id: cardId, kind: 'activity', subject: src.subject, band: src.band, title, idea: `${hook} ${summary}`, ask };
}
