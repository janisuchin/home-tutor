/**
 * Item titles and summaries in Hindi and Gujarati (round 4, goal 6; D-071). The most recommended
 * items have translations in content/i18n/<lang>.json. Each language is its own lazy chunk, loaded
 * only when the UI is in that language; everything else stays in English.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { getLanguage, useT } from './index';

type ItemText = { title: string; summary: string };
type File = { language: string; items: Record<string, ItemText> };
const loaders: Record<string, () => Promise<File>> = {
  hi: () => import('../../content/i18n/hi.json').then((m: any) => (m.default ?? m) as File),
  gu: () => import('../../content/i18n/gu.json').then((m: any) => (m.default ?? m) as File),
};
const loaded: Record<string, Record<string, ItemText>> = {};
const pending = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function ensure(lang: string) {
  if (loaded[lang] || pending.has(lang) || !loaders[lang]) return;
  pending.add(lang);
  loaders[lang]()
    .then((f) => {
      loaded[lang] = f.items;
      version++;
      listeners.forEach((l) => l());
    })
    .catch(() => {
      /* offline before it was cached: English meanwhile */
    })
    .finally(() => pending.delete(lang));
}

/** The item's title and summary in the UI language when a translation exists, else as given. */
export function itemText<T extends { id: string; title: string; summary?: string }>(item: T, lang = getLanguage()): T {
  const tr = loaded[lang]?.[item.id];
  return tr ? { ...item, title: tr.title || item.title, summary: item.summary === undefined ? undefined : tr.summary || item.summary } : item;
}

/** Hook: re-renders when the language or its item file arrives; returns itemText bound to the language. */
export function useItemText() {
  useT(); // re-render on language change
  const lang = getLanguage();
  ensure(lang);
  const v = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
    () => version,
  );
  return useMemo(() => <T extends { id: string; title: string; summary?: string }>(item: T) => itemText(item, lang), [lang, v]);
}

/** For tests. */
export async function loadItemTexts(lang: string) {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).items;
  return loaded[lang];
}
