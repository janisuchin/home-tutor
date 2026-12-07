/**
 * Lesson steps and checks in Hindi and Gujarati (round 5, goal 6; D-080). For the most recommended
 * items, content/i18n/<lang>-lessons.json holds the translated steps, hook and check (and for a
 * LEARN IT lesson both framings) in the same shape as the English. Each language is its own lazy
 * chunk, loaded only when an item opens in that language. The translation is laid over the English
 * item: only texts change, never answers or numbers, and a part whose shape does not match stays English.
 */
import { useEffect, useMemo, useState } from 'react';
import { getLanguage, useT } from './index';

type File = { language: string; items: Record<string, unknown> };
const file = (m: any) => (m.default ?? m) as File;
const loaders: Record<string, () => Promise<File>> = {
  hi: () => import('../../content/i18n/hi-lessons.json').then(file),
  gu: () => import('../../content/i18n/gu-lessons.json').then(file),
};
const loaded: Record<string, Record<string, unknown>> = {};

/**
 * Round 6: every LEARN IT lesson of the 3-5 and 6-8 bands, one lazy chunk per language and
 * foundations file (content/i18n/lessons/<lang>-<file>.json), loaded only when a LEARN IT lesson of
 * that subject opens in that language. Static imports so the bundler makes one chunk each.
 * Round 7 (D-093): the 9-11 lessons are a second chunk per subject (<file>-911), loaded alongside.
 */
const chunkLoaders: Record<string, Record<string, () => Promise<File>>> = {
  hi: {
    mathematics: () => import('../../content/i18n/lessons/hi-mathematics.json').then(file),
    'mathematics-2': () => import('../../content/i18n/lessons/hi-mathematics-2.json').then(file),
    science: () => import('../../content/i18n/lessons/hi-science.json').then(file),
    reading: () => import('../../content/i18n/lessons/hi-reading.json').then(file),
    writing: () => import('../../content/i18n/lessons/hi-writing.json').then(file),
    history: () => import('../../content/i18n/lessons/hi-history.json').then(file),
    geography: () => import('../../content/i18n/lessons/hi-geography.json').then(file),
    'mathematics-2-911': () => import('../../content/i18n/lessons/hi-mathematics-2-911.json').then(file),
    'science-911': () => import('../../content/i18n/lessons/hi-science-911.json').then(file),
    'reading-911': () => import('../../content/i18n/lessons/hi-reading-911.json').then(file),
    'writing-911': () => import('../../content/i18n/lessons/hi-writing-911.json').then(file),
    'history-911': () => import('../../content/i18n/lessons/hi-history-911.json').then(file),
    'geography-911': () => import('../../content/i18n/lessons/hi-geography-911.json').then(file),
    'mathematics-3-1214': () => import('../../content/i18n/lessons/hi-mathematics-3-1214.json').then(file),
    'science-1214': () => import('../../content/i18n/lessons/hi-science-1214.json').then(file),
    'reading-1214': () => import('../../content/i18n/lessons/hi-reading-1214.json').then(file),
    'writing-1214': () => import('../../content/i18n/lessons/hi-writing-1214.json').then(file),
    'history-1214': () => import('../../content/i18n/lessons/hi-history-1214.json').then(file),
    'geography-1214': () => import('../../content/i18n/lessons/hi-geography-1214.json').then(file),
    'mathematics-4-911': () => import('../../content/i18n/lessons/hi-mathematics-4-911.json').then(file),
    'mathematics-3-1517': () => import('../../content/i18n/lessons/hi-mathematics-3-1517.json').then(file),
    'science-1517': () => import('../../content/i18n/lessons/hi-science-1517.json').then(file),
    'reading-1517': () => import('../../content/i18n/lessons/hi-reading-1517.json').then(file),
    'writing-1517': () => import('../../content/i18n/lessons/hi-writing-1517.json').then(file),
    'history-1517': () => import('../../content/i18n/lessons/hi-history-1517.json').then(file),
    'geography-1517': () => import('../../content/i18n/lessons/hi-geography-1517.json').then(file),
  },
  gu: {
    mathematics: () => import('../../content/i18n/lessons/gu-mathematics.json').then(file),
    'mathematics-2': () => import('../../content/i18n/lessons/gu-mathematics-2.json').then(file),
    science: () => import('../../content/i18n/lessons/gu-science.json').then(file),
    reading: () => import('../../content/i18n/lessons/gu-reading.json').then(file),
    writing: () => import('../../content/i18n/lessons/gu-writing.json').then(file),
    history: () => import('../../content/i18n/lessons/gu-history.json').then(file),
    geography: () => import('../../content/i18n/lessons/gu-geography.json').then(file),
    'mathematics-2-911': () => import('../../content/i18n/lessons/gu-mathematics-2-911.json').then(file),
    'science-911': () => import('../../content/i18n/lessons/gu-science-911.json').then(file),
    'reading-911': () => import('../../content/i18n/lessons/gu-reading-911.json').then(file),
    'writing-911': () => import('../../content/i18n/lessons/gu-writing-911.json').then(file),
    'history-911': () => import('../../content/i18n/lessons/gu-history-911.json').then(file),
    'geography-911': () => import('../../content/i18n/lessons/gu-geography-911.json').then(file),
    'mathematics-3-1214': () => import('../../content/i18n/lessons/gu-mathematics-3-1214.json').then(file),
    'science-1214': () => import('../../content/i18n/lessons/gu-science-1214.json').then(file),
    'reading-1214': () => import('../../content/i18n/lessons/gu-reading-1214.json').then(file),
    'writing-1214': () => import('../../content/i18n/lessons/gu-writing-1214.json').then(file),
    'history-1214': () => import('../../content/i18n/lessons/gu-history-1214.json').then(file),
    'geography-1214': () => import('../../content/i18n/lessons/gu-geography-1214.json').then(file),
    'mathematics-4-911': () => import('../../content/i18n/lessons/gu-mathematics-4-911.json').then(file),
    'mathematics-3-1517': () => import('../../content/i18n/lessons/gu-mathematics-3-1517.json').then(file),
    'science-1517': () => import('../../content/i18n/lessons/gu-science-1517.json').then(file),
    'reading-1517': () => import('../../content/i18n/lessons/gu-reading-1517.json').then(file),
    'writing-1517': () => import('../../content/i18n/lessons/gu-writing-1517.json').then(file),
    'history-1517': () => import('../../content/i18n/lessons/gu-history-1517.json').then(file),
    'geography-1517': () => import('../../content/i18n/lessons/gu-geography-1517.json').then(file),
  },
};
/** LEARN IT lesson id prefix -> the chunks that may hold it, per band of the lesson's step. */
type Bands = { young: string[]; '9-11': string[]; '12-14': string[]; '15-17': string[] };
const CHUNKS_BY_PREFIX: Record<string, Bands> = {
  'mf-l-': { young: ['mathematics', 'mathematics-2'], '9-11': ['mathematics-2-911', 'mathematics-4-911'], '12-14': ['mathematics-3-1214'], '15-17': ['mathematics-3-1517'] },
  'sf-l-': { young: ['science'], '9-11': ['science-911'], '12-14': ['science-1214'], '15-17': ['science-1517'] },
  'rf-l-': { young: ['reading'], '9-11': ['reading-911'], '12-14': ['reading-1214'], '15-17': ['reading-1517'] },
  'wf-l-': { young: ['writing'], '9-11': ['writing-911'], '12-14': ['writing-1214'], '15-17': ['writing-1517'] },
  'hf-l-': { young: ['history'], '9-11': ['history-911'], '12-14': ['history-1214'], '15-17': ['history-1517'] },
  'gf-l-': { young: ['geography'], '9-11': ['geography-911'], '12-14': ['geography-1214'], '15-17': ['geography-1517'] },
};
const chunkLoaded: Record<string, Record<string, unknown>> = {};

/**
 * The lesson chunks an item needs (none for ordinary items). Round 8 (D-100): a LEARN IT lesson's
 * band (its step's band, in ageBands) picks the one chunk that can hold it, so opening a 3-5 lesson
 * no longer downloads the 9-11 and 12-14 chunks too; without a band every chunk of the subject loads.
 * Round 9 (D-106): the 15-17 lessons have their own chunk per subject too; the 9-11 maths gap steps
 * (foundations/mathematics-4.json, D-105) a second 9-11 maths chunk.
 */
export function chunksFor(id: string, bands?: readonly string[]): string[] {
  const p = Object.keys(CHUNKS_BY_PREFIX).find((x) => id.startsWith(x));
  if (!p) return [];
  const c = CHUNKS_BY_PREFIX[p];
  if (!bands?.length) return [...c.young, ...c['9-11'], ...c['12-14'], ...c['15-17']];
  const out = new Set<string>();
  for (const b of bands) for (const x of b === '9-11' || b === '12-14' || b === '15-17' ? c[b] : c.young) out.add(x);
  return [...out];
}

export async function loadLessonChunk(lang: string, chunk: string): Promise<void> {
  const l = chunkLoaders[lang]?.[chunk];
  const key = `${lang}:${chunk}`;
  if (!l || chunkLoaded[key]) return;
  chunkLoaded[key] = (await l()).items;
}

const pending = (lang: string, id: string, bands?: readonly string[]) => [
  ...(loaders[lang] && !loaded[lang] ? ['top'] : []),
  ...chunksFor(id, bands).filter((c) => chunkLoaders[lang]?.[c] && !chunkLoaded[`${lang}:${c}`]),
];

/** Lay a translation over a value of the same shape: strings replace strings, arrays need the same length. */
export function overlay<T>(base: T, tr: unknown): T {
  if (tr === undefined || tr === null) return base;
  if (typeof base === 'string') return (typeof tr === 'string' && tr.trim() ? tr : base) as T;
  if (Array.isArray(base)) return (Array.isArray(tr) && tr.length === base.length ? base.map((b, i) => overlay(b, tr[i])) : base) as T;
  if (base && typeof base === 'object') {
    if (typeof tr !== 'object' || Array.isArray(tr)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(tr as Record<string, unknown>)) if (k in out) out[k] = overlay(out[k], v);
    return out as T;
  }
  return base;
}

export function lessonText<T extends { id: string }>(item: T, lang = getLanguage()): T {
  const tr = loaded[lang]?.[item.id] ?? chunksFor(item.id).map((c) => chunkLoaded[`${lang}:${c}`]?.[item.id]).find(Boolean);
  return tr ? overlay(item, tr) : item;
}

export async function loadLessonTexts(lang: string): Promise<Record<string, unknown> | undefined> {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).items;
  return loaded[lang];
}

/** Hook: the item with its steps and check in the UI language when a translation exists. */
export function useLessonText<T extends { id: string; ageBands?: readonly string[] }>(item: T | undefined): T | undefined {
  useT();
  const lang = getLanguage();
  const [, setV] = useState(0);
  const id = item?.id ?? '';
  const bands = item?.ageBands;
  const need = pending(lang, id, bands);
  useEffect(() => {
    if (!need.length) return;
    let live = true;
    Promise.all([loadLessonTexts(lang), ...chunksFor(id, bands).map((c) => loadLessonChunk(lang, c))])
      .then(() => live && setV((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang, id, need.length]);
  return useMemo(() => (item ? lessonText(item, lang) : item), [item, lang, loaded[lang], need.length]);
}
