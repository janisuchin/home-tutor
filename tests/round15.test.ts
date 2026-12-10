/**
 * Round 15: step and activity cards drawn in Hindi and Gujarati from existing translations (D-134),
 * and search in the explore list (D-135).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { catalog, root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkCardTexts } from '../scripts/card-i18n';
import { CARD_LANGS, cardSource, cardTextFor, firstSentences, framingForBand } from '../src/i18n/cards';
import { loadLessonChunk } from '../src/i18n/lessons';
import { loadStepFields, loadStepTitles, setStepTitles, STEP_FIELD_CHUNKS } from '../src/i18n/steps';
import { buildSearchIndex, searchBase, SEARCH_GROUPS, SEARCH_LANGS } from '../scripts/search-index';
import { onFirstUseChunk, planPrecache, translationBases } from '../scripts/pwa-precache';
import { serviceWorkerSource } from '../scripts/sw-source';
import { normalise, searchActivities, type SearchTexts } from '../src/core/search';
import { loadSearchTexts, resetSearchTexts, searchState, searchTexts, SEARCH_GROUPS as SEARCH_GROUPS_APP, SEARCH_LANGS as SEARCH_LANGS_APP } from '../src/i18n/search';

const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { id: string; links: string[]; tags: string[] }[];
const cards = photos.filter((p) => p.id.startsWith('card-'));
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };

describe('cards in Hindi and Gujarati (D-134)', () => {
  beforeAll(async () => {
    const cat = catalog();
    for (const lang of CARD_LANGS) {
      await loadStepTitles(lang);
      // Round 16 (D-139): a step card also shows the step's key words, mistake and thing to say.
      for (const subject of STEP_FIELD_CHUNKS[lang]) await loadStepFields(lang, subject);
      const chunks = new Set(cards.flatMap((c) => cardSource(c.id, cat)?.chunks ?? []));
      for (const c of chunks) await loadLessonChunk(lang, c);
    }
  }, 60_000);

  it('there are 286 cards: 246 step cards and 40 activity cards, each with a source', () => {
    const cat = catalog();
    expect(cards).toHaveLength(286);
    const kinds = cards.map((c) => cardSource(c.id, cat)?.kind);
    expect(kinds.filter((k) => k === 'step')).toHaveLength(246);
    expect(kinds.filter((k) => k === 'activity')).toHaveLength(40);
  });

  it('every card is drawn in both languages, in both framings, from the chunks the app loads', () => {
    const cat = catalog();
    for (const lang of CARD_LANGS) {
      for (const c of cards) {
        for (const framing of ['young', 'older'] as const) {
          const card = cardTextFor(c.id, cat, lang, framing);
          expect(card, `${lang} ${c.id} ${framing}`).toBeDefined();
          expect(SCRIPT[lang].test(card!.title), `${lang} ${c.id} title`).toBe(true);
          expect(SCRIPT[lang].test(card!.idea), `${lang} ${c.id} idea`).toBe(true);
          expect(card!.ask!.options.length).toBeGreaterThan(0);
          if (card!.kind === 'step') expect(SCRIPT[lang].test(card!.see!), `${lang} ${c.id} see`).toBe(true);
          // No English sentence is left on a card: an English term glossed in brackets, a token such as
          // {cur} or a bare sum such as 2 + 1 = ? is fine, three English words in a row are not.
          // Reading and writing teach English, so their English sentences and letters are the lesson.
          if (card!.subject === 'reading' || card!.subject === 'writing') continue;
          for (const s of [card!.title, card!.idea, card!.see ?? '', card!.ask!.question]) {
            const bare = s.replace(/\([^)]*\)/g, '').replace(/\{[a-zA-Z]+\}/g, '');
            expect(/[A-Za-z]{2,}\s+[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(bare), `${lang} ${c.id}: ${s}`).toBe(false);
          }
        }
      }
    }
  });

  it('a step card uses the step title, the lesson summary, see and together, in the framing asked for', () => {
    const cat = catalog();
    const card = cardTextFor('card-mf-count-to-5', cat, 'hi', 'young')!;
    expect(card).toMatchObject({ kind: 'step', subject: 'mathematics', band: '3-5' });
    const tr = JSON.parse(readFileSync(join(root, 'content/i18n/lessons/hi-mathematics.json'), 'utf8')).items['mf-l-count-to-5'];
    const steps = JSON.parse(readFileSync(join(root, 'content/i18n/steps/hi-steps.json'), 'utf8')).steps;
    expect(card.title).toBe(steps['mf-count-to-5']);
    expect(card.idea).toBe(tr.learn.young.summary);
    expect(card.see).toBe(firstSentences(tr.learn.young.see));
    expect(card.ask).toEqual({ question: tr.learn.young.together.question, options: tr.learn.young.together.options });
    expect(cardTextFor('card-mf-count-to-5', cat, 'hi', 'older')!.idea).toBe(tr.learn.older.summary);
    // Without a learner the band picks the framing.
    expect(cardTextFor('card-mf-count-to-5', cat, 'hi')!.idea).toBe(tr.learn.young.summary);
    expect(framingForBand('9-11')).toBe('older');
  });

  it('an activity card uses the item title, hook and summary, and its first check', () => {
    const cat = catalog();
    const card = cardTextFor('card-ma-best-value-pack', cat, 'gu')!;
    const tr = JSON.parse(readFileSync(join(root, 'content/i18n/practice/gu-mathematics-1214.json'), 'utf8')).items['ma-best-value-pack'];
    expect(card).toMatchObject({ kind: 'activity', subject: 'mathematics', title: tr.title, idea: `${tr.hook.text} ${tr.summary}` });
    expect(card.ask).toEqual({ question: tr.check[0].question, options: tr.check[0].options });
  });

  it('English, other pictures and a missing part give no drawn card (the image stays)', () => {
    const cat = catalog();
    expect(cardTextFor('card-mf-count-to-5', cat, 'en')).toBeUndefined();
    expect(cardTextFor('photo-of-a-cat', cat, 'hi')).toBeUndefined();
    expect(cardTextFor('card-not-a-step-or-item', cat, 'hi')).toBeUndefined();
    setStepTitles('hi', {});
    try {
      expect(cardTextFor('card-mf-count-to-5', cat, 'hi')).toBeUndefined();
      expect(cardTextFor('card-ma-best-value-pack', cat, 'hi')).toBeDefined(); // activity cards need no step title
    } finally {
      setStepTitles('hi', undefined);
    }
  });

  it('first sentences split on . ! ? and the danda, not inside 1.5', () => {
    expect(firstSentences('Put 1.5 cups in. Stir it! Then wait? Done.')).toBe('Put 1.5 cups in. Stir it!');
    expect(firstSentences('एक। दो। तीन।')).toBe('एक। दो।');
    expect(firstSentences('No full stop here')).toBe('No full stop here');
  });

  it('the validator check passes for both languages and fails when a needed text is English', () => {
    const src = readSources(root);
    for (const lang of CARD_LANGS) {
      const done = new Set<string>();
      expect(checkCardTexts(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(286);
    }
  });
});

describe('search in the explore list (D-135)', () => {
  const src = readSources(root);
  const index = buildSearchIndex(root, src);
  const texts = (lang: string) => Object.assign({}, ...index.filter((f) => f.language === lang).map((f) => f.items)) as SearchTexts;
  const items = src.packs.flatMap((p) => p.items).map((i) => ({ id: i.id, title: i.title, area: i.area }));

  it('the index has every activity in English and every translated title in Hindi and Gujarati', () => {
    const en = texts('en');
    expect(Object.keys(en)).toHaveLength(items.length);
    for (const it of items) expect(en[it.id][0]).toBe(it.title);
    for (const lang of ['hi', 'gu']) {
      const tr = texts(lang);
      // Every source of a translated title is in the index: top titles, the catalogue chunks, every
      // LEARN IT lesson (both framings) and every practice item.
      const want = new Set<string>(Object.keys(JSON.parse(readFileSync(join(root, `content/i18n/${lang}.json`), 'utf8')).items));
      // Round 16 (D-138): and the area chunks (the tree file has no items).
      for (const dir of ['catalog', 'lessons', 'practice', 'areas'])
        for (const f of readdirSync(join(root, 'content/i18n', dir)).filter((x) => x.startsWith(`${lang}-`)))
          for (const id of Object.keys(JSON.parse(readFileSync(join(root, 'content/i18n', dir, f), 'utf8')).items ?? {})) want.add(id);
      for (const id of want) expect(tr[id], `${lang} ${id}`).toBeDefined();
      expect(Object.keys(tr).length).toBe(want.size);
      for (const [id, e] of Object.entries(tr)) expect(SCRIPT[lang].test(e[0]) || !/[A-Za-z]{3,}/.test(e[0]), `${lang} ${id}: ${e[0]}`).toBe(true);
      // A LEARN IT lesson also carries its older framing, so a teen's wording finds it too.
      expect(tr['mf-l-count-to-5'].length).toBe(3);
    }
  });

  it('each search chunk stays small (under the 60 KB chunk budget) and the app loads exactly these files', () => {
    for (const f of index) expect(gzipSync(JSON.stringify(f)).length / 1024, searchBase(f.language, f.group)).toBeLessThan(40);
    expect(SEARCH_LANGS_APP.sort()).toEqual([...SEARCH_LANGS].sort());
    expect(SEARCH_GROUPS_APP.sort()).toEqual([...SEARCH_GROUPS].sort());
    const src = readFileSync(join(root, 'src/i18n/search.ts'), 'utf8');
    for (const f of index) expect(src, searchBase(f.language, f.group)).toContain(`content-generated/search/${searchBase(f.language, f.group)}.json`);
  });

  it('Hindi and Gujarati search files are translation chunks; the English ones are left to first use', () => {
    const bases = translationBases(root);
    for (const g of SEARCH_GROUPS) {
      expect(bases.hi.has(`hi-search-${g}`)).toBe(true);
      expect(bases.gu.has(`gu-search-${g}`)).toBe(true);
    }
    const H = '0123456789abcdef0123456789abcdef';
    const js = (n: string) => `/_expo/static/js/web/${n}-${H}.js`;
    const entry = [js('index')];
    const { shell, languages, onFirstUse } = planPrecache([...entry, js('explore'), js('en-search-history'), js('hi-search-history'), js('gu-search-other')], entry, bases);
    expect(shell).toContain(js('explore'));
    expect(shell).not.toContain(js('en-search-history'));
    expect(onFirstUse).toEqual([js('en-search-history')]);
    expect(languages).toEqual({ hi: [js('hi-search-history')], gu: [js('gu-search-other')] });
    expect(onFirstUseChunk(js('hi-search-history'))).toBe(false);
  });

  it('finds by English title and summary, by Hindi title, every word, best match first', () => {
    const en = texts('en');
    const hi = texts('hi');
    const all = (q: string, local?: SearchTexts) => searchActivities(items, q, { en, local }).map((h) => h.id);
    expect(all('volcano')).toContain('gf-l-quakes-volcanoes');
    // A word only in a summary still finds the activity, after the title matches.
    const sumOnly = Object.entries(en).find(([, e]) => normalise(e[1]).includes('lighthouse') && !normalise(e[0]).includes('lighthouse'));
    if (sumOnly) expect(all('lighthouse')).toContain(sumOnly[0]);
    // Every word must match: the more words, the fewer results.
    expect(all('river map').length).toBeLessThan(all('river').length);
    // In Hindi, a Hindi word finds the activity and the hit shows the Hindi title.
    const title = hi['gf-l-quakes-volcanoes'][0];
    const word = title.split(/\s+/).find((w) => w.length >= 3)!;
    const hits = searchActivities(items, word, { en, local: hi });
    expect(hits.map((h) => h.id)).toContain('gf-l-quakes-volcanoes');
    expect(hits.find((h) => h.id === 'gf-l-quakes-volcanoes')!.title).toBe(title);
    // An English word in a Hindi family still works, and shows the Hindi title.
    expect(searchActivities(items, 'volcano', { en, local: hi }).find((h) => h.id === 'gf-l-quakes-volcanoes')!.title).toBe(title);
    // A title match ranks above a summary-only match.
    const ranked = searchActivities([{ id: 'a', title: 'Paper boats' }, { id: 'b', title: 'Rain' }], 'boats', { en: { a: ['Paper boats', 'Fold.'], b: ['Rain', 'Make boats float.'] } });
    expect(ranked.map((h) => h.id)).toEqual(['a', 'b']);
  });

  it('ignores case, punctuation and the invisible joiners; one letter finds nothing', () => {
    expect(normalise('  Rivers, LAKES & the sea! ')).toBe('rivers lakes & the sea');
    expect(normalise('क्\u200dष')).toBe('क्ष');
    expect(normalise('नदी।')).toBe('नदी');
    expect(searchActivities(items, 'a', { en: texts('en') })).toEqual([]);
    expect(searchActivities(items, '   ', { en: texts('en') })).toEqual([]);
  });

  it('works on the catalogue titles alone (offline before any search file was cached), and tokens become the family words', () => {
    const hits = searchActivities(items, 'volcano', {});
    expect(hits.length).toBeGreaterThan(0);
    const money = searchActivities([{ id: 'm', title: 'Count {curName}' }], 'rupees', { en: { m: ['Count {curName}', 'Use {cur} coins.'] } }, (s) => s.replace('{curName}', 'rupees').replace('{cur}', '₹'));
    expect(money).toEqual([{ id: 'm', title: 'Count rupees', summary: 'Use ₹ coins.', score: 5 }]);
  });

  it('the app loader keeps what loaded and reports what failed', async () => {
    resetSearchTexts();
    await loadSearchTexts('hi');
    expect(searchState('hi')).toMatchObject({ loaded: 7, failed: 0, total: 7 });
    expect(searchState('en')).toMatchObject({ loaded: 7, failed: 0 });
    expect(Object.keys(searchTexts('hi')).length).toBe(Object.keys(texts('hi')).length);
  });
});

describe('the service worker answers content offline from the precache (D-135)', () => {
  type Resp = { ok: boolean; body: string; clone(): Resp };
  const resp = (body: string): Resp => ({ ok: true, body, clone: () => resp(body) });
  function worker(online: boolean) {
    const store = new Map<string, Map<string, Resp>>();
    const key = (p: any) => (typeof p === 'string' ? p : new URL(p.url).pathname);
    const open = async (name: string) => {
      if (!store.has(name)) store.set(name, new Map());
      const m = store.get(name)!;
      return { match: async (p: any) => m.get(key(p)), put: async (p: any, r: Resp) => void m.set(key(p), r), keys: async () => [], delete: async () => true, addAll: async () => {} };
    };
    const caches = {
      open,
      keys: async () => [...store.keys()],
      match: async (p: any) => [...store.values()].map((m) => m.get(key(p))).find(Boolean),
      delete: async (n: string) => store.delete(n),
    };
    const listeners: Record<string, (e: any) => void> = {};
    const self = { addEventListener: (t: string, f: (e: any) => void) => (listeners[t] = f), skipWaiting() {}, clients: { claim() {} }, location: { origin: 'https://x' } };
    const fetch = async (r: any) => {
      if (!online) throw new TypeError('offline');
      return resp(`network ${key(r)}`);
    };
    new Function('self', 'caches', 'fetch', serviceWorkerSource('v1', ['/', '/content/catalog.json'], { hi: [] }))(self, caches, fetch);
    const get = async (path: string) => {
      let out: Promise<Resp | undefined> | undefined;
      listeners.fetch({ request: { method: 'GET', url: `https://x${path}`, mode: 'cors' }, respondWith: (p: Promise<Resp | undefined>) => (out = p) });
      return out ? await out : undefined;
    };
    return { store, get };
  }

  it('offline, the catalogue the first visit precached is answered even though it never went through the worker', async () => {
    const w = worker(false);
    w.store.set('ht-shell-v1', new Map([['/content/catalog.json', resp('precached catalogue')]]));
    expect((await w.get('/content/catalog.json'))?.body).toBe('precached catalogue');
    // A content file that was never cached anywhere still fails offline (the app shows its own message).
    expect(await w.get('/content/areas/life-skills.json')).toBeUndefined();
  });

  it('online, content is fetched and kept in the runtime cache as before; the runtime copy wins offline', async () => {
    const on = worker(true);
    expect((await on.get('/content/areas/life-skills.json'))?.body).toBe('network /content/areas/life-skills.json');
    await new Promise((r) => setTimeout(r, 0));
    expect(on.store.get('ht-runtime-v1')?.get('/content/areas/life-skills.json')?.body).toBe('network /content/areas/life-skills.json');
    const off = worker(false);
    off.store.set('ht-shell-v1', new Map([['/content/catalog.json', resp('old precache')]]));
    off.store.set('ht-runtime-v1', new Map([['/content/catalog.json', resp('fresh runtime')]]));
    expect((await off.get('/content/catalog.json'))?.body).toBe('fresh runtime');
  });
});
