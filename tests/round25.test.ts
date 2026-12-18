/**
 * Round 25: the class books are served split (D-174): each book's contents (an outline for each written
 * chapter) and one part per written chapter, in English and, for chapters translated in full, in Hindi
 * and Gujarati. The app loads a chapter's part when the chapter opens; Download for offline saves every
 * part. Joining the parts gives back the source book.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { bookProgress, bookWithPart, chapterProgress, hasFullText, isWritten, lessonOutlines, testCount, withPart } from '../src/core/course';
import { courseTextNotice, translateBook, type CourseBookText } from '../src/i18n/course-text';
import { joinBook, splitBook, splitBookText } from '../scripts/course-split';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const bookFiles = readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'));
const books = new Map(bookFiles.map((f) => [f.replace(/\.json$/, ''), read<CourseBook>(`content/course/${f}`)]));
const textFile = (lang: string, key: string) => `content/i18n/course/${lang}-${key}.json`;
const texts = (lang: string) =>
  [...books.keys()].filter((k) => existsSync(join(root, textFile(lang, k)))).map((k) => ({ key: k, text: read<CourseBookText>(textFile(lang, k)) }));
const kb = (x: unknown) => gzipSync(JSON.stringify(x)).length / 1024;

describe('round 25: the books are served split (D-174)', () => {
  it('every book splits into contents with outlines and a part per written chapter, and joins back exactly', () => {
    expect(books.size).toBe(20);
    for (const [key, book] of books) {
      const split = splitBook(book);
      const written = book.chapters.filter((c) => c.lessons?.length);
      expect(split.parts.map((p) => p.id), key).toEqual(written.map((c) => c.id));
      for (const ch of split.contents.chapters) {
        expect(ch.lessons, ch.id).toBeUndefined();
        expect(ch.test, ch.id).toBeUndefined();
        const src = book.chapters.find((c) => c.id === ch.id)!;
        if (src.lessons?.length) {
          expect(ch.outline!.lessons).toEqual(src.lessons.map((l) => ({ id: l.id, title: l.title, minutes: l.minutes, goal: l.goal })));
          expect(ch.outline!.test).toBe(src.test?.length ?? 0);
        } else expect(ch.outline, ch.id).toBeUndefined();
        // The contents keep every contents field of the chapter.
        for (const k of ['id', 'n', 'title', 'bigIdea', 'learn', 'plan', 'words', 'boards', 'needs', 'steps', 'hardPart', 'teachTip'] as const) expect(ch[k], `${ch.id} ${k}`).toEqual(src[k]);
      }
      expect(joinBook(split), key).toEqual(book);
    }
  });

  it('a book opens from small contents and each chapter part stays small', () => {
    for (const [key, book] of books) {
      const split = splitBook(book);
      expect(kb(split.contents), key).toBeLessThan(30);
      for (const p of split.parts) expect(kb(p), p.id).toBeLessThan(60);
    }
  });

  it('progress, the next lesson and the written count are the same from the contents as from the whole book', () => {
    for (const book of books.values()) {
      const contents = splitBook(book).contents;
      const written = book.chapters.filter((c) => c.lessons?.length);
      // A child who finished the first lesson of every written chapter and passed the first chapter's test.
      const completed = new Map(written.map((c) => [c.lessons![0].id, 1]));
      const scores = new Map(written.length ? [[`${written[0].id}-test`, 0.8]] : []);
      expect(bookProgress(contents, completed, scores).written).toBe(written.length);
      const a = bookProgress(book, completed, scores);
      const b = bookProgress(contents, completed, scores);
      expect(b.done).toBe(a.done);
      expect(b.next?.chapter.id).toBe(a.next?.chapter.id);
      expect(b.next?.lesson?.id).toBe(a.next?.lesson?.id);
      expect(b.next?.lesson?.title).toBe(a.next?.lesson?.title);
      for (let i = 0; i < book.chapters.length; i++) {
        const x = chapterProgress(book.chapters[i], completed, scores);
        const y = chapterProgress(contents.chapters[i], completed, scores);
        expect({ ...y, chapter: undefined }).toEqual({ ...x, chapter: undefined });
        expect(isWritten(contents.chapters[i])).toBe(!!book.chapters[i].lessons?.length);
        expect(testCount(contents.chapters[i])).toBe(book.chapters[i].test?.length ?? 0);
      }
    }
  });

  it('a chapter whose lessons are all done but whose test is not taken is not done from the contents either', () => {
    const book = books.get('mathematics-9-11')!;
    const ch = splitBook(book).contents.chapters[0];
    const done = new Map(lessonOutlines(ch).map((l) => [l.id, 1]));
    expect(chapterProgress(ch, done, new Map()).status).toBe('started');
  });

  it('lays a part into its chapter only: the full lessons and test, the outline kept', () => {
    const book = books.get('science-9-11')!;
    const split = splitBook(book);
    const part = split.parts[1];
    const merged = bookWithPart(split.contents, part);
    const i = merged.chapters.findIndex((c) => c.id === part.id);
    expect(hasFullText(merged.chapters[i])).toBe(true);
    expect(merged.chapters[i].lessons).toEqual(book.chapters[i].lessons);
    expect(merged.chapters[i].test).toEqual(book.chapters[i].test);
    expect(merged.chapters[i].outline).toEqual(split.contents.chapters[i].outline);
    expect(merged.chapters.filter((c) => hasFullText(c)).length).toBe(1);
    // A part of another chapter, or an empty one, changes nothing.
    const other: CourseChapter = split.contents.chapters[0];
    expect(withPart(other, part)).toBe(other);
    expect(withPart(other, { id: other.id, lessons: [], test: [] })).toBe(other);
    expect(bookWithPart(split.contents, { id: 'xx-911-c99', lessons: [], test: [] })).toBe(split.contents);
  });

  it('splits each translation: a part and an outline only for the chapters translated in full', () => {
    for (const lang of ['hi', 'gu']) {
      const list = texts(lang);
      expect(list.length, lang).toBe(20);
      for (const { key, text } of list) {
        const book = books.get(key)!;
        const split = splitBookText(text, book);
        const full = translateBook(book, text).full;
        expect(new Set(Object.keys(split.parts)), `${lang} ${key}`).toEqual(full);
        for (const [id, ch] of Object.entries(split.contents.chapters)) {
          expect(ch.lessons, id).toBeUndefined();
          expect(ch.test, id).toBeUndefined();
          if (full.has(id)) {
            const lessons = text.chapters[id].lessons as { title: string; goal: string }[];
            expect((ch.outline as { lessons: unknown[] }).lessons).toEqual(lessons.map((l) => ({ title: l.title, goal: l.goal })));
            expect(split.parts[id]).toEqual({ lessons: text.chapters[id].lessons, test: text.chapters[id].test });
          } else expect(ch.outline, id).toBeUndefined();
        }
      }
    }
  });

  it('the split translation reads the same as the whole one: titles, full chapters, notices and the laid-in lessons', () => {
    for (const lang of ['hi', 'gu']) {
      for (const { key, text } of texts(lang)) {
        const book = books.get(key)!;
        const whole = translateBook(book, text);
        const sb = splitBook(book);
        const st = splitBookText(text, book);
        const fromContents = translateBook(sb.contents, st.contents);
        expect(fromContents.full, `${lang} ${key}`).toEqual(whole.full);
        expect(courseTextNotice(lang, fromContents)).toBe(courseTextNotice(lang, whole));
        for (let i = 0; i < book.chapters.length; i++) {
          const id = book.chapters[i].id;
          expect(fromContents.book.chapters[i].title).toBe(whole.book.chapters[i].title);
          expect(courseTextNotice(lang, fromContents, id)).toBe(courseTextNotice(lang, whole, id));
          // The outline shows the translated lesson titles of a chapter translated in full.
          expect(lessonOutlines(fromContents.book.chapters[i]).map((l) => l.title)).toEqual(lessonOutlines(whole.book.chapters[i]).map((l) => l.title));
        }
        // Open each written chapter the way the app does: its English part, and its translated part if full.
        for (const part of sb.parts) {
          const trCh = st.contents.chapters[part.id];
          const tp = st.parts[part.id];
          const text2 = tp ? { ...st.contents, chapters: { ...st.contents.chapters, [part.id]: { ...trCh, ...tp } } } : st.contents;
          const opened = translateBook(bookWithPart(sb.contents, part), text2);
          const i = book.chapters.findIndex((c) => c.id === part.id);
          expect(opened.book.chapters[i].lessons, `${lang} ${part.id}`).toEqual(whole.book.chapters[i].lessons);
          expect(opened.book.chapters[i].test).toEqual(whole.book.chapters[i].test);
          expect(courseTextNotice(lang, opened, part.id)).toBe(courseTextNotice(lang, whole, part.id));
        }
      }
    }
  });

  it('an English part that loaded without its translated part shows the chapter in English, and says so', () => {
    const key = 'mathematics-9-11';
    const book = books.get(key)!;
    const text = read<CourseBookText>(textFile('hi', key));
    const sb = splitBook(book);
    const st = splitBookText(text, book);
    const id = sb.parts[0].id;
    expect(st.parts[id]).toBeDefined();
    const opened = translateBook(bookWithPart(sb.contents, sb.parts[0]), st.contents);
    expect(opened.full.has(id)).toBe(false);
    expect(opened.book.chapters[0].lessons).toEqual(book.chapters[0].lessons);
    expect(courseTextNotice('hi', opened, id)).toBe('chapter-english');
  });
});

describe('round 25: the chapters written and translated (D-173, D-175)', () => {
  const chapter = (key: string, id: string) => books.get(key)!.chapters.find((c) => c.id === id)!;
  const childText = (c: CourseChapter) =>
    JSON.stringify({ title: c.title, bigIdea: c.bigIdea, learn: c.learn, plan: c.plan, words: c.words, hardPart: c.hardPart, teachTip: c.teachTip, lessons: c.lessons, test: c.test });

  it('chapters 7 and 8 of maths and science 3-5 and 6-8 and maths 9-11 and 12-14, and chapter 4 of every history book, are written', () => {
    const want = [
      ...['mathematics-3-5:ma-35', 'mathematics-6-8:ma-68', 'mathematics-9-11:ma-911', 'mathematics-12-14:ma-1214', 'science-3-5:sc-35', 'science-6-8:sc-68'].flatMap((x) => {
        const [key, p] = x.split(':');
        return [`${key}:${p}-c07`, `${key}:${p}-c08`];
      }),
      ...['3-5:35', '6-8:68', '9-11:911', '12-14:1214', '15-17:1517'].map((x) => `history-${x.split(':')[0]}:hi-${x.split(':')[1]}-c04`),
    ];
    expect(want).toHaveLength(17);
    for (const w of want) {
      const [key, id] = w.split(':');
      const c = chapter(key, id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const lang of ['hi', 'gu']) {
        const t = read<CourseBookText>(textFile(lang, key)).chapters[id] as { title?: string; plan?: string[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t?.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
      }
    }
  });

  it('chapter 2 of every maths and science book and of history 3-5 to 9-11 reads in full in Hindi and Gujarati', () => {
    for (const lang of ['hi', 'gu']) {
      for (const { key, text } of texts(lang)) {
        const full = translateBook(books.get(key)!, text).full;
        const p = books.get(key)!.chapters[0].id.replace(/-c01$/, '');
        if (key.startsWith('mathematics') || key.startsWith('science')) expect(full.has(`${p}-c02`), `${lang} ${key}`).toBe(true);
        if (['history-3-5', 'history-6-8', 'history-9-11'].includes(key)) expect(full.has(`${p}-c02`), key).toBe(true);
        expect(full.has(`${p}-c01`), `${lang} ${key}`).toBe(true);
      }
    }
  });

  it('the scope rule holds: science 12-14 chapters 2 and 3 name no disease, pathogen or immune defence, and science 6-8 chapter 7 teaches no diet or health topic', () => {
    const disease = /antibod|pathogen|influenza|\bflu\b|malaria|tubercul|measles|chickenpox|cholera|covid|vaccin|immun|infect|disease|food poisoning/i;
    for (const id of ['sc-1214-c02', 'sc-1214-c03']) expect(childText(chapter('science-12-14', id)), id).not.toMatch(disease);
    expect(childText(chapter('science-6-8', 'sc-68-c07'))).not.toMatch(/diet|food group|tooth decay|disease|vitamin|calorie|nutri|puberty|medicine/i);
  });

  it('house words settled this round stay settled: the Hindi leaf is पत्ती, the Gujarati Ben is બૅન', () => {
    for (const key of ['mathematics-3-5', 'science-3-5', 'science-6-8', 'science-9-11']) {
      const s = JSON.stringify(read(textFile('hi', key)));
      // cabbage (पत्तागोभी) is another word, not the leaf (round 28)
      expect(s.replace(/ताश के पत्ते|पत्तागोभी/g, ''), key).not.toMatch(/पत्त[ाे]/);
    }
    for (const key of ['mathematics-3-5', 'science-6-8']) {
      const s = JSON.stringify(read(textFile('gu', key)));
      expect(s, key).toMatch(/બૅન/);
      expect(s, key).not.toMatch(/બેન([^ીો]|$)/);
    }
  });
});

describe('round 25: the built files and Download for offline (D-174)', () => {
  const pub = join(root, 'public', 'content', 'course');
  const built = existsSync(pub);

  it.skipIf(!built)('the build wrote each book as contents plus a part per written chapter, and the native index lists them', () => {
    for (const [key, book] of books) {
      const contents = JSON.parse(readFileSync(join(pub, `${key}.json`), 'utf8')) as CourseBook;
      expect(contents.chapters.every((c) => !c.lessons && !c.test)).toBe(true);
      for (const c of book.chapters.filter((x) => x.lessons?.length)) expect(existsSync(join(pub, key, `${c.id}.json`)), c.id).toBe(true);
    }
    const index = readFileSync(join(root, 'src', 'content-generated', 'index.ts'), 'utf8');
    expect(index).toContain('export const courseParts');
    expect(index).toContain('export const courseTextParts');
    expect(index).toContain('"mathematics-9-11/ma-911-c01"');
    expect(index).toContain('"hi/mathematics-9-11/ma-911-c01"');
  });

  afterEach(() => vi.unstubAllGlobals());

  it.skipIf(!built)('Download for offline lists every book, every written chapter part and the family language parts', async () => {
    const served = (url: string) => join(root, 'public', url.replace(/^\//, ''));
    vi.stubGlobal('fetch', async (url: string) => {
      const p = served(url);
      if (!existsSync(p)) return new Response('not found', { status: 404 });
      return new Response(readFileSync(p, 'utf8'), { status: 200, headers: { 'content-type': 'application/json' } });
    });
    const { courseOfflinePaths } = await import('../src/content/loader.web');
    const en = await courseOfflinePaths('en');
    const written = [...books.values()].reduce((n, b) => n + b.chapters.filter((c) => c.lessons?.length).length, 0);
    expect(en.length).toBe(20 + written);
    expect(en).toContain('/content/course/science-12-14/sc-1214-c01.json');
    expect(en.every((p) => !p.startsWith('/content/course/hi/'))).toBe(true);
    const hi = await courseOfflinePaths('hi');
    const full = texts('hi').reduce((n, { key, text }) => n + translateBook(books.get(key)!, text).full.size, 0);
    expect(hi.length).toBe(20 + written + 20 + full);
    expect(hi).toContain('/content/course/hi/mathematics-9-11/ma-911-c01.json');
    for (const p of hi) expect(existsSync(served(p)), p).toBe(true);
  });
});
