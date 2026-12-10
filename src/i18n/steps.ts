/**
 * Round 12 (D-122): ladder step titles in Hindi and Gujarati. One small lazy chunk per language
 * (content/i18n/steps/<lang>-steps.json, checked by scripts/step-i18n.ts), loaded only when the UI is
 * in that language and a screen shows ladder steps. `useTitledLadders` lays the titles over the
 * ladders (only `title` changes; ids, order and everything else stay), so the ladder screens, the
 * ladder report, the progress letter and the class letter show the step in the UI language. A step
 * without a title, or a chunk not loaded yet (offline before it was cached), stays English.
 */
import { useEffect, useMemo, useState } from 'react';
import { getLanguage, useT } from './index';

type StepFile = { language: string; steps: Record<string, string> };
const file = (m: any) => (m.default ?? m) as StepFile;
const loaders: Record<string, () => Promise<StepFile>> = {
  hi: () => import('../../content/i18n/steps/hi-steps.json').then(file),
  gu: () => import('../../content/i18n/steps/gu-steps.json').then(file),
};
const loaded: Record<string, Record<string, string>> = {};

/** The languages that have step titles. */
export const STEP_TITLE_LANGS = Object.keys(loaders);

export async function loadStepTitles(lang: string): Promise<Record<string, string> | undefined> {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).steps ?? {};
  return loaded[lang];
}

/** For tests: put a language's titles in place without the chunk. */
export function setStepTitles(lang: string, steps: Record<string, string> | undefined) {
  if (steps) loaded[lang] = steps;
  else delete loaded[lang];
}

/** The step's title in `lang` when there is one, else its own (English) title. */
export function stepTitle(step: { id: string; title: string }, lang = getLanguage()): string {
  const t = loaded[lang]?.[step.id];
  return typeof t === 'string' && t.trim() ? t : step.title;
}

/** Round 15 (D-134): the step's title in `lang` only when the chunk is loaded and has one. */
export function translatedStepTitle(id: string, lang = getLanguage()): string | undefined {
  const t = loaded[lang]?.[id];
  return typeof t === 'string' && t.trim() ? t : undefined;
}

/** True when `lang` has step titles and they are loaded. */
export const stepTitlesLoaded = (lang = getLanguage()) => !loaders[lang] || !!loaded[lang];

type Titled = { id: string; title: string };
/** Ladders with their step titles in `lang`; the same array when there is nothing to change. */
export function titledLadders<L extends { steps: readonly Titled[] }>(ladders: L[] | undefined, lang = getLanguage()): L[] | undefined {
  if (!ladders || !loaded[lang]) return ladders;
  return ladders.map((l) => ({ ...l, steps: l.steps.map((s) => ({ ...s, title: stepTitle(s, lang) })) }));
}

/** Hook: the ladders with step titles in the UI language, once its chunk has loaded. */
export function useTitledLadders<L extends { steps: readonly Titled[] }>(ladders: L[] | undefined): L[] | undefined {
  useT();
  const lang = getLanguage();
  const [ready, setReady] = useState(0);
  const need = !!loaders[lang] && !loaded[lang];
  useEffect(() => {
    if (!need) return;
    let live = true;
    loadStepTitles(lang)
      .then(() => live && setReady((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang, need]);
  return useMemo(() => titledLadders(ladders, lang), [ladders, lang, ready, need]);
}
