/**
 * Round 13 (D-125): which built files the service worker precaches on the first visit and which it
 * leaves to first use. Every Hindi and Gujarati translation file (UI strings, item titles, lessons,
 * practice items, step titles) is a lazy chunk named after its JSON file, for example
 * content/i18n/practice/hi-mathematics-35.json becomes /_expo/static/js/web/hi-mathematics-35-<hash>.js.
 * Those chunks are kept out of the precache: an English family never downloads them, and a family
 * that uses Hindi or Gujarati caches its own language on first use and in the background
 * (scripts/postbuild-pwa.ts, the `cache-language` message).
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

/** Languages whose translations are lazy chunks, never precached. */
export const LAZY_LANGUAGES = ['hi', 'gu'] as const;
/** Owner goal (round 13): what the first visit precaches, gzip, at most this many KB. */
export const BUDGET_PRECACHE_KB = 800;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/**
 * The base names (file name without .json) of every translation file, per lazy language. Round 15
 * (D-135): the Hindi and Gujarati search files that `npm run content` writes into
 * src/content-generated/search are translation chunks too. Round 24 (D-170): the class-book
 * translations (content/i18n/course) are not chunks: the web app fetches them as JSON with their
 * book, like the English books, so they are left out.
 */
export function translationBases(root: string): Record<string, Set<string>> {
  const out: Record<string, Set<string>> = Object.fromEntries(LAZY_LANGUAGES.map((l) => [l, new Set<string>()]));
  const course = join(root, 'content', 'i18n', 'course');
  for (const f of [...walk(join(root, 'content', 'i18n')), ...walk(join(root, 'src', 'i18n', 'locales')), ...walk(join(root, 'src', 'content-generated', 'search'))]) {
    if (!f.endsWith('.json') || f.startsWith(course)) continue;
    const base = basename(f, '.json');
    const lang = base.split('-')[0];
    if (lang in out) out[lang].add(base);
  }
  return out;
}

/**
 * Round 19 (D-152): the order in which the worker saves a language in the background (`cache-language`
 * fetches one chunk at a time and stops at the first failure, so a save cut short by a lost signal
 * keeps what comes first). Lower first: the screens and the top titles, then every title, summary and
 * step title, then the search and the lessons, the practice items (and since round 20 the country
 * lessons), the teaching fields and activity texts, and last the careers and books. Per base name (file name without .json).
 */
export const LANGUAGE_SAVE_ORDER: [RegExp, number][] = [
  [/^src\/i18n\/locales\//, 0],
  [/^content\/i18n\/(hi|gu)\.json$/, 0],
  [/^content\/i18n\/(catalog|areas)\//, 1],
  [/^content\/i18n\/steps\/(hi|gu)-steps\.json$/, 1],
  [/^src\/content-generated\/search\//, 2],
  [/^content\/i18n\/(hi|gu)-lessons\.json$/, 2],
  [/^content\/i18n\/lessons\//, 2],
  [/^content\/i18n\/practice\//, 3],
  // Round 20 (D-155): the lesson text of the country history items, beside the practice items.
  [/^content\/i18n\/catalog-lessons\//, 3],
  [/^content\/i18n\/(steps|activities)\//, 4],
  [/^content\/i18n\/(careers|books)\//, 5],
];

/** The save rank of every translation file's base name (repo-relative path matched against LANGUAGE_SAVE_ORDER; 6 if none). */
export function languageSaveRanks(root: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const f of [...walk(join(root, 'content', 'i18n')), ...walk(join(root, 'src', 'i18n', 'locales')), ...walk(join(root, 'src', 'content-generated', 'search'))]) {
    if (!f.endsWith('.json')) continue;
    const rel = f.slice(root.length + 1).replace(/\\/g, '/');
    const rank = LANGUAGE_SAVE_ORDER.find(([re]) => re.test(rel))?.[1] ?? 6;
    const base = basename(f, '.json');
    // Two files can share a base name (the UI strings and the top titles are both hi.json): the lower rank wins.
    out.set(base, Math.min(rank, out.get(base) ?? rank));
  }
  return out;
}

/** The language of a built chunk path such as /_expo/static/js/web/hi-steps-<32 hex>.js, else undefined. */
export function chunkLanguage(path: string, bases: Record<string, Set<string>>): string | undefined {
  const m = path.match(/\/_expo\/static\/js\/web\/([^/]+)-[0-9a-f]{32}\.js$/);
  if (!m) return undefined;
  for (const [lang, set] of Object.entries(bases)) if (set.has(m[1])) return lang;
  return undefined;
}

/**
 * Round 15 (D-135): the English search files (en-search-<group>) are cached on first use only, like
 * any lazy chunk the precache leaves out (the worker keeps every fetched /_expo/ file). Until then,
 * and offline before a first search, English search matches the titles of the catalogue.
 */
export function onFirstUseChunk(path: string): boolean {
  return /\/_expo\/static\/js\/web\/en-search-[a-z]+-[0-9a-f]{32}\.js$/.test(path);
}

/**
 * Splits the built files into the precached shell (html, icons, manifest, catalogue, entry and the
 * shared lazy screens) and, per lazy language, the translation chunks cached only for that language.
 * The English search chunks are in neither list (`onFirstUse`).
 */
export function planPrecache(files: string[], entryScripts: string[], bases: Record<string, Set<string>>, ranks?: Map<string, number>) {
  const lazy = files.filter((f) => f.startsWith('/_expo/static/') && !entryScripts.includes(f) && (f.endsWith('.js') || f.endsWith('.css')));
  const languages: Record<string, string[]> = Object.fromEntries(Object.keys(bases).map((l) => [l, [] as string[]]));
  const shared: string[] = [];
  const onFirstUse: string[] = [];
  for (const f of lazy) {
    const lang = chunkLanguage(f, bases);
    if (lang) languages[lang].push(f);
    else if (onFirstUseChunk(f)) onFirstUse.push(f);
    else shared.push(f);
  }
  // Round 19 (D-152): each language in its save order (stable, so files of one rank keep their order).
  if (ranks) {
    const rank = (f: string) => ranks.get(f.match(/\/([^/]+)-[0-9a-f]{32}\.js$/)?.[1] ?? '') ?? 6;
    for (const l of Object.keys(languages)) languages[l] = languages[l].map((f, i) => [f, i] as const).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([f]) => f);
  }
  const shell = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon.svg', '/favicon.ico', '/content/catalog.json', ...entryScripts, ...shared];
  return { shell, languages, onFirstUse };
}
