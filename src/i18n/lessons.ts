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
const loaders: Record<string, () => Promise<File>> = {
  hi: () => import('../../content/i18n/hi-lessons.json').then((m: any) => (m.default ?? m) as File),
  gu: () => import('../../content/i18n/gu-lessons.json').then((m: any) => (m.default ?? m) as File),
};
const loaded: Record<string, Record<string, unknown>> = {};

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
  const tr = loaded[lang]?.[item.id];
  return tr ? overlay(item, tr) : item;
}

export async function loadLessonTexts(lang: string): Promise<Record<string, unknown> | undefined> {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).items;
  return loaded[lang];
}

/** Hook: the item with its steps and check in the UI language when a translation exists. */
export function useLessonText<T extends { id: string }>(item: T | undefined): T | undefined {
  useT();
  const lang = getLanguage();
  const [, setV] = useState(0);
  useEffect(() => {
    if (!loaders[lang] || loaded[lang]) return;
    let live = true;
    loadLessonTexts(lang)
      .then(() => live && setV((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang]);
  return useMemo(() => (item ? lessonText(item, lang) : item), [item, lang, loaded[lang]]);
}
