/**
 * Content validator. Fails (exit code 1) on missing safety ratings, sources, age bands,
 * substitutions, project versions, broken references or duplicate ids.
 *
 * Run: npx tsx scripts/validate-content.ts
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  AREA_IDS,
  AGE_BANDS,
  COMPETENCY_GROUPS,
  SOURCE_REQUIRED_AREAS,
  type AreaPack,
  type ContentItem,
  type EmergencyNumber,
  type Career,
  type VocabPack,
  type Book,
  type Photo,
} from '../src/core/content-types';
import { checkPracticeChunks } from './practice-i18n';
import { checkStepTitles } from './step-i18n';
import { checkCatalogChunks } from './catalog-i18n';
import { checkCardTexts } from './card-i18n';
import { checkAreaChunks, checkTreeChunk } from './area-i18n';
import { checkStepFieldChunks } from './step-fields-i18n';
import { checkStepTeachChunks } from './step-teach-i18n';
import { checkActivityChunks } from './activity-i18n';
import { checkCareerChunk } from './career-i18n';
import { checkBookChunk } from './book-i18n';
import { checkCatalogLessonChunks } from './catalog-lessons-i18n';
import { checkLessonChunks, checkLessonTranslation, foundationIdsInBands, foundationIdsYoung, LESSON_CHUNKS_911, LESSON_CHUNKS_1214, LESSON_CHUNKS_1517, lessonSkeleton } from './lesson-i18n';

/** Round 6 goal 3: every LEARN IT lesson of the 3-5 and 6-8 bands has a Hindi and a Gujarati translation. */
const REQUIRE_ALL_YOUNG_LESSONS = true;
import { ALLOWED_LICENCE, PHOTO_MAX_BYTES, PHOTO_MAX_WIDTH, THUMB_MAX_BYTES } from '../src/core/photos';
import { statSync } from 'node:fs';
import { readSources } from './content-source';
import { validateCurriculum } from './validate-curriculum';
import { validateLadders } from './validate-ladders';
import { validateCourse } from './validate-course';
import { checkHouseGlossary, loadGlossary, houseRules, HOUSE_LANGS, GLOSSARY_FILE } from './house-glossary';
import { checkCourseI18n, COURSE_I18N_LANGS, type CourseI18nStats } from './course-i18n';
import { checkKeyWords, KEY_WORD_LANGS } from './key-words';

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  stats: Record<string, number>;
}

const SAFETY = ['green', 'amber', 'red'];
const KINDS = ['lesson', 'activity', 'simulation', 'project', 'world-project'];
const HEALTH_MODULES = ['body-basics', 'growing-up-girl', 'growing-up-boy', 'adolescent-health'];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function checkSources(where: string, sources: unknown, errors: string[]) {
  if (!Array.isArray(sources) || sources.length === 0) {
    errors.push(`${where}: sources required`);
    return;
  }
  sources.forEach((s: any, i) => {
    if (!isNonEmptyString(s?.title) || !isNonEmptyString(s?.publisher) || !isNonEmptyString(s?.url))
      errors.push(`${where}: source ${i} needs title, publisher and url`);
    else if (!/^https:\/\//.test(s.url)) errors.push(`${where}: source ${i} url must start with https://`);
  });
}

export function validateItem(item: ContentItem, packArea: string, errors: string[], warnings: string[]) {
  const w = `item ${item?.id ?? '(no id)'}`;
  if (!isNonEmptyString(item.id) || !ID_RE.test(item.id)) errors.push(`${w}: id must be kebab-case`);
  if (!KINDS.includes(item.kind)) errors.push(`${w}: kind must be one of ${KINDS.join(', ')}`);
  if (item.area !== packArea) errors.push(`${w}: area "${item.area}" does not match pack "${packArea}"`);
  for (const f of ['subject', 'title', 'emoji', 'summary'] as const)
    if (!isNonEmptyString(item[f])) errors.push(`${w}: ${f} required`);
  if (!Array.isArray(item.ageBands) || item.ageBands.length === 0) errors.push(`${w}: ageBands required`);
  else for (const b of item.ageBands) if (!AGE_BANDS.includes(b)) errors.push(`${w}: unknown age band ${b}`);
  if (typeof item.level !== 'number' || item.level < 1 || item.level > 10) errors.push(`${w}: level must be 1-10`);
  if (typeof item.minutes !== 'number' || item.minutes <= 0) errors.push(`${w}: minutes must be > 0`);
  if (!Array.isArray(item.steps) || item.steps.length === 0) errors.push(`${w}: steps required`);
  if (typeof item.practical !== 'boolean') errors.push(`${w}: practical must be true or false`);
  if (!Array.isArray(item.competencies)) errors.push(`${w}: competencies must be an array`);
  if (!Array.isArray(item.skills)) errors.push(`${w}: skills must be an array`);
  if (!Array.isArray(item.interests)) errors.push(`${w}: interests must be an array`);

  const needsSafety = item.practical || item.kind === 'simulation' || item.kind === 'project' || item.kind === 'world-project';
  if (needsSafety) {
    if (!item.safety) errors.push(`${w}: safety rating required (practical/simulation/project)`);
    else {
      if (!SAFETY.includes(item.safety.rating)) errors.push(`${w}: safety.rating must be green, amber or red`);
      if (!Array.isArray(item.safety.hazards)) errors.push(`${w}: safety.hazards must be an array`);
      if (!isNonEmptyString(item.safety.notes)) errors.push(`${w}: safety.notes required`);
    }
  }
  const needsVersions = item.practical || item.kind === 'project' || item.kind === 'world-project';
  if (needsVersions) {
    if (!item.versions) errors.push(`${w}: Basic/Better/Advanced versions required`);
    else
      for (const v of ['basic', 'better', 'advanced'] as const) {
        const ver = item.versions[v];
        if (!ver || !isNonEmptyString(ver.cost) || !Array.isArray(ver.materials) || !isNonEmptyString(ver.description))
          errors.push(`${w}: versions.${v} needs cost, materials and description`);
      }
    if (!Array.isArray(item.substitutions) || item.substitutions.length === 0)
      errors.push(`${w}: at least one material substitution required`);
    else
      item.substitutions.forEach((s, i) => {
        if (!isNonEmptyString(s.instead) || !isNonEmptyString(s.use)) errors.push(`${w}: substitution ${i} needs instead and use`);
      });
  }
  const sourceRequired =
    SOURCE_REQUIRED_AREAS.includes(item.area) ||
    !!item.healthModule ||
    item.safety?.rating === 'amber' ||
    item.safety?.rating === 'red';
  if (sourceRequired) checkSources(w, item.sources, errors);
  else if (item.sources) checkSources(w, item.sources, errors);

  if (item.kind === 'simulation') {
    if (!item.simulation || !isNonEmptyString(item.simulation.scenario) || !Array.isArray(item.simulation.steps) || item.simulation.steps.length === 0)
      errors.push(`${w}: simulation needs scenario and steps`);
    else
      item.simulation.steps.forEach((s, i) => {
        if (!isNonEmptyString(s.prompt)) errors.push(`${w}: simulation step ${i} needs prompt`);
        if (!Array.isArray(s.options) || s.options.length < 2) errors.push(`${w}: simulation step ${i} needs 2+ options`);
        else if (!s.options.some((o) => o.correct)) errors.push(`${w}: simulation step ${i} needs a correct option`);
      });
  }
  if (item.check)
    item.check.forEach((q, i) => {
      if (!isNonEmptyString(q.question) || !Array.isArray(q.options) || q.options.length < 2)
        errors.push(`${w}: check ${i} needs question and 2+ options`);
      else if (!(q.answer >= 0 && q.answer < q.options.length)) errors.push(`${w}: check ${i} answer index out of range`);
    });
  if (item.healthModule) {
    if (!HEALTH_MODULES.includes(item.healthModule)) errors.push(`${w}: unknown healthModule ${item.healthModule}`);
    if (item.reviewStatus !== 'awaiting-medical-review' && item.reviewStatus !== 'reviewed')
      errors.push(`${w}: health content needs reviewStatus (awaiting-medical-review until signed off)`);
  }
  if (item.area === 'health' && !item.reviewStatus) errors.push(`${w}: health content needs reviewStatus`);
  if (item.area === 'first-aid' && item.practical && !isNonEmptyString(item.certificationNote))
    errors.push(`${w}: practical first aid needs a certificationNote (knowledge is not certified competency)`);
  if (item.safety?.rating === 'red' && !isNonEmptyString(item.certificationNote) && !isNonEmptyString(item.adultNote))
    warnings.push(`${w}: red items should explain the professional supervision needed (certificationNote or adultNote)`);
}

export function validateAll(root: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const stats: Record<string, number> = {};
  const src = readSources(root);
  const packs: AreaPack[] = src.packs;
  errors.push(...src.errors);

  const itemIds = new Set<string>();
  const compIds = new Set<string>();
  const trees = new Map<string, Set<string>>();
  const allItems: ContentItem[] = [];

  for (const pack of packs) {
    const p = `pack ${pack.area}`;
    if (!isNonEmptyString(pack.title) || !isNonEmptyString(pack.emoji) || !isNonEmptyString(pack.description))
      errors.push(`${p}: title, emoji, description required`);
    for (const t of pack.skillTrees ?? []) {
      if (trees.has(t.id)) errors.push(`${p}: duplicate skill tree ${t.id}`);
      if (!Array.isArray(t.nodes) || t.nodes.length < 2) errors.push(`${p}: skill tree ${t.id} needs 2+ nodes`);
      trees.set(t.id, new Set((t.nodes ?? []).map((n) => n.id)));
    }
    for (const c of pack.competencies ?? []) {
      if (compIds.has(c.id)) errors.push(`${p}: duplicate competency ${c.id}`);
      if (!COMPETENCY_GROUPS.includes(c.group)) errors.push(`${p}: competency ${c.id} has unknown group ${c.group}`);
      if (!isNonEmptyString(c.title)) errors.push(`${p}: competency ${c.id} needs a title`);
      compIds.add(c.id);
    }
    for (const item of pack.items ?? []) {
      if (itemIds.has(item.id)) errors.push(`duplicate item id ${item.id}`);
      itemIds.add(item.id);
      validateItem(item, pack.area, errors, warnings);
      allItems.push(item);
    }
    // coverage: every area must serve every age band
    for (const band of AGE_BANDS) {
      const n = (pack.items ?? []).filter((i) => i.ageBands?.includes(band)).length;
      if (n === 0) errors.push(`${p}: no items for age band ${band}`);
    }
  }
  for (const item of allItems) {
    for (const c of item.competencies ?? []) if (!compIds.has(c)) errors.push(`item ${item.id}: unknown competency ${c}`);
    for (const s of item.skills ?? []) {
      const t = trees.get(s.tree);
      if (!t) errors.push(`item ${item.id}: unknown skill tree ${s.tree}`);
      else if (!t.has(s.node)) errors.push(`item ${item.id}: unknown node ${s.node} in tree ${s.tree}`);
    }
  }
  errors.push(...validateCurriculum(allItems, trees, src.spine, stats));
  errors.push(...validateLadders({ ladders: src.ladders, foundations: src.foundations, itemIds, trees, spine: src.spine }, stats));
  for (const s of ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'])
    if (!src.ladders.some((l) => l.subject === s)) errors.push(`missing ladder content/curriculum/ladders/${s}.json`);
  // Round 23 (D-166): the class books (one per subject and age band), their chapters, lessons and tests.
  errors.push(...validateCourse(root, new Set(src.ladders.flatMap((l) => l.steps.map((st) => st.id))), stats));
  for (const pack of packs)
    for (const pw of pack.pathways ?? []) {
      if (!Array.isArray(pw.steps) || pw.steps.length < 3) errors.push(`pathway ${pw.id}: needs 3+ steps`);
      for (const s of pw.steps ?? []) for (const id of s.itemIds ?? []) if (!itemIds.has(id)) errors.push(`pathway ${pw.id}: unknown item ${id}`);
    }

  // Emergency numbers
  const enFile = join(root, 'content', 'emergency-numbers.json');
  if (!existsSync(enFile)) errors.push('missing content/emergency-numbers.json');
  else {
    const list: EmergencyNumber[] = JSON.parse(readFileSync(enFile, 'utf8'));
    for (const e of list) {
      if (!/^[A-Z]{2}$/.test(e.countryCode)) errors.push(`emergency ${e.country}: bad countryCode`);
      if (!e.general && !e.ambulance) errors.push(`emergency ${e.countryCode}: needs general or ambulance number`);
      if (typeof e.verified !== 'boolean') errors.push(`emergency ${e.countryCode}: verified must be true/false`);
      checkSources(`emergency ${e.countryCode}`, [e.source], errors);
    }
    stats.emergencyCountries = list.length;
  }
  const careersFile = join(root, 'content', 'careers.json');
  if (existsSync(careersFile)) {
    const careers: Career[] = JSON.parse(readFileSync(careersFile, 'utf8'));
    stats.careers = careers.length;
    for (const c of careers) if (!c.ageBands?.length) errors.push(`career ${c.id}: ageBands required`);
  } else errors.push('missing content/careers.json');

  const langDir = join(root, 'content', 'languages');
  if (existsSync(langDir)) {
    const files = readdirSync(langDir).filter((f) => f.endsWith('.json'));
    stats.studyLanguages = files.length;
    for (const f of files) {
      const v: VocabPack = JSON.parse(readFileSync(join(langDir, f), 'utf8'));
      if (!v.language || !v.ttsLang || !v.concepts) errors.push(`language ${f}: language, ttsLang and concepts required`);
    }
  } else errors.push('missing content/languages/');

  // Photos (D-052): every photo credited, openly licensed, self-hosted and small.
  const pathwayIds = new Set<string>();
  for (const a of AREA_IDS) {
    const f = join(root, 'content', 'areas', `${a}.json`);
    if (existsSync(f)) for (const pw of (JSON.parse(readFileSync(f, 'utf8')) as AreaPack).pathways ?? []) pathwayIds.add(pw.id);
  }
  const careerIds = new Set<string>(existsSync(careersFile) ? (JSON.parse(readFileSync(careersFile, 'utf8')) as Career[]).map((c) => c.id) : []);
  const healthOnly = new Set(allItems.filter((i) => i.healthModule).map((i) => i.id));
  const photosFile = join(root, 'content', 'photos.json');
  const photos: Photo[] = existsSync(photosFile) ? JSON.parse(readFileSync(photosFile, 'utf8')) : [];
  const photoIds = new Set<string>();
  for (const p of photos) errors.push(...validatePhoto(p, root, { itemIds, trees, pathwayIds, careerIds, healthOnly }));
  for (const p of photos) {
    if (photoIds.has(p.id)) errors.push(`photo ${p.id}: duplicate id`);
    photoIds.add(p.id);
  }
  stats.photos = photos.length;

  // Item titles and summaries in other languages (D-071): known ids, tokens kept, really translated.
  const allById = new Map(allItems.map((i) => [i.id, i]));
  for (const lang of ['hi', 'gu']) {
    const f = join(root, 'content', 'i18n', `${lang}.json`);
    if (!existsSync(f)) {
      errors.push(`content/i18n/${lang}.json missing`);
      continue;
    }
    const data = JSON.parse(readFileSync(f, 'utf8')) as { language: string; items: Record<string, { title: string; summary: string }> };
    if (data.language !== lang) errors.push(`content/i18n/${lang}.json: language must be ${lang}`);
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      const it = allById.get(id);
      if (!it) {
        errors.push(`content/i18n/${lang}.json: unknown item ${id}`);
        continue;
      }
      for (const k of ['title', 'summary'] as const) {
        if (!isNonEmptyString(tr[k])) errors.push(`content/i18n/${lang}.json ${id}: ${k} required`);
        else if (tr[k] === it[k]) errors.push(`content/i18n/${lang}.json ${id}: ${k} is not translated`);
        const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
        if (isNonEmptyString(tr[k]) && tokens(tr[k]) !== tokens(it[k])) errors.push(`content/i18n/${lang}.json ${id}: ${k} must keep the tokens of the English`);
      }
    }
    stats[`translated:${lang}`] = Object.keys(data.items ?? {}).length;
  }

  // Lesson steps and checks in other languages (round 5, D-080): same shape as the English, translated, tokens kept.
  for (const lang of ['hi', 'gu']) {
    const name = `content/i18n/${lang}-lessons.json`;
    const f = join(root, name);
    if (!existsSync(f)) {
      errors.push(`${name} missing`);
      continue;
    }
    const data = JSON.parse(readFileSync(f, 'utf8')) as { language: string; items: Record<string, unknown> };
    if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
    const script = lang === 'hi' ? /[\u0900-\u097F]/ : /[\u0A80-\u0AFF]/;
    for (const [id, tr] of Object.entries(data.items ?? {})) {
      const it = allById.get(id);
      if (!it) errors.push(`${name}: unknown item ${id}`);
      else {
        const errs: string[] = [];
        checkLessonTranslation(lessonSkeleton(it), tr, id, script, errs);
        errors.push(...errs.map((x) => `${name} ${x}`));
      }
    }
    stats[`lessons:${lang}`] = Object.keys(data.items ?? {}).length;
    // Round 6: LEARN IT lessons of the 3-5 and 6-8 bands, one file per foundations file.
    const top = new Set(Object.keys(data.items ?? {}));
    const done = new Set<string>();
    for (const err of checkLessonChunks(root, lang, allById, done)) errors.push(err);
    for (const id of done) if (top.has(id)) errors.push(`${name}: ${id} has a lesson file of its own too: keep one copy (D-257)`);
    stats[`learnit:${lang}`] = done.size;
    const missing = foundationIdsYoung(src).filter((id) => !top.has(id) && !done.has(id));
    stats[`learnitMissing:${lang}`] = missing.length;
    if (REQUIRE_ALL_YOUNG_LESSONS && missing.length) errors.push(`${lang}: ${missing.length} LEARN IT lessons of the 3-5 and 6-8 bands have no translation (${missing.slice(0, 5).join(', ')}...)`);
    // Round 7 (D-093): every 9-11 LEARN IT lesson too, in the 9-11 chunk of its subject.
    const band911 = new Set(foundationIdsInBands(src, ['9-11']));
    const missing911 = [...band911].filter((id) => !top.has(id) && !done.has(id));
    stats[`learnit911Missing:${lang}`] = missing911.length;
    if (missing911.length) errors.push(`${lang}: ${missing911.length} LEARN IT lessons of the 9-11 band have no translation (${missing911.slice(0, 5).join(', ')}...)`);
    for (const chunk of LESSON_CHUNKS_911) {
      const f = join(root, 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`);
      if (!existsSync(f)) continue;
      for (const id of Object.keys(JSON.parse(readFileSync(f, 'utf8')).items ?? {}))
        if (!band911.has(id)) errors.push(`content/i18n/lessons/${lang}-${chunk}.json: ${id} is not a 9-11 LEARN IT lesson`);
    }
    // Round 8 (D-100): every 12-14 LEARN IT lesson too, in the 12-14 chunk of its subject.
    const band1214 = new Set(foundationIdsInBands(src, ['12-14']));
    const missing1214 = [...band1214].filter((id) => !top.has(id) && !done.has(id));
    stats[`learnit1214Missing:${lang}`] = missing1214.length;
    if (missing1214.length) errors.push(`${lang}: ${missing1214.length} LEARN IT lessons of the 12-14 band have no translation (${missing1214.slice(0, 5).join(', ')}...)`);
    for (const chunk of LESSON_CHUNKS_1214) {
      const f = join(root, 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`);
      if (!existsSync(f)) continue;
      for (const id of Object.keys(JSON.parse(readFileSync(f, 'utf8')).items ?? {}))
        if (!band1214.has(id)) errors.push(`content/i18n/lessons/${lang}-${chunk}.json: ${id} is not a 12-14 LEARN IT lesson`);
    }
    // Round 9 (D-106): every 15-17 LEARN IT lesson too, in the 15-17 chunk of its subject.
    const band1517 = new Set(foundationIdsInBands(src, ['15-17']));
    const missing1517 = [...band1517].filter((id) => !top.has(id) && !done.has(id));
    stats[`learnit1517Missing:${lang}`] = missing1517.length;
    if (missing1517.length) errors.push(`${lang}: ${missing1517.length} LEARN IT lessons of the 15-17 band have no translation (${missing1517.slice(0, 5).join(', ')}...)`);
    for (const chunk of LESSON_CHUNKS_1517) {
      const f = join(root, 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`);
      if (!existsSync(f)) continue;
      for (const id of Object.keys(JSON.parse(readFileSync(f, 'utf8')).items ?? {}))
        if (!band1517.has(id)) errors.push(`content/i18n/lessons/${lang}-${chunk}.json: ${id} is not a 15-17 LEARN IT lesson`);
    }
    // Round 10 (D-110): every practice item of a 9-11 ladder step, in the practice chunk of its subject.
    const practiceDone = new Set<string>();
    for (const err of checkPracticeChunks(root, lang, allById, practiceDone, src)) errors.push(err);
    stats[`practice911:${lang}`] = practiceDone.size;
    // Round 11 (D-115): every practice item of a 12-14 ladder step, in the 12-14 practice chunk of its subject.
    const practice1214 = new Set<string>();
    for (const err of checkPracticeChunks(root, lang, allById, practice1214, src, '1214')) errors.push(err);
    stats[`practice1214:${lang}`] = practice1214.size;
    // Round 12 (D-120): every practice item of a 15-17 ladder step, in the 15-17 practice chunk of its subject.
    const practice1517 = new Set<string>();
    for (const err of checkPracticeChunks(root, lang, allById, practice1517, src, '1517')) errors.push(err);
    stats[`practice1517:${lang}`] = practice1517.size;
    // Round 13 (D-126): every practice item of a 3-5 or 6-8 ladder step, in the young chunks of its subject.
    for (const tier of ['35', '68'] as const) {
      const done = new Set<string>();
      for (const err of checkPracticeChunks(root, lang, allById, done, src, tier)) errors.push(err);
      stats[`practice${tier}:${lang}`] = done.size;
    }
    // Round 12 (D-122): a title for every ladder step, in the step-title chunk of the language.
    const stepTitles = new Set<string>();
    for (const err of checkStepTitles(root, lang, stepTitles, src)) errors.push(err);
    stats[`stepTitles:${lang}`] = stepTitles.size;
    // Round 14 (D-131): titles and summaries of every other core item, one chunk per core subject.
    const catalogTitles = new Set<string>();
    for (const err of checkCatalogChunks(root, lang, catalogTitles, src)) errors.push(err);
    stats[`catalogTitles:${lang}`] = catalogTitles.size;
    // Round 16 (D-138): titles and summaries of every item outside the core subjects, one chunk per area,
    // and the names of the skill trees and their nodes.
    const areaTitles = new Set<string>();
    for (const err of checkAreaChunks(root, lang, areaTitles, src)) errors.push(err);
    stats[`areaTitles:${lang}`] = areaTitles.size;
    const treeNames = new Set<string>();
    for (const err of checkTreeChunk(root, lang, treeNames, src)) errors.push(err);
    stats[`treeNames:${lang}`] = treeNames.size;
    // Round 16 (D-139): the key words, mistakes and things to say of every ladder step, one chunk per subject.
    const stepFields = new Set<string>();
    for (const err of checkStepFieldChunks(root, lang, stepFields, src)) errors.push(err);
    stats[`stepFields:${lang}`] = stepFields.size;
    // Round 17 (D-141): the idea and how to teach it of every ladder step, one chunk per subject.
    const stepTeach = new Set<string>();
    for (const err of checkStepTeachChunks(root, lang, stepTeach, src)) errors.push(err);
    stats[`stepTeach:${lang}`] = stepTeach.size;
    // Round 17 (D-142): the activity text of every life-skills and projects item, one chunk per area.
    const activityTexts = new Set<string>();
    for (const err of checkActivityChunks(root, lang, activityTexts, src)) errors.push(err);
    stats[`activityTexts:${lang}`] = activityTexts.size;
    // Round 18 (D-147): the 55 careers (title, description, things to try at home) and their families,
    // subjects and interests, one chunk per language.
    const careerTexts = new Set<string>();
    for (const err of checkCareerChunk(root, lang, careerTexts)) errors.push(err);
    stats[`careerTexts:${lang}`] = careerTexts.size;
    // Round 19 (D-151): the 389 books (why each is suggested, its note for adults) and the genre labels, one chunk per language.
    const bookTexts = new Set<string>();
    for (const err of checkBookChunk(root, lang, bookTexts)) errors.push(err);
    stats[`bookTexts:${lang}`] = bookTexts.size;
    // Round 20 (D-155): the full lesson text of the country history items that had only their titles,
    // one chunk per language, subject and country.
    const catalogLessons = new Set<string>();
    for (const err of checkCatalogLessonChunks(root, lang, catalogLessons, src)) errors.push(err);
    stats[`catalogLessons:${lang}`] = catalogLessons.size;
    // Round 15 (D-134): every step and activity card can be drawn in the language from existing translations.
    const cardTexts = new Set<string>();
    for (const err of checkCardTexts(root, lang, cardTexts, src)) errors.push(err);
    stats[`cardTexts:${lang}`] = cardTexts.size;
  }

  // Round 22 (D-162): one spelling per term in the Hindi and Gujarati text. The house glossary names the
  // house form of each term, and a form it avoids may not come back (a gloss in brackets after the house form is fine).
  for (const err of checkHouseGlossary(root)) errors.push(err);
  if (existsSync(join(root, GLOSSARY_FILE))) {
    const g = loadGlossary(root);
    for (const lang of HOUSE_LANGS) stats[`houseForms:${lang}`] = houseRules(g, lang).length;
  }

  // Round 24 (D-170): the class books in Hindi and Gujarati: the whole contents of a translated book and
  // the full text of written chapters, laid over the English book (answers never move).
  for (const lang of COURSE_I18N_LANGS) {
    const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
    for (const err of checkCourseI18n(root, lang, st)) errors.push(err);
    stats[`courseBooks:${lang}`] = st.books;
    stats[`courseChapters:${lang}`] = st.fullChapters;
    stats[`courseLessons:${lang}`] = st.lessons;
  }
  // Round 24 (D-171): one Hindi and one Gujarati word for each English key word (steps and class books).
  for (const lang of KEY_WORD_LANGS) for (const err of checkKeyWords(root, lang, stats)) errors.push(err);

  // Books (D-053): real books only, each with a library verification key, an age band and a type.
  const booksFile = join(root, 'content', 'books.json');
  const books: Book[] = existsSync(booksFile) ? JSON.parse(readFileSync(booksFile, 'utf8')) : [];
  const bookIds = new Set<string>();
  const workKeys = new Set<string>();
  for (const b of books) {
    errors.push(...validateBook(b));
    if (bookIds.has(b.id)) errors.push(`book ${b.id}: duplicate id`);
    const wk = b.verify?.source === 'openlibrary' ? b.verify.workKey : b.verify?.url;
    if (wk && workKeys.has(wk + b.band)) errors.push(`book ${b.id}: duplicate work in band`);
    bookIds.add(b.id);
    if (wk) workKeys.add(wk + b.band);
  }
  stats.books = books.length;

  stats.items = allItems.length;
  stats.practical = allItems.filter((i) => i.practical).length;
  stats.simulations = allItems.filter((i) => i.kind === 'simulation').length;
  stats.projects = allItems.filter((i) => i.kind === 'project' || i.kind === 'world-project').length;
  stats.skillTrees = trees.size;
  stats.competencies = compIds.size;
  return { errors, warnings, stats };
}

export function validatePhoto(
  p: Photo,
  root: string,
  ref: { itemIds: Set<string>; trees: Map<string, unknown>; pathwayIds: Set<string>; careerIds: Set<string>; healthOnly: Set<string> },
): string[] {
  const e: string[] = [];
  const w = `photo ${p.id}`;
  if (!ID_RE.test(p.id ?? '')) e.push(`${w}: id must be kebab-case`);
  if (!isNonEmptyString(p.alt) || p.alt.length < 8) e.push(`${w}: alt text required`);
  if (!isNonEmptyString(p.title)) e.push(`${w}: title required`);
  const c = p.credit;
  if (!c) e.push(`${w}: no credit`);
  else {
    for (const k of ['title', 'author', 'sourceUrl', 'licence', 'licenceUrl', 'provider', 'changes'] as const) if (!isNonEmptyString(c[k])) e.push(`${w}: credit.${k} required`);
    if (isNonEmptyString(c.licence) && !ALLOWED_LICENCE.test(c.licence)) e.push(`${w}: licence not allowed (${c.licence}); only CC0, public domain, CC BY, CC BY-SA`);
    if (isNonEmptyString(c.sourceUrl) && !/^https:\/\//.test(c.sourceUrl)) e.push(`${w}: sourceUrl must be https`);
    if (isNonEmptyString(c.licenceUrl) && !/^https?:\/\//.test(c.licenceUrl)) e.push(`${w}: licenceUrl must be a URL`);
    if (/\b(nc|nd)\b/i.test(c.licence ?? '') || /-(nc|nd)/i.test(c.licenceUrl ?? '')) e.push(`${w}: NC/ND licences are not allowed`);
  }
  if (!(p.width > 0 && p.width <= PHOTO_MAX_WIDTH)) e.push(`${w}: width must be 1-${PHOTO_MAX_WIDTH}`);
  for (const [file, max] of [[`${p.id}.webp`, PHOTO_MAX_BYTES], [`${p.id}-thumb.webp`, THUMB_MAX_BYTES]] as const) {
    const f = join(root, 'public', 'photos', file);
    if (!existsSync(f)) e.push(`${w}: missing file public/photos/${file}`);
    else if (statSync(f).size > max) e.push(`${w}: ${file} is ${statSync(f).size} bytes (limit ${max})`);
  }
  if (!Array.isArray(p.links) || !p.links.length) e.push(`${w}: links required`);
  for (const id of p.links ?? []) {
    if (!ref.itemIds.has(id) && !ref.trees.has(id) && !ref.pathwayIds.has(id) && !ref.careerIds.has(id)) e.push(`${w}: unknown link ${id}`);
    if (ref.healthOnly.has(id)) e.push(`${w}: health lessons use diagrams, not photos (${id})`);
  }
  if (!Array.isArray(p.areas) || !p.areas.length || p.areas.some((a) => !(AREA_IDS as readonly string[]).includes(a))) e.push(`${w}: areas invalid`);
  return e;
}

export function validateBook(b: Book): string[] {
  const e: string[] = [];
  const w = `book ${b.id}`;
  if (!ID_RE.test(b.id ?? '')) e.push(`${w}: id must be kebab-case`);
  for (const k of ['title', 'author', 'genre', 'why'] as const) if (!isNonEmptyString(b[k])) e.push(`${w}: ${k} required`);
  if (!Number.isInteger(b.year) || b.year < 1 || b.year > 2026) e.push(`${w}: year invalid`);
  if (!(AGE_BANDS as readonly string[]).includes(b.band)) e.push(`${w}: age band required`);
  if (b.type !== 'fiction' && b.type !== 'non-fiction') e.push(`${w}: type must be fiction or non-fiction`);
  const v = b.verify;
  if (v?.source === 'openlibrary') {
    if (!/^\/works\/OL\d+W$/.test(v.workKey ?? '')) e.push(`${w}: verification key (Open Library work key) required`);
  } else if (v?.source === 'library' || v?.source === 'publisher') {
    if (!/^https:\/\//.test(v.url ?? '')) e.push(`${w}: library or publisher verification needs an https url`);
  } else e.push(`${w}: verification required (Open Library work key, or a national library or publisher page)`);
  if (b.countries !== undefined && (!Array.isArray(b.countries) || b.countries.some((c) => !/^[A-Z]{2}$/.test(c)))) e.push(`${w}: countries must be ISO alpha-2 codes`);
  if (!Array.isArray(b.areas) || !b.areas.length || b.areas.some((a) => !(AREA_IDS as readonly string[]).includes(a))) e.push(`${w}: areas invalid`);
  if (!Array.isArray(b.interests)) e.push(`${w}: interests required`);
  if (b.freeRead) {
    if (!/^https:\/\/(www\.gutenberg\.org|standardebooks\.org|storyweaver\.org\.in|www\.africanstorybook\.org)\//.test(b.freeRead.url)) e.push(`${w}: freeRead must be Project Gutenberg, Standard Ebooks, StoryWeaver or African Storybook`);
    if (!isNonEmptyString(b.freeRead.licence)) e.push(`${w}: freeRead licence required`);
  }
  return e;
}

const isMain = process.argv[1] && /validate-content\.ts$/.test(process.argv[1]);
if (isMain) {
  const root = join(__dirname, '..');
  const { errors, warnings, stats } = validateAll(root);
  for (const w of warnings) console.warn('warn:', w);
  for (const e of errors) console.error('error:', e);
  console.log('content stats:', JSON.stringify(stats));
  if (errors.length) {
    console.error(`\nContent validation FAILED with ${errors.length} error(s).`);
    process.exit(1);
  }
  console.log('Content validation passed.');
}
