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

/** The base names (file name without .json) of every translation file, per lazy language. */
export function translationBases(root: string): Record<string, Set<string>> {
  const out: Record<string, Set<string>> = Object.fromEntries(LAZY_LANGUAGES.map((l) => [l, new Set<string>()]));
  for (const f of [...walk(join(root, 'content', 'i18n')), ...walk(join(root, 'src', 'i18n', 'locales'))]) {
    if (!f.endsWith('.json')) continue;
    const base = basename(f, '.json');
    const lang = base.split('-')[0];
    if (lang in out) out[lang].add(base);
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
 * Splits the built files into the precached shell (html, icons, manifest, catalogue, entry and the
 * shared lazy screens) and, per lazy language, the translation chunks cached only for that language.
 */
export function planPrecache(files: string[], entryScripts: string[], bases: Record<string, Set<string>>) {
  const lazy = files.filter((f) => f.startsWith('/_expo/static/') && !entryScripts.includes(f) && (f.endsWith('.js') || f.endsWith('.css')));
  const languages: Record<string, string[]> = Object.fromEntries(Object.keys(bases).map((l) => [l, [] as string[]]));
  const shared: string[] = [];
  for (const f of lazy) {
    const lang = chunkLanguage(f, bases);
    if (lang) languages[lang].push(f);
    else shared.push(f);
  }
  const shell = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon.svg', '/favicon.ico', '/content/catalog.json', ...entryScripts, ...shared];
  return { shell, languages };
}
