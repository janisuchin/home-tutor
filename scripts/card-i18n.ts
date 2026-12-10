/**
 * Round 15 (D-134): every step and activity card (the card-* pictures of content/photos.json, D-098)
 * can be drawn in Hindi and Gujarati from translations that already exist (src/i18n/cards.ts):
 *
 * - a step card needs the step's title (steps chunk) and, in both framings of the step's LEARN IT
 *   lesson, the summary (big idea), see (See it with real things) and the together question with
 *   its options;
 * - an activity card needs the item's title, summary, hook and first check question with options.
 *
 * Every text must be in the language's script (a bare sum with no English word is fine). The runtime builder is tested on every card in
 * tests/round15.test.ts; this check makes the validator fail when a translation a card needs is
 * removed or left English.
 *
 * Run: npx tsx scripts/card-i18n.ts check [lang]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readSources, type Sources } from './content-source';
import { LESSON_SCRIPTS } from './lesson-i18n';
import { stepChunkName } from './step-i18n';

export const CARD_LANGS = ['hi', 'gu'];

type Tr = Record<string, any>;

/** Every translation of `lang` in the lesson and practice chunks, by item id. */
function translations(root: string, lang: string): Map<string, Tr> {
  const out = new Map<string, Tr>();
  for (const dir of ['lessons', 'practice']) {
    const d = join(root, 'content', 'i18n', dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter((x) => x.startsWith(`${lang}-`) && x.endsWith('.json')).sort()) {
      const items = (JSON.parse(readFileSync(join(d, f), 'utf8')).items ?? {}) as Record<string, Tr>;
      for (const [id, tr] of Object.entries(items)) if (!out.has(id)) out.set(id, tr);
    }
  }
  return out;
}

/** Errors for the cards of one language; fills `done` with the card ids that can be drawn. */
export function checkCardTexts(root: string, lang: string, done: Set<string>, src: Sources = readSources(root)): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { id: string; links: string[] }[];
  const cards = photos.filter((p) => p.id.startsWith('card-'));
  const steps = new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, s] as const)));
  const stepFile = join(root, stepChunkName(lang));
  const stepTitles = existsSync(stepFile) ? ((JSON.parse(readFileSync(stepFile, 'utf8')).steps ?? {}) as Record<string, unknown>) : {};
  const trs = translations(root, lang);
  const text = (where: string, v: unknown) => {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${where}: missing`);
    // A bare sum such as 2 + 1 = ? or 2x + 3 = 11 reads the same in every language.
    else if (!script.test(v) && /[A-Za-z]{2,}/.test(v)) errors.push(`${where}: not in the ${lang} script`);
    else return true;
    return false;
  };
  const ask = (where: string, q: Tr | undefined) => {
    let ok = text(`${where}.question`, q?.question);
    const options = Array.isArray(q?.options) ? (q!.options as unknown[]) : [];
    if (!options.length) {
      errors.push(`${where}.options: missing`);
      return false;
    }
    // Options may be bare numbers (the same in every script); each must be a filled text.
    options.forEach((o, i) => {
      if (typeof o !== 'string' || !o.trim()) {
        errors.push(`${where}.options[${i}]: missing`);
        ok = false;
      }
    });
    return ok;
  };
  for (const card of cards) {
    const id = card.id.slice('card-'.length);
    const where = `${lang} ${card.id}`;
    const before = errors.length;
    const step = steps.get(id);
    if (step) {
      const lesson = step.lessons[0];
      if (!lesson) {
        errors.push(`${where}: the step has no LEARN IT lesson`);
        continue;
      }
      if (card.links[0] !== lesson) errors.push(`${where}: links[0] must be the step's lesson ${lesson}`);
      text(`${where} step title`, stepTitles[id]);
      const tr = trs.get(lesson);
      if (!tr) {
        errors.push(`${where}: no translation of ${lesson}`);
        continue;
      }
      for (const f of ['young', 'older']) {
        const fr = tr.learn?.[f] as Tr | undefined;
        text(`${where} ${lesson}.learn.${f}.summary`, fr?.summary);
        text(`${where} ${lesson}.learn.${f}.see`, fr?.see);
        ask(`${where} ${lesson}.learn.${f}.together`, fr?.together);
      }
    } else {
      const tr = trs.get(id);
      if (!tr) {
        errors.push(`${where}: not a ladder step, and no practice translation of the item ${id}`);
        continue;
      }
      text(`${where} title`, tr.title);
      text(`${where} summary`, tr.summary);
      text(`${where} hook.text`, tr.hook?.text);
      ask(`${where} check[0]`, Array.isArray(tr.check) ? tr.check[0] : undefined);
    }
    if (errors.length === before) done.add(card.id);
  }
  return errors;
}

if (process.argv[1]?.endsWith('card-i18n.ts') && process.argv[2] === 'check') {
  const root = join(__dirname, '..');
  const src = readSources(root);
  let bad = 0;
  for (const lang of process.argv[3] ? [process.argv[3]] : CARD_LANGS) {
    const done = new Set<string>();
    const errs = checkCardTexts(root, lang, done, src);
    console.log(`${lang}: ${done.size} cards can be drawn`);
    if (errs.length) {
      bad += errs.length;
      console.error(errs.slice(0, 60).join('\n'));
    }
  }
  if (bad) process.exit(1);
  console.log('ok');
}
