/**
 * Round 16: titles and summaries of the items outside the core subjects and the skill tree names in
 * Hindi and Gujarati (D-138); the key words, mistakes and things to say of every ladder step, on the
 * drawn step card and in the adult's ladder view (D-139); both in the review workflow. The New marks
 * on tutor notes (D-137) are in tests/round16-new-notes.test.ts.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { catalog, root } from './helpers';
import { readSources } from '../scripts/content-source';
import { areaChunkName, areaIds, checkAreaChunks, checkAreaData, checkTreeChunk, treeChunkName, treeTexts } from '../scripts/area-i18n';
import { checkStepFieldChunks, stepFieldsChunkName, STEP_FIELD_SUBJECTS } from '../scripts/step-fields-i18n';
import { numbersIn } from '../scripts/catalog-i18n';
import { CSV_HEADER, englishFor, exportRows, fileArea, importRows, loadSources } from '../scripts/i18n-review';
import { buildSearchIndex } from '../scripts/search-index';
import { translationBases } from '../scripts/pwa-precache';
import { AREA_CHUNKS, itemText, loadAreaTexts } from '../src/i18n/items';
import { loadTreeNames, nodeTitle, treeTitle } from '../src/i18n/trees';
import { loadStepFields, setStepFields, stepFields, STEP_FIELD_CHUNKS, translatedStepFields } from '../src/i18n/steps';
import { cardFields, cardTextFor } from '../src/i18n/cards';

const src = readSources(root);
const LANGS = ['hi', 'gu'] as const;
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));

describe('titles outside the core subjects and skill tree names (D-138)', () => {
  const ids = areaIds(root, src);

  it('375 items in 17 areas need a title; every one is translated in both languages and passes the checks', () => {
    expect(ids.size).toBe(17);
    expect([...ids.values()].reduce((a, l) => a + l.length, 0)).toBe(375);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkAreaChunks(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(375);
    }
  });

  it('every skill tree and node has a name in both languages', () => {
    const trees = treeTexts(src);
    const nodes = [...trees.values()].reduce((a, t) => a + t.nodes.size, 0);
    expect(trees.size).toBe(46);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkTreeChunk(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(trees.size + nodes);
    }
  });

  it('the checker refuses an English title, a lost number, a missing item and an id that does not belong', () => {
    const lang = 'hi';
    const [area, list] = [...ids].find(([, l]) => l.some((id) => numbersIn(items.get(id)!.summary ?? '').length))!;
    const withNum = list.find((id) => numbersIn(items.get(id)!.summary ?? '').length)!;
    const name = areaChunkName(lang, area);
    const data = read(name);
    // The same checks as the validator, on an in-memory copy (the files on disk are not touched).
    const errs = (mut: (d: any) => void) => {
      const copy = JSON.parse(JSON.stringify(data));
      mut(copy);
      return checkAreaData(name, lang, area, list, copy, items);
    };
    expect(errs(() => {})).toEqual([]);
    expect(errs((d) => (d.items[list[0]].title = items.get(list[0])!.title))).toEqual([expect.stringContaining(`${list[0]}.title is not in the script`)]);
    expect(errs((d) => (d.items[withNum].summary = d.items[withNum].summary.replace(/\d+/, '99999')))).toEqual([expect.stringContaining(`${withNum}.summary must keep the numbers`)]);
    expect(errs((d) => delete d.items[list[0]])).toEqual([expect.stringContaining(`${list[0]} has no translation`)]);
    expect(errs((d) => (d.items['not-an-item'] = { title: 'शीर्षक', summary: 'सार' }))).toEqual([expect.stringContaining('not-an-item does not belong')]);
  });

  it('the app loads exactly one chunk per language and area, each small, never in the precache', () => {
    const bases = translationBases(root);
    for (const lang of LANGS) {
      expect([...AREA_CHUNKS[lang]].sort()).toEqual([...ids.keys()].sort());
      const files = readdirSync(join(root, 'content/i18n/areas')).filter((f) => f.startsWith(`${lang}-area-`));
      expect(files.sort()).toEqual([...ids.keys()].map((a) => `${lang}-area-${a}.json`).sort());
      for (const a of ids.keys()) {
        const raw = readFileSync(join(root, areaChunkName(lang, a)));
        expect(gzipSync(raw).length / 1024, a).toBeLessThan(20);
        expect(bases[lang].has(`${lang}-area-${a}`)).toBe(true);
      }
      expect(bases[lang].has(`${lang}-trees`)).toBe(true);
      expect(existsSync(join(root, treeChunkName(lang)))).toBe(true);
      const src = readFileSync(join(root, 'src/i18n/items.ts'), 'utf8');
      for (const a of ids.keys()) expect(src).toContain(`content/i18n/areas/${lang}-area-${a}.json`);
    }
  });

  it('a list shows the Hindi title of a life-skill item once its area chunk loaded; Gujarati stays English until then', async () => {
    const id = ids.get('life-skills')![0];
    const en = items.get(id)!;
    const meta = { id, title: en.title, summary: en.summary, subject: en.subject, area: en.area, ageBands: en.ageBands };
    expect(itemText(meta, 'gu').title).toBe(en.title);
    await loadAreaTexts('hi', 'life-skills');
    const hi = read(areaChunkName('hi', 'life-skills')).items[id];
    expect(itemText(meta, 'hi')).toMatchObject({ title: hi.title, summary: hi.summary });
    // A core item is never looked up in an area chunk.
    const core = src.packs.find((p) => p.area === 'core-academics')!.items.find((i) => i.subject === 'mathematics')!;
    expect(itemText({ id: core.id, title: core.title, summary: core.summary, subject: core.subject, area: core.area }, 'hi').title).not.toBe(hi.title);
  });

  it('tree and node names come from the tree chunk, English when it is not loaded', async () => {
    const t = src.packs.find((p) => p.area === 'life-skills')!.skillTrees[0];
    expect(treeTitle(t, 'gu')).toBe(t.title);
    const names = (await loadTreeNames('gu'))!;
    expect(treeTitle(t, 'gu')).toBe(names[t.id].title);
    expect(nodeTitle(t.id, t.nodes[0], 'gu')).toBe(names[t.id].nodes[t.nodes[0].id]);
    expect(nodeTitle(t.id, { id: 'no-such-node', title: 'Fallback' }, 'gu')).toBe('Fallback');
  });

  it('the Hindi and Gujarati search index covers them', () => {
    const index = buildSearchIndex(root, src);
    for (const lang of LANGS) {
      const other = index.find((f) => f.language === lang && f.group === 'other')!.items;
      for (const list of ids.values()) for (const id of list) expect(other[id], `${lang} ${id}`).toBeDefined();
      const id = ids.get('health')![0];
      expect(other[id][0]).toBe(read(areaChunkName(lang, 'health')).items[id].title);
    }
  });

  it('health titles are translated, and every health item keeps its awaiting-review status', () => {
    for (const id of ids.get('health')!) expect(items.get(id)!.reviewStatus, id).toBe('awaiting-medical-review');
    for (const lang of LANGS) {
      const ui = read(`src/i18n/locales/${lang}.json`)['item.awaitingReview'];
      expect(SCRIPT[lang].test(ui)).toBe(true);
    }
  });
});

describe('key words, mistakes and things to say of every step (D-139)', () => {
  const steps = new Map(src.ladders.flatMap((l) => l.steps.map((s) => [s.id, { s, subject: l.subject }] as const)));

  beforeAll(async () => {
    for (const lang of LANGS) for (const subject of STEP_FIELD_CHUNKS[lang]) await loadStepFields(lang, subject);
  });

  it('all 305 steps are translated in both languages and pass the checks (lists, script, tokens, numbers in order)', () => {
    expect(steps.size).toBe(305);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkStepFieldChunks(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(305);
    }
  });

  it('the app loads one chunk per language and subject, each small and never precached', () => {
    const bases = translationBases(root);
    for (const lang of LANGS) {
      expect([...STEP_FIELD_CHUNKS[lang]].sort()).toEqual([...STEP_FIELD_SUBJECTS].sort());
      for (const subject of STEP_FIELD_SUBJECTS) {
        const raw = readFileSync(join(root, stepFieldsChunkName(lang, subject)));
        expect(gzipSync(raw).length / 1024, `${lang} ${subject}`).toBeLessThan(40);
        expect(bases[lang].has(`${lang}-step-fields-${subject}`)).toBe(true);
      }
    }
  });

  it('every number of every maths text is kept, in the same order', () => {
    for (const lang of LANGS) {
      const chunk = read(stepFieldsChunkName(lang, 'mathematics')).steps as Record<string, Record<string, string[]>>;
      for (const [id, f] of Object.entries(chunk)) {
        const en = steps.get(id)!.s;
        for (const k of ['words', 'mistakes', 'say'] as const) en[k].forEach((x, i) => expect(numbersIn(f[k][i]).join(' '), `${lang} ${id} ${k}[${i}]`).toBe(numbersIn(x).join(' ')));
      }
    }
  });

  it('the adult view gets the translated lists, the same length as the English; English where the chunk is not loaded', () => {
    const { s, subject } = steps.get('mf-what-is-a-number')!;
    const hi = stepFields(s, subject, 'hi');
    expect(hi.words).toHaveLength(s.words.length);
    expect(hi.say[0]).toBe(read(stepFieldsChunkName('hi', subject)).steps[s.id].say[0]);
    expect(SCRIPT.hi.test(hi.mistakes[0])).toBe(true);
    expect(stepFields(s, subject, 'en')).toEqual({ words: s.words, mistakes: s.mistakes, say: s.say });
    setStepFields('gu', subject, undefined);
    try {
      expect(stepFields(s, subject, 'gu').say).toEqual(s.say);
      expect(translatedStepFields(s.id, subject, 'gu')).toBeUndefined();
    } finally {
      setStepFields('gu', subject, read(stepFieldsChunkName('gu', subject)).steps);
    }
  });

  it('the drawn card picks the same entries as the English card picture (first 10 words, first mistake and say line without a token)', () => {
    for (const { s, subject } of steps.values()) {
      for (const lang of LANGS) {
        const tr = translatedStepFields(s.id, subject, lang)!;
        const picked = cardFields(tr);
        const en = cardFields(s);
        expect(picked.words).toHaveLength(en.words.length);
        expect(tr.mistakes.indexOf(picked.mistake)).toBe(s.mistakes.indexOf(en.mistake));
        expect(tr.say.indexOf(picked.say)).toBe(s.say.indexOf(en.say));
      }
    }
  });

  it('a step card carries them; without the chunk the card falls back to the English picture', async () => {
    const cat = catalog();
    const { loadLessonChunk } = await import('../src/i18n/lessons');
    const { loadStepTitles } = await import('../src/i18n/steps');
    const { cardSource } = await import('../src/i18n/cards');
    await loadStepTitles('hi');
    for (const c of cardSource('card-mf-count-to-5', cat)!.chunks) await loadLessonChunk('hi', c);
    const card = cardTextFor('card-mf-count-to-5', cat, 'hi', 'young')!;
    const f = read(stepFieldsChunkName('hi', 'mathematics')).steps['mf-count-to-5'];
    expect(card.words).toEqual(f.words.slice(0, 10));
    expect(f.mistakes).toContain(card.mistake);
    expect(f.say).toContain(card.say);
    setStepFields('hi', 'mathematics', undefined);
    try {
      expect(cardTextFor('card-mf-count-to-5', cat, 'hi', 'young')).toBeUndefined();
    } finally {
      setStepFields('hi', 'mathematics', f && read(stepFieldsChunkName('hi', 'mathematics')).steps);
    }
  });
});

describe('the review workflow covers the new texts', () => {
  const s = loadSources(root);
  it('knows the new files', () => {
    expect(fileArea('content/i18n/areas/hi-area-life-skills.json')).toEqual({ area: 'titles', lang: 'hi' });
    expect(fileArea('content/i18n/areas/gu-trees.json')).toEqual({ area: 'titles', lang: 'gu' });
    expect(fileArea('content/i18n/steps/gu-step-fields-history.json')).toEqual({ area: 'steps', lang: 'gu' });
    expect(fileArea('content/i18n/areas/hi-area-../../books.json')).toBeUndefined();
  });

  for (const lang of LANGS) {
    it(`${lang}: exports every area title, tree name and step field with its English`, () => {
      const out = exportRows(root, lang, s);
      const area = out.titles.filter((r) => r[6].includes('/areas/') && r[6].includes('-area-'));
      const trees = out.titles.filter((r) => r[6].endsWith('-trees.json'));
      const fields = out.steps.filter((r) => r[6].includes('-step-fields-'));
      expect(area.length).toBe([...areaIds(root, src).values()].flat().reduce((a, id) => a + 1 + (items.get(id)!.summary !== undefined ? 1 : 0), 0));
      expect(trees.length).toBe([...treeTexts(src).values()].reduce((a, t) => a + 1 + t.nodes.size, 0));
      expect(fields.length).toBe(src.ladders.flatMap((l) => l.steps).reduce((a, st) => a + st.words.length + st.mistakes.length + st.say.length, 0));
      for (const r of [...area.slice(0, 50), ...trees.slice(0, 50), ...fields.slice(0, 200)]) expect(englishFor(s, r[0] as 'titles' | 'steps', r[7])).toBe(r[3]);
      expect(fields[0][2]).toMatch(/^(words|mistakes|say) \d+$/);
    });
  }

  it('a corrected step field is applied in memory; a lost number or an English text is refused', () => {
    const t = [CSV_HEADER, ...exportRows(root, 'hi', s).steps.filter((r) => r[6].includes('-step-fields-'))];
    const i = t.findIndex((r, k) => k > 0 && r[7].includes('/say/') && !/\d/.test(r[3]) && !/\{/.test(r[3]));
    const n = t.findIndex((r, k) => k > 0 && /\d/.test(r[3]) && /[a-z]{3}/i.test(r[3]) && !/\{/.test(r[3]));
    const fix = (k: number, v: string) => {
      const x = t.map((r) => [...r]);
      x[k][4] = v;
      return importRows(root, x, s);
    };
    const ok = fix(i, 'समीक्षक का सुधारा हुआ वाक्य।');
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    expect(fix(i, 'still English').errors).toEqual([expect.stringContaining('script')]);
    expect(fix(n, t[n][4].replace(/\d+/, '999')).errors).toEqual([expect.stringContaining('numbers')]);
  });
});
