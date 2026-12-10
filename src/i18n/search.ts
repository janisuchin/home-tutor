/**
 * Round 15 (D-135): the texts the explore search box looks in, loaded on the first search. One lazy
 * chunk per language and group (the six core subjects and other), written by `npm run content`
 * (scripts/search-index.ts) into src/content-generated/search. The Hindi and Gujarati chunks are
 * translation chunks (cached with the language, never precached); the English ones are cached on
 * first use. A chunk that cannot load (offline before it was cached) is simply left out: English
 * titles from the catalogue are always searched, so search works offline for whatever is cached.
 */
import { useSyncExternalStore } from 'react';
import type { SearchTexts } from '../core/search';

type File = { language: string; group: string; items: SearchTexts };
const file = (m: any) => (m.default ?? m) as File;
/** Static imports, so the bundler makes one chunk per file (named after it). */
const loaders: Record<string, Record<string, () => Promise<File>>> = {
  en: {
    mathematics: () => import('../content-generated/search/en-search-mathematics.json').then(file),
    science: () => import('../content-generated/search/en-search-science.json').then(file),
    reading: () => import('../content-generated/search/en-search-reading.json').then(file),
    writing: () => import('../content-generated/search/en-search-writing.json').then(file),
    history: () => import('../content-generated/search/en-search-history.json').then(file),
    geography: () => import('../content-generated/search/en-search-geography.json').then(file),
    other: () => import('../content-generated/search/en-search-other.json').then(file),
  },
  hi: {
    mathematics: () => import('../content-generated/search/hi-search-mathematics.json').then(file),
    science: () => import('../content-generated/search/hi-search-science.json').then(file),
    reading: () => import('../content-generated/search/hi-search-reading.json').then(file),
    writing: () => import('../content-generated/search/hi-search-writing.json').then(file),
    history: () => import('../content-generated/search/hi-search-history.json').then(file),
    geography: () => import('../content-generated/search/hi-search-geography.json').then(file),
    other: () => import('../content-generated/search/hi-search-other.json').then(file),
  },
  gu: {
    mathematics: () => import('../content-generated/search/gu-search-mathematics.json').then(file),
    science: () => import('../content-generated/search/gu-search-science.json').then(file),
    reading: () => import('../content-generated/search/gu-search-reading.json').then(file),
    writing: () => import('../content-generated/search/gu-search-writing.json').then(file),
    history: () => import('../content-generated/search/gu-search-history.json').then(file),
    geography: () => import('../content-generated/search/gu-search-geography.json').then(file),
    other: () => import('../content-generated/search/gu-search-other.json').then(file),
  },
};
export const SEARCH_LANGS = Object.keys(loaders);
export const SEARCH_GROUPS = Object.keys(loaders.en);

const loaded: Record<string, SearchTexts> = {};
const failed = new Set<string>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;
function bump() {
  version++;
  listeners.forEach((l) => l());
}

function loadOne(lang: string, group: string): Promise<void> {
  const key = `${lang}:${group}`;
  if (loaded[key]) return Promise.resolve();
  const p =
    pending.get(key) ??
    loaders[lang][group]()
      .then((f) => {
        loaded[key] = f.items;
        failed.delete(key);
      })
      .catch(() => {
        failed.add(key);
      })
      .finally(() => {
        pending.delete(key);
        bump();
      });
  pending.set(key, p);
  return p;
}

/** Loads every search chunk of English and of `lang` that is not loaded yet (a failed one is tried again). */
export function loadSearchTexts(lang: string): Promise<void> {
  const langs = [...new Set(['en', lang])].filter((l) => loaders[l]);
  return Promise.all(langs.flatMap((l) => SEARCH_GROUPS.map((g) => loadOne(l, g)))).then(() => undefined);
}

/** The loaded texts of a language, all groups together. */
export function searchTexts(lang: string): SearchTexts {
  const out: SearchTexts = {};
  for (const g of SEARCH_GROUPS) Object.assign(out, loaded[`${lang}:${g}`]);
  return out;
}

/** How many of a language's search chunks are loaded, failed or still loading. */
export function searchState(lang: string): { loaded: number; failed: number; pending: number; total: number } {
  const keys = SEARCH_GROUPS.map((g) => `${lang}:${g}`);
  return {
    loaded: keys.filter((k) => loaded[k]).length,
    failed: keys.filter((k) => failed.has(k)).length,
    pending: keys.filter((k) => pending.has(k)).length,
    total: keys.length,
  };
}

/** For tests: forget what was loaded. */
export function resetSearchTexts() {
  for (const k of Object.keys(loaded)) delete loaded[k];
  failed.clear();
  bump();
}

/** Hook: re-renders whenever a search chunk arrives or fails. */
export function useSearchVersion(): number {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
    () => version,
  );
}
