/**
 * Tiny i18n layer: every UI string lives in src/i18n/locales/<lang>.json.
 * English is bundled; other languages are separate chunks loaded on first use, so families who
 * use English never download them. RTL-ready: isRtl() drives layout direction.
 * Hindi (round 2) and Gujarati (round 3) are lazy chunks.
 */
import { useSyncExternalStore } from 'react';
import en from './locales/en.json';

type Dict = Record<string, string>;
const locales: Record<string, Dict> = { en: en as Dict };
/** Lazy loaders for every non-English locale (each becomes its own web chunk). */
const loaders: Record<string, () => Promise<Dict>> = {
  hi: () => import('./locales/hi.json').then((m: any) => (m.default ?? m) as Dict),
  gu: () => import('./locales/gu.json').then((m: any) => (m.default ?? m) as Dict),
};
const RTL = ['ar', 'he', 'fa', 'ur'];

let current = 'en';
let wanted = 'en';
const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}

/**
 * Round 13 (D-125): the service worker does not precache translation chunks. Once the family uses
 * Hindi or Gujarati, ask it to fetch that one language's chunks in the background so every lesson
 * works offline in it (web only; elsewhere, or with no worker, nothing happens).
 */
function keepLanguageOffline(lang: string) {
  const sw = typeof navigator !== 'undefined' ? (navigator as any).serviceWorker : undefined;
  if (!sw?.ready) return;
  const message = { type: 'cache-language', lang, ...(saveCountries ? { countries: saveCountries } : {}) };
  sw.ready.then((r: any) => r?.active?.postMessage(message)).catch(() => {});
  resumeWhenOnline();
}

/**
 * Round 21 (D-160): the countries the family uses (src/core/places.ts familyCountries), lower case.
 * The worker's background save then skips the country lesson chunks (history and geography, one per
 * country) of every other country: a family sees only its own and its heritage country's items
 * (D-063). Undefined (no family yet, the review edition) saves every country. A change while Hindi or
 * Gujarati is in use asks the worker again; the worker follows the latest list.
 */
let saveCountries: string[] | undefined;
export function setLanguageCountries(countries: readonly string[] | undefined) {
  const next = countries?.length ? [...new Set(countries.map((c) => c.toLowerCase()))].sort() : undefined;
  if (String(next) === String(saveCountries)) return;
  saveCountries = next;
  if (loaders[wanted]) keepLanguageOffline(wanted);
}
/** The countries the background save keeps (undefined: all). */
export function languageCountries(): string[] | undefined {
  return saveCountries;
}

/**
 * Round 19 (D-152): a background save cut short by a lost signal used to wait for the next app start.
 * Now, when the device is back online, the save of the language in use goes on (the worker skips what
 * is already saved, and runs one save per language at a time). Listens once; web only.
 */
let resumeListening = false;
function resumeWhenOnline() {
  if (resumeListening || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  resumeListening = true;
  window.addEventListener('online', () => {
    if (loaders[wanted]) keepLanguageOffline(wanted);
  });
}

/** Switches the UI language; a language that is not loaded yet is fetched first (English meanwhile). */
export function setLanguage(lang: string): Promise<void> {
  wanted = lang;
  if (loaders[lang]) keepLanguageOffline(lang);
  if (locales[lang]) {
    current = lang;
    emit();
    return Promise.resolve();
  }
  const load = loaders[lang];
  if (!load) {
    current = 'en';
    emit();
    return Promise.resolve();
  }
  return load()
    .then((dict) => {
      locales[lang] = dict;
      if (wanted === lang) {
        current = lang;
        emit();
      }
    })
    .catch(() => {
      // Offline before the chunk was cached: stay in English until it can load.
    });
}
export function getLanguage() {
  return current;
}
export function isRtl(lang = current) {
  return RTL.includes(lang.split('-')[0]);
}
export function availableLanguages() {
  return ['en', ...Object.keys(loaders)];
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const s = locales[current]?.[key] ?? locales.en[key] ?? key;
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

/** Re-renders when the language changes. */
export function useT() {
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => current,
  );
  return t;
}
