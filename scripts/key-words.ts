/**
 * Round 24 (D-171): one Hindi and one Gujarati word for each English key word.
 *
 * The key words a child learns are listed in two places: the 305 ladder steps (content/i18n/steps/
 * <lang>-step-fields-<subject>.json, `words`, in the order of the English step's words) and the class
 * books (content/i18n/course/<lang>-<subject>-<band>.json, every chapter's `words[].word`, in the order
 * of the English chapter's words). Helpers translated them at different times, so one English word
 * could come out two ways (digit as अंक and as अंक (digit), evidence as सबूत and as साक्ष्य). The rule:
 * an English key word is written the same way everywhere it is a key word (the part before a gloss in
 * brackets counts, so अंक (digit) and अंक are one word), unless the English word has two meanings that
 * need two words (left as बाएँ and as बचा हुआ; a cell in a battery and a cell of a plant). Those are
 * listed in content/house-glossary.json under `<lang>.senses` ({ "<english>": ["<word>", ...] }) and
 * are left to the native reviewer (docs/TRANSLATION_REVIEW.md).
 *
 * The choice of word, where helpers had written two, follows the word the lessons use most for that
 * meaning; the reasons are in content/house-glossary.json (`<lang>.keyWordChoices`), and a choice that
 * also holds for the running text is a house `term` (scripts/house-glossary.ts) so it stays everywhere.
 *
 * Run: npx tsx scripts/key-words.ts                 checks both languages (exit 1 on a word written two ways)
 *      npx tsx scripts/key-words.ts table <lang>    every English key word written more than one way, with counts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CourseBook } from '../src/core/content-types';
import { readSources } from './content-source';
import { keyWordBase, keyWordSenses, readBooks } from './course-i18n';

export const KEY_WORD_LANGS = ['hi', 'gu'] as const;
const STEP_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];

export interface KeyWordUse {
  /** The word as written (with any gloss). */
  text: string;
  /** Where: a step id or a chapter id. */
  at: string;
}

/** English key word (lower case) -> base form -> its uses, for one language. */
export function keyWordTable(root: string, lang: string, books: Map<string, CourseBook> = readBooks(root)): Map<string, Map<string, KeyWordUse[]>> {
  const out = new Map<string, Map<string, KeyWordUse[]>>();
  const add = (en: string, text: string, at: string) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const k = en.trim().toLowerCase();
    const base = keyWordBase(text);
    if (!out.has(k)) out.set(k, new Map());
    const m = out.get(k)!;
    m.set(base, [...(m.get(base) ?? []), { text, at }]);
  };
  const src = readSources(root);
  const steps = new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, s] as const)));
  for (const subject of STEP_SUBJECTS) {
    const f = join(root, 'content', 'i18n', 'steps', `${lang}-step-fields-${subject}.json`);
    if (!existsSync(f)) continue;
    const data = JSON.parse(readFileSync(f, 'utf8')) as { steps: Record<string, { words?: string[] }> };
    for (const [id, tr] of Object.entries(data.steps ?? {})) {
      const en = steps.get(id)?.words ?? [];
      (tr.words ?? []).forEach((w, i) => en[i] !== undefined && add(en[i], w, id));
    }
  }
  const dir = join(root, 'content', 'i18n', 'course');
  if (existsSync(dir))
    for (const f of readdirSync(dir)) {
      const m = f.match(/^(hi|gu)-(.+)\.json$/);
      if (!m || m[1] !== lang) continue;
      const book = books.get(m[2]);
      if (!book) continue;
      const data = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { chapters?: Record<string, { words?: { word: string }[] }> };
      for (const ch of book.chapters) {
        const tr = data.chapters?.[ch.id]?.words;
        if (!Array.isArray(tr) || tr.length !== ch.words.length) continue;
        tr.forEach((w, i) => add(ch.words[i].word, w?.word, ch.id));
      }
    }
  return out;
}

/** Errors: English key words written more than one way and not listed under senses. */
export function checkKeyWords(root: string, lang: string, stats?: Record<string, number>, books?: Map<string, CourseBook>): string[] {
  const table = keyWordTable(root, lang, books);
  const senses = keyWordSenses(root, lang);
  const errors: string[] = [];
  let multi = 0;
  for (const [en, forms] of table) {
    if (forms.size < 2) continue;
    const allowed = senses.get(en);
    const extra = [...forms.keys()].filter((w) => !allowed?.has(w));
    if (allowed && !extra.length) {
      multi++;
      continue;
    }
    errors.push(
      `key word "${en}" (${lang}) is written ${forms.size} ways: ${[...forms].map(([w, uses]) => `${w} (${uses.length}: ${uses.slice(0, 3).map((u) => u.at).join(', ')})`).join('; ')}. Use one word, or list each meaning under ${lang}.senses in content/house-glossary.json`,
    );
  }
  for (const en of senses.keys()) if (!table.has(en)) errors.push(`content/house-glossary.json ${lang}.senses: "${en}" is no key word`);
  if (stats) {
    stats[`keyWords:${lang}`] = table.size;
    stats[`keyWordSenses:${lang}`] = multi;
  }
  return errors;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/key-words.ts')) {
  const root = join(__dirname, '..');
  const [cmd, lang] = process.argv.slice(2);
  if (cmd === 'table') {
    const table = keyWordTable(root, lang);
    for (const [en, forms] of [...table].sort()) {
      if (forms.size < 2) continue;
      console.log(`${en}\t${[...forms].map(([w, u]) => `${w} = ${u.length} [${u.map((x) => (x.text !== w ? `${x.at}: ${x.text}` : x.at)).join(', ')}]`).join('  |  ')}`);
    }
  } else {
    let bad = 0;
    for (const l of KEY_WORD_LANGS) {
      const st: Record<string, number> = {};
      const e = checkKeyWords(root, l, st);
      for (const x of e) console.error(x);
      bad += e.length;
      console.log(`${l}: ${st[`keyWords:${l}`]} English key words, ${st[`keyWordSenses:${l}`]} with two meanings listed, ${e.length} written two ways`);
    }
    process.exit(bad ? 1 : 0);
  }
}
