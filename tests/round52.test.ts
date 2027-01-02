/**
 * Round 52: the page a family opens wins over the background save of a language (D-288), and the activities outside the
 * core subjects without a hands-on part were read beside their steps (D-289).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readSources } from '../scripts/content-source';
import { serviceWorkerSource } from '../scripts/sw-source';

type Resp = { ok: boolean; body: string; clone(): Resp };
const resp = (body: string, ok = true): Resp => ({ ok, body, clone: () => resp(body, ok) });
const HI = ['a', 'b', 'c'].map((x) => `/_expo/static/js/web/hi-${x}-0.js`);

/** The generated worker with a fetch that each test answers by hand. */
function runWorker() {
  const listeners: Record<string, (e: any) => void> = {};
  const store = new Map<string, Map<string, Resp>>();
  const key = (p: any) => (typeof p === 'string' ? p : new URL(p.url).pathname);
  const open = async (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name)!;
    return { match: async (p: any) => m.get(key(p)), put: async (p: any, r: Resp) => void m.set(key(p), r), keys: async () => [], delete: async () => true };
  };
  const caches = { open, keys: async () => [...store.keys()], match: async (p: any) => [...store.values()].map((m) => m.get(key(p))).find(Boolean), delete: async () => true };
  const self = { addEventListener: (t: string, f: (e: any) => void) => (listeners[t] = f), skipWaiting() {}, clients: { claim() {} }, location: { origin: 'https://x' } };
  const asked: string[] = [];
  const open_: { path: string; answer(ok?: boolean): void; fail(): void }[] = [];
  const fetch = (r: any) =>
    new Promise<Resp>((resolve, reject) => {
      asked.push(key(r));
      open_.push({ path: key(r), answer: (ok = true) => resolve(resp(key(r), ok)), fail: () => reject(new TypeError('offline')) });
    });
  new Function('self', 'caches', 'fetch', serviceWorkerSource('v1', ['/'], { hi: HI }))(self, caches, fetch);
  const answer = async (path: string, how: 'answer' | 'fail' = 'answer') => {
    const i = open_.findIndex((o) => o.path === path);
    expect(i, `${path} was asked for`).toBeGreaterThanOrEqual(0);
    open_.splice(i, 1)[0][how]();
    await vi.advanceTimersByTimeAsync(0);
  };
  return {
    asked,
    answer,
    save: () => {
      const replies: any[] = [];
      listeners.message({ data: { type: 'cache-language', lang: 'hi' }, ports: [{ postMessage: (m: unknown) => replies.push(m) }], waitUntil() {} });
      return replies;
    },
    get: (path: string, mode = 'cors') => {
      let out!: Promise<Resp | undefined>;
      listeners.fetch({ request: { method: 'GET', url: `https://x${path}`, mode }, respondWith: (p: Promise<Resp | undefined>) => (out = Promise.resolve(p)) });
      out.catch(() => {});
      return out;
    },
  };
}
const PACK = '/content/areas/projects.json';
const tick = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('the page wins over the background save (D-288)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('with no page waiting the save goes straight on', async () => {
    const w = runWorker();
    const replies = w.save();
    await tick(0);
    for (const p of HI) await w.answer(p);
    await tick(0);
    expect(replies[0]).toMatchObject({ saved: 3, total: 3, ok: true });
  });

  it('the next file waits while a page request is under way and for a quiet moment after it', async () => {
    const w = runWorker();
    w.save();
    await tick(0);
    const page = w.get(PACK);
    await tick(0);
    await w.answer(HI[0]);
    await tick(2000);
    expect(w.asked).toEqual([HI[0], PACK]);
    await w.answer(PACK);
    expect((await page)?.body).toBe(PACK);
    await tick(300);
    expect(w.asked).not.toContain(HI[1]);
    await tick(200);
    expect(w.asked).toContain(HI[1]);
  });

  it('a request that stands still does not stop the save: each file waits 5 s at most, and after 15 s the request no longer counts', async () => {
    const w = runWorker();
    const replies = w.save();
    await tick(0);
    void w.get(PACK); // never answered
    await tick(0);
    await w.answer(HI[0]);
    await tick(4900);
    expect(w.asked).not.toContain(HI[1]);
    await tick(200);
    await w.answer(HI[1]);
    await tick(5100);
    await w.answer(HI[2]);
    await tick(0);
    expect(replies[0]).toMatchObject({ saved: 3, ok: true });
  });

  it('a page request that fails frees the line too, and the page hears of the failure', async () => {
    const w = runWorker();
    w.save();
    await tick(0);
    const photo = w.get('/photos/x.webp');
    await tick(0);
    await w.answer('/photos/x.webp', 'fail');
    await expect(photo).rejects.toThrow('offline');
    await w.answer(HI[0]);
    await tick(500);
    expect(w.asked).toContain(HI[1]);
  });

  it('a page that wants the file being saved shares its download; a file the page fetched is not fetched again', async () => {
    const w = runWorker();
    const replies = w.save();
    await tick(0);
    const same = w.get(HI[0]);
    const later = w.get(HI[1]);
    await tick(0);
    await w.answer(HI[0]);
    expect((await same)?.body).toBe(HI[0]);
    await w.answer(HI[1]);
    expect((await later)?.body).toBe(HI[1]);
    await tick(500);
    await w.answer(HI[2]);
    await tick(0);
    expect(w.asked).toEqual(HI);
    expect(replies[0]).toMatchObject({ saved: 3, ok: true });
  });

  it('when the shared download fails the page asks by itself', async () => {
    const w = runWorker();
    w.save();
    await tick(0);
    const page = w.get(HI[0]);
    await tick(0);
    await w.answer(HI[0], 'fail');
    await w.answer(HI[0]);
    expect((await page)?.body).toBe(HI[0]);
  });

  it('a cached content file is answered at once; its refresh lets the page go first and never holds up the save', async () => {
    const w = runWorker();
    const first = w.get(PACK);
    await tick(0);
    await w.answer(PACK);
    await first;
    await tick(1000);
    expect((await w.get(PACK))?.body).toBe(PACK);
    const next = w.get(HI[2]); // the lesson's text, asked for a moment later
    await tick(2000);
    expect(w.asked).toEqual([PACK, HI[2]]);
    await w.answer(HI[2]);
    await next;
    await tick(500);
    expect(w.asked).toEqual([PACK, HI[2], PACK]); // refreshed now, unanswered
    w.save();
    await tick(0);
    expect(w.asked.at(-1)).toBe(HI[0]);
  });
});

describe('activities without a hands-on part, read beside their steps (D-289)', () => {
  const root = join(__dirname, '..');
  const items = readSources(root).packs.flatMap((p) => p.items);
  const en = (id: string) => items.find((i) => i.id === id)!;
  const tr = (lang: string, id: string) => JSON.parse(readFileSync(join(root, `content/i18n/activities/${lang}-activity-${en(id).area}.json`), 'utf8')).items[id];
  const all = (id: string) => [en(id), tr('hi', id), tr('gu', id)];

  it('a step that looks at the sky or uses binoculars keeps the eyes off the Sun, in three languages', () => {
    for (const [id, step] of [['env-weather-watch', 0], ['lang-weather-report', 0], ['nat-nests-and-nesting', 4]] as const) {
      const [e, h, g] = all(id).map((x) => x.steps[step]);
      expect(e, id).toMatch(/Never look (straight )?at the Sun/);
      expect(h, id).toMatch(/सूरज.*कभी.*मत देखो/);
      expect(g, id).toMatch(/સૂર્ય સામે ક્યારેય.*ન જુઓ/);
    }
  });
  it('going online, a stranger, a scam: the line says what to keep back and whom to ask', () => {
    for (const x of all('il-check-a-source')) expect(x.safety.hazards).toHaveLength(2);
    for (const x of all('spi-design-a-game')) expect(x.safety.hazards).toHaveLength(2);
    expect(en('fin-spot-a-scam').safety!.notes).toMatch(/link.*code.*pay/);
    expect(en('spi-choose-specialisation').safety!.notes).toMatch(/Tell a parent or carer before you meet/);
  });
  it('somebody in trouble in the water: call, stay out, throw something that floats', () => {
    const [e, h, g] = all('pe-water-safety-rules').map((x) => x.steps[5]);
    expect(e).toMatch(/emergency number.*Do not go in.*floats/);
    expect(h).toContain('आपातकालीन नंबर');
    expect(g).toContain('ઇમરજન્સી નંબર');
  });
  it('what a step uses is on its list: slips from 1 to 20, a litter picker, five days on a ladder of five', () => {
    for (const x of all('tech-first-program')) {
      expect(x.versions.basic.materials[2]).toMatch(/\b20\b/);
      expect(JSON.stringify(x)).not.toMatch(/\bdice\b|पासा|પાસા/i);
    }
    for (const x of all('civ-community-improvement')) expect(x.versions.better.materials).toHaveLength(3);
    for (const x of all('il-practice-ladder')) expect(x.steps[3]).toContain('5');
  });
  it('small toy animals with the youngest carry the choking line', () => expect(en('nat-animal-groups-sort').smallThings).toBe('things'));
});
