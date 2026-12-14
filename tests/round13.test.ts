/**
 * Round 13: translation chunks left out of the service worker's precache (D-125) and the page asking
 * the worker to keep the family's language offline; the translation review workflow, CSV export and
 * checked import (D-127).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BUDGET_PRECACHE_KB, chunkLanguage, LAZY_LANGUAGES, planPrecache, translationBases } from '../scripts/pwa-precache';
import { AREAS, checkUiLocale, CSV_HEADER, englishFor, exportRows, fileArea, importRows, loadSources, parseCsv, toCsv, translationFiles } from '../scripts/i18n-review';

const root = join(__dirname, '..');
const H = '0123456789abcdef0123456789abcdef';
const js = (name: string) => `/_expo/static/js/web/${name}-${H}.js`;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('precache plan (D-125)', () => {
  const bases = translationBases(root);
  it('knows every Hindi and Gujarati translation file by its chunk name, and nothing in English', () => {
    // Round 15 (D-135): the Hindi and Gujarati search files (written by npm run content) are translation chunks too.
    // Round 24 (D-170): the class-book translations (content/i18n/course) are fetched with their book, not chunks.
    const course = join(root, 'content', 'i18n', 'course');
    const files = [...walk(join(root, 'content', 'i18n')), ...walk(join(root, 'src', 'i18n', 'locales')), ...walk(join(root, 'src', 'content-generated', 'search'))].filter((f) => f.endsWith('.json') && !f.startsWith(course));
    for (const lang of LAZY_LANGUAGES) {
      const own = files.filter((f) => /^(hi|gu)(-|\.json)/.test(f.split(/[\\/]/).pop()!) && f.split(/[\\/]/).pop()!.startsWith(lang));
      // hi.json exists twice (screens and item titles): both become a chunk named hi-<hash>.js.
      expect(bases[lang].size).toBe(new Set(own.map((f) => f.split(/[\\/]/).pop()!.replace(/\.json$/, ''))).size);
      for (const b of ['', '-lessons', '-steps', '-mathematics-911', '-history-1517']) expect(bases[lang].has(lang + b), lang + b).toBe(true);
    }
    expect(Object.keys(bases)).toEqual(['hi', 'gu']);
  });
  it('tells a translation chunk from a screen chunk by its name', () => {
    expect(chunkLanguage(js('hi-steps'), bases)).toBe('hi');
    expect(chunkLanguage(js('gu'), bases)).toBe('gu');
    expect(chunkLanguage(js('hi-practice-nope'), bases)).toBeUndefined();
    for (const n of ['history', 'index', 'hint', 'guide', 'LearnIt', '[itemId]', '__shared-00565be801379a39']) expect(chunkLanguage(js(n), bases), n).toBeUndefined();
    expect(chunkLanguage(`/_expo/static/js/web/hi-steps.js`, bases)).toBeUndefined();
    expect(chunkLanguage(`/content/hi-steps-${H}.js`, bases)).toBeUndefined();
  });
  it('precaches the shell, the entry and the shared screens, and lists each language apart', () => {
    const entry = [js('index'), js('__expo-metro-runtime')];
    const files = ['/index.html', '/content/catalog.json', ...entry, js('LearnIt'), js('hi'), js('hi-steps'), js('gu-mathematics-911'), '/_expo/static/css/web-' + H + '.css', '/photos/x.webp'];
    const { shell, languages } = planPrecache(files, entry, bases);
    expect(shell).toEqual(['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon.svg', '/favicon.ico', '/content/catalog.json', ...entry, js('LearnIt'), '/_expo/static/css/web-' + H + '.css']);
    expect(languages).toEqual({ hi: [js('hi'), js('hi-steps')], gu: [js('gu-mathematics-911')] });
    expect(BUDGET_PRECACHE_KB).toBeLessThanOrEqual(800);
  });
});

describe('the page asks the worker to keep the family language offline (D-125)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it('posts cache-language for Hindi and Gujarati, never for English', async () => {
    const posted: unknown[] = [];
    vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ active: { postMessage: (m: unknown) => posted.push(m) } }) } });
    const { setLanguage } = await import('../src/i18n');
    await setLanguage('hi');
    await setLanguage('en');
    await setLanguage('gu');
    await new Promise((r) => setTimeout(r, 0));
    expect(posted).toEqual([
      { type: 'cache-language', lang: 'hi' },
      { type: 'cache-language', lang: 'gu' },
    ]);
    await setLanguage('en');
  });
  it('does nothing without a service worker', async () => {
    vi.stubGlobal('navigator', {});
    const { setLanguage, getLanguage } = await import('../src/i18n');
    await expect(setLanguage('hi')).resolves.toBeUndefined();
    expect(getLanguage()).toBe('hi');
    await setLanguage('en');
  });
});

describe('translation review CSV (D-127)', () => {
  const s = loadSources(root);
  it('writes and reads CSV with commas, quotes, line breaks, the script and a byte-order mark', () => {
    const rows = [CSV_HEADER, ['practice', 'x', 'steps 1', 'Say "hello", then wave.\nTwice.', 'कहो "नमस्ते", फिर हाथ हिलाओ।', '', 'content/i18n/practice/hi-x.json', '/items/x/steps/0']];
    const text = toCsv(rows);
    expect(text.startsWith('﻿')).toBe(true);
    expect(parseCsv(text)).toEqual(rows);
    expect(parseCsv(text.replace(/\r\n/g, '\n'))).toEqual(rows);
    expect(parseCsv('a,b\r\n1,"2,3"\r\n\r\n')).toEqual([['a', 'b'], ['1', '2,3']]);
  });
  it('only ever touches translation files', () => {
    expect(fileArea('src/i18n/locales/hi.json')).toEqual({ area: 'ui', lang: 'hi' });
    expect(fileArea('content\\i18n\\practice\\gu-mathematics-35.json')).toEqual({ area: 'practice', lang: 'gu' });
    expect(fileArea('content/i18n/steps/hi-steps.json')).toEqual({ area: 'steps', lang: 'hi' });
    for (const f of ['src/i18n/locales/en.json', 'content/books.json', 'content/i18n/../books.json', 'content/i18n/lessons/hi-../../x.json', 'package.json']) expect(fileArea(f), f).toBeUndefined();
  });
  for (const lang of ['hi', 'gu']) {
    it(`${lang}: exports every text of every area with its English source`, () => {
      const out = exportRows(root, lang, s);
      for (const a of AREAS) expect(out[a].length, a).toBeGreaterThan(0);
      expect(out.ui.length).toBe(Object.keys(s.en).length);
      expect(out.steps.filter((r) => r[6].endsWith('-steps.json')).length).toBe(s.stepTitles.size);
      const files = new Set(Object.values(out).flatMap((rows) => rows.map((r) => r[6])));
      expect([...files].sort()).toEqual([...translationFiles(root, lang)].sort());
      for (const r of out.practice.slice(0, 200)) expect(englishFor(s, 'practice', r[7])).toBe(r[3]);
    });
  }

  const table = () => [CSV_HEADER, ...exportRows(root, 'hi', s).practice];
  const find = (t: string[][], pred: (r: string[]) => boolean) => t.findIndex((r, i) => i > 0 && pred(r));
  it('an unchanged CSV changes nothing', () => {
    const res = importRows(root, table(), s);
    expect(res).toMatchObject({ applied: 0, errors: [], skipped: [] });
    expect(res.unchanged).toBe(table().length - 1);
  });
  it('a correction is applied in memory and checked; the file on disk is not written', () => {
    const t = table();
    const i = find(t, (r) => /\/steps\/0$/.test(r[7]) && !/\d/.test(r[3]) && !/\{/.test(r[3]));
    const file = t[i][6];
    const before = readFileSync(join(root, file), 'utf8');
    t[i][4] = 'नया अनुवाद: यह वाक्य समीक्षक ने सुधारा।';
    const res = importRows(root, t, s);
    expect(res.errors).toEqual([]);
    expect(res.applied).toBe(1);
    const parts = t[i][7].split('/').slice(1);
    expect((res.changed.get(file) as any).items[parts[1]].steps[0]).toBe('नया अनुवाद: यह वाक्य समीक्षक ने सुधारा।');
    expect(readFileSync(join(root, file), 'utf8')).toBe(before);
  });
  it('refuses a correction that breaks the script, the tokens or the numbers, or names another file or place', () => {
    const t = table();
    const words = find(t, (r) => /\/steps\/\d+$/.test(r[7]) && !/\d/.test(r[3]) && !/\{/.test(r[3]));
    const withNum = find(t, (r) => /\d/.test(r[3]) && /\d/.test(r[4]) && !/\{/.test(r[3]) && /[a-z]{3}/i.test(r[3]));
    const withTok = find(t, (r) => /\{cur\}/.test(r[3]));
    const bad = (i: number, v: string) => {
      const x = t.map((r) => [...r]);
      x[i][4] = v;
      return importRows(root, x, s).errors;
    };
    expect(bad(words, 'still in English words')).toEqual([expect.stringContaining('script')]);
    expect(bad(withNum, t[withNum][4].replace(/\d+/, '999'))).toEqual([expect.stringContaining('numbers')]);
    if (withTok > 0) expect(bad(withTok, t[withTok][4].replace('{cur}', '₹'))).toEqual([expect.stringContaining('tokens')]);
    const other = t.map((r) => [...r]);
    other[words][6] = 'content/books.json';
    expect(importRows(root, other, s).errors).toEqual([expect.stringContaining('not a translation file')]);
    const place = t.map((r) => [...r]);
    place[words][7] = '/items/no-such-item/steps/0';
    expect(importRows(root, place, s).errors).toEqual([expect.stringContaining('is not a text of that file')]);
    const lang = t.map((r) => [...r]);
    lang[words][7] = '/language';
    expect(importRows(root, lang, s).errors).toEqual([expect.stringContaining('is not a text of that file')]);
    const twice = [...t.map((r) => [...r]), [...t[words]]];
    twice[twice.length - 1][4] = 'दूसरा अनुवाद';
    expect(importRows(root, twice, s).errors).toEqual([expect.stringContaining('appears twice')]);
    expect(importRows(root, [['a', 'b'], ['1', '2']], s).errors).toEqual([expect.stringContaining('columns')]);
  });
  it('skips a row whose English changed since the export', () => {
    const t = table();
    const i = find(t, (r) => /\/steps\/0$/.test(r[7]));
    t[i][3] = 'An older English sentence.';
    t[i][4] = 'पुराना अनुवाद';
    const res = importRows(root, t, s);
    expect(res.errors).toEqual([]);
    expect(res.applied).toBe(0);
    expect(res.skipped).toEqual([expect.stringContaining('English changed')]);
  });
  it('the screen strings keep the locale rules: placeholders kept, every key', () => {
    const en = { a: 'Hello {name}', b: 'Back' };
    expect(checkUiLocale(en, { a: 'नमस्ते {name}', b: 'वापस' })).toEqual([]);
    expect(checkUiLocale(en, { a: 'नमस्ते', b: 'वापस' })).toEqual([expect.stringContaining('placeholders')]);
    expect(checkUiLocale(en, { a: 'नमस्ते {name}' })).toEqual([expect.stringContaining('text required')]);
    const ui = [CSV_HEADER, ...exportRows(root, 'hi', s).ui];
    const i = ui.findIndex((r, n) => n > 0 && /\{\w+\}/.test(r[3]));
    ui[i][4] = ui[i][4].replace(/\{\w+\}/, '');
    expect(importRows(root, ui, s).errors.length).toBeGreaterThan(0);
  });
});
