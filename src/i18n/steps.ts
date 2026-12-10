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

/**
 * Round 16 (D-139): the key words, common mistakes and things to say of every ladder step in Hindi
 * and Gujarati, one lazy chunk per language and core subject
 * (content/i18n/steps/<lang>-step-fields-<subject>.json, checked by scripts/step-fields-i18n.ts).
 * Shown in the adult's ladder view and on the drawn step card (src/i18n/cards.ts). Each list has as
 * many entries as the English, in the same order; offline before the chunk was cached, English.
 */
export interface StepFields {
  words: string[];
  mistakes: string[];
  say: string[];
}
type FieldsFile = { language: string; steps: Record<string, StepFields> };
const fieldsFile = (m: any) => (m.default ?? m) as FieldsFile;
const fieldLoaders: Record<string, Record<string, () => Promise<FieldsFile>>> = {
  hi: {
    mathematics: () => import('../../content/i18n/steps/hi-step-fields-mathematics.json').then(fieldsFile),
    science: () => import('../../content/i18n/steps/hi-step-fields-science.json').then(fieldsFile),
    reading: () => import('../../content/i18n/steps/hi-step-fields-reading.json').then(fieldsFile),
    writing: () => import('../../content/i18n/steps/hi-step-fields-writing.json').then(fieldsFile),
    history: () => import('../../content/i18n/steps/hi-step-fields-history.json').then(fieldsFile),
    geography: () => import('../../content/i18n/steps/hi-step-fields-geography.json').then(fieldsFile),
  },
  gu: {
    mathematics: () => import('../../content/i18n/steps/gu-step-fields-mathematics.json').then(fieldsFile),
    science: () => import('../../content/i18n/steps/gu-step-fields-science.json').then(fieldsFile),
    reading: () => import('../../content/i18n/steps/gu-step-fields-reading.json').then(fieldsFile),
    writing: () => import('../../content/i18n/steps/gu-step-fields-writing.json').then(fieldsFile),
    history: () => import('../../content/i18n/steps/gu-step-fields-history.json').then(fieldsFile),
    geography: () => import('../../content/i18n/steps/gu-step-fields-geography.json').then(fieldsFile),
  },
};
const fieldsLoaded: Record<string, Record<string, StepFields>> = {};

/** The step-field chunks the app loads, per language (a test checks they match the files). */
export const STEP_FIELD_CHUNKS = Object.fromEntries(Object.entries(fieldLoaders).map(([l, m]) => [l, Object.keys(m)]));

export async function loadStepFields(lang: string, subject: string): Promise<Record<string, StepFields> | undefined> {
  const l = fieldLoaders[lang]?.[subject];
  if (!l) return undefined;
  fieldsLoaded[`${lang}:${subject}`] ??= (await l()).steps ?? {};
  return fieldsLoaded[`${lang}:${subject}`];
}

/** True when `lang` has no step fields for `subject` or they are loaded. */
export const stepFieldsLoaded = (subject: string, lang = getLanguage()) => !fieldLoaders[lang]?.[subject] || !!fieldsLoaded[`${lang}:${subject}`];

/** For tests: put a language's fields of a subject in place without the chunk. */
export function setStepFields(lang: string, subject: string, steps: Record<string, StepFields> | undefined) {
  if (steps) fieldsLoaded[`${lang}:${subject}`] = steps;
  else delete fieldsLoaded[`${lang}:${subject}`];
}

const list = (v: unknown, n?: number) => (Array.isArray(v) && v.length && v.every((x) => typeof x === 'string' && x.trim()) && (n === undefined || v.length === n) ? (v as string[]) : undefined);

/** The step's translated fields when the chunk is loaded and has all three lists, else undefined. */
export function translatedStepFields(id: string, subject: string, lang = getLanguage()): StepFields | undefined {
  const f = fieldsLoaded[`${lang}:${subject}`]?.[id];
  const words = list(f?.words);
  const mistakes = list(f?.mistakes);
  const say = list(f?.say);
  return words && mistakes && say ? { words, mistakes, say } : undefined;
}

/** The step's fields in `lang` where loaded (each list only when it has as many entries as the English), else the English. */
export function stepFields<S extends StepFields & { id: string }>(step: S, subject: string, lang = getLanguage()): StepFields {
  const f = fieldsLoaded[`${lang}:${subject}`]?.[step.id];
  return {
    words: list(f?.words, step.words.length) ?? step.words,
    mistakes: list(f?.mistakes, step.mistakes.length) ?? step.mistakes,
    say: list(f?.say, step.say.length) ?? step.say,
  };
}

/** Hook: the fields of a subject's steps in the UI language once its chunk has loaded (English meanwhile). */
export function useStepFields(subject: string | undefined): <S extends StepFields & { id: string }>(step: S) => StepFields {
  useT();
  const lang = getLanguage();
  const [ready, setReady] = useState(0);
  const need = !!subject && !stepFieldsLoaded(subject, lang);
  useEffect(() => {
    if (!need || !subject) return;
    let live = true;
    loadStepFields(lang, subject)
      .then(() => live && setReady((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang, subject, need]);
  return useMemo(() => <S extends StepFields & { id: string }>(step: S) => (subject ? stepFields(step, subject, lang) : step), [subject, lang, ready, need]);
}

/**
 * Round 17 (D-141): the idea of every ladder step and how to teach it in Hindi and Gujarati, one lazy
 * chunk per language and core subject (content/i18n/steps/<lang>-step-teach-<subject>.json, checked
 * by scripts/step-teach-i18n.ts). Shown in the ladder view (the adult's how-to-teach notes and the
 * idea of the step the child is on) and on the starting check; offline before the chunk was cached,
 * English. Kept apart from the step fields so the drawn step card, which needs only the fields, does
 * not download these longer texts.
 */
export interface StepTeach {
  idea: string;
  teach: string;
}
type TeachFile = { language: string; steps: Record<string, StepTeach> };
const teachFile = (m: any) => (m.default ?? m) as TeachFile;
const teachLoaders: Record<string, Record<string, () => Promise<TeachFile>>> = {
  hi: {
    mathematics: () => import('../../content/i18n/steps/hi-step-teach-mathematics.json').then(teachFile),
    science: () => import('../../content/i18n/steps/hi-step-teach-science.json').then(teachFile),
    reading: () => import('../../content/i18n/steps/hi-step-teach-reading.json').then(teachFile),
    writing: () => import('../../content/i18n/steps/hi-step-teach-writing.json').then(teachFile),
    history: () => import('../../content/i18n/steps/hi-step-teach-history.json').then(teachFile),
    geography: () => import('../../content/i18n/steps/hi-step-teach-geography.json').then(teachFile),
  },
  gu: {
    mathematics: () => import('../../content/i18n/steps/gu-step-teach-mathematics.json').then(teachFile),
    science: () => import('../../content/i18n/steps/gu-step-teach-science.json').then(teachFile),
    reading: () => import('../../content/i18n/steps/gu-step-teach-reading.json').then(teachFile),
    writing: () => import('../../content/i18n/steps/gu-step-teach-writing.json').then(teachFile),
    history: () => import('../../content/i18n/steps/gu-step-teach-history.json').then(teachFile),
    geography: () => import('../../content/i18n/steps/gu-step-teach-geography.json').then(teachFile),
  },
};
const teachLoaded: Record<string, Record<string, StepTeach>> = {};

/** The idea-and-teach chunks the app loads, per language (a test checks they match the files). */
export const STEP_TEACH_CHUNKS = Object.fromEntries(Object.entries(teachLoaders).map(([l, m]) => [l, Object.keys(m)]));

export async function loadStepTeach(lang: string, subject: string): Promise<Record<string, StepTeach> | undefined> {
  const l = teachLoaders[lang]?.[subject];
  if (!l) return undefined;
  teachLoaded[`${lang}:${subject}`] ??= (await l()).steps ?? {};
  return teachLoaded[`${lang}:${subject}`];
}

/** True when `lang` has no idea-and-teach texts for `subject` or they are loaded. */
export const stepTeachLoaded = (subject: string, lang = getLanguage()) => !teachLoaders[lang]?.[subject] || !!teachLoaded[`${lang}:${subject}`];

/** For tests: put a language's idea-and-teach texts of a subject in place without the chunk. */
export function setStepTeach(lang: string, subject: string, steps: Record<string, StepTeach> | undefined) {
  if (steps) teachLoaded[`${lang}:${subject}`] = steps;
  else delete teachLoaded[`${lang}:${subject}`];
}

const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);

/** The step's idea and how to teach it in `lang` where loaded (each text on its own), else the English. */
export function stepTeach<S extends StepTeach & { id: string }>(step: S, subject: string, lang = getLanguage()): StepTeach {
  const t = teachLoaded[`${lang}:${subject}`]?.[step.id];
  return { idea: text(t?.idea) ?? step.idea, teach: text(t?.teach) ?? step.teach };
}

/** Hook: the idea and how to teach it of a subject's steps in the UI language once its chunk has loaded (English meanwhile). */
export function useStepTeach(subject: string | undefined): <S extends StepTeach & { id: string }>(step: S) => StepTeach {
  useT();
  const lang = getLanguage();
  const [ready, setReady] = useState(0);
  const need = !!subject && !stepTeachLoaded(subject, lang);
  useEffect(() => {
    if (!need || !subject) return;
    let live = true;
    loadStepTeach(lang, subject)
      .then(() => live && setReady((v) => v + 1))
      .catch(() => {
        /* offline before it was cached: English meanwhile */
      });
    return () => {
      live = false;
    };
  }, [lang, subject, need]);
  return useMemo(() => <S extends StepTeach & { id: string }>(step: S) => (subject ? stepTeach(step, subject, lang) : step), [subject, lang, ready, need]);
}
