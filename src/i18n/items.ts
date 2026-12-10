/**
 * Item titles and summaries in Hindi and Gujarati (round 4, goal 6; D-071). The most recommended
 * items have translations in content/i18n/<lang>.json. Each language is its own lazy chunk, loaded
 * only when the UI is in that language; everything else stays in English.
 *
 * Round 14 (D-131): the lists (explore, a subject, today) also show, in this order:
 *  - the other core items' titles from content/i18n/catalog/<lang>-catalog-<subject>.json, one small
 *    lazy chunk per core subject, loaded when an item of that subject is shown in that language;
 *  - a ladder item's title from its LEARN IT lesson or practice chunk (src/i18n/lessons.ts), the
 *    same chunk its page uses, loaded when the item is shown in a list.
 * Round 16 (D-138): every item outside the six core subjects (life skills, health, first aid,
 * projects, simulations and the other areas) has its title and summary in
 * content/i18n/areas/<lang>-area-<area>.json, one small lazy chunk per area, loaded when an item of
 * that area is shown in that language. The skill tree names are in src/i18n/trees.ts.
 * Until a chunk has loaded (or offline before it was cached) the English title shows, never an error.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { getLanguage, useT } from './index';
import { coreSubjectName } from '../core/subjects';
import { loadedItemTitle, loadItemTitleChunks } from './lessons';

type ItemText = { title: string; summary: string };
type File = { language: string; items: Record<string, ItemText> };
const file = (m: any) => (m.default ?? m) as File;
const loaders: Record<string, () => Promise<File>> = {
  hi: () => import('../../content/i18n/hi.json').then(file),
  gu: () => import('../../content/i18n/gu.json').then(file),
};
/** Round 14 (D-131): one chunk per language and core subject. Static imports, so each is its own chunk. */
const catalogLoaders: Record<string, Record<string, () => Promise<File>>> = {
  hi: {
    mathematics: () => import('../../content/i18n/catalog/hi-catalog-mathematics.json').then(file),
    science: () => import('../../content/i18n/catalog/hi-catalog-science.json').then(file),
    reading: () => import('../../content/i18n/catalog/hi-catalog-reading.json').then(file),
    writing: () => import('../../content/i18n/catalog/hi-catalog-writing.json').then(file),
    history: () => import('../../content/i18n/catalog/hi-catalog-history.json').then(file),
    geography: () => import('../../content/i18n/catalog/hi-catalog-geography.json').then(file),
  },
  gu: {
    mathematics: () => import('../../content/i18n/catalog/gu-catalog-mathematics.json').then(file),
    science: () => import('../../content/i18n/catalog/gu-catalog-science.json').then(file),
    reading: () => import('../../content/i18n/catalog/gu-catalog-reading.json').then(file),
    writing: () => import('../../content/i18n/catalog/gu-catalog-writing.json').then(file),
    history: () => import('../../content/i18n/catalog/gu-catalog-history.json').then(file),
    geography: () => import('../../content/i18n/catalog/gu-catalog-geography.json').then(file),
  },
};
/** Round 16 (D-138): one chunk per language and area for the items outside the core subjects. */
const areaLoaders: Record<string, Record<string, () => Promise<File>>> = {
  hi: {
    'core-academics': () => import('../../content/i18n/areas/hi-area-core-academics.json').then(file),
    'life-skills': () => import('../../content/i18n/areas/hi-area-life-skills.json').then(file),
    'physical-education': () => import('../../content/i18n/areas/hi-area-physical-education.json').then(file),
    'health': () => import('../../content/i18n/areas/hi-area-health.json').then(file),
    'first-aid': () => import('../../content/i18n/areas/hi-area-first-aid.json').then(file),
    'nature-animals': () => import('../../content/i18n/areas/hi-area-nature-animals.json').then(file),
    'civics-social': () => import('../../content/i18n/areas/hi-area-civics-social.json').then(file),
    'financial-literacy': () => import('../../content/i18n/areas/hi-area-financial-literacy.json').then(file),
    'technology-ai': () => import('../../content/i18n/areas/hi-area-technology-ai.json').then(file),
    'languages': () => import('../../content/i18n/areas/hi-area-languages.json').then(file),
    'arts-creativity': () => import('../../content/i18n/areas/hi-area-arts-creativity.json').then(file),
    'philosophy-worldviews': () => import('../../content/i18n/areas/hi-area-philosophy-worldviews.json').then(file),
    'environment': () => import('../../content/i18n/areas/hi-area-environment.json').then(file),
    'careers': () => import('../../content/i18n/areas/hi-area-careers.json').then(file),
    'special-interests': () => import('../../content/i18n/areas/hi-area-special-interests.json').then(file),
    'projects': () => import('../../content/i18n/areas/hi-area-projects.json').then(file),
    'independent-learning': () => import('../../content/i18n/areas/hi-area-independent-learning.json').then(file),
  },
  gu: {
    'core-academics': () => import('../../content/i18n/areas/gu-area-core-academics.json').then(file),
    'life-skills': () => import('../../content/i18n/areas/gu-area-life-skills.json').then(file),
    'physical-education': () => import('../../content/i18n/areas/gu-area-physical-education.json').then(file),
    'health': () => import('../../content/i18n/areas/gu-area-health.json').then(file),
    'first-aid': () => import('../../content/i18n/areas/gu-area-first-aid.json').then(file),
    'nature-animals': () => import('../../content/i18n/areas/gu-area-nature-animals.json').then(file),
    'civics-social': () => import('../../content/i18n/areas/gu-area-civics-social.json').then(file),
    'financial-literacy': () => import('../../content/i18n/areas/gu-area-financial-literacy.json').then(file),
    'technology-ai': () => import('../../content/i18n/areas/gu-area-technology-ai.json').then(file),
    'languages': () => import('../../content/i18n/areas/gu-area-languages.json').then(file),
    'arts-creativity': () => import('../../content/i18n/areas/gu-area-arts-creativity.json').then(file),
    'philosophy-worldviews': () => import('../../content/i18n/areas/gu-area-philosophy-worldviews.json').then(file),
    'environment': () => import('../../content/i18n/areas/gu-area-environment.json').then(file),
    'careers': () => import('../../content/i18n/areas/gu-area-careers.json').then(file),
    'special-interests': () => import('../../content/i18n/areas/gu-area-special-interests.json').then(file),
    'projects': () => import('../../content/i18n/areas/gu-area-projects.json').then(file),
    'independent-learning': () => import('../../content/i18n/areas/gu-area-independent-learning.json').then(file),
  },
};
const loaded: Record<string, Record<string, ItemText>> = {};
const pending = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let bumpTimer: ReturnType<typeof setTimeout> | undefined;

/** Re-render the lists once for a burst of loaded chunks. */
function bump() {
  if (bumpTimer) return;
  bumpTimer = setTimeout(() => {
    bumpTimer = undefined;
    version++;
    listeners.forEach((l) => l());
  }, 30);
}

/** Loads one translation file into `loaded[key]` once (key: hi, or hi:history for a catalogue chunk). */
function ensureFile(key: string, load: (() => Promise<File>) | undefined) {
  if (!load || loaded[key] || pending.has(key)) return;
  pending.add(key);
  load()
    .then((f) => {
      loaded[key] = f.items;
      bump();
    })
    .catch(() => {
      /* offline before it was cached: English meanwhile */
    })
    .finally(() => pending.delete(key));
}

function ensure(lang: string) {
  ensureFile(lang, loaders[lang]);
}

type Listable = { id: string; title: string; summary?: string; subject?: string; area?: string; ageBands?: readonly string[] };

const coreSubject = (item: Listable) => (item.area === undefined || item.area === 'core-academics') && item.subject ? coreSubjectName(item.subject) : undefined;
/** Round 16 (D-138): the area chunk key of an item outside the core subjects. */
const areaKey = (item: Listable, lang: string) => (item.area && !coreSubject(item) ? `${lang}:area:${item.area}` : undefined);

/** The item's title and summary in the UI language when a translation is loaded, else as given. */
export function itemText<T extends Listable>(item: T, lang = getLanguage()): T {
  const subject = coreSubject(item);
  const area = areaKey(item, lang);
  const tr: Partial<ItemText> | undefined =
    loaded[lang]?.[item.id] ??
    (subject ? loaded[`${lang}:${subject}`]?.[item.id] : undefined) ??
    (area ? loaded[area]?.[item.id] : undefined) ??
    (lang !== 'en' && subject ? loadedItemTitle(item, lang) : undefined);
  return tr ? { ...item, title: tr.title || item.title, summary: item.summary === undefined ? undefined : tr.summary || item.summary } : item;
}

const asked = new Set<string>();
/** Starts loading what can translate a core item's title in a list (its catalogue, lesson or practice chunk). */
function request(item: Listable, lang: string) {
  const subject = coreSubject(item);
  if (asked.has(`${lang}:${item.id}`)) return;
  if (!subject) {
    // Round 16 (D-138): an item outside the core subjects: its area's chunk.
    const area = areaKey(item, lang);
    if (area) {
      asked.add(`${lang}:${item.id}`);
      ensureFile(area, areaLoaders[lang]?.[item.area!]);
    }
    return;
  }
  asked.add(`${lang}:${item.id}`);
  ensureFile(`${lang}:${subject}`, catalogLoaders[lang]?.[subject]);
  void loadItemTitleChunks(item, lang)
    .then((fresh) => (fresh ? bump() : undefined))
    .catch(() => {});
}

/** Hook: re-renders when the language or a title file arrives; returns itemText bound to the language. */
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
  return useMemo(
    () =>
      <T extends Listable>(item: T) => {
        const out = itemText(item, lang);
        if (out === item && lang !== 'en' && loaders[lang]) request(item, lang);
        return out;
      },
    [lang, v],
  );
}

/** For tests. */
export async function loadItemTexts(lang: string) {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).items;
  return loaded[lang];
}

/** For tests: loads one language's catalogue chunk of a core subject. */
export async function loadCatalogTexts(lang: string, subject: string) {
  const l = catalogLoaders[lang]?.[subject];
  if (!l) return undefined;
  loaded[`${lang}:${subject}`] ??= (await l()).items;
  return loaded[`${lang}:${subject}`];
}

/** Round 14: the catalogue chunk names the app loads, per language (tests check they match the files). */
export const CATALOG_CHUNK_SUBJECTS = Object.fromEntries(Object.entries(catalogLoaders).map(([l, m]) => [l, Object.keys(m)]));

/** Round 16: loads one language's area chunk (for tests). */
export async function loadAreaTexts(lang: string, area: string) {
  const l = areaLoaders[lang]?.[area];
  if (!l) return undefined;
  loaded[`${lang}:area:${area}`] ??= (await l()).items;
  return loaded[`${lang}:area:${area}`];
}

/** Round 16 (D-138): the area chunk names the app loads, per language (tests check they match the files). */
export const AREA_CHUNKS = Object.fromEntries(Object.entries(areaLoaders).map(([l, m]) => [l, Object.keys(m)]));
