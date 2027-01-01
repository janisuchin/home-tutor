/**
 * Round 48: a content download that fails is tried again by itself (D-273), the things you need at home in Hindi and
 * Gujarati (D-274), the lesson language on a child's device (D-276) and the year of an ancient work (D-277).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepTrying, onTrouble, PermanentError, StalledError, troubleCount, tryAgainNow } from '../src/core/keep-trying';
import { fetchJson } from '../src/core/fetch-json';
import { readSources } from '../scripts/content-source';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from '../scripts/lesson-i18n';
import { lessonText, lessonTextLang, loadLessonChunk, loadLessonTexts, pageChunksFor } from '../src/i18n/lessons';
import { childView, inFraming, lessonSteps } from '../src/core/lesson-plan';
import { sanitizeView } from '../src/core/lesson-room';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } }));

const root = join(__dirname, '..');
const items = readSources(root).packs.flatMap((p) => p.items);
const withThings = items.filter((i) => i.homeObjects?.length);

describe('a failed download is tried again by itself (D-273)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const flush = () => vi.advanceTimersByTimeAsync(0);

  it('until it works, with the line shown from the second failure on and gone afterwards', async () => {
    let n = 0;
    const done = vi.fn();
    const seen: number[] = [];
    const off = onTrouble(() => seen.push(troubleCount()));
    keepTrying(async () => {
      if (++n < 4) throw new Error('net');
      return 'ok';
    }, done);
    await flush();
    expect([n, troubleCount()]).toEqual([1, 0]);
    await vi.advanceTimersByTimeAsync(1000);
    expect([n, troubleCount()]).toEqual([2, 1]);
    await vi.advanceTimersByTimeAsync(3000 + 8000);
    expect(done).toHaveBeenCalledWith('ok');
    expect(seen).toEqual([1, 0]);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(n).toBe(4);
    off();
  });
  it('at once when Try again is pressed, and never twice at the same time', async () => {
    let n = 0;
    let free: (() => void) | undefined;
    const done = vi.fn();
    keepTrying(() => {
      n++;
      return n < 3 ? Promise.reject(new Error('net')) : new Promise<void>((r) => (free = r));
    }, done);
    await vi.advanceTimersByTimeAsync(1000);
    expect([n, troubleCount()]).toEqual([2, 1]);
    tryAgainNow();
    tryAgainNow();
    expect(n).toBe(3);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(n).toBe(3);
    free!();
    await flush();
    expect(done).toHaveBeenCalledTimes(1);
    expect(troubleCount()).toBe(0);
  });
  it('not for a file that is not there, and not after the screen has closed', async () => {
    const missing = vi.fn(async () => Promise.reject(new PermanentError('404')));
    keepTrying(missing, () => {});
    const gone = vi.fn(async () => Promise.reject(new StalledError('slow')));
    const stop = keepTrying(gone, () => {});
    await flush();
    expect(troubleCount()).toBe(1); // a stalled download shows the line at once
    stop();
    expect(troubleCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(missing).toHaveBeenCalledTimes(1);
    expect(gone).toHaveBeenCalledTimes(1);
  });
  it('a download that stands still is stopped; a slow one that keeps moving is not', async () => {
    const enc = new TextEncoder();
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const still = fetchJson('/x.json').catch((e) => e);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await still).toBeInstanceOf(StalledError);
    const parts = ['{"a":', '"', 'ક', '"}'];
    const body = new ReadableStream({
      async pull(c) {
        await new Promise((r) => setTimeout(r, 10_000));
        const p = parts.shift();
        if (p) c.enqueue(enc.encode(p));
        else c.close();
      },
    });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body)));
    const slow = fetchJson('/y.json');
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await slow).toEqual({ a: 'ક' });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
    await expect(fetchJson('/z.json')).rejects.toBeInstanceOf(PermanentError);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })));
    await expect(fetchJson('/z.json')).rejects.not.toBeInstanceOf(PermanentError);
    vi.unstubAllGlobals();
  });
});

describe('the things you need at home (D-274)', () => {
  it('are in Hindi and Gujarati for every item that lists some, with the numbers of the English', async () => {
    expect(withThings.filter((i) => i.learn)).toHaveLength(305);
    const digits = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).join(' ');
    const bad: string[] = [];
    for (const lang of ['hi', 'gu']) {
      await loadLessonTexts(lang);
      for (const i of withThings) {
        for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        const tr = lessonText(i, lang).homeObjects!;
        i.homeObjects!.forEach((en, n) => {
          if (!LESSON_SCRIPTS[lang].test(tr[n])) bad.push(`${lang} ${i.id}: ${en}`);
          else if (digits(en) !== digits(tr[n])) bad.push(`${lang} ${i.id}: ${en} | ${tr[n]}`);
        });
      }
    }
    expect(bad).toEqual([]);
  });
  it('are a build error when one is missing or still English', () => {
    const l = items.find((x) => x.id === 'sf-l-circuits')!;
    const en = lessonSkeleton(l) as { homeObjects: string[] };
    const errs = (tr: unknown) => {
      const e: string[] = [];
      checkLessonTranslation(en, tr, l.id, LESSON_SCRIPTS.hi, e);
      return e.filter((x) => x.includes('homeObjects'));
    };
    expect(errs({})).toEqual(['sf-l-circuits.homeObjects: missing, so the English would show']);
    expect(errs(en)).toHaveLength(en.homeObjects.length);
    expect(errs({ homeObjects: [] })).toEqual([`sf-l-circuits.homeObjects: needs ${en.homeObjects.length} entries`]);
  });
  it('are only shown: no code matches home equipment by their English text', () => {
    const files = (readdirSync(join(root, 'src'), { recursive: true }) as string[]).map((f) => f.replace(/\\/g, '/')).filter((f) => /\.tsx?$/.test(f) && !f.startsWith('content-generated'));
    expect(files.filter((f) => readFileSync(join(root, 'src', f), 'utf8').includes('homeObjects')).sort()).toEqual(['app/learn/[childId]/item/[itemId].tsx', 'app/teach.tsx', 'core/content-types.ts']);
  });
});

describe('the language of the text on a child device (D-276)', () => {
  it('goes with the view, and the server lets only the three languages through', async () => {
    const l = items.find((x) => x.id === 'sf-l-circuits')!;
    await loadLessonTexts('gu');
    for (const c of pageChunksFor(l)) await loadLessonChunk('gu', c);
    expect([lessonTextLang(l, 'gu'), lessonTextLang(l, 'en'), lessonTextLang(items.find((x) => x.area === 'first-aid')!, 'gu')]).toEqual(['gu', 'en', 'en']);
    const item = inFraming(lessonText(l, 'gu'), 'young');
    const v = childView(item, lessonSteps(item), 1, { lang: 'gu' });
    expect(sanitizeView(v)?.lang).toBe('gu');
    // An older app sends no language: the view still works, and the device keeps its own voice.
    const old = childView(item, lessonSteps(item), 1);
    expect('lang' in old).toBe(false);
    expect(sanitizeView(old)).toEqual(old);
    for (const lang of ['fr', 'hi<script>', 1, null, ['hi'], { a: 1 }]) expect('lang' in sanitizeView({ ...v, lang })!).toBe(false);
  });
});

describe('book facts (D-277)', () => {
  const books = JSON.parse(readFileSync(join(root, 'content/books.json'), 'utf8')) as { id: string; ancient?: boolean; languages?: string[]; verify: { isbn?: string } }[];
  it('no screen shows the year of one edition as the year of an ancient work', () => {
    expect(books.filter((b) => b.ancient).map((b) => b.id).sort()).toEqual(['aesops-fables', 'analects', 'meditations', 'panchatantra', 'tao-te-ching']);
    for (const f of ['src/ui/BookCard.tsx', 'src/app/credits.tsx']) expect(readFileSync(join(root, f), 'utf8')).toMatch(/\.ancient \? ''/);
  });
  it('Line and Circle has the ISBN of its Bengali-English edition, a language it is listed for', () => {
    const b = books.find((x) => x.id === 'line-and-circle')!;
    expect([b.verify.isbn, b.languages]).toEqual(['9781844440030', ['en', 'bn', 'fr']]);
  });
});
