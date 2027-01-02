/**
 * Lesson steps and checks in Hindi and Gujarati (round 5, goal 6; D-080). For the most recommended
 * items, content/i18n/<lang>-lessons.json holds the translated steps, hook and check (and for a
 * LEARN IT lesson both framings) in the same shape as the English. Each language is its own lazy
 * chunk, loaded only when an item opens in that language. The translation is laid over the English
 * item: only texts change, never answers or numbers, and a part whose shape does not match stays English.
 */
import { useEffect, useMemo, useState } from 'react';
import { getLanguage, useT } from './index';
import { coreSubjectName } from '../core/subjects';
import { keepTrying } from '../core/keep-trying';

type File = { language: string; items: Record<string, unknown> };
const file = (m: any) => (m.default ?? m) as File;
const loaders: Record<string, () => Promise<File>> = {
  hi: () => import('../../content/i18n/hi-lessons.json').then(file),
  gu: () => import('../../content/i18n/gu-lessons.json').then(file),
};
const loaded: Record<string, Record<string, unknown>> = {};
/**
 * Round 53 (D-290): the lessons whose text is in the file of the top items (content/i18n/<lang>-lessons.json, 40 KB gzip).
 * Only their pages load it; before, every lesson waited for it. A test keeps the list equal to both files.
 */
export const TOP_LESSON_IDS = [
  'ge-my-home-my-street',
  'gf-l-compass-points',
  'gf-l-room-map',
  'hf-l-my-family',
  'hf-l-past-present-future',
  'hi-my-baby-to-now',
  'ma-ball-flight-quadratic',
  'ma-mixed-times-race',
  'ma-paper-ball-scores',
  'ma-spoon-party-count',
  'mf-l-subtraction-difference',
  'mf-l-what-is-a-number',
  're-feelings-detective',
  're-river-boat-evidence',
  'rf-l-listen-to-sounds',
  'rf-l-sounds-ch-sh-th-ng',
  'sc-1517-balance-and-fuel',
  'sc-1517-ice-insulation',
  'sc-1517-pendulum-g',
  'sc-35-feely-bag',
  'sc-35-listen-walk',
  'sc-68-ice-melt-race',
  'sf-l-observe-with-senses',
  'sf-l-predict',
  'wf-l-big-marks',
  'wf-l-capitals-straight',
  'wr-film-opening-essay',
  'wr-rice-tray-marks',
  'wr-stats-analytical-essay',
] as const;
const TOP_LESSON_SET = new Set<string>(TOP_LESSON_IDS);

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
  'mf-l-': { young: ['mathematics', 'mathematics-2'], '9-11': ['mathematics-2-911'], '12-14': ['mathematics-3-1214'], '15-17': ['mathematics-3-1517'] },
  'sf-l-': { young: ['science'], '9-11': ['science-911'], '12-14': ['science-1214'], '15-17': ['science-1517'] },
  'rf-l-': { young: ['reading'], '9-11': ['reading-911'], '12-14': ['reading-1214'], '15-17': ['reading-1517'] },
  'wf-l-': { young: ['writing'], '9-11': ['writing-911'], '12-14': ['writing-1214'], '15-17': ['writing-1517'] },
  'hf-l-': { young: ['history'], '9-11': ['history-911'], '12-14': ['history-1214'], '15-17': ['history-1517'] },
  'gf-l-': { young: ['geography'], '9-11': ['geography-911'], '12-14': ['geography-1214'], '15-17': ['geography-1517'] },
};
const chunkLoaded: Record<string, Record<string, unknown>> = {};

/**
 * Round 10 (D-110): the practice items of the 9-11 ladder steps (title, summary, steps, hook,
 * check), one lazy chunk per language and subject (content/i18n/practice/<lang>-<subject>-911.json).
 * Registered as chunk names `practice-<subject>` beside the lesson chunks.
 */
const PRACTICE_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'] as const;
/**
 * Round 11 (D-115): a second tier, the practice items of the 12-14 steps, in
 * content/i18n/practice/<lang>-<subject>-1214.json (chunk name `practice-<subject>-1214`).
 * Each tier lists the item bands that load it (scripts/practice-i18n.ts PRACTICE_TIERS must match).
 * Round 12 (D-120): a third tier, the practice items of the 15-17 steps (`practice-<subject>-1517`);
 * the 12-14 tier now loads for 12-14 items only, so a 15-17 item downloads one chunk.
 */
export const PRACTICE_TIERS: { suffix: string; bands: readonly string[] }[] = [
  { suffix: '', bands: ['6-8', '9-11'] },
  { suffix: '-1214', bands: ['12-14'] },
  { suffix: '-1517', bands: ['15-17'] },
  // Round 13 (D-126): the young tiers, the practice items of the 3-5 and 6-8 steps (`practice-<subject>-35`
  // and `-68`); a 3-5 item loads only the 3-5 chunk.
  { suffix: '-35', bands: ['3-5'] },
  { suffix: '-68', bands: ['6-8'] },
];
/** Every band that loads some practice chunk. */
export const PRACTICE_BANDS = [...new Set(PRACTICE_TIERS.flatMap((t) => t.bands))];
chunkLoaders.hi['practice-mathematics'] = () => import('../../content/i18n/practice/hi-mathematics-911.json').then(file);
chunkLoaders.hi['practice-science'] = () => import('../../content/i18n/practice/hi-science-911.json').then(file);
chunkLoaders.hi['practice-reading'] = () => import('../../content/i18n/practice/hi-reading-911.json').then(file);
chunkLoaders.hi['practice-writing'] = () => import('../../content/i18n/practice/hi-writing-911.json').then(file);
chunkLoaders.hi['practice-history'] = () => import('../../content/i18n/practice/hi-history-911.json').then(file);
chunkLoaders.hi['practice-geography'] = () => import('../../content/i18n/practice/hi-geography-911.json').then(file);
chunkLoaders.gu['practice-mathematics'] = () => import('../../content/i18n/practice/gu-mathematics-911.json').then(file);
chunkLoaders.gu['practice-science'] = () => import('../../content/i18n/practice/gu-science-911.json').then(file);
chunkLoaders.gu['practice-reading'] = () => import('../../content/i18n/practice/gu-reading-911.json').then(file);
chunkLoaders.gu['practice-writing'] = () => import('../../content/i18n/practice/gu-writing-911.json').then(file);
chunkLoaders.gu['practice-history'] = () => import('../../content/i18n/practice/gu-history-911.json').then(file);
chunkLoaders.gu['practice-geography'] = () => import('../../content/i18n/practice/gu-geography-911.json').then(file);
chunkLoaders.hi['practice-mathematics-1214'] = () => import('../../content/i18n/practice/hi-mathematics-1214.json').then(file);
chunkLoaders.hi['practice-science-1214'] = () => import('../../content/i18n/practice/hi-science-1214.json').then(file);
chunkLoaders.hi['practice-reading-1214'] = () => import('../../content/i18n/practice/hi-reading-1214.json').then(file);
chunkLoaders.hi['practice-writing-1214'] = () => import('../../content/i18n/practice/hi-writing-1214.json').then(file);
chunkLoaders.hi['practice-history-1214'] = () => import('../../content/i18n/practice/hi-history-1214.json').then(file);
chunkLoaders.hi['practice-geography-1214'] = () => import('../../content/i18n/practice/hi-geography-1214.json').then(file);
chunkLoaders.gu['practice-mathematics-1214'] = () => import('../../content/i18n/practice/gu-mathematics-1214.json').then(file);
chunkLoaders.gu['practice-science-1214'] = () => import('../../content/i18n/practice/gu-science-1214.json').then(file);
chunkLoaders.gu['practice-reading-1214'] = () => import('../../content/i18n/practice/gu-reading-1214.json').then(file);
chunkLoaders.gu['practice-writing-1214'] = () => import('../../content/i18n/practice/gu-writing-1214.json').then(file);
chunkLoaders.gu['practice-history-1214'] = () => import('../../content/i18n/practice/gu-history-1214.json').then(file);
chunkLoaders.gu['practice-geography-1214'] = () => import('../../content/i18n/practice/gu-geography-1214.json').then(file);
chunkLoaders.hi['practice-mathematics-1517'] = () => import('../../content/i18n/practice/hi-mathematics-1517.json').then(file);
chunkLoaders.hi['practice-science-1517'] = () => import('../../content/i18n/practice/hi-science-1517.json').then(file);
chunkLoaders.hi['practice-reading-1517'] = () => import('../../content/i18n/practice/hi-reading-1517.json').then(file);
chunkLoaders.hi['practice-writing-1517'] = () => import('../../content/i18n/practice/hi-writing-1517.json').then(file);
chunkLoaders.hi['practice-history-1517'] = () => import('../../content/i18n/practice/hi-history-1517.json').then(file);
chunkLoaders.hi['practice-geography-1517'] = () => import('../../content/i18n/practice/hi-geography-1517.json').then(file);
chunkLoaders.gu['practice-mathematics-1517'] = () => import('../../content/i18n/practice/gu-mathematics-1517.json').then(file);
chunkLoaders.gu['practice-science-1517'] = () => import('../../content/i18n/practice/gu-science-1517.json').then(file);
chunkLoaders.gu['practice-reading-1517'] = () => import('../../content/i18n/practice/gu-reading-1517.json').then(file);
chunkLoaders.gu['practice-writing-1517'] = () => import('../../content/i18n/practice/gu-writing-1517.json').then(file);
chunkLoaders.gu['practice-history-1517'] = () => import('../../content/i18n/practice/gu-history-1517.json').then(file);
chunkLoaders.gu['practice-geography-1517'] = () => import('../../content/i18n/practice/gu-geography-1517.json').then(file);
chunkLoaders.hi['practice-mathematics-35'] = () => import('../../content/i18n/practice/hi-mathematics-35.json').then(file);
chunkLoaders.hi['practice-science-35'] = () => import('../../content/i18n/practice/hi-science-35.json').then(file);
chunkLoaders.hi['practice-reading-35'] = () => import('../../content/i18n/practice/hi-reading-35.json').then(file);
chunkLoaders.hi['practice-writing-35'] = () => import('../../content/i18n/practice/hi-writing-35.json').then(file);
chunkLoaders.hi['practice-history-35'] = () => import('../../content/i18n/practice/hi-history-35.json').then(file);
chunkLoaders.hi['practice-geography-35'] = () => import('../../content/i18n/practice/hi-geography-35.json').then(file);
chunkLoaders.gu['practice-mathematics-35'] = () => import('../../content/i18n/practice/gu-mathematics-35.json').then(file);
chunkLoaders.gu['practice-science-35'] = () => import('../../content/i18n/practice/gu-science-35.json').then(file);
chunkLoaders.gu['practice-reading-35'] = () => import('../../content/i18n/practice/gu-reading-35.json').then(file);
chunkLoaders.gu['practice-writing-35'] = () => import('../../content/i18n/practice/gu-writing-35.json').then(file);
chunkLoaders.gu['practice-history-35'] = () => import('../../content/i18n/practice/gu-history-35.json').then(file);
chunkLoaders.gu['practice-geography-35'] = () => import('../../content/i18n/practice/gu-geography-35.json').then(file);
chunkLoaders.hi['practice-mathematics-68'] = () => import('../../content/i18n/practice/hi-mathematics-68.json').then(file);
chunkLoaders.hi['practice-science-68'] = () => import('../../content/i18n/practice/hi-science-68.json').then(file);
chunkLoaders.hi['practice-reading-68'] = () => import('../../content/i18n/practice/hi-reading-68.json').then(file);
chunkLoaders.hi['practice-writing-68'] = () => import('../../content/i18n/practice/hi-writing-68.json').then(file);
chunkLoaders.hi['practice-history-68'] = () => import('../../content/i18n/practice/hi-history-68.json').then(file);
chunkLoaders.hi['practice-geography-68'] = () => import('../../content/i18n/practice/hi-geography-68.json').then(file);
chunkLoaders.gu['practice-mathematics-68'] = () => import('../../content/i18n/practice/gu-mathematics-68.json').then(file);
chunkLoaders.gu['practice-science-68'] = () => import('../../content/i18n/practice/gu-science-68.json').then(file);
chunkLoaders.gu['practice-reading-68'] = () => import('../../content/i18n/practice/gu-reading-68.json').then(file);
chunkLoaders.gu['practice-writing-68'] = () => import('../../content/i18n/practice/gu-writing-68.json').then(file);
chunkLoaders.gu['practice-history-68'] = () => import('../../content/i18n/practice/gu-history-68.json').then(file);
chunkLoaders.gu['practice-geography-68'] = () => import('../../content/i18n/practice/gu-geography-68.json').then(file);

/**
 * Round 17 (D-142): the activity text (steps, safety lines, versions, substitutions, adult and
 * certification notes, checks and the simulation) of every life-skills and projects item (round 18,
 * D-146: also nature and animals, physical education, environment and financial literacy; round 19,
 * D-150: technology and AI, civics, languages and philosophy; round 20, D-154: special interests,
 * arts and creativity, the careers area and independent learning), one lazy
 * chunk per language and area (content/i18n/activities/<lang>-activity-<area>.json, checked by
 * scripts/activity-i18n.ts), registered as chunk names `activity-<area>`. Only the item page loads
 * them (lists take titles from the area chunks, D-138). Health and first aid stay English until the
 * medical review.
 */
export const ACTIVITY_AREAS = [
  'life-skills',
  'projects',
  'nature-animals',
  'physical-education',
  'environment',
  'financial-literacy',
  'technology-ai',
  'civics-social',
  'languages',
  'philosophy-worldviews',
  'special-interests',
  'arts-creativity',
  'careers',
  'independent-learning',
] as const;
chunkLoaders.hi['activity-life-skills'] = () => import('../../content/i18n/activities/hi-activity-life-skills.json').then(file);
chunkLoaders.hi['activity-projects'] = () => import('../../content/i18n/activities/hi-activity-projects.json').then(file);
chunkLoaders.gu['activity-life-skills'] = () => import('../../content/i18n/activities/gu-activity-life-skills.json').then(file);
chunkLoaders.gu['activity-projects'] = () => import('../../content/i18n/activities/gu-activity-projects.json').then(file);
// Round 18 (D-146): nature and animals, physical education, environment and financial literacy, the same way.
chunkLoaders.hi['activity-nature-animals'] = () => import('../../content/i18n/activities/hi-activity-nature-animals.json').then(file);
chunkLoaders.hi['activity-physical-education'] = () => import('../../content/i18n/activities/hi-activity-physical-education.json').then(file);
chunkLoaders.hi['activity-environment'] = () => import('../../content/i18n/activities/hi-activity-environment.json').then(file);
chunkLoaders.hi['activity-financial-literacy'] = () => import('../../content/i18n/activities/hi-activity-financial-literacy.json').then(file);
chunkLoaders.gu['activity-nature-animals'] = () => import('../../content/i18n/activities/gu-activity-nature-animals.json').then(file);
chunkLoaders.gu['activity-physical-education'] = () => import('../../content/i18n/activities/gu-activity-physical-education.json').then(file);
chunkLoaders.gu['activity-environment'] = () => import('../../content/i18n/activities/gu-activity-environment.json').then(file);
chunkLoaders.gu['activity-financial-literacy'] = () => import('../../content/i18n/activities/gu-activity-financial-literacy.json').then(file);
// Round 19 (D-150): technology and AI, civics, languages and philosophy, the same way.
chunkLoaders.hi['activity-technology-ai'] = () => import('../../content/i18n/activities/hi-activity-technology-ai.json').then(file);
chunkLoaders.hi['activity-civics-social'] = () => import('../../content/i18n/activities/hi-activity-civics-social.json').then(file);
chunkLoaders.hi['activity-languages'] = () => import('../../content/i18n/activities/hi-activity-languages.json').then(file);
chunkLoaders.hi['activity-philosophy-worldviews'] = () => import('../../content/i18n/activities/hi-activity-philosophy-worldviews.json').then(file);
chunkLoaders.gu['activity-technology-ai'] = () => import('../../content/i18n/activities/gu-activity-technology-ai.json').then(file);
chunkLoaders.gu['activity-civics-social'] = () => import('../../content/i18n/activities/gu-activity-civics-social.json').then(file);
chunkLoaders.gu['activity-languages'] = () => import('../../content/i18n/activities/gu-activity-languages.json').then(file);
chunkLoaders.gu['activity-philosophy-worldviews'] = () => import('../../content/i18n/activities/gu-activity-philosophy-worldviews.json').then(file);
// Round 20 (D-154): special interests, arts and creativity, the careers area and independent learning,
// the last areas outside the core subjects (health and first aid stay English until the medical review).
chunkLoaders.hi['activity-special-interests'] = () => import('../../content/i18n/activities/hi-activity-special-interests.json').then(file);
chunkLoaders.hi['activity-arts-creativity'] = () => import('../../content/i18n/activities/hi-activity-arts-creativity.json').then(file);
chunkLoaders.hi['activity-careers'] = () => import('../../content/i18n/activities/hi-activity-careers.json').then(file);
chunkLoaders.hi['activity-independent-learning'] = () => import('../../content/i18n/activities/hi-activity-independent-learning.json').then(file);
chunkLoaders.gu['activity-special-interests'] = () => import('../../content/i18n/activities/gu-activity-special-interests.json').then(file);
chunkLoaders.gu['activity-arts-creativity'] = () => import('../../content/i18n/activities/gu-activity-arts-creativity.json').then(file);
chunkLoaders.gu['activity-careers'] = () => import('../../content/i18n/activities/gu-activity-careers.json').then(file);
chunkLoaders.gu['activity-independent-learning'] = () => import('../../content/i18n/activities/gu-activity-independent-learning.json').then(file);

/**
 * Round 20 (D-155): the full lesson text (steps, hook, checks, adult note, and where an item has them
 * its safety lines, versions and substitutions) of the history items that so far had only their
 * titles and summaries (the 99 catalogue items of D-131 and 17 with a top title, 116 in all). Every one belongs to one country and its id says which
 * (hi-<cc>-...), and a family sees only its own and its heritage country, so there is one lazy chunk
 * per language, subject and country (content/i18n/catalog-lessons/<lang>-history-<cc>.json, checked
 * by scripts/catalog-lessons-i18n.ts), registered as chunk names `catalog-history-<cc>`.
 */
export const CATALOG_LESSON_SUBJECTS = ['history', 'geography'] as const;
export const CATALOG_LESSON_COUNTRIES = ['ae', 'gb', 'in', 'pk', 'us'] as const;
/** The id prefix of a subject's country items (round 21: geography items are ge-<cc>-...). */
const CATALOG_LESSON_PREFIX: Record<(typeof CATALOG_LESSON_SUBJECTS)[number], string> = { history: 'hi', geography: 'ge' };
chunkLoaders.hi['catalog-history-ae'] = () => import('../../content/i18n/catalog-lessons/hi-history-ae.json').then(file);
chunkLoaders.hi['catalog-history-gb'] = () => import('../../content/i18n/catalog-lessons/hi-history-gb.json').then(file);
chunkLoaders.hi['catalog-history-in'] = () => import('../../content/i18n/catalog-lessons/hi-history-in.json').then(file);
chunkLoaders.hi['catalog-history-pk'] = () => import('../../content/i18n/catalog-lessons/hi-history-pk.json').then(file);
chunkLoaders.hi['catalog-history-us'] = () => import('../../content/i18n/catalog-lessons/hi-history-us.json').then(file);
chunkLoaders.gu['catalog-history-ae'] = () => import('../../content/i18n/catalog-lessons/gu-history-ae.json').then(file);
chunkLoaders.gu['catalog-history-gb'] = () => import('../../content/i18n/catalog-lessons/gu-history-gb.json').then(file);
chunkLoaders.gu['catalog-history-in'] = () => import('../../content/i18n/catalog-lessons/gu-history-in.json').then(file);
chunkLoaders.gu['catalog-history-pk'] = () => import('../../content/i18n/catalog-lessons/gu-history-pk.json').then(file);
chunkLoaders.gu['catalog-history-us'] = () => import('../../content/i18n/catalog-lessons/gu-history-us.json').then(file);
// Round 21 (D-158): the 107 geography country items, the same way (ids ge-<cc>-...).
chunkLoaders.hi['catalog-geography-ae'] = () => import('../../content/i18n/catalog-lessons/hi-geography-ae.json').then(file);
chunkLoaders.hi['catalog-geography-gb'] = () => import('../../content/i18n/catalog-lessons/hi-geography-gb.json').then(file);
chunkLoaders.hi['catalog-geography-in'] = () => import('../../content/i18n/catalog-lessons/hi-geography-in.json').then(file);
chunkLoaders.hi['catalog-geography-pk'] = () => import('../../content/i18n/catalog-lessons/hi-geography-pk.json').then(file);
chunkLoaders.hi['catalog-geography-us'] = () => import('../../content/i18n/catalog-lessons/hi-geography-us.json').then(file);
chunkLoaders.gu['catalog-geography-ae'] = () => import('../../content/i18n/catalog-lessons/gu-geography-ae.json').then(file);
chunkLoaders.gu['catalog-geography-gb'] = () => import('../../content/i18n/catalog-lessons/gu-geography-gb.json').then(file);
chunkLoaders.gu['catalog-geography-in'] = () => import('../../content/i18n/catalog-lessons/gu-geography-in.json').then(file);
chunkLoaders.gu['catalog-geography-pk'] = () => import('../../content/i18n/catalog-lessons/gu-geography-pk.json').then(file);
chunkLoaders.gu['catalog-geography-us'] = () => import('../../content/i18n/catalog-lessons/gu-geography-us.json').then(file);

/**
 * Round 21 (D-159): the 19 core items without a country whose lesson text was in no translation file
 * (science 9, writing 3, maths 2, reading 2, money 2 and one world geography item), one small lazy
 * chunk per language (content/i18n/catalog-lessons/<lang>-core.json), registered as `catalog-core`.
 * Their ids are listed here (scripts/catalog-lessons-i18n.ts works out the same list, a test keeps
 * them equal), so only these items' pages load it.
 */
export const CORE_LESSON_IDS = [
  'ac-shape-hunt',
  'ac-needs-and-wants',
  'ac-fractions-with-recipes',
  'ac-heart-and-lungs-pulse',
  'ac-friction-ramp',
  'ac-world-map-compass',
  'ac-write-a-paragraph',
  'ac-cells-to-organs',
  'ac-genetics-traits',
  'ac-cabbage-indicator',
  'ac-supply-and-demand',
  'ac-homeostasis',
  'ac-epidemiology-basics',
  'ac-nutrition-science',
  'ac-argument-essay',
  'ac-household-electricity',
  're-market-morning-clues',
  're-grandma-letter-clues',
  'wr-match-report-paragraphs',
] as const;
const CORE_LESSON_SET = new Set<string>(CORE_LESSON_IDS);
chunkLoaders.hi['catalog-core'] = () => import('../../content/i18n/catalog-lessons/hi-core.json').then(file);
chunkLoaders.gu['catalog-core'] = () => import('../../content/i18n/catalog-lessons/gu-core.json').then(file);

/**
 * The catalogue lesson chunk an item's page may need: a core history (D-155) or geography (D-158) item
 * whose id names its country, or one of the core items of D-159.
 */
export function catalogLessonChunkFor(item: { id: string; subject?: string; learn?: unknown }): string[] {
  if (item.learn) return [];
  if (CORE_LESSON_SET.has(item.id)) return ['catalog-core'];
  const subject = item.subject ? coreSubjectName(item.subject) : undefined;
  if (!subject || !(CATALOG_LESSON_SUBJECTS as readonly string[]).includes(subject)) return [];
  const prefix = CATALOG_LESSON_PREFIX[subject as (typeof CATALOG_LESSON_SUBJECTS)[number]];
  const cc = item.id.startsWith(`${prefix}-`) ? item.id.match(/^[a-z]+-([a-z]{2})-/)?.[1] : undefined;
  return cc && (CATALOG_LESSON_COUNTRIES as readonly string[]).includes(cc) ? [`catalog-${subject}-${cc}`] : [];
}

/** The activity chunk an item's page needs (D-142), or none. */
export function activityChunkFor(item: { area?: string }): string[] {
  return item.area && (ACTIVITY_AREAS as readonly string[]).includes(item.area) ? [`activity-${item.area}`] : [];
}

/** The practice chunks an ordinary core item may be in (D-110, D-115), or none. */
export function practiceChunkFor(item: { id: string; subject?: string; ageBands?: readonly string[]; learn?: unknown }): string[] {
  if (item.learn || Object.keys(CHUNKS_BY_PREFIX).some((x) => item.id.startsWith(x))) return [];
  // Round 13 (D-126): a ladder holds items of related subjects too (biology on the science ladder),
  // so the chunk is named after the core subject, not the item's own subject.
  const subject = item.subject ? coreSubjectName(item.subject) : undefined;
  if (!subject || !(PRACTICE_SUBJECTS as readonly string[]).includes(subject)) return [];
  const bands = item.ageBands ?? [];
  return PRACTICE_TIERS.filter((t) => bands.some((b) => t.bands.includes(b))).map((t) => `practice-${subject}${t.suffix}`);
}

/**
 * The lesson chunks an item needs (none for ordinary items). Round 8 (D-100): a LEARN IT lesson's
 * band (its step's band, in ageBands) picks the one chunk that can hold it, so opening a 3-5 lesson
 * no longer downloads the 9-11 and 12-14 chunks too; without a band every chunk of the subject loads.
 * Round 9 (D-106): the 15-17 lessons have their own chunk per subject too.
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

type Lessonish = { id: string; subject?: string; area?: string; ageBands?: readonly string[]; learn?: unknown };
/** Every chunk an item needs: its LEARN IT lesson chunk by band, or its subject's practice chunk. */
const allChunksFor = (item: Lessonish, bands = item.ageBands) => [...chunksFor(item.id, bands), ...practiceChunkFor(item)];
/** Round 17: what the item page loads, the chunks above and the item's activity chunk (D-142); round 20 its country lesson chunk (D-155, D-158) or the core chunk (D-159). */
export const pageChunksFor = (item: Lessonish) => [...allChunksFor(item), ...activityChunkFor(item), ...catalogLessonChunkFor(item)];

const pending = (lang: string, item: Lessonish) => [
  ...(loaders[lang] && !loaded[lang] && TOP_LESSON_SET.has(item.id) ? ['top'] : []),
  ...pageChunksFor(item).filter((c) => chunkLoaders[lang]?.[c] && !chunkLoaded[`${lang}:${c}`]),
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

/** The raw translation of an item's lesson text in the chunks loaded so far, or undefined. */
function translationOf(item: { id: string }, lang: string): unknown {
  return (
    loaded[lang]?.[item.id] ??
    [
      ...chunksFor(item.id),
      ...practiceChunkFor({ ...(item as Lessonish), ageBands: PRACTICE_BANDS }),
      ...activityChunkFor(item as Lessonish),
      ...catalogLessonChunkFor(item as Lessonish),
    ]
      .map((c) => chunkLoaded[`${lang}:${c}`]?.[item.id])
      .find(Boolean)
  );
}

export function lessonText<T extends { id: string }>(item: T, lang = getLanguage()): T {
  const tr = translationOf(item, lang);
  return tr ? overlay(item, tr) : item;
}

/** Items whose chunks could not be loaded (offline before the language was saved), `<lang>:<id>`. */
const failedItems = new Set<string>();

/**
 * Round 20 (D-156): is an item's lesson text in the UI language? undefined in English (or a language
 * without lesson texts); 'translated'; 'loading' while its chunks load; 'offline' when they could not
 * be loaded (no internet before the language was saved); 'medical' for a health or first-aid lesson
 * (English until the medical review); 'later' for a lesson whose text is not translated yet.
 */
export type LessonLanguage = 'translated' | 'loading' | 'offline' | 'medical' | 'later';
export function lessonLanguage(item: Lessonish, lang = getLanguage()): LessonLanguage | undefined {
  if (!loaders[lang]) return undefined;
  if (translationOf(item, lang)) return 'translated';
  if (pending(lang, item).length) return failedItems.has(`${lang}:${item.id}`) ? 'offline' : 'loading';
  return item.area === 'health' || item.area === 'first-aid' ? 'medical' : 'later';
}

/** Round 48 (D-276): the language an item's steps are shown in now: the UI language when they are translated, else English. */
export const lessonTextLang = (item: Lessonish, lang = getLanguage()): 'en' | 'hi' | 'gu' => (lessonLanguage(item, lang) === 'translated' ? (lang as 'hi' | 'gu') : 'en');

/**
 * Round 14 (D-131): an item's title and summary from the lesson and practice chunks already loaded
 * (a LEARN IT lesson's list title is its young framing's title, as in English), for the lists.
 */
export function loadedItemTitle(item: Lessonish, lang = getLanguage()): { title?: string; summary?: string } | undefined {
  const tr = [...chunksFor(item.id), ...practiceChunkFor({ ...item, ageBands: PRACTICE_BANDS })].map((c) => chunkLoaded[`${lang}:${c}`]?.[item.id]).find(Boolean) as
    | { title?: string; summary?: string; learn?: { young?: { title?: string; summary?: string } } }
    | undefined;
  if (!tr) return undefined;
  const t = tr.learn?.young ?? tr;
  return typeof t.title === 'string' ? { title: t.title, summary: typeof t.summary === 'string' ? t.summary : undefined } : undefined;
}

/** Round 14 (D-131): loads the chunks that hold an item's translated title; true when one was new. */
export async function loadItemTitleChunks(item: Lessonish, lang = getLanguage()): Promise<boolean> {
  const need = allChunksFor(item).filter((c) => chunkLoaders[lang]?.[c] && !chunkLoaded[`${lang}:${c}`]);
  if (!need.length) return false;
  await Promise.all(need.map((c) => loadLessonChunk(lang, c).catch(() => {})));
  return need.some((c) => !!chunkLoaded[`${lang}:${c}`]);
}

/** Round 15 (D-134): the raw translation of an item in the named chunks (loaded ones only), or undefined. */
export function loadedTranslation(id: string, chunks: readonly string[], lang = getLanguage()): unknown {
  return chunks.map((c) => chunkLoaded[`${lang}:${c}`]?.[id]).find(Boolean);
}

/** Round 15 (D-134): the named chunks of `lang` that exist and are not loaded yet. */
export function unloadedChunks(chunks: readonly string[], lang = getLanguage()): string[] {
  return chunks.filter((c) => chunkLoaders[lang]?.[c] && !chunkLoaded[`${lang}:${c}`]);
}

export async function loadLessonTexts(lang: string): Promise<Record<string, unknown> | undefined> {
  if (!loaders[lang]) return undefined;
  loaded[lang] ??= (await loaders[lang]()).items;
  return loaded[lang];
}

/** Loads every file the item's text needs; `each` runs when one of them is in. */
const loadPending = (lang: string, item: Lessonish, each: () => void = () => {}) =>
  Promise.all(pending(lang, item).map((c) => (c === 'top' ? loadLessonTexts(lang) : loadLessonChunk(lang, c)).then(each)));

/**
 * Round 53 (D-290): asks for an item's text in `lang` as soon as the catalogue names the item, at the same time as the
 * English lesson itself. A failure says nothing here: useLessonText asks again and the page tells.
 */
export function prefetchLessonText(item: Lessonish, lang = getLanguage()): void {
  loadPending(lang, item).catch(() => {});
}

/** Hook: the item with its steps and check in the UI language when a translation exists. */
export function useLessonText<T extends { id: string; ageBands?: readonly string[]; subject?: string; area?: string }>(item: T | undefined): T | undefined {
  useT();
  const lang = getLanguage();
  const [, setV] = useState(0);
  const id = item?.id ?? '';
  const need = item ? pending(lang, item) : [];
  useEffect(() => {
    if (!need.length || !item) return;
    let live = true;
    const stop = keepTrying(
      () =>
        // Round 53 (D-290): the text shows when its own file is in, not when the last file is.
        loadPending(lang, item, () => live && setV((v) => v + 1)).catch((e) => {
          // Offline before it was cached: English meanwhile, and the page says why (D-156); round 48 (D-273): tried again by itself.
          failedItems.add(`${lang}:${id}`);
          if (live) setV((v) => v + 1);
          throw e;
        }),
      () => {
        failedItems.delete(`${lang}:${id}`);
        setV((v) => v + 1);
      },
    );
    return () => {
      live = false;
      stop();
    };
  }, [lang, id, need.length > 0]);
  return useMemo(() => (item ? lessonText(item, lang) : item), [item, lang, loaded[lang], need.length]);
}
