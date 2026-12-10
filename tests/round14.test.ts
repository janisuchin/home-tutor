/**
 * Round 14: the service worker reports and saves a language for offline use (D-130), the page asks
 * it (src/data/language-offline.ts), and the other core items' titles in Hindi and Gujarati reach
 * the lists and the review workflow (D-131). Tutor session notes are in tests/tutor-notes.test.ts.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serviceWorkerSource } from '../scripts/sw-source';
import { translationBases } from '../scripts/pwa-precache';
import { catalogChunkName, catalogIds, CATALOG_LANGS, numbersIn } from '../scripts/catalog-i18n';
import { CSV_HEADER, englishFor, exportRows, fileArea, importRows, loadSources, translationFiles } from '../scripts/i18n-review';
import { readSources } from '../scripts/content-source';
import { fullySaved, languageStatus, saveLanguageNow } from '../src/data/language-offline';
import { CATALOG_CHUNK_SUBJECTS, itemText, loadCatalogTexts } from '../src/i18n/items';
import { loadLessonChunk, practiceChunkFor } from '../src/i18n/lessons';
import { catalog, root } from './helpers';

// ---------------- the service worker (D-130) ----------------

type Resp = { ok: boolean; body: string };
/** Runs the generated worker against an in-memory Cache Storage and a fake fetch. */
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
  let fetches = 0;
  const fetch = (p: string) => {
    fetches++;
    return fetchImpl(p);
  };
  new Function('self', 'caches', 'fetch', serviceWorkerSource('abc', ['/'], languages))(self, caches, fetch);
  /** Posts a message (with a reply port unless `noPort`) and waits for the worker to finish it. */
  const post = async (data: unknown, noPort = false) => {
    const replies: any[] = [];
    const waits: Promise<unknown>[] = [];
    listeners.message({ data, ports: noPort ? [] : [{ postMessage: (m: unknown) => replies.push(m) }], waitUntil: (p: Promise<unknown>) => waits.push(p) });
    await Promise.all(waits);
    return replies;
  };
  return { post, store, fetches: () => fetches };
}
const HI = ['/_expo/static/js/web/hi-a-0.js', '/_expo/static/js/web/hi-b-0.js', '/_expo/static/js/web/hi-c-0.js'];
const ok = async (p: string): Promise<Resp> => ({ ok: true, body: p });

describe('the service worker reports and saves a language (D-130)', () => {
  it('answers how much of a language is saved', async () => {
    const w = runWorker({ hi: HI, gu: [] }, ok);
    expect(await w.post({ type: 'language-status', lang: 'hi' })).toEqual([{ type: 'language-status', lang: 'hi', saved: 0, total: 3, saving: false }]);
    expect(await w.post({ type: 'language-status', lang: 'xx' })).toEqual([{ type: 'language-status', lang: 'xx', saved: 0, total: 0, saving: false }]);
  });

  it('Save now fetches every missing chunk and answers when the language is saved', async () => {
    const w = runWorker({ hi: HI, gu: [] }, ok);
    const [done] = await w.post({ type: 'cache-language', lang: 'hi' });
    expect(done).toEqual({ type: 'language-status', lang: 'hi', saved: 3, total: 3, saving: false, ok: true });
    expect(w.fetches()).toBe(3);
    // Saved chunks are not fetched again.
    await w.post({ type: 'cache-language', lang: 'hi' });
    expect(w.fetches()).toBe(3);
    expect((await w.post({ type: 'language-status', lang: 'hi' }))[0]).toMatchObject({ saved: 3, total: 3 });
  });

  it('offline it stops quietly and says not everything is saved', async () => {
    let n = 0;
    const w = runWorker({ hi: HI }, async (p) => {
      if (++n > 1) throw new TypeError('offline');
      return ok(p);
    });
    const [done] = await w.post({ type: 'cache-language', lang: 'hi' });
    expect(done).toMatchObject({ saved: 1, total: 3, ok: false, saving: false });
  });

  it('a failed answer counts as not saved; the background message without a port still saves', async () => {
    const w = runWorker({ hi: HI }, async (p) => ({ ok: !p.includes('-b-'), body: p }));
    expect(await w.post({ type: 'cache-language', lang: 'hi' }, true)).toEqual([]);
    expect((await w.post({ type: 'language-status', lang: 'hi' }))[0]).toMatchObject({ saved: 2, total: 3 });
    const [again] = await w.post({ type: 'cache-language', lang: 'hi' });
    expect(again.ok).toBe(false);
  });

  it('two requests at once share one run and report saving while it runs', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const w = runWorker({ hi: HI }, async (p) => {
      await gate;
      return ok(p);
    });
    const a = w.post({ type: 'cache-language', lang: 'hi' });
    const b = w.post({ type: 'cache-language', lang: 'hi' });
    const during = await w.post({ type: 'language-status', lang: 'hi' });
    expect(during[0].saving).toBe(true);
    release();
    const [[ra], [rb]] = await Promise.all([a, b]);
    expect(ra.ok && rb.ok).toBe(true);
    expect(w.fetches()).toBe(3);
  });
});

// ---------------- the page asks the worker (D-130) ----------------

describe('Family settings ask the worker (D-130)', () => {
  afterEach(() => vi.unstubAllGlobals());
  const workerAnswering = (answer: (m: any) => unknown) => ({
    serviceWorker: {
      ready: Promise.resolve({
        active: {
          postMessage: (m: any, [port]: MessagePort[]) => {
            const a = answer(m);
            if (a !== undefined) port.postMessage(a);
          },
        },
      }),
    },
  });

  it('reads the status of a language and the result of Save now', async () => {
    const seen: any[] = [];
    vi.stubGlobal(
      'navigator',
      workerAnswering((m) => {
        seen.push(m);
        return { type: 'language-status', lang: m.lang, saved: m.type === 'cache-language' ? 59 : 20, total: 59, saving: false, ...(m.type === 'cache-language' ? { ok: true } : {}) };
      }),
    );
    const s = await languageStatus('hi');
    expect(s).toEqual({ lang: 'hi', saved: 20, total: 59, saving: false });
    expect(fullySaved(s)).toBe(false);
    const done = await saveLanguageNow('hi');
    expect(done).toEqual({ lang: 'hi', saved: 59, total: 59, saving: false, ok: true });
    expect(fullySaved(done)).toBe(true);
    expect(seen.map((m) => m.type)).toEqual(['language-status', 'cache-language']);
  });

  it('without a service worker, or one that does not answer, the status is unknown', async () => {
    vi.stubGlobal('navigator', {});
    expect(await languageStatus('hi')).toBeUndefined();
    vi.stubGlobal('navigator', workerAnswering(() => undefined));
    expect(await languageStatus('gu', 50)).toBeUndefined();
    expect(fullySaved(undefined)).toBe(false);
    expect(fullySaved({ lang: 'hi', saved: 0, total: 0, saving: false })).toBe(false);
  });
});

// ---------------- the other core items' titles (D-131) ----------------

describe('Hindi and Gujarati titles for every other core item (D-131)', () => {
  const src = readSources(root);
  const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
  const ids = catalogIds(root, src);

  it('every core item that is not on a ladder and not a top item has a chunk entry, in both languages', () => {
    const all = [...ids.values()].flat();
    expect(all.length).toBe(199);
    for (const lang of CATALOG_LANGS)
      for (const [subject, list] of ids) {
        expect(CATALOG_CHUNK_SUBJECTS[lang]).toContain(subject);
        const f = JSON.parse(readFileSync(join(root, catalogChunkName(lang, subject)), 'utf8'));
        expect(Object.keys(f.items).sort()).toEqual([...list].sort());
      }
  });

  it('the app loads a chunk for every catalogue file and nothing else', () => {
    for (const lang of CATALOG_LANGS) for (const s of CATALOG_CHUNK_SUBJECTS[lang]) expect(existsSync(join(root, catalogChunkName(lang, s))), `${lang} ${s}`).toBe(true);
    // The service worker treats them as translation chunks (never precached, D-125).
    const bases = translationBases(root);
    expect(bases.hi.has('hi-catalog-history')).toBe(true);
    expect(bases.gu.has('gu-catalog-geography')).toBe(true);
  });

  it('keeps every number of the English, in order', () => {
    expect(numbersIn('On 2 December, 1,000 people at 12:30 in the 1950s')).toEqual(['2', '1000', '12:30', '1950']);
    for (const lang of CATALOG_LANGS)
      for (const subject of ids.keys()) {
        const f = JSON.parse(readFileSync(join(root, catalogChunkName(lang, subject)), 'utf8'));
        for (const [id, tr] of Object.entries<any>(f.items)) {
          const en = items.get(id)!;
          expect(numbersIn(tr.title), `${lang} ${id} title`).toEqual(numbersIn(en.title!));
          if (en.summary) expect(numbersIn(tr.summary), `${lang} ${id} summary`).toEqual(numbersIn(en.summary));
        }
      }
  });

  it('a list shows a catalogue item in Hindi once its subject chunk has loaded', async () => {
    const meta = catalog().items.find((i) => i.id === ids.get('history')![0])!;
    expect(itemText(meta, 'hi').title).toBe(meta.title);
    const texts = await loadCatalogTexts('hi', 'history');
    expect(itemText(meta, 'hi').title).toBe(texts![meta.id].title);
    expect(itemText(meta, 'hi').title).toMatch(/[ऀ-ॿ]/);
    expect(itemText(meta, 'en').title).toBe(meta.title);
  });

  it('a list shows a ladder practice item and a LEARN IT lesson in Gujarati from their own chunks', async () => {
    const c = catalog();
    const top = new Set([...Object.keys(JSON.parse(readFileSync(join(root, 'content', 'i18n', 'gu.json'), 'utf8')).items), ...Object.keys(JSON.parse(readFileSync(join(root, 'content', 'i18n', 'gu-lessons.json'), 'utf8')).items)]);
    // Items among the top ones get their list title from content/i18n/gu.json; these two do not.
    const step = c.ladders!.find((l) => l.subject === 'mathematics')!.steps.find((s) => s.band === '6-8' && !top.has(s.lessons[0]) && s.practice.some((p) => !top.has(p)))!;
    const lesson = c.items.find((i) => i.id === step.lessons[0])!;
    const practice = c.items.find((i) => step.practice.includes(i.id) && practiceChunkFor(i).length && !i.step && !top.has(i.id))!;
    for (const ch of practiceChunkFor(practice)) await loadLessonChunk('gu', ch);
    expect(itemText(practice, 'gu').title).toMatch(/[઀-૿]/);
    const { chunksFor } = await import('../src/i18n/lessons');
    for (const ch of chunksFor(lesson.id, lesson.ageBands)) await loadLessonChunk('gu', ch);
    expect(itemText(lesson, 'gu').title).toMatch(/[઀-૿]/);
  });

  it('the review workflow exports and checks them as titles', () => {
    const s = loadSources(root);
    expect(fileArea('content/i18n/catalog/hi-catalog-history.json')).toEqual({ area: 'titles', lang: 'hi' });
    expect(fileArea('content/i18n/catalog/hi-catalog-../x.json')).toBeUndefined();
    expect(translationFiles(root, 'gu').filter((f) => f.includes('/catalog/')).length).toBe(6);
    const rows = exportRows(root, 'hi', s).titles;
    const cat = rows.filter((r) => r[6].includes('/catalog/'));
    expect(cat.length).toBe([...ids.values()].flat().reduce((n, id) => n + (items.get(id)!.summary ? 2 : 1), 0));
    for (const r of cat) expect(englishFor(s, 'titles', r[7])).toBe(r[3]);
    // A correction is checked like any title: a changed number is refused.
    const t = [CSV_HEADER, ...cat];
    const i = t.findIndex((r, k) => k > 0 && numbersIn(r[3]).length > 0);
    t[i] = [...t[i]];
    t[i][4] = t[i][4].replace(/\d/, (d) => String((Number(d) + 1) % 10));
    expect(importRows(root, t, s).errors.length).toBe(1);
  });
});
