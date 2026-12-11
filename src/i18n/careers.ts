/**
 * Round 18 (D-147): the 55 careers in Hindi and Gujarati. One lazy chunk per language,
 * content/i18n/careers/<lang>-careers.json (checked by scripts/career-i18n.ts), loaded only when the
 * UI is in that language: the careers screen loads it when it opens, the explore search on the first
 * search. It is a translation chunk like the others (cached with the language, never precached).
 *
 * The chunk is laid over the English list: a career's title, description and things to try at home
 * are replaced (a list only when it keeps its length), and the family heading, the subject pills and
 * the interests are looked up by their English word. Ids, emoji, age bands and the English family,
 * subject and interest words never change, so grouping and the interest match stay the same. Until
 * the chunk has loaded (or offline before it was cached) everything shows in English, never an error.
 */
import { useEffect, useSyncExternalStore } from 'react';
import type { Career } from '../core/content-types';
import type { SearchTexts } from '../core/search';

export type CareerChunk = {
  language: string;
  careers: Record<string, { title?: string; description?: string; tryAtHome?: string[] }>;
  families: Record<string, string>;
  subjects: Record<string, string>;
  interests: Record<string, string>;
};
const file = (m: any) => (m.default ?? m) as CareerChunk;
/** Static imports, so the bundler makes one chunk per language (named after the file). */
const loaders: Record<string, () => Promise<CareerChunk>> = {
  hi: () => import('../../content/i18n/careers/hi-careers.json').then(file),
  gu: () => import('../../content/i18n/careers/gu-careers.json').then(file),
};
export const CAREER_LANGS = Object.keys(loaders);

const loaded: Record<string, CareerChunk> = {};
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

/** Loads the careers chunk of `lang` once (nothing for English or a language without one). */
export function loadCareerTexts(lang: string): Promise<void> {
  if (!loaders[lang] || loaded[lang]) return Promise.resolve();
  const p =
    pending.get(lang) ??
    loaders[lang]()
      .then((f) => {
        loaded[lang] = f;
        version++;
        listeners.forEach((l) => l());
      })
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      })
      .finally(() => pending.delete(lang));
  pending.set(lang, p);
  return p;
}

/** The loaded chunk of `lang`, or undefined (English, or not loaded yet). */
export const careerChunk = (lang: string): CareerChunk | undefined => loaded[lang];

/** For tests: forget the loaded chunks. */
export function resetCareerTexts() {
  for (const k of Object.keys(loaded)) delete loaded[k];
  version++;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The careers chunk of the UI language, loading it when `active`; re-renders when it arrives. */
export function useCareerChunk(lang: string, active = true): CareerChunk | undefined {
  useSyncExternalStore(subscribe, () => version, () => version);
  useEffect(() => {
    if (active) void loadCareerTexts(lang);
  }, [lang, active]);
  return loaded[lang];
}

/** A career in the chunk's language: title, description and things to try at home replaced when present. */
export function careerText(c: Career, chunk: CareerChunk | undefined): Career {
  const tr = chunk?.careers[c.id];
  if (!tr) return c;
  const s = (v: unknown, base: string) => (typeof v === 'string' && v.trim() ? v : base);
  const tryAtHome = Array.isArray(tr.tryAtHome) && tr.tryAtHome.length === c.tryAtHome.length ? c.tryAtHome.map((x, i) => s(tr.tryAtHome![i], x)) : c.tryAtHome;
  return { ...c, title: s(tr.title, c.title), description: s(tr.description, c.description), tryAtHome };
}

/** The heading of a career family: the translation, else the English word with a capital letter. */
export function familyLabel(family: string, chunk: CareerChunk | undefined): string {
  return chunk?.families[family] || family.charAt(0).toUpperCase() + family.slice(1);
}

/** A subject pill: the translation, else the English word. */
export const subjectLabel = (subject: string, chunk: CareerChunk | undefined): string => chunk?.subjects[subject] || subject;

/**
 * The texts the explore search looks in for the careers in the chunk's language (src/core/search.ts):
 * the title, the description, and (searched, not shown) the family, subjects, interests and things to
 * try at home. Empty when the chunk is not loaded.
 */
export function localCareerSearchTexts(careers: readonly Career[], chunk: CareerChunk | undefined): SearchTexts {
  if (!chunk) return {};
  const out: SearchTexts = {};
  for (const c of careers) {
    if (!chunk.careers[c.id]) continue;
    const t = careerText(c, chunk);
    const more = [chunk.families[c.family], ...c.subjects.map((x) => chunk.subjects[x]), ...c.interests.map((x) => chunk.interests[x]), ...t.tryAtHome].filter(Boolean).join(' · ');
    out[c.id] = [t.title, t.description, more];
  }
  return out;
}
