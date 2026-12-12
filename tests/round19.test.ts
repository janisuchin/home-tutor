/**
 * Round 19: the activity text of technology and AI, civics, languages and philosophy in Hindi and
 * Gujarati (D-150), the 389 books in Hindi and Gujarati on the books screens and in the explore
 * search (D-151), and the background save of a language resuming when the signal is back and saving
 * the screens and titles first (D-152).
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { activityChunkName, activityItems, checkActivityChunks } from '../scripts/activity-i18n';
import { bookChunkName, bookGenres, bookSkeleton, checkBookChunk, readBooks } from '../scripts/book-i18n';
import { AREAS, CSV_HEADER, englishFor, exportRows, fileArea, importRows, loadSources } from '../scripts/i18n-review';
import { languageSaveRanks, LANGUAGE_SAVE_ORDER, planPrecache, translationBases } from '../scripts/pwa-precache';
import { numbersIn } from '../scripts/catalog-i18n';
import { activityChunkFor, lessonText, loadLessonChunk } from '../src/i18n/lessons';
import { BOOK_LANGS, bookChunk, bookText, genreLabel, loadBookTexts, localBookSearchTexts } from '../src/i18n/books';
import { bookSearchTexts, searchActivities } from '../src/core/search';

const src = readSources(root);
const LANGS = ['hi', 'gu'] as const;
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };
const NEW_AREAS = ['technology-ai', 'civics-social', 'languages', 'philosophy-worldviews'];
const read = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const items = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const books = readBooks(root);

describe('the activity text of four more areas (D-150)', () => {
  const byArea = activityItems(src);
  beforeAll(async () => {
    for (const lang of LANGS) for (const area of NEW_AREAS) await loadLessonChunk(lang, `activity-${area}`);
  });

  it('technology and AI 21, civics 20, languages 20 and philosophy 20 items in full in both languages', () => {
    expect(NEW_AREAS.map((a) => byArea.get(a)?.length)).toEqual([21, 20, 20, 20]);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkActivityChunks(root, lang, done, src)).toEqual([]);
      // Round 20 added the last four areas (tests/round20.test.ts): 308 in all; these must stay among them.
      expect(done.size).toBeGreaterThanOrEqual(231);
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

  it('the item page gets the Hindi text; ratings, answers, correct flags and sources never change', () => {
    const prog = items.get('tech-first-program')!;
    const tr = read(activityChunkName('hi', 'technology-ai')).items[prog.id];
    const hi = lessonText(prog, 'hi');
    expect(hi.steps).toEqual(tr.steps);
    expect(hi.safety).toEqual({ ...prog.safety, hazards: tr.safety.hazards, notes: tr.safety.notes });
    expect(hi.versions!.basic.description).toBe(tr.versions.basic.description);
    expect(hi.adultNote).toBe(tr.adultNote);
    expect(hi.sources).toEqual(prog.sources);
    expect(lessonText(prog, 'en')).toBe(prog);
    for (const area of NEW_AREAS) {
      const checked = byArea.get(area)!.find((i) => i.check?.length)!;
      const gu = lessonText(checked, 'gu');
      gu.check!.forEach((q, i) => expect(q.answer).toBe(checked.check![i].answer));
      expect(SCRIPT.gu.test(gu.check![0].question), checked.id).toBe(true);
      for (const sim of byArea.get(area)!.filter((i) => i.simulation)) {
        const s = lessonText(sim, 'hi').simulation!;
        sim.simulation!.steps.forEach((st, i) => st.options.forEach((o, k) => expect(s.steps[i].options[k].correct, sim.id).toBe(o.correct)));
        expect(SCRIPT.hi.test(s.scenario), sim.id).toBe(true);
      }
    }
  });

  it('the review export has every activity of the ten areas with its English', () => {
    const s = loadSources(root);
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s).activities;
      expect(new Set(rows.map((r) => r[1])).size).toBeGreaterThanOrEqual(231);
      for (const r of rows.filter((x) => /-activity-(technology-ai|languages)\.json$/.test(x[6]))) expect(englishFor(s, 'activities', r[7])).toBe(r[3]);
    }
  });
});

describe('the books in Hindi and Gujarati (D-151)', () => {
  beforeAll(async () => {
    for (const lang of LANGS) await loadBookTexts(lang);
  });

  it('all 389 books and all 68 genres pass the checks in both languages; a note exactly where the English has one', () => {
    expect(books).toHaveLength(389);
    expect(bookGenres(books)).toHaveLength(68);
    expect([...BOOK_LANGS].sort()).toEqual(['gu', 'hi']);
    for (const lang of LANGS) {
      const done = new Set<string>();
      expect(checkBookChunk(root, lang, done)).toEqual([]);
      expect(done.size).toBe(389);
      const chunk = read(bookChunkName(lang));
      expect(Object.keys(chunk.genres).sort()).toEqual(bookGenres(books).sort());
      for (const b of books) expect('contentNotes' in chunk.books[b.id], `${lang} ${b.id}`).toBe(!!b.contentNotes);
    }
  });

  it('one chunk per language, under 60 KB gzip, a translation chunk (never precached)', () => {
    const bases = translationBases(root);
    for (const lang of LANGS) {
      expect(gzipSync(readFileSync(join(root, bookChunkName(lang)))).length / 1024).toBeLessThan(60);
      expect(bases[lang].has(`${lang}-books`)).toBe(true);
    }
  });

  it('every number of every text is kept, in the same order', () => {
    for (const lang of LANGS) {
      const chunk = read(bookChunkName(lang));
      for (const b of books) {
        const en = bookSkeleton(b);
        expect(numbersIn(chunk.books[b.id].why).join(' '), `${lang} ${b.id}`).toBe(numbersIn(en.why).join(' '));
        if (en.contentNotes) expect(numbersIn(chunk.books[b.id].contentNotes).join(' '), `${lang} ${b.id} note`).toBe(numbersIn(en.contentNotes).join(' '));
      }
    }
  });

  it('the checker refuses English, a lost number, a missing book, a note the English lacks and an unknown genre', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ht-books-'));
    try {
      const good = read(bookChunkName('hi'));
      const withNote = books.find((b) => b.contentNotes)!;
      const noNote = books.find((b) => !b.contentNotes)!;
      const check = (mutate: (d: any) => void) => {
        const d = JSON.parse(JSON.stringify(good));
        mutate(d);
        const f = join(dir, 'hi-books.json');
        writeFileSync(f, JSON.stringify(d));
        return checkBookChunk(root, 'hi', new Set(), books, f);
      };
      expect(check(() => {})).toEqual([]);
      expect(check((d) => (d.books[noNote.id].why = noNote.why)).join()).toMatch(/why: not translated/);
      expect(check((d) => delete d.books[withNote.id]).join()).toMatch(new RegExp(`${withNote.id} has no translation`));
      expect(check((d) => delete d.books[withNote.id].contentNotes).join()).toMatch(/contentNotes: missing/);
      expect(check((d) => (d.books[noNote.id].contentNotes = 'कुछ')).join()).toMatch(/contentNotes: not a translatable field/);
      expect(check((d) => (d.genres.cookery = 'रसोई')).join()).toMatch(/genres\.cookery is not used/);
      expect(check((d) => delete d.genres.poetry).join()).toMatch(/genres\.poetry missing/);
      expect(check((d) => (d.books[noNote.id].why += ' 7')).join()).toMatch(/numbers/);
      expect(check((d) => (d.language = 'gu')).join()).toMatch(/language must be hi/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('a card gets why, the note and the genre in the language; titles, authors and everything else never change', () => {
    const b = books.find((x) => x.contentNotes)!;
    const hi = bookChunk('hi')!;
    const t = bookText(b, hi);
    expect(t.why).toBe(hi.books[b.id].why);
    expect(t.contentNotes).toBe(hi.books[b.id].contentNotes);
    expect({ ...t, why: b.why, contentNotes: b.contentNotes }).toEqual(b);
    expect(t.title).toBe(b.title);
    expect(t.author).toBe(b.author);
    expect(bookText(b, undefined)).toBe(b);
    // An empty text falls back to English; a book without a note never gets one.
    expect(bookText(b, { ...hi, books: { [b.id]: { why: ' ' } } }).why).toBe(b.why);
    const plain = books.find((x) => !x.contentNotes)!;
    expect('contentNotes' in bookText(plain, { ...hi, books: { [plain.id]: { why: 'क', contentNotes: 'ख' } } })).toBe(false);
    expect(genreLabel('picture book', hi)).toBe(hi.genres['picture book']);
    expect(SCRIPT.gu.test(genreLabel('memoir', bookChunk('gu')))).toBe(true);
    expect(genreLabel('memoir', undefined)).toBe('memoir');
  });

  it('search finds a book by a Hindi word of why it is suggested and by its Gujarati genre, and shows it in the language', () => {
    const en = bookSearchTexts(books);
    const hi = bookChunk('hi')!;
    const b = books.find((x) => x.id === 'a-seed-is-sleepy')!;
    const word = hi.books[b.id].why!.split(/[\s,.()।]+/).filter((w) => /[ऀ-ॿ]{4,}/.test(w)).sort((x, y) => y.length - x.length)[0];
    const hits = searchActivities(books, word, { en, local: localBookSearchTexts(books, hi) });
    const hit = hits.find((h) => h.id === b.id)!;
    expect(hit, word).toBeDefined();
    expect(hit.summary).toBe(hi.books[b.id].why);
    // The title as published still finds it.
    expect(searchActivities(books, 'seed is sleepy', { en, local: localBookSearchTexts(books, hi) })[0].id).toBe(b.id);
    const gu = bookChunk('gu')!;
    const memoirs = searchActivities(books, gu.genres.memoir, { en, local: localBookSearchTexts(books, gu) }).map((h) => h.id);
    expect(memoirs).toEqual(expect.arrayContaining(books.filter((x) => x.genre === 'memoir').map((x) => x.id)));
    // Extra words (the type pill and interests in the UI language) are searched too.
    const story = searchActivities(books, 'कहानीदार', { en, local: localBookSearchTexts(books, hi, () => ['कहानीदार']) });
    expect(story.length).toBe(books.length);
    expect(localBookSearchTexts(books, undefined)).toEqual({});
  });

  it('the review workflow exports every book text and genre with its English and checks a correction', () => {
    const s = loadSources(root);
    expect(AREAS).toContain('books');
    expect(fileArea('content/i18n/books/gu-books.json')).toEqual({ area: 'books', lang: 'gu' });
    expect(fileArea('content/i18n/books/../books.json')).toBeUndefined();
    const texts = books.length + books.filter((b) => b.contentNotes).length + bookGenres(books).length;
    for (const lang of LANGS) {
      const rows = exportRows(root, lang, s).books;
      expect(rows).toHaveLength(texts);
      for (const r of rows) expect(englishFor(s, 'books', r[7])).toBe(r[3]);
    }
    const rows = exportRows(root, 'hi', s).books;
    const table = [CSV_HEADER, ...rows.map((r) => [...r])];
    const b = books.find((x) => !/\d/.test(x.why))!;
    const i = table.findIndex((r, n) => n > 0 && r[7] === `/books/${b.id}/why`);
    table[i][4] = 'एक सुंदर किताब जिसे परिवार साथ पढ़ सकता है।';
    const ok = importRows(root, table, s);
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    table[i][4] = 'A lovely book.';
    expect(importRows(root, table, s).errors).toEqual([expect.stringContaining('script')]);
  });
});

describe('the background save of a language (D-152)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('saves the screens and titles first, the careers and books last, keeping the order inside a rank', () => {
    const ranks = languageSaveRanks(root);
    expect(ranks.get('hi')).toBe(0);
    expect(ranks.get('gu-catalog-history')).toBe(1);
    expect(ranks.get('hi-area-health')).toBe(1);
    expect(ranks.get('gu-steps')).toBe(1);
    expect(ranks.get('hi-search-other')).toBe(2);
    expect(ranks.get('hi-lessons')).toBe(2);
    expect(ranks.get('gu-mathematics-2-911')).toBe(2);
    // A lesson chunk and a practice chunk may share a base name (gu-history-911): the earlier rank wins.
    expect(ranks.get('gu-history-911')).toBe(2);
    expect(ranks.get('hi-mathematics-35')).toBe(3);
    expect(ranks.get('gu-step-teach-science')).toBe(4);
    expect(ranks.get('hi-activity-languages')).toBe(4);
    expect(ranks.get('hi-careers')).toBe(5);
    expect(ranks.get('gu-books')).toBe(5);
    // Every translation file has a rank from the list (none falls through to the end).
    const bases = translationBases(root);
    for (const lang of LANGS) for (const b of bases[lang]) expect(ranks.get(b), b).toBeLessThan(6);
    expect(LANGUAGE_SAVE_ORDER.length).toBeGreaterThan(5);

    const H = '0123456789abcdef0123456789abcdef';
    const js = (name: string) => `/_expo/static/js/web/${name}-${H}.js`;
    const files = [js('hi-books'), js('hi-mathematics-35'), js('hi-careers'), js('hi-steps'), js('hi'), js('hi-activity-languages'), js('hi-lessons'), js('hi-catalog-history'), js('gu-books'), js('gu')];
    const { languages } = planPrecache(files, [], bases, ranks);
    expect(languages.hi).toEqual([js('hi'), js('hi-steps'), js('hi-catalog-history'), js('hi-lessons'), js('hi-mathematics-35'), js('hi-activity-languages'), js('hi-books'), js('hi-careers')]);
    expect(languages.gu).toEqual([js('gu'), js('gu-books')]);
    // Without ranks the order is the files' own (as before).
    expect(planPrecache(files, [], bases).languages.hi[0]).toBe(js('hi-books'));
  });

  it('asks the worker again when the device is back online, for the language in use only', async () => {
    const posted: unknown[] = [];
    const handlers: Record<string, (() => void)[]> = {};
    vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ active: { postMessage: (m: unknown) => posted.push(m) } }) } });
    vi.stubGlobal('window', { addEventListener: (type: string, fn: () => void) => (handlers[type] ??= []).push(fn) });
    const { setLanguage } = await import('../src/i18n');
    await setLanguage('gu');
    await new Promise((r) => setTimeout(r, 0));
    expect(posted).toEqual([{ type: 'cache-language', lang: 'gu' }]);
    await setLanguage('hi');
    expect(handlers.online).toHaveLength(1);
    handlers.online[0]();
    await new Promise((r) => setTimeout(r, 0));
    expect(posted.at(-1)).toEqual({ type: 'cache-language', lang: 'hi' });
    const before = posted.length;
    await setLanguage('en');
    handlers.online[0]();
    await new Promise((r) => setTimeout(r, 0));
    expect(posted).toHaveLength(before);
  });
});
