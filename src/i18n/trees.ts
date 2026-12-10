/**
 * Round 16 (D-138): the names of the skill trees and their nodes in Hindi and Gujarati, one small
 * lazy chunk per language (content/i18n/areas/<lang>-trees.json, checked by scripts/area-i18n.ts),
 * loaded when a screen shows skill trees in that language (the learner's home, the skills screen,
 * the passport). Ids never change; a tree or node without a name, or a chunk not loaded yet (offline
 * before it was cached), stays English.
 */
import { useEffect, useMemo, useState } from 'react';
import { getLanguage, useT } from './index';

type TreeFile = { language: string; trees: Record<string, { title: string; nodes: Record<string, string> }> };
const file = (m: any) => (m.default ?? m) as TreeFile;
const loaders: Record<string, () => Promise<TreeFile>> = {
  hi: () => import('../../content/i18n/areas/hi-trees.json').then(file),
  gu: () => import('../../content/i18n/areas/gu-trees.json').then(file),
};
const loaded: Record<string, TreeFile['trees']> = {};

/** The languages that have tree names. */
export const TREE_LANGS = Object.keys(loaders);

export async function loadTreeNames(lang: string): Promise<TreeFile['trees'] | undefined> {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).trees ?? {};
  return loaded[lang];
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);

/** A tree's name in `lang` when loaded, else its own (English) title. */
export function treeTitle(tree: { id: string; title: string }, lang = getLanguage()): string {
  return str(loaded[lang]?.[tree.id]?.title) ?? tree.title;
}

/** A node's name in `lang` when loaded, else its own (English) title. */
export function nodeTitle(treeId: string, node: { id: string; title: string }, lang = getLanguage()): string {
  return str(loaded[lang]?.[treeId]?.nodes?.[node.id]) ?? node.title;
}

/** Hook: tree and node names in the UI language, once its chunk has loaded (English meanwhile). */
export function useTreeNames(): { tree: (t: { id: string; title: string }) => string; node: (treeId: string, n: { id: string; title: string }) => string } {
  useT();
  const lang = getLanguage();
  const [ready, setReady] = useState(0);
  const need = !!loaders[lang] && !loaded[lang];
  useEffect(() => {
    if (!need) return;
    let live = true;
    loadTreeNames(lang)
      .then(() => live && setReady((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang, need]);
  return useMemo(() => ({ tree: (t: { id: string; title: string }) => treeTitle(t, lang), node: (id: string, n: { id: string; title: string }) => nodeTitle(id, n, lang) }), [lang, ready, need]);
}
