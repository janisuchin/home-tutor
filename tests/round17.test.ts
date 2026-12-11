/**
 * Round 17: the idea and how to teach it of every ladder step in Hindi and Gujarati (D-141), the
 * activity text of every life-skills and projects item in Hindi and Gujarati (D-142), both in the
 * review workflow, and books and careers in the explore search (D-143).
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkStepTeachChunks, stepTeachChunkName, STEP_TEACH_SUBJECTS } from '../scripts/step-teach-i18n';
import { ACTIVITY_AREAS, activityChunkName, activityItems, activitySkeleton, checkActivityChunks } from '../scripts/activity-i18n';
import { numbersIn } from '../scripts/catalog-i18n';
import { AREAS, CSV_HEADER, englishFor, exportRows, fileArea, importRows, leaves, loadSources } from '../scripts/i18n-review';
import { translationBases } from '../scripts/pwa-precache';
import { loadStepTeach, setStepTeach, stepTeach, STEP_TEACH_CHUNKS } from '../src/i18n/steps';
import { activityChunkFor, lessonText, loadLessonChunk } from '../src/i18n/lessons';
import { bookSearchTexts, careerSearchTexts, searchActivities } from '../src/core/search';

const src = readSources(root);
const LANGS = ['hi', 'gu'] as const;
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const steps = new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, { s, subject: l.subject }] as const)));

describe('the idea and how to teach it of every step (D-141)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) for (const subject of STEP_TEACH_CHUNKS[lang]) await loadStepTeach(lang, subject);
  });

  it('all 305 steps are translated in both languages and pass the checks (script, tokens, numbers in order)', () => {
    expect(steps.size).toBe(305);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkStepTeachChunks(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(305);
    }
  });

  it('the app loads one chunk per language and subject, each small and never precached', () => {
    const bases = translationBases(root);
    for (const lang of LANGS) {
      expect([...STEP_TEACH_CHUNKS[lang]].sort()).toEqual([...STEP_TEACH_SUBJECTS].sort());
      for (const subject of STEP_TEACH_SUBJECTS) {
        const raw = readFileSync(join(root, stepTeachChunkName(lang, subject)));
        expect(gzipSync(raw).length / 1024, `${lang} ${subject}`).toBeLessThan(40);
        expect(bases[lang].has(`${lang}-step-teach-${subject}`)).toBe(true);
      }
    }
  });

  it('every number of every maths text is kept, in the same order', () => {
    for (const lang of LANGS) {
      const chunk = read(stepTeachChunkName(lang, 'mathematics')).steps as Record<string, Record<string, string>>;
      for (const [id, f] of Object.entries(chunk)) {
        const en = steps.get(id)!.s;
        for (const k of ['idea', 'teach'] as const) expect(numbersIn(f[k]).join(' '), `${lang} ${id} ${k}`).toBe(numbersIn(en[k]).join(' '));
      }
    }
  });

  it('the ladder view gets the translated texts; English where the chunk is not loaded or for English', () => {
    const { s, subject } = steps.get('mf-what-is-a-number')!;
    const hi = stepTeach(s, subject, 'hi');
    expect(hi.teach).toBe(read(stepTeachChunkName('hi', subject)).steps[s.id].teach);
    expect(SCRIPT.hi.test(hi.idea)).toBe(true);
    expect(stepTeach(s, subject, 'en')).toEqual({ idea: s.idea, teach: s.teach });
    setStepTeach('gu', subject, undefined);
    try {
      expect(stepTeach(s, subject, 'gu')).toEqual({ idea: s.idea, teach: s.teach });
    } finally {
      setStepTeach('gu', subject, read(stepTeachChunkName('gu', subject)).steps);
    }
  });

  it('the checker refuses an English text, a lost number, a missing step and a step of another subject', () => {
    const dir = mkdtempSync(join(tmpdir(), 'r17-'));
    try {
      const data = read(stepTeachChunkName('hi', 'mathematics'));
      const withNum = Object.keys(data.steps).find((id) => numbersIn(steps.get(id)!.s.teach).length)!;
      const first = Object.keys(data.steps)[0];
      data.steps[first].idea = steps.get(first)!.s.idea;
      data.steps[withNum].teach = data.steps[withNum].teach.replace(/\d+/, '');
      const gone = Object.keys(data.steps)[2];
      delete data.steps[gone];
      data.steps['sf-materials'] = { idea: 'x', teach: 'y' };
      const f = join(dir, 'hi-step-teach-mathematics.json');
      writeFileSync(f, JSON.stringify(data));
      const errs = checkStepTeachChunks(root, 'hi', new Set(), src, { subject: 'mathematics', file: f });
      expect(errs.some((e) => e.includes(`${first}.idea`) && e.includes('not translated'))).toBe(true);
      expect(errs.some((e) => e.includes(`${withNum}.teach`) && e.includes('numbers'))).toBe(true);
      expect(errs.some((e) => e.includes(`${gone} has no translation`))).toBe(true);
      expect(errs.some((e) => e.includes('sf-materials is not a mathematics ladder step'))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('the activity text of the life-skills and projects items (D-142)', () => {
  const byArea = activityItems(src);

  beforeAll(async () => {
    for (const lang of LANGS) for (const area of ACTIVITY_AREAS) await loadLessonChunk(lang, `activity-${area}`);
  });

  it('34 life-skills and 17 projects items are translated in full in both languages and pass the checks', () => {
    expect(byArea.get('life-skills')).toHaveLength(34);
    expect(byArea.get('projects')).toHaveLength(17);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkActivityChunks(root, lang, done, src)).toEqual([]);
      // Round 18 added four more areas (tests/round18.test.ts); these 51 must stay among them.
      for (const a of ['life-skills', 'projects']) for (const it of byArea.get(a)!) expect(done.has(it.id), `${lang} ${it.id}`).toBe(true);
    }
  });

  it('each chunk is small, loaded only for its area, and never precached', () => {
    const bases = translationBases(root);
    for (const lang of LANGS)
      for (const area of ACTIVITY_AREAS) {
        const raw = readFileSync(join(root, activityChunkName(lang, area)));
        expect(gzipSync(raw).length / 1024, `${lang} ${area}`).toBeLessThan(40);
        expect(bases[lang].has(`${lang}-activity-${area}`)).toBe(true);
      }
    expect(activityChunkFor({ area: 'life-skills' })).toEqual(['activity-life-skills']);
    expect(activityChunkFor({ area: 'projects' })).toEqual(['activity-projects']);
    for (const area of ['health', 'first-aid', 'core-academics', undefined]) expect(activityChunkFor({ area })).toEqual([]);
  });

  it('the item page gets the texts in the language; ratings, answers, correct flags and sources never change', () => {
    const it0 = items.get('life-find-water-shutoff')!;
    const tr = read(activityChunkName('gu', 'life-skills')).items[it0.id];
    const gu = lessonText(it0, 'gu');
    expect(gu.steps).toEqual(tr.steps);
    expect(gu.safety).toEqual({ ...it0.safety, hazards: tr.safety.hazards, notes: tr.safety.notes });
    expect(gu.versions!.basic.description).toBe(tr.versions.basic.description);
    expect(gu.adultNote).toBe(tr.adultNote);
    expect(gu.sources).toEqual(it0.sources);
    expect(lessonText(it0, 'en')).toBe(it0);

    const sim = [...items.values()].find((i) => i.simulation && i.area === 'life-skills')!;
    const hiSim = lessonText(sim, 'hi').simulation!;
    sim.simulation!.steps.forEach((st, i) => st.options.forEach((o, k) => expect(hiSim.steps[i].options[k].correct).toBe(o.correct)));
    expect(SCRIPT.hi.test(hiSim.scenario)).toBe(true);

    const checked = [...items.values()].find((i) => i.check?.length && (ACTIVITY_AREAS as readonly string[]).includes(i.area))!;
    lessonText(checked, 'hi').check!.forEach((q, i) => expect(q.answer).toBe(checked.check![i].answer));
  });

  it('every number of every text is kept, in the same order', () => {
    for (const lang of LANGS)
      for (const area of ACTIVITY_AREAS) {
        const chunk = read(activityChunkName(lang, area)).items as Record<string, unknown>;
        for (const [id, tr] of Object.entries(chunk)) {
          const en = new Map(leaves(activitySkeleton(items.get(id)!)));
          for (const [ptr, text] of leaves(tr)) expect(numbersIn(text).join(' '), `${lang} ${id} ${ptr}`).toBe(numbersIn(en.get(ptr)!).join(' '));
        }
      }
  });
});

describe('review workflow (D-141, D-142)', () => {
  const s = loadSources(root);
  it('knows the new files and exports every text with its English', () => {
    expect(AREAS).toContain('activities');
    expect(fileArea('content/i18n/steps/hi-step-teach-science.json')).toEqual({ area: 'steps', lang: 'hi' });
    expect(fileArea('content/i18n/activities/gu-activity-projects.json')).toEqual({ area: 'activities', lang: 'gu' });
    expect(fileArea('content/i18n/activities/../hi.json')).toBeUndefined();
    for (const lang of LANGS) {
      const out = exportRows(root, lang, s);
      const teach = out.steps.filter((r) => r[6].includes('-step-teach-'));
      expect(teach).toHaveLength(610);
      for (const r of teach.slice(0, 50)) expect(englishFor(s, 'steps', r[7])).toBe(r[3]);
      const exported = new Set(out.activities.map((r) => r[1]));
      for (const it of [...activityItems(src).get('life-skills')!, ...activityItems(src).get('projects')!]) expect(exported.has(it.id)).toBe(true);
      for (const r of out.activities) expect(englishFor(s, 'activities', r[7])).toBe(r[3]);
    }
  });

  it('an activity correction is checked like the validator: the same shape, the script and the numbers', () => {
    const rows = exportRows(root, 'hi', s).activities;
    const table = [CSV_HEADER, ...rows.map((r) => [...r])];
    const i = table.findIndex((r, n) => n > 0 && /\/steps\/0$/.test(r[7]) && !/\d/.test(r[3]) && !/\{/.test(r[3]));
    table[i][4] = 'नया अनुवाद: समीक्षक ने यह कदम सुधारा।';
    const ok = importRows(root, table, s);
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    table[i][4] = 'still English';
    expect(importRows(root, table, s).errors).toEqual([expect.stringContaining('script')]);
  });
});

describe('books and careers in the explore search (D-143)', () => {
  const books = read('content/books.json');
  const careers = read('content/careers.json');
  it('finds a book by its title, its author or what it is about, and a career by its title or subjects', () => {
    const b = bookSearchTexts(books);
    expect(searchActivities(books, 'angry river', { en: b }).map((h) => h.id)).toEqual(['angry-river']);
    expect(searchActivities(books, 'ruskin bond', { en: b }).map((h) => h.id)).toContain('angry-river');
    const c = careerSearchTexts(careers);
    expect(searchActivities(careers, 'veterinarian', { en: c })[0].id).toBe('veterinarian');
    const doctor = searchActivities(careers, 'stethoscope', { en: c }).map((h) => h.id);
    expect(doctor).toContain('doctor');
    expect(searchActivities(careers, 'zzqx', { en: c })).toEqual([]);
  });
});
