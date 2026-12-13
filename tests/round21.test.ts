/**
 * Round 21: the full lesson text of the 107 geography country items (D-158) and of the 19 other core
 * items that had only their titles (D-159) in Hindi and Gujarati, so every core item has its lesson
 * text in both languages; and the background save of a language keeping only the family's countries'
 * lessons (D-160).
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { activitySkeleton } from '../scripts/activity-i18n';
import {
  CATALOG_LESSON_PREFIX,
  CATALOG_LESSON_SUBJECTS,
  CORE_LESSON_KEY,
  catalogLessonChunkName,
  catalogLessonIds,
  catalogLessonItems,
  checkCatalogLessonChunks,
  coreLessonIds,
} from '../scripts/catalog-lessons-i18n';
import { catalogIds, numbersIn } from '../scripts/catalog-i18n';
import { englishFor, exportRows, fileArea, leaves, loadSources } from '../scripts/i18n-review';
import { languageSaveRanks, translationBases } from '../scripts/pwa-precache';
import { serviceWorkerSource } from '../scripts/sw-source';
import { coreSubjectOf } from '../src/core/subjects';
import { familyCountries } from '../src/core/places';
import {
  CATALOG_LESSON_COUNTRIES as APP_COUNTRIES,
  CATALOG_LESSON_SUBJECTS as APP_SUBJECTS,
  CORE_LESSON_IDS,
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
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const GEO: Record<string, number> = { ae: 17, gb: 23, in: 17, pk: 24, us: 26 };

describe('the lesson text of the geography country items (D-158)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) for (const cc of APP_COUNTRIES) await loadLessonChunk(lang, `catalog-geography-${cc}`);
  });

  it('107 geography items in five country chunks: the 89 catalogue items first, then 18 with a top title', () => {
    expect([...APP_SUBJECTS]).toEqual(CATALOG_LESSON_SUBJECTS);
    expect(CATALOG_LESSON_PREFIX).toEqual({ history: 'hi', geography: 'ge' });
    const ids = catalogLessonIds(root, src).get('geography')!;
    const cat = catalogIds(root, src).get('geography')!;
    expect(cat).toHaveLength(89);
    expect(ids.slice(0, 89)).toEqual(cat);
    const { chunks, problems } = catalogLessonItems(root, src);
    expect(problems).toEqual([]);
    const geo = Object.fromEntries([...chunks].filter(([k]) => k.startsWith('geography-')).map(([k, v]) => [k.slice(10), v.length]));
    expect(geo).toEqual(GEO);
    expect(Object.values(geo).reduce((a, b) => a + b, 0)).toBe(107);
    // The one geography item without a country is in the core chunk, not a country chunk.
    expect(ids).toContain('ac-world-map-compass');
    expect(chunks.get(CORE_LESSON_KEY)!.map((i) => i.id)).toContain('ac-world-map-compass');
    for (const [k, list] of chunks) if (k.startsWith('geography-')) for (const it of list) expect(it.id.startsWith(`ge-${k.slice(10)}-`), it.id).toBe(true);
  });

  it('each chunk is small and a translation chunk (never precached), saved with the practice items', () => {
    const bases = translationBases(root);
    const ranks = languageSaveRanks(root);
    for (const lang of LANGS)
      for (const cc of APP_COUNTRIES) {
        const f = catalogLessonChunkName(lang, 'geography', cc);
        expect(gzipSync(readFileSync(join(root, f))).length / 1024, f).toBeLessThan(30);
        expect(bases[lang].has(`${lang}-geography-${cc}`)).toBe(true);
        expect(ranks.get(`${lang}-geography-${cc}`)).toBe(3);
        expect(Object.keys(read(f).items)).toHaveLength(GEO[cc]);
      }
  });

  it('the item page loads the country chunk from the subject and the id prefix', () => {
    expect(catalogLessonChunkFor(items.get('ge-ae-coasts-khors-wadis')!)).toEqual(['catalog-geography-ae']);
    expect(catalogLessonChunkFor(items.get('hi-ae-al-ain-falaj')!)).toEqual(['catalog-history-ae']);
    const pk = [...items.values()].find((i) => i.id.startsWith('ge-pk-') && coreSubjectOf(i) === 'geography')!;
    expect(catalogLessonChunkFor(pk)).toEqual(['catalog-geography-pk']);
    // The prefix must match the subject; an unknown country or a LEARN IT lesson loads nothing.
    expect(catalogLessonChunkFor({ id: 'ge-in-made-up', subject: 'history' })).toEqual([]);
    expect(catalogLessonChunkFor({ id: 'hi-in-made-up', subject: 'geography' })).toEqual([]);
    expect(catalogLessonChunkFor({ id: 'ge-zz-made-up', subject: 'geography' })).toEqual([]);
    const learnIt = [...items.values()].find((i) => i.learn && coreSubjectOf(i) === 'geography')!;
    expect(catalogLessonChunkFor(learnIt)).toEqual([]);
  });

  it('the Hindi and Gujarati text is laid over the English item; answers, ratings and sources never change', () => {
    const coasts = items.get('ge-ae-coasts-khors-wadis')!;
    for (const lang of LANGS) {
      const tr = read(catalogLessonChunkName(lang, 'geography', 'ae')).items[coasts.id];
      const t = lessonText(coasts, lang);
      expect(t.steps).toEqual(tr.steps);
      expect(t.hook!.text).toBe(tr.hook.text);
      expect(t.adultNote).toBe(tr.adultNote);
      t.check!.forEach((q, i) => {
        expect(q.answer).toBe(coasts.check![i].answer);
        expect(q.options).toEqual(tr.check[i].options);
      });
      expect(t.safety?.rating).toBe(coasts.safety?.rating);
      expect(t.sources).toEqual(coasts.sources);
      expect(t.title).toBe(coasts.title); // the title comes from the catalogue chunk (D-131)
      expect(SCRIPT[lang].test(t.steps[0])).toBe(true);
      expect(lessonLanguage(coasts, lang) === 'translated' || lessonLanguage(coasts, lang) === 'loading').toBe(true);
    }
    expect(lessonText(coasts, 'en')).toBe(coasts);
  });
});

describe('the lesson text of the 19 other core items (D-159)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) await loadLessonChunk(lang, 'catalog-core');
  });

  it('the app lists exactly the items the checker works out: science 9, writing 3, maths 2, reading 2, money 2, one world map', () => {
    const ids = coreLessonIds(root, src);
    expect([...CORE_LESSON_IDS]).toEqual(ids);
    const by: Record<string, number> = {};
    for (const id of ids) {
      const i = items.get(id)!;
      const s = coreSubjectOf(i) ?? i.subject;
      by[s] = (by[s] ?? 0) + 1;
    }
    expect(by).toEqual({ science: 9, writing: 3, mathematics: 2, reading: 2, economics: 2, geography: 1 });
    for (const id of ids) expect(catalogLessonChunkFor(items.get(id)!), id).toEqual(['catalog-core']);
  });

  it('one small chunk per language, never precached, saved with the practice items', () => {
    const bases = translationBases(root);
    const ranks = languageSaveRanks(root);
    for (const lang of LANGS) {
      const f = catalogLessonChunkName(lang, 'core');
      expect(f).toBe(`content/i18n/catalog-lessons/${lang}-core.json`);
      expect(gzipSync(readFileSync(join(root, f))).length / 1024, f).toBeLessThan(30);
      expect(bases[lang].has(`${lang}-core`)).toBe(true);
      expect(ranks.get(`${lang}-core`)).toBe(3);
      expect(Object.keys(read(f).items)).toEqual([...CORE_LESSON_IDS]);
    }
  });

  it('the household electricity lesson keeps its safety lines and answers in both languages', () => {
    const el = items.get('ac-household-electricity')!;
    for (const lang of LANGS) {
      const tr = read(catalogLessonChunkName(lang, 'core')).items[el.id];
      const t = lessonText(el, lang);
      expect(t.steps).toEqual(tr.steps);
      if (el.safety?.notes) expect(t.safety!.notes).toBe(tr.safety.notes);
      if (el.adultNote) expect(t.adultNote).toBe(tr.adultNote);
      (t.check ?? []).forEach((q, i) => expect(q.answer).toBe(el.check![i].answer));
      expect(SCRIPT[lang].test(t.steps.join(' '))).toBe(true);
    }
  });

  it('every core item now has its lesson text in both languages: only health and first aid stay English', () => {
    const topLessons = read('content/i18n/hi-lessons.json').items;
    const ladder = new Set<string>();
    for (const l of src.ladders) for (const s of l.steps) for (const id of [...(s.lessons ?? []), ...(s.practice ?? [])]) ladder.add(id);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkCatalogLessonChunks(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(116 + 107 + 19);
      for (const i of items.values()) {
        if (i.area !== 'core-academics' || i.learn) continue;
        expect(done.has(i.id) || ladder.has(i.id) || i.id in topLessons, `${lang} ${i.id}`).toBe(true);
      }
    }
  });
});

describe('the new chunks keep every number and are checked', () => {
  it('every number, date, distance and height of every text is kept, in the same order', () => {
    const { chunks } = catalogLessonItems(root, src);
    for (const lang of LANGS)
      for (const [key, list] of chunks) {
        if (key.startsWith('history-')) continue; // round 20's own test
        const [subject, cc] = key.split('-');
        const file = read(catalogLessonChunkName(lang, subject, cc));
        for (const it of list) {
          const tr = new Map(leaves(file.items[it.id]));
          for (const [ptr, text] of leaves(activitySkeleton(it))) expect(numbersIn(tr.get(ptr) ?? '').join(' '), `${lang} ${it.id} ${ptr}`).toBe(numbersIn(text).join(' '));
        }
      }
  });

  it('the checker refuses English, a lost number, a missing item, an item of another chunk and a wrong language', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-catalog-lessons-21-'));
    try {
      const run = (key: string, base: string, mutate: (d: any) => void) => {
        const d = JSON.parse(JSON.stringify(read(base)));
        mutate(d);
        const f = join(dir, `${key}.json`);
        writeFileSync(f, JSON.stringify(d));
        return checkCatalogLessonChunks(root, 'gu', new Set(), src, { key, file: f });
      };
      const geo = catalogLessonChunkName('gu', 'geography', 'us');
      const withNumber = Object.keys(read(geo).items).find((id) => numbersIn(items.get(id)!.steps.join(' ')).length)!;
      const step = items.get(withNumber)!.steps.findIndex((s) => numbersIn(s).length);
      expect(run('geography-us', geo, () => {})).toEqual([]);
      expect(run('geography-us', geo, (d) => (d.items[withNumber].steps[0] = items.get(withNumber)!.steps[0])).join()).toMatch(/not translated/);
      expect(run('geography-us', geo, (d) => (d.items[withNumber].steps[step] = d.items[withNumber].steps[step].replace(/\d+/, '7777'))).join()).toMatch(/numbers/);
      expect(run('geography-us', geo, (d) => delete d.items[withNumber]).join()).toMatch(new RegExp(`${withNumber} has no translation`));
      expect(run('geography-us', geo, (d) => (d.items['ge-ae-coasts-khors-wadis'] = d.items[withNumber])).join()).toMatch(/not a geography catalogue item of US/);
      expect(run('geography-us', geo, (d) => (d.language = 'hi')).join()).toMatch(/language must be gu/);
      const core = catalogLessonChunkName('gu', 'core');
      expect(run('core', core, () => {})).toEqual([]);
      expect(run('core', core, (d) => (d.items['ge-ae-coasts-khors-wadis'] = d.items['ac-shape-hunt'])).join()).toMatch(/not a core item without a country/);
      expect(run('core', core, (d) => d.items['ac-household-electricity'].steps.pop()).join()).toMatch(/needs \d+ entries/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('the review export has every new text in the country-lessons file with its English', () => {
    const s = loadSources(root);
    expect(fileArea('content/i18n/catalog-lessons/gu-geography-pk.json')).toEqual({ area: 'country-lessons', lang: 'gu' });
    expect(fileArea('content/i18n/catalog-lessons/hi-core.json')).toEqual({ area: 'country-lessons', lang: 'hi' });
    expect(fileArea('content/i18n/catalog-lessons/core.json')).toBeUndefined();
    const { chunks } = catalogLessonItems(root, src);
    const texts = [...chunks.values()].flat().reduce((n, it) => n + leaves(activitySkeleton(it)).length, 0);
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s)['country-lessons'];
      expect(rows).toHaveLength(texts);
      const core = rows.filter((r) => r[6].endsWith(`${lang}-core.json`));
      expect(core.length).toBeGreaterThan(400);
      for (const r of rows) expect(englishFor(s, 'country-lessons', r[7])).toBe(r[3]);
    }
  });

  it('a lesson without any translation still says later; the geography and core items say translated', async () => {
    const madeUp = { id: 'ac-made-up', subject: 'science', area: 'core-academics', ageBands: ['9-11'] as const };
    await loadLessonTexts('gu');
    for (const c of practiceChunkFor(madeUp)) await loadLessonChunk('gu', c);
    expect(lessonLanguage(madeUp, 'gu')).toBe('later');
    const geo = items.get('ge-in-monsoon-map') ?? [...items.values()].find((i) => i.id.startsWith('ge-in-') && !i.learn)!;
    for (const c of [...practiceChunkFor(geo), ...catalogLessonChunkFor(geo)]) await loadLessonChunk('gu', c);
    expect(lessonLanguage(geo, 'gu')).toBe('translated');
    const shape = items.get('ac-shape-hunt')!;
    for (const c of practiceChunkFor(shape)) await loadLessonChunk('gu', c);
    await loadLessonChunk('gu', 'catalog-core');
    expect(lessonLanguage(shape, 'gu')).toBe('translated');
  });
});

// ---------------- D-160: the language save keeps the family's countries ----------------

type Resp = { ok: boolean; body: string };
function runWorker(languages: Record<string, string[]>, fetchImpl: (path: string) => Promise<Resp>) {
  const listeners: Record<string, (e: any) => void> = {};
  const store = new Map<string, Map<string, Resp>>();
  const key = (p: any) => (typeof p === 'string' ? p : new URL(p.url).pathname);
  const caches = {
    open: async (name: string) => {
      if (!store.has(name)) store.set(name, new Map());
      const m = store.get(name)!;
      return {
        match: async (p: any) => m.get(key(p)),
        put: async (p: any, r: Resp) => void m.set(key(p), r),
        keys: async () => [...m.keys()].map((k) => ({ url: `https://x${k}` })),
        delete: async (r: any) => m.delete(key(r)),
        addAll: async () => {},
      };
    },
    keys: async () => [...store.keys()],
    match: async () => undefined,
    delete: async (n: string) => store.delete(n),
  };
  const self = { addEventListener: (t: string, f: (e: any) => void) => (listeners[t] = f), skipWaiting() {}, clients: { claim() {} }, location: { origin: 'https://x' } };
  const fetched: string[] = [];
  const fetch = (p: string) => {
    fetched.push(p);
    return fetchImpl(p);
  };
  new Function('self', 'caches', 'fetch', serviceWorkerSource('abc', ['/'], languages))(self, caches, fetch);
  const post = async (data: unknown) => {
    const replies: any[] = [];
    const waits: Promise<unknown>[] = [];
    listeners.message({ data, ports: [{ postMessage: (m: unknown) => replies.push(m) }], waitUntil: (p: Promise<unknown>) => waits.push(p) });
    await Promise.all(waits);
    return replies;
  };
  return { post, fetched };
}
const H = '0123456789abcdef0123456789abcdef';
const js = (n: string) => `/_expo/static/js/web/${n}-${H}.js`;
const HI = [js('hi'), js('hi-steps'), js('hi-history-in'), js('hi-history-pk'), js('hi-history-us'), js('hi-geography-in'), js('hi-geography-ae'), js('hi-core'), js('hi-history-911'), js('hi-books')];
const ok = async (p: string): Promise<Resp> => ({ ok: true, body: p });

describe('the language save keeps only the family countries (D-160)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('the family countries: home and heritage of the family and of every child, lower case', () => {
    expect(familyCountries(undefined, [])).toEqual([]);
    expect(familyCountries({ country: 'IN' }, [{ country: 'GB' }])).toEqual(['in']);
    expect(familyCountries({ country: 'IN', heritageCountry: 'PK' }, [])).toEqual(['in', 'pk']);
    // A family with no country of its own: each child's own country counts; deleted children do not.
    expect(familyCountries({ country: 'OTHER', heritageCountry: 'AE' }, [{ country: 'US' }, { country: 'GB', deleted: true }, { country: 'OTHER' }])).toEqual(['ae', 'us']);
  });

  it('with countries, the worker saves and counts only those country lessons; without, every chunk', async () => {
    const w = runWorker({ hi: HI }, ok);
    expect((await w.post({ type: 'language-status', lang: 'hi', countries: ['in'] }))[0]).toMatchObject({ saved: 0, total: 7 });
    const [done] = await w.post({ type: 'cache-language', lang: 'hi', countries: ['in'] });
    expect(done).toMatchObject({ saved: 7, total: 7, ok: true });
    expect(w.fetched).toEqual([js('hi'), js('hi-steps'), js('hi-history-in'), js('hi-geography-in'), js('hi-core'), js('hi-history-911'), js('hi-books')]);
    // The heritage country added later: only its lessons are fetched.
    const [more] = await w.post({ type: 'cache-language', lang: 'hi', countries: ['in', 'pk'] });
    expect(more).toMatchObject({ saved: 8, total: 8, ok: true });
    expect(w.fetched.slice(7)).toEqual([js('hi-history-pk')]);
    // No list (review edition, no family yet): every chunk.
    expect((await w.post({ type: 'language-status', lang: 'hi' }))[0]).toMatchObject({ saved: 8, total: 10 });
    expect((await w.post({ type: 'cache-language', lang: 'hi' }))[0]).toMatchObject({ saved: 10, total: 10, ok: true });
    // A list that is not a list of strings counts as none.
    expect((await w.post({ type: 'language-status', lang: 'hi', countries: 'in' }))[0]).toMatchObject({ total: 10 });
  });

  it('a new list while a save runs wins, and its countries are saved in the same run', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const w = runWorker({ hi: HI }, async (p) => {
      await gate;
      return ok(p);
    });
    const first = w.post({ type: 'cache-language', lang: 'hi' });
    const second = w.post({ type: 'cache-language', lang: 'hi', countries: ['us'] });
    release();
    const [[a], [b]] = await Promise.all([first, second]);
    expect(a.ok && b.ok).toBe(true);
    expect(b).toMatchObject({ saved: 6, total: 6 });
    // The first chunk was already on its way when the list arrived; no other country's lessons after it.
    expect(w.fetched.filter((p) => /-(history|geography)-(in|pk|ae)-/.test(p))).toEqual([]);
    expect(w.fetched).toContain(js('hi-history-us'));
  });

  it('the page sends the family countries with the background save and with Family settings', async () => {
    const posted: any[] = [];
    vi.stubGlobal('navigator', {
      serviceWorker: {
        ready: Promise.resolve({
          active: {
            postMessage: (m: any, ports?: MessagePort[]) => {
              posted.push(m);
              ports?.[0]?.postMessage({ type: 'language-status', lang: m.lang, saved: 1, total: 2, saving: false });
            },
          },
        }),
      },
    });
    const { setLanguage, setLanguageCountries, languageCountries } = await import('../src/i18n');
    const { languageStatus } = await import('../src/data/language-offline');
    await setLanguage('hi');
    await new Promise((r) => setTimeout(r, 0));
    expect(posted.at(-1)).toEqual({ type: 'cache-language', lang: 'hi' });
    setLanguageCountries(['PK', 'IN', 'in']);
    await new Promise((r) => setTimeout(r, 0));
    expect(languageCountries()).toEqual(['in', 'pk']);
    expect(posted.at(-1)).toEqual({ type: 'cache-language', lang: 'hi', countries: ['in', 'pk'] });
    // The same list again asks nothing new.
    const n = posted.length;
    setLanguageCountries(['in', 'pk']);
    await new Promise((r) => setTimeout(r, 0));
    expect(posted).toHaveLength(n);
    expect(await languageStatus('hi')).toMatchObject({ saved: 1, total: 2 });
    expect(posted.at(-1)).toEqual({ type: 'language-status', lang: 'hi', countries: ['in', 'pk'] });
    setLanguageCountries(undefined);
    await new Promise((r) => setTimeout(r, 0));
    expect(posted.at(-1)).toEqual({ type: 'cache-language', lang: 'hi' });
    await setLanguage('en');
  });
});
