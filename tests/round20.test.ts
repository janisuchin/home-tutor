/**
 * Round 20: the activity text of the last four areas outside the core subjects in Hindi and Gujarati
 * (D-154), the full lesson text of the 116 history items that had only their titles (D-155), and the
 * item page saying why a lesson's steps are still in English (D-156).
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { ACTIVITY_AREAS as SCRIPT_AREAS, activityChunkName, activityItems, activitySkeleton, checkActivityChunks } from '../scripts/activity-i18n';
import {
  CATALOG_LESSON_COUNTRIES,
  CATALOG_LESSON_SUBJECTS,
  catalogLessonChunkName,
  catalogLessonIds,
  catalogLessonItems,
  checkCatalogLessonChunks,
} from '../scripts/catalog-lessons-i18n';
import { catalogIds, numbersIn } from '../scripts/catalog-i18n';
import { AREAS, CSV_HEADER, englishFor, exportRows, fileArea, importRows, leaves, loadSources } from '../scripts/i18n-review';
import { languageSaveRanks, translationBases } from '../scripts/pwa-precache';
import { coreSubjectOf } from '../src/core/subjects';
import {
  ACTIVITY_AREAS,
  CATALOG_LESSON_COUNTRIES as APP_COUNTRIES,
  CATALOG_LESSON_SUBJECTS as APP_SUBJECTS,
  activityChunkFor,
  catalogLessonChunkFor,
  lessonLanguage,
  lessonText,
  loadLessonChunk,
  loadLessonTexts,
  practiceChunkFor,
} from '../src/i18n/lessons';

const src = readSources(root);
const LANGS = ['hi', 'gu'] as const;
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };
const NEW_AREAS = ['special-interests', 'arts-creativity', 'careers', 'independent-learning'];
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const COUNTS: Record<string, number> = { ae: 21, gb: 23, in: 22, pk: 24, us: 26 };

describe('the activity text of the last four areas (D-154)', () => {
  const byArea = activityItems(src);
  beforeAll(async () => {
    for (const lang of LANGS) for (const area of NEW_AREAS) await loadLessonChunk(lang, `activity-${area}`);
  });

  it('special interests 20, arts 19, the careers area 19 and independent learning 19 items in full in both languages', () => {
    expect(NEW_AREAS.map((a) => byArea.get(a)?.length)).toEqual([20, 19, 19, 19]);
    expect([...ACTIVITY_AREAS]).toEqual(SCRIPT_AREAS);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkActivityChunks(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(308);
      for (const a of NEW_AREAS) for (const it of byArea.get(a)!) expect(done.has(it.id), `${lang} ${it.id}`).toBe(true);
    }
  });

  it('every activity outside the core subjects, health and first aid now has its activity text', () => {
    const outside = [...items.values()].filter((i) => !['core-academics', 'health', 'first-aid'].includes(i.area));
    expect(outside).toHaveLength(308);
    for (const lang of LANGS) {
      const done = new Set<string>();
      checkActivityChunks(root, lang, done, src);
      for (const i of outside) expect(done.has(i.id), `${lang} ${i.id}`).toBe(true);
    }
  });

  it('each chunk is small, loaded only for its area, never precached; health and first aid stay English', () => {
    const bases = translationBases(root);
    const ranks = languageSaveRanks(root);
    for (const lang of LANGS)
      for (const area of NEW_AREAS) {
        expect(gzipSync(readFileSync(join(root, activityChunkName(lang, area)))).length / 1024, `${lang} ${area}`).toBeLessThan(40);
        expect(bases[lang].has(`${lang}-activity-${area}`)).toBe(true);
        expect(ranks.get(`${lang}-activity-${area}`)).toBe(4);
        expect(activityChunkFor({ area })).toEqual([`activity-${area}`]);
      }
    for (const area of ['health', 'first-aid']) expect(activityChunkFor({ area })).toEqual([]);
  });

  it('the item page gets the text; ratings, answers, correct flags and sources never change', () => {
    const bridge = items.get('spi-paper-bridge')!;
    const tr = read(activityChunkName('hi', 'special-interests')).items[bridge.id];
    const hi = lessonText(bridge, 'hi');
    expect(hi.steps).toEqual(tr.steps);
    expect(hi.safety).toEqual({ ...bridge.safety, hazards: tr.safety.hazards, notes: tr.safety.notes });
    expect(hi.versions!.basic.description).toBe(tr.versions.basic.description);
    expect(hi.versions!.basic.materials).toEqual(tr.versions.basic.materials);
    expect(hi.sources).toEqual(bridge.sources);
    expect(lessonText(bridge, 'en')).toBe(bridge);
    for (const area of NEW_AREAS) {
      const checked = byArea.get(area)!.find((i) => i.check?.length)!;
      const gu = lessonText(checked, 'gu');
      gu.check!.forEach((q, i) => expect(q.answer).toBe(checked.check![i].answer));
      expect(SCRIPT.gu.test(gu.check![0].question), checked.id).toBe(true);
      for (const sim of byArea.get(area)!.filter((i) => i.simulation)) {
        for (const lang of LANGS) {
          const s = lessonText(sim, lang).simulation!;
          sim.simulation!.steps.forEach((st, i) => st.options.forEach((o, k) => expect(s.steps[i].options[k].correct, sim.id).toBe(o.correct)));
          expect(SCRIPT[lang].test(s.scenario), `${lang} ${sim.id}`).toBe(true);
        }
      }
    }
  });

  it('every number of the statistics and gears lessons is kept, in the same order', () => {
    for (const id of ['il-statistics-basics', 'il-correlation-causation', 'spi-gears-and-ratios', 'spi-heart-rate-science', 'art-rhythm-notation']) {
      const it = items.get(id)!;
      const en = leaves(activitySkeleton(it));
      for (const lang of LANGS) {
        const tr = new Map(leaves(read(activityChunkName(lang, it.area)).items[id]));
        for (const [ptr, text] of en) expect(numbersIn(tr.get(ptr)!).join(' '), `${lang} ${id} ${ptr}`).toBe(numbersIn(text).join(' '));
      }
    }
  });

  it('the review export has every activity of the fourteen areas with its English', () => {
    const s = loadSources(root);
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s).activities;
      expect(new Set(rows.map((r) => r[1])).size).toBe(308);
      for (const r of rows.filter((x) => /-activity-(careers|arts-creativity)\.json$/.test(x[6]))) expect(englishFor(s, 'activities', r[7])).toBe(r[3]);
    }
  });
});

describe('the lesson text of the history items that had only their titles (D-155)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) for (const cc of APP_COUNTRIES) await loadLessonChunk(lang, `catalog-history-${cc}`);
  });

  it('116 history items in five country chunks: the 99 catalogue items and 17 with a top title', () => {
    expect([...APP_SUBJECTS]).toEqual(CATALOG_LESSON_SUBJECTS);
    expect([...APP_COUNTRIES]).toEqual(CATALOG_LESSON_COUNTRIES.map((c) => c.toLowerCase()));
    const ids = catalogLessonIds(root, src).get('history')!;
    expect(ids).toHaveLength(116);
    const cat = catalogIds(root, src).get('history')!;
    expect(cat).toHaveLength(99);
    expect(ids.slice(0, 99)).toEqual(cat);
    const top = read('content/i18n/hi.json').items;
    for (const id of ids.slice(99)) expect(id in top, id).toBe(true);
    const { chunks, problems } = catalogLessonItems(root, src);
    expect(problems).toEqual([]);
    // Round 21 adds the geography chunks and the core chunk (tests/round21.test.ts).
    expect(Object.fromEntries([...chunks].filter(([k]) => k.startsWith('history-')).map(([k, v]) => [k, v.length]))).toEqual(
      Object.fromEntries(Object.entries(COUNTS).map(([cc, n]) => [`history-${cc}`, n])),
    );
  });

  it('every history item that is not a LEARN IT lesson now has its lesson text in both languages somewhere', () => {
    const topLessons = read('content/i18n/hi-lessons.json').items;
    for (const lang of LANGS) {
      const practice = new Set<string>();
      for (const f of ['911', '1214', '1517', '35', '68']) for (const id of Object.keys(read(`content/i18n/practice/${lang}-history-${f}.json`).items)) practice.add(id);
      const done = new Set<string>();
      expect(checkCatalogLessonChunks(root, lang, done, src)).toEqual([]);
      expect([...done].filter((id) => coreSubjectOf(items.get(id)!) === 'history')).toHaveLength(116);
      for (const i of items.values()) {
        if (coreSubjectOf(i) !== 'history' || i.learn) continue;
        expect(done.has(i.id) || practice.has(i.id) || i.id in topLessons, `${lang} ${i.id}`).toBe(true);
      }
    }
  });

  it('each chunk is small and a translation chunk (never precached), saved with the practice items', () => {
    const bases = translationBases(root);
    const ranks = languageSaveRanks(root);
    for (const lang of LANGS)
      for (const cc of APP_COUNTRIES) {
        const f = catalogLessonChunkName(lang, 'history', cc);
        expect(gzipSync(readFileSync(join(root, f))).length / 1024, f).toBeLessThan(30);
        expect(bases[lang].has(`${lang}-history-${cc}`)).toBe(true);
        expect(ranks.get(`${lang}-history-${cc}`)).toBe(3);
        expect(Object.keys(read(f).items)).toHaveLength(COUNTS[cc]);
      }
  });

  it('the item page loads the country chunk only for a history item whose id names its country', () => {
    expect(catalogLessonChunkFor(items.get('hi-ae-al-ain-falaj')!)).toEqual(['catalog-history-ae']);
    expect(catalogLessonChunkFor(items.get('hi-in-isro-significance')!)).toEqual(['catalog-history-in']);
    // Round 21 (D-158): geography items have their own country chunks; a history id prefix is still needed for history.
    expect(catalogLessonChunkFor({ id: 'ge-ae-made-up', subject: 'history' })).toEqual([]);
    const learnIt = [...items.values()].find((i) => i.learn && coreSubjectOf(i) === 'history')!;
    expect(catalogLessonChunkFor(learnIt)).toEqual([]);
    expect(catalogLessonChunkFor({ id: 'hi-zz-made-up', subject: 'history' })).toEqual([]);
    expect(catalogLessonChunkFor({ id: 'hi-in-made-up', subject: 'mathematics' })).toEqual([]);
  });

  it('the Hindi and Gujarati text is laid over the English item; answers, ratings and sources never change', () => {
    const falaj = items.get('hi-ae-al-ain-falaj')!;
    for (const lang of LANGS) {
      const tr = read(catalogLessonChunkName(lang, 'history', 'ae')).items[falaj.id];
      const t = lessonText(falaj, lang);
      expect(t.steps).toEqual(tr.steps);
      expect(t.hook!.text).toBe(tr.hook.text);
      expect(t.hook!.kind).toBe(falaj.hook!.kind);
      expect(t.adultNote).toBe(tr.adultNote);
      expect(t.safety).toEqual({ ...falaj.safety, hazards: tr.safety.hazards, notes: tr.safety.notes });
      expect(t.substitutions![0].use).toBe(tr.substitutions[0].use);
      t.check!.forEach((q, i) => {
        expect(q.answer).toBe(falaj.check![i].answer);
        expect(q.explain).toBe(tr.check[i].explain);
      });
      expect(t.sources).toEqual(falaj.sources);
      expect(t.title).toBe(falaj.title); // the title comes from the catalogue chunk (D-131), not this one
      expect(SCRIPT[lang].test(t.steps[0])).toBe(true);
    }
    expect(lessonText(falaj, 'en')).toBe(falaj);
  });

  it('every year, date and number of every text is kept, in the same order', () => {
    const { chunks } = catalogLessonItems(root, src);
    for (const lang of LANGS)
      for (const [key, list] of chunks) {
        const [subject, cc] = key.split('-');
        const file = read(catalogLessonChunkName(lang, subject, cc));
        for (const it of list) {
          const tr = new Map(leaves(file.items[it.id]));
          for (const [ptr, text] of leaves(activitySkeleton(it))) expect(numbersIn(tr.get(ptr) ?? '').join(' '), `${lang} ${it.id} ${ptr}`).toBe(numbersIn(text).join(' '));
        }
      }
  });

  it('the checker refuses English, a lost year, a missing item, an item of another country and a wrong language', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-catalog-lessons-'));
    try {
      const good = read(catalogLessonChunkName('hi', 'history', 'in'));
      const withYear = Object.keys(good.items).find((id) => numbersIn(items.get(id)!.steps.join(' ')).length)!;
      const step = items.get(withYear)!.steps.findIndex((s) => numbersIn(s).length);
      const check = (mutate: (d: any) => void) => {
        const d = JSON.parse(JSON.stringify(good));
        mutate(d);
        const f = join(dir, 'hi-history-in.json');
        writeFileSync(f, JSON.stringify(d));
        return checkCatalogLessonChunks(root, 'hi', new Set(), src, { key: 'history-in', file: f });
      };
      expect(check(() => {})).toEqual([]);
      expect(check((d) => (d.items[withYear].steps[0] = items.get(withYear)!.steps[0])).join()).toMatch(/not translated/);
      expect(check((d) => (d.items[withYear].steps[step] = d.items[withYear].steps[step].replace(/\d+/, '1'))).join()).toMatch(/numbers/);
      expect(check((d) => delete d.items[withYear]).join()).toMatch(new RegExp(`${withYear} has no translation`));
      expect(check((d) => (d.items['hi-ae-al-ain-falaj'] = d.items[withYear])).join()).toMatch(/not a history catalogue item of IN/);
      expect(check((d) => d.items[withYear].steps.pop()).join()).toMatch(/needs \d+ entries/);
      expect(check((d) => (d.language = 'gu')).join()).toMatch(/language must be hi/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('the review workflow exports every text in a ninth file with its English and checks a correction', () => {
    const s = loadSources(root);
    expect(AREAS).toContain('country-lessons');
    expect(fileArea('content/i18n/catalog-lessons/gu-history-pk.json')).toEqual({ area: 'country-lessons', lang: 'gu' });
    expect(fileArea('content/i18n/catalog-lessons/history-pk.json')).toBeUndefined();
    const { chunks } = catalogLessonItems(root, src);
    const texts = [...chunks.values()].flat().reduce((n, it) => n + leaves(activitySkeleton(it)).length, 0);
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s)['country-lessons'];
      expect(rows).toHaveLength(texts);
      for (const r of rows) expect(englishFor(s, 'country-lessons', r[7])).toBe(r[3]);
    }
    const rows = exportRows(root, 'gu', s)['country-lessons'];
    const table = [CSV_HEADER, ...rows.map((r) => [...r])];
    const plain = table.findIndex((r, n) => n > 0 && r[2] === 'adultNote' && !/\d/.test(r[3]));
    table[plain][4] = 'આ પાઠ બાળક સાથે ધીમે ધીમે વાંચો અને પ્રશ્નો પૂછવા દો.';
    const ok = importRows(root, table, s);
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    const dated = table.findIndex((r, n) => n > 0 && /\d{4}/.test(r[3]) && r[2].startsWith('steps'));
    table[dated][4] = table[dated][4].replace(/\d{4}/, '1111');
    expect(importRows(root, table, s).errors.join()).toMatch(/numbers/);
  });
});

describe('the item page says why a lesson is still in English (D-156)', () => {
  it('nothing in English; loading until the chunks are there; translated, medical or later after', async () => {
    // Round 21 translated the geography items (D-158), so a made-up core item stands in for one without a translation.
    const geo = { id: 'ac-made-up-geo', subject: 'geography', area: 'core-academics', ageBands: ['9-11'] as const };
    const firstAid = items.get('fa-spot-danger')!;
    const history = items.get('hi-pk-taxila-gandhara')!;
    expect(lessonLanguage(geo, 'en')).toBeUndefined();
    // Gujarati: the top lessons and the geography practice chunks are not loaded yet in this file.
    expect(lessonLanguage(geo, 'gu')).toBe('loading');
    await loadLessonTexts('gu');
    expect(lessonLanguage(geo, 'gu')).toBe('loading');
    for (const c of practiceChunkFor(geo)) await loadLessonChunk('gu', c);
    expect(lessonLanguage(geo, 'gu')).toBe('later');
    // The country chunks were loaded above (D-155): a history item is translated.
    await loadLessonChunk('gu', 'catalog-history-pk');
    expect(lessonLanguage(history, 'gu')).toBe('translated');
    expect(lessonLanguage(firstAid, 'gu')).toBe('medical');
    await loadLessonTexts('hi');
    expect(lessonLanguage(items.get('hl-my-body-parts')!, 'hi')).toBe('medical');
  });

  it('the three notes exist in English, Hindi and Gujarati and name the language', () => {
    for (const lang of ['en', 'hi', 'gu']) {
      const loc = read(`src/i18n/locales/${lang}.json`);
      for (const k of ['medical', 'later', 'offline']) expect(loc[`item.inEnglish.${k}`], `${lang} ${k}`).toBeTruthy();
      expect(loc['item.inEnglish.later']).toContain('{language}');
      expect(loc['item.inEnglish.offline']).toContain('{language}');
    }
  });
});
