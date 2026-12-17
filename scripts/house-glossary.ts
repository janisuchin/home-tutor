/**
 * Round 22 (D-162): one spelling per term in all the Hindi and Gujarati text, checked.
 *
 * The AI helpers of rounds 4 to 21 sometimes wrote the same thing two ways: the UK as ब्रिटेन and यूके,
 * glacier as हिमनद and ग्लेशियर, a word with and without its nuqta (काग़ज़ / कागज़), an English loan word
 * with and without the ૅ or ૉ sign (પૅકેટ / પેકેટ). content/house-glossary.json holds the house form of
 * each such term, chosen from the forms the lessons already used most (a tie went to the dictionary
 * form), and the forms to avoid:
 *
 *   { "<lang>": { "terms": [ { "use", "avoid": [...], "why", "where"?, "except"?, "gloss"? } ],
 *                 "spellings": { "<form to avoid>": "<house form>" } } }
 *
 * `terms` are the named choices (with the reason); `spellings` are single words, inflected forms
 * included (काग़ज़, काग़ज़ों, काग़ज़ी each have their entry). A form to avoid is found only as a whole word
 * (or phrase): no letter, sign or digit right before or after it, so यूके never matches inside ल्यूकेमिया.
 * It is allowed:
 *   - as a gloss in brackets shortly after the house form, when the term allows it (`gloss`, default
 *     true): हिमनद (ग्लेशियर);
 *   - inside one of the term's `except` phrases (a proper name such as the UK Age Appropriate Design Code);
 *   - outside the term's `where` (a regex on `<file><json path>`, e.g. only the UK items).
 *
 * The check covers every place the app keeps Hindi or Gujarati: the translation chunks (content/i18n),
 * the screen strings (src/i18n/locales), the words of the languages area (content/languages) and the
 * game texts (src/games/*.tsx). The content validator runs it, so a later edit or a reviewer's import
 * cannot bring the other form back; a reviewer who prefers the other form changes the glossary and
 * runs the fix.
 *
 * Run: npx tsx scripts/house-glossary.ts            lists every form to avoid still in the text (exit 1 if any)
 *      npx tsx scripts/house-glossary.ts --fix      writes the house form in its place (then validate and test)
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const HOUSE_LANGS = ['hi', 'gu'] as const;
export type HouseLang = (typeof HOUSE_LANGS)[number];
export const GLOSSARY_FILE = 'content/house-glossary.json';
/**
 * The script of each language. A game file holds every language on its own line, so a line of a game is
 * checked for a language only when it is written in that script (an English line keeps UK and UAE).
 */
export const HOUSE_SCRIPT: Record<HouseLang, RegExp> = { hi: /[\u0900-\u097F]/u, gu: /[\u0A80-\u0AFF]/u };

export interface HouseTerm {
  use: string;
  avoid: string[];
  why: string;
  /** Regex on `<file><json path>`: the term applies only there. */
  where?: string;
  /** Phrases inside which a form to avoid is allowed (names). */
  except?: string[];
  /** A form to avoid may stand in brackets after the house form as a gloss (default true). */
  gloss?: boolean;
  /** Gujarati: a case ending written apart after the house form is joined to it (યુકે ના -> યુકેના). */
  join?: boolean;
}
export interface HouseGlossary {
  note?: string;
  hi: HouseLangGlossary;
  gu: HouseLangGlossary;
}
export interface HouseLangGlossary {
  terms: HouseTerm[];
  spellings: Record<string, string>;
  /** Round 24 (D-171, scripts/key-words.ts): English key words with two meanings, each meaning's word. */
  senses?: Record<string, string[]>;
  /** Round 24 (D-171): the word chosen for an English key word that helpers had written two ways, and why. */
  keyWordChoices?: Record<string, { use: string; why: string }>;
}
export interface HouseRule {
  avoid: string;
  use: string;
  where?: RegExp;
  except: string[];
  gloss: boolean;
}
export interface HouseSlip {
  avoid: string;
  use: string;
  index: number;
}

export function loadGlossary(root: string): HouseGlossary {
  return JSON.parse(readFileSync(join(root, GLOSSARY_FILE), 'utf8')) as HouseGlossary;
}

/** Every rule of a language, one per form to avoid. */
export function houseRules(g: HouseGlossary, lang: HouseLang): HouseRule[] {
  const out: HouseRule[] = [];
  for (const t of g[lang].terms) {
    const where = t.where ? new RegExp(t.where, 'u') : undefined;
    for (const a of t.avoid) out.push({ avoid: a, use: t.use, where, except: t.except ?? [], gloss: t.gloss !== false });
    if (t.join) for (const e of CASE_ENDINGS) out.push({ avoid: `${t.use} ${e}`, use: `${t.use}${e}`, where, except: [], gloss: false });
  }
  for (const [a, u] of Object.entries(g[lang].spellings)) out.push({ avoid: a, use: u, except: [], gloss: true });
  return out;
}

/** Problems with the glossary itself: empty forms, a form both used and avoided, an avoided form listed twice. */
export function glossaryProblems(g: HouseGlossary): string[] {
  const out: string[] = [];
  for (const lang of HOUSE_LANGS) {
    const rules = houseRules(g, lang);
    const uses = new Set(rules.map((r) => r.use));
    const seen = new Map<string, string>();
    for (const r of rules) {
      if (!r.avoid.trim() || !r.use.trim()) out.push(`${GLOSSARY_FILE} ${lang}: empty form`);
      if (r.avoid === r.use) out.push(`${GLOSSARY_FILE} ${lang}: ${r.avoid} is both the house form and a form to avoid`);
      else if (uses.has(r.avoid) && !r.where) out.push(`${GLOSSARY_FILE} ${lang}: ${r.avoid} is avoided but is also a house form`);
      const key = `${r.avoid}\u0000${r.where?.source ?? ''}`;
      if (seen.has(key) && seen.get(key) !== r.use) out.push(`${GLOSSARY_FILE} ${lang}: ${r.avoid} has two house forms`);
      seen.set(key, r.use);
    }
  }
  return out;
}

/** Gujarati case endings that are written joined to the word (the join rule of a term). */
export const CASE_ENDINGS = ['માંથી', 'માં', 'થી', 'નાં', 'ના', 'ની', 'નું', 'નો', 'ને', 'એ'];
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * The edge of a word: an Indic form must not touch another letter, sign or digit; a Latin form (UK,
 * UAE) only another Latin letter or digit, since a Gujarati ending may be joined to it (UAEમાં).
 */
const edge = (ch: string) => (/[A-Za-z0-9]/.test(ch) ? '[A-Za-z0-9]' : '[\\p{L}\\p{M}\\p{N}]');
/** One regex for many forms: longest first, so a phrase wins over a word inside it. */
function matcher(forms: string[]): RegExp {
  const alt = [...new Set(forms)]
    .sort((a, b) => b.length - a.length)
    .map((f) => `(?<!${edge(f[0])})${escapeRe(f)}(?!${edge(f[f.length - 1])})`)
    .join('|');
  return new RegExp(alt, 'gu');
}

/** Whether a found form is allowed where it stands (a gloss after the house form, or inside a name). */
function allowed(text: string, index: number, r: HouseRule): boolean {
  if (r.gloss && new RegExp(`${escapeRe(r.use)}[^()]{0,30}\\([^()]*$`, 'u').test(text.slice(0, index))) return true;
  for (const e of r.except) {
    let from = 0;
    for (;;) {
      const at = text.indexOf(e, from);
      if (at < 0) break;
      if (at <= index && index + r.avoid.length <= at + e.length) return true;
      from = at + 1;
    }
  }
  return false;
}

/** The forms to avoid in one text, given where it is (`<file><json path>`, for the `where` rules). */
/**
 * A word of a text: a run of Latin letters and digits, or a run of other letters, signs and digits, so
 * a Gujarati ending joined to a Latin form (UAEમાં) makes two words.
 */
const WORD = /[A-Za-z0-9]+|(?:(?![A-Za-z0-9])[\p{L}\p{M}\p{N}])+/gu;
const ONE_WORD = /^(?:[A-Za-z0-9]+|(?:(?![A-Za-z0-9])[\p{L}\p{M}\p{N}])+)$/u;
interface LiveRules {
  /** One-word forms, looked up word by word. */
  words: Map<string, HouseRule>;
  /** Forms of more than one word, found with one regex when a text holds the first word of one. */
  phrases: { re: RegExp; first: Set<string>; byForm: Map<string, HouseRule> } | null;
}
/** The rules that apply at a place, grouped once per rule list and set of scoped rules (not per text). */
const cache = new WeakMap<HouseRule[], Map<string, LiveRules | null>>();
function liveRules(rules: HouseRule[], place: string): LiveRules | null {
  let byKey = cache.get(rules);
  if (!byKey) cache.set(rules, (byKey = new Map()));
  const key = rules.map((r, i) => (r.where && r.where.test(place) ? i : '')).join(',');
  if (!byKey.has(key)) {
    const live = rules.filter((r) => !r.where || r.where.test(place));
    const words = new Map<string, HouseRule>();
    const byForm = new Map<string, HouseRule>();
    for (const r of live) (ONE_WORD.test(r.avoid) ? words : byForm).set(r.avoid, r);
    const first = new Set([...byForm.keys()].map((f) => f.match(WORD)?.[0] ?? f));
    const phrases = byForm.size ? { re: matcher([...byForm.keys()]), first, byForm } : null;
    byKey.set(key, live.length ? { words, phrases } : null);
  }
  return byKey.get(key)!;
}

export function findSlips(text: string, rules: HouseRule[], place = ''): HouseSlip[] {
  const live = liveRules(rules, place);
  if (!live) return [];
  const out: HouseSlip[] = [];
  const tokens = [...text.matchAll(WORD)];
  // Phrases first: a word inside a phrase that is found is not found again on its own.
  const taken: [number, number][] = [];
  if (live.phrases && tokens.some((t) => live.phrases!.first.has(t[0]))) {
    for (const m of text.matchAll(live.phrases.re)) {
      const r = live.phrases.byForm.get(m[0])!;
      taken.push([m.index!, m.index! + m[0].length]);
      if (!allowed(text, m.index!, r)) out.push({ avoid: r.avoid, use: r.use, index: m.index! });
    }
  }
  for (const t of tokens) {
    const r = live.words.get(t[0]);
    if (!r || taken.some(([a, b]) => t.index! >= a && t.index! < b)) continue;
    if (!allowed(text, t.index!, r)) out.push({ avoid: r.avoid, use: r.use, index: t.index! });
  }
  return out.sort((a, b) => a.index - b.index);
}

/** The text with every form to avoid replaced by its house form (repeated, so a join rule sees the new form). */
export function fixText(text: string, rules: HouseRule[], place = ''): string {
  let out = text;
  for (let pass = 0; pass < 3; pass++) {
    const slips = findSlips(out, rules, place);
    if (!slips.length) break;
    for (const s of [...slips].reverse()) out = out.slice(0, s.index) + s.use + out.slice(s.index + s.avoid.length);
  }
  return out;
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Repo-relative paths of every file that holds the language's text. */
export function houseFiles(root: string, lang: HouseLang): string[] {
  const rel = (p: string) => p.slice(root.length + 1).replace(/\\/g, '/');
  const json = walk(join(root, 'content', 'i18n'))
    .map(rel)
    .filter((p) => p.endsWith('.json') && new RegExp(`(^|/)${lang}(-[^/]*)?\\.json$`).test(p));
  const extra = [`src/i18n/locales/${lang}.json`, `content/languages/${lang}.json`].filter((p) => existsSync(join(root, p)));
  const games = walk(join(root, 'src', 'games')).map(rel).filter((p) => p.endsWith('.tsx'));
  return [...json, ...extra, ...games].sort();
}

export function strings(v: unknown, path: string, out: [string, string][]): [string, string][] {
  if (typeof v === 'string') out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}/${i}`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, `${path}/${k}`, out);
  return out;
}

function mapStrings(v: unknown, path: string, f: (s: string, path: string) => string): unknown {
  if (typeof v === 'string') return f(v, path);
  if (Array.isArray(v)) return v.map((x, i) => mapStrings(x, `${path}/${i}`, f));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapStrings(x, `${path}/${k}`, f)]));
  return v;
}

/** Every form to avoid still in the text, as validator errors (and the glossary's own problems). */
export function checkHouseGlossary(root: string, langs: readonly HouseLang[] = HOUSE_LANGS): string[] {
  if (!existsSync(join(root, GLOSSARY_FILE))) return [`${GLOSSARY_FILE} missing`];
  const g = loadGlossary(root);
  const errors = glossaryProblems(g);
  for (const lang of langs) {
    const rules = houseRules(g, lang);
    for (const file of houseFiles(root, lang)) {
      const raw = readFileSync(join(root, file), 'utf8');
      if (file.endsWith('.json')) {
        for (const [path, s] of strings(JSON.parse(raw), '', []))
          for (const slip of findSlips(s, rules, file + path)) errors.push(`${file}${path}: ${slip.avoid} -> ${slip.use} (house glossary)`);
      } else {
        raw.split(/\r?\n/).forEach((line, i) => {
          if (!HOUSE_SCRIPT[lang].test(line)) return;
          for (const slip of findSlips(line, rules, file)) errors.push(`${file}:${i + 1}: ${slip.avoid} -> ${slip.use} (house glossary)`);
        });
      }
    }
  }
  return errors;
}

/** Writes the house form over every form to avoid; returns the number of texts changed per file. */
export function fixHouseGlossary(root: string, langs: readonly HouseLang[] = HOUSE_LANGS): Map<string, number> {
  const g = loadGlossary(root);
  const changed = new Map<string, number>();
  for (const lang of langs) {
    const rules = houseRules(g, lang);
    for (const file of houseFiles(root, lang)) {
      const full = join(root, file);
      const raw = readFileSync(full, 'utf8');
      const crlf = raw.includes('\r\n');
      let n = 0;
      let next: string;
      if (file.endsWith('.json')) {
        const data = mapStrings(JSON.parse(raw), '', (s, path) => {
          const t = fixText(s, rules, file + path);
          if (t !== s) n++;
          return t;
        });
        next = JSON.stringify(data, null, 2) + '\n';
        if (crlf) next = next.replace(/\n/g, '\r\n');
      } else {
        next = raw
          .split('\n')
          .map((line) => {
            if (!HOUSE_SCRIPT[lang].test(line)) return line;
            const t = fixText(line, rules, file);
            if (t !== line) n++;
            return t;
          })
          .join('\n');
      }
      if (n) {
        writeFileSync(full, next);
        changed.set(file, n);
      }
    }
  }
  return changed;
}

const isMain = process.argv[1] && /house-glossary\.ts$/.test(process.argv[1]);
if (isMain) {
  const root = join(__dirname, '..');
  if (process.argv.includes('--fix')) {
    const changed = fixHouseGlossary(root);
    let total = 0;
    for (const [f, n] of changed) {
      console.log(`${n}\t${f}`);
      total += n;
    }
    console.log(`house glossary: ${total} texts changed in ${changed.size} files`);
  }
  const errors = checkHouseGlossary(root);
  for (const e of errors) console.error(e);
  console.log(errors.length ? `house glossary: ${errors.length} form(s) to change` : 'house glossary: every term has its house form');
  if (errors.length) process.exit(1);
}
