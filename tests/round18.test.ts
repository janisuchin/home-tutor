/**
 * Round 18: the activity text of nature and animals, physical education, environment and financial
 * literacy in Hindi and Gujarati (D-146), the 55 careers in Hindi and Gujarati (D-147) and the search
 * finding an activity by what it needs (D-148).
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { ACTIVITY_AREAS, activityChunkName, activityItems, checkActivityChunks } from '../scripts/activity-i18n';
import { careerChunkName, careerWords, checkCareerChunk, readCareers } from '../scripts/career-i18n';
import { AREAS, CSV_HEADER, englishFor, exportRows, fileArea, importRows, loadSources } from '../scripts/i18n-review';
import { translationBases } from '../scripts/pwa-precache';
import { buildSearchIndex } from '../scripts/search-index';
import { ACTIVITY_AREAS as APP_ACTIVITY_AREAS, activityChunkFor, lessonText, loadLessonChunk } from '../src/i18n/lessons';
import { CAREER_LANGS, careerChunk, careerText, familyLabel, loadCareerTexts, localCareerSearchTexts, subjectLabel } from '../src/i18n/careers';
import { careerSearchTexts, searchActivities, type SearchTexts } from '../src/core/search';

const src = readSources(root);
const LANGS = ['hi', 'gu'] as const;
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };
const NEW_AREAS = ['nature-animals', 'physical-education', 'environment', 'financial-literacy'];
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const careers = readCareers(root);

describe('the activity text of four more areas (D-146)', () => {
  const byArea = activityItems(src);
  beforeAll(async () => {
    for (const lang of LANGS) for (const area of NEW_AREAS) await loadLessonChunk(lang, `activity-${area}`);
  });

  it('nature 33, physical education 31, environment 18 and financial literacy 17 items in full in both languages', () => {
    expect(NEW_AREAS.map((a) => byArea.get(a)?.length)).toEqual([33, 31, 18, 17]);
    expect([...APP_ACTIVITY_AREAS].sort()).toEqual([...ACTIVITY_AREAS].sort());
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkActivityChunks(root, lang, done, src)).toEqual([]);
      // Round 19 added four more areas (tests/round19.test.ts): 231 in all; these must stay among them.
      expect(done.size).toBeGreaterThanOrEqual(150);
      for (const a of NEW_AREAS) for (const it of byArea.get(a)!) expect(done.has(it.id), `${lang} ${it.id}`).toBe(true);
    }
  });

  it('each chunk is small, loaded only for its area, never precached; health and first aid stay English', () => {
    const bases = translationBases(root);
    for (const lang of LANGS)
      for (const area of NEW_AREAS) {
        expect(gzipSync(readFileSync(join(root, activityChunkName(lang, area)))).length / 1024, `${lang} ${area}`).toBeLessThan(40);
        expect(bases[lang].has(`${lang}-activity-${area}`)).toBe(true);
        expect(activityChunkFor({ area })).toEqual([`activity-${area}`]);
      }
    for (const area of ['health', 'first-aid']) expect(activityChunkFor({ area })).toEqual([]);
  });

  it('the item page gets the Hindi text; ratings, answers and sources never change', () => {
    const pe = items.get('pe-reach-or-throw')!;
    const tr = read(activityChunkName('hi', 'physical-education')).items[pe.id];
    const hi = lessonText(pe, 'hi');
    expect(hi.steps).toEqual(tr.steps);
    expect(hi.safety).toEqual({ ...pe.safety, hazards: tr.safety.hazards, notes: tr.safety.notes });
    expect(hi.adultNote).toBe(tr.adultNote);
    expect(hi.sources).toEqual(pe.sources);
    expect(lessonText(pe, 'en')).toBe(pe);
    for (const area of NEW_AREAS) {
      const checked = byArea.get(area)!.find((i) => i.check?.length);
      if (!checked) continue;
      const gu = lessonText(checked, 'gu');
      gu.check!.forEach((q, i) => expect(q.answer).toBe(checked.check![i].answer));
      expect(SCRIPT.gu.test(gu.check![0].question)).toBe(true);
    }
  });

  it('the review export has every activity of the six areas with its English', () => {
    const s = loadSources(root);
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s).activities;
      expect(new Set(rows.map((r) => r[1])).size).toBeGreaterThanOrEqual(150);
      for (const r of rows.filter((x) => x[6].includes('-activity-financial-literacy'))) expect(englishFor(s, 'activities', r[7])).toBe(r[3]);
    }
  });
});

describe('the careers in Hindi and Gujarati (D-147)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) await loadCareerTexts(lang);
  });

  it('all 55 careers and every family, subject and interest pass the checks in both languages', () => {
    expect(careers).toHaveLength(55);
    expect(CAREER_LANGS.sort()).toEqual(['gu', 'hi']);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkCareerChunk(root, lang, done)).toEqual([]);
      expect(done.size).toBe(55);
      const chunk = read(careerChunkName(lang));
      const w = careerWords(careers);
      expect(Object.keys(chunk.families).sort()).toEqual([...w.families].sort());
      expect(Object.keys(chunk.subjects).sort()).toEqual([...w.subjects].sort());
      expect(Object.keys(chunk.interests).sort()).toEqual([...w.interests].sort());
    }
  });

  it('one small chunk per language, a translation chunk (never precached)', () => {
    const bases = translationBases(root);
    for (const lang of LANGS) {
      expect(gzipSync(readFileSync(join(root, careerChunkName(lang)))).length / 1024).toBeLessThan(20);
      expect(bases[lang].has(`${lang}-careers`)).toBe(true);
    }
  });

  it('the checker refuses English, a lost number, a missing career, a short list and an unknown word', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-careers-'));
    try {
      const good = read(careerChunkName('hi'));
      const check = (mutate: (d: any) => void) => {
        const d = JSON.parse(JSON.stringify(good));
        mutate(d);
        const f = join(dir, 'hi-careers.json');
        writeFileSync(f, JSON.stringify(d));
        return checkCareerChunk(root, 'hi', new Set(), careers, f);
      };
      expect(check(() => {})).toEqual([]);
      expect(check((d) => (d.careers.doctor.title = 'Doctor')).join()).toMatch(/doctor\.title: not translated/);
      expect(check((d) => delete d.careers.nurse).join()).toMatch(/nurse has no translation/);
      expect(check((d) => d.careers.doctor.tryAtHome.pop()).join()).toMatch(/tryAtHome: needs 3 entries/);
      expect(check((d) => (d.families.wizardry = 'जादू')).join()).toMatch(/families\.wizardry is not used/);
      expect(check((d) => delete d.subjects.biology).join()).toMatch(/subjects\.biology missing/);
      expect(check((d) => (d.careers.doctor.description += ' 5')).join()).toMatch(/numbers/);
      expect(check((d) => (d.language = 'gu')).join()).toMatch(/language must be hi/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('the screen gets the career in the language; ids, emoji, bands and English keys never change', () => {
    const vet = careers.find((c) => c.id === 'veterinarian')!;
    const hi = careerChunk('hi')!;
    const t = careerText(vet, hi);
    expect(t.title).toBe(hi.careers.veterinarian.title);
    expect(t.tryAtHome).toEqual(hi.careers.veterinarian.tryAtHome);
    expect({ ...t, title: vet.title, description: vet.description, tryAtHome: vet.tryAtHome }).toEqual(vet);
    expect(careerText(vet, undefined)).toBe(vet);
    // A list of another length is ignored, an empty text falls back to English.
    const odd = { ...hi, careers: { veterinarian: { title: ' ', tryAtHome: ['एक'] } } };
    expect(careerText(vet, odd)).toEqual(vet);
    expect(familyLabel('medicine', hi)).toBe(hi.families.medicine);
    expect(familyLabel('skilled trades', undefined)).toBe('Skilled trades');
    expect(subjectLabel('biology', careerChunk('gu'))).toBe(careerChunk('gu')!.subjects.biology);
    expect(subjectLabel('biology', undefined)).toBe('biology');
  });

  it('search finds a career by its Hindi title and by a Gujarati subject, and shows it in the language', () => {
    const en = careerSearchTexts(careers);
    const hi = careerChunk('hi')!;
    const hits = searchActivities(careers, hi.careers.veterinarian.title!, { en, local: localCareerSearchTexts(careers, hi) });
    expect(hits[0].id).toBe('veterinarian');
    expect(hits[0].title).toBe(hi.careers.veterinarian.title);
    const gu = careerChunk('gu')!;
    const bio = searchActivities(careers, gu.subjects.biology, { en, local: localCareerSearchTexts(careers, gu) }).map((h) => h.id);
    expect(bio).toEqual(expect.arrayContaining(careers.filter((c) => c.subjects.includes('biology')).map((c) => c.id)));
    expect(localCareerSearchTexts(careers, undefined)).toEqual({});
  });

  it('the review workflow exports every career text with its English and checks a correction', () => {
    const s = loadSources(root);
    expect(AREAS).toContain('careers');
    expect(fileArea('content/i18n/careers/gu-careers.json')).toEqual({ area: 'careers', lang: 'gu' });
    const w = careerWords(careers);
    const texts = careers.reduce((n, c) => n + 2 + c.tryAtHome.length, 0) + w.families.length + w.subjects.length + w.interests.length;
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s).careers;
      expect(rows).toHaveLength(texts);
      for (const r of rows) expect(englishFor(s, 'careers', r[7])).toBe(r[3]);
    }
    const rows = exportRows(root, 'hi', s).careers;
    const table = [CSV_HEADER, ...rows.map((r) => [...r])];
    const i = table.findIndex((r, n) => n > 0 && r[7] === '/careers/doctor/description');
    table[i][4] = 'डॉक्टर पता लगाते हैं कि लोग बीमार क्यों हैं और उन्हें ठीक होने में मदद करते हैं।';
    const ok = importRows(root, table, s);
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    table[i][4] = 'Doctors help.';
    expect(importRows(root, table, s).errors).toEqual([expect.stringContaining('script')]);
  });
});

describe('search by what an activity needs (D-148)', () => {
  const index = buildSearchIndex(root, src);
  const texts = (lang: string) => Object.assign({}, ...index.filter((f) => f.language === lang).map((f) => f.items)) as SearchTexts;
  const list = [...items.values()].map((i) => ({ id: i.id, title: i.title, area: i.area }));

  it('every activity with a Basic version carries its materials, in English and from the Hindi and Gujarati activity text', () => {
    const en = texts('en');
    for (const it of items.values()) {
      const m = it.versions?.basic?.materials ?? [];
      if (m.length) expect(en[it.id][3], it.id).toBe(m.join(' · '));
      else expect(en[it.id].length).toBeLessThan(4);
    }
    for (const lang of LANGS) {
      const tr = texts(lang);
      for (const area of ACTIVITY_AREAS)
        for (const [id, a] of Object.entries(read(activityChunkName(lang, area)).items as Record<string, any>)) {
          const m = a.versions?.basic?.materials;
          if (m?.length) expect(tr[id][3], `${lang} ${id}`).toBe(m.join(' · '));
        }
    }
  });

  it('finds an activity by a thing it needs and says so; a title match does not', () => {
    const en = texts('en');
    const hits = searchActivities(list, 'strainer', { en });
    const pond = hits.find((h) => h.id === 'nat-pond-dipping')!;
    expect(pond.uses).toContain('strainer');
    const byTitle = searchActivities(list, 'pond dipping', { en }).find((h) => h.id === 'nat-pond-dipping')!;
    expect(byTitle.uses).toBeUndefined();
    // A word of the title and a word of the materials together still find it.
    expect(searchActivities(list, 'pond strainer', { en }).map((h) => h.id)).toContain('nat-pond-dipping');
  });

  it('a Hindi family finds the composting activity by its first material in Hindi, shown in Hindi', () => {
    const hi = texts('hi');
    const m = read(activityChunkName('hi', 'environment')).items['env-composting'].versions.basic.materials[0] as string;
    const word = m.split(/[\s,()]+/).find((w) => /[ऀ-ॿ]{3,}/.test(w))!;
    const hit = searchActivities(list, word, { en: texts('en'), local: hi }).find((h) => h.id === 'env-composting')!;
    expect(hit).toBeDefined();
    expect(SCRIPT.hi.test(hit.title)).toBe(true);
    if (hit.uses) expect(hit.uses).toBe(hi['env-composting'][3]);
  });

  it('the search chunks stay small', () => {
    for (const f of index) expect(gzipSync(JSON.stringify(f)).length / 1024, `${f.language}-${f.group}`).toBeLessThan(40);
  });
});
