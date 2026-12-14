/**
 * Round 23 (owner asks): the school look from 11 (D-165) and the class books (D-166).
 *  - From the 11th birthday the default look is the chalkboard and Sprout is off by default; adult
 *    screens use the chalkboard unless the family picks another look; the screens that print keep a
 *    white paper look.
 *  - The class book engine: ids, progress per chapter and book, what comes next, the chapter test score.
 *  - The class books themselves: one per subject and age band, every chapter checked by the validator,
 *    written chapters teaching before they ask.
 */
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { root } from './helpers';
import {
  ADULT_LOOKS,
  BOARD,
  DEFAULT_ADULT_LOOK,
  LOOKS,
  PAPER_LOOK,
  SCHOOL_LOOK_AGE,
  activeTheme,
  adultLookFor,
  childThemes,
  contrast,
  defaultLook,
  isPrintRoute,
  sproutByDefault,
  themeForChild,
} from '../src/ui/looks';
import {
  PASS_MARK,
  bookKey,
  bookProgress,
  chapterId,
  chapterProgress,
  findInBook,
  isAlignedLine,
  isCourseEventId,
  lessonAfter,
  parseChapterId,
  parseLessonId,
  scoreTest,
  testIdOf,
} from '../src/core/course';
import { AGE_BANDS, COURSE_SUBJECTS, type CourseBook, type CourseChapter, type CourseLesson } from '../src/core/content-types';
import { readCourseBooks, validateCourse } from '../scripts/validate-course';
import { readSources } from '../scripts/content-source';

const now = new Date('2026-12-13T10:00:00Z');

describe('the school look from 11 (D-165)', () => {
  it('the chalkboard is the default from the 11th birthday, the stage look before', () => {
    expect(SCHOOL_LOOK_AGE).toBe(11);
    expect(defaultLook(2, 10)).toBe('classroom');
    expect(defaultLook(2, 11)).toBe('chalkboard');
    expect(defaultLook(3, 13)).toBe('chalkboard');
    expect(defaultLook(4, 16)).toBe('chalkboard');
    expect(defaultLook(0, 4)).toBe('playful');
    expect(themeForChild({ birth: '2015-11' }, now).id).toBe('chalkboard'); // 11 years old
    expect(themeForChild({ birth: '2016-01' }, now).id).toBe('classroom'); // 10 years old
  });
  it('Sprout is off by default from 11 and can still be switched on', () => {
    expect(sproutByDefault(2, 10)).toBe(true);
    expect(sproutByDefault(2, 11)).toBe(false);
    expect(themeForChild({ birth: '2015-11' }, now).sprout).toBe(false);
    expect(themeForChild({ birth: '2015-11', sprout: true }, now).sprout).toBe(true);
    expect(themeForChild({ birth: '2019-01' }, now).sprout).toBe(true);
  });
  it('the other looks stay open to pick, and a pick wins over the default', () => {
    expect(childThemes(12, 3)).toEqual(['study', 'chalkboard', 'notebook']);
    expect(activeTheme(3, 12, 'study', false)).toBe('study');
    expect(activeTheme(3, 12, 'notebook', false)).toBe('notebook');
    expect(activeTheme(3, 12, undefined, false)).toBe('chalkboard');
    expect(activeTheme(2, 12, 'playful', true)).toBe('playful'); // a parent's lock still wins
  });
  it('adult screens use the chalkboard unless the family picks another look; printing screens keep white paper', () => {
    expect(DEFAULT_ADULT_LOOK).toBe('chalkboard');
    expect(adultLookFor('/', undefined)).toBe('chalkboard');
    expect(adultLookFor('/parent', undefined)).toBe('chalkboard');
    expect(adultLookFor('/parent/settings', 'notebook')).toBe('notebook');
    expect(adultLookFor('/parent', 'study')).toBe('chalkboard'); // not an adult look
    for (const p of ['/parent/letter', '/parent/ladder-report', '/print/child-0', '/classroom/report', '/classroom/letter', '/classroom/notes', '/classroom/ladder', '/teach', '/teach?item=x'])
      expect(adultLookFor(p, 'chalkboard'), p).toBe(PAPER_LOOK);
    expect(isPrintRoute('/parent/letters-and-more')).toBe(false);
    expect(isPrintRoute('/teacher')).toBe(false);
    expect(LOOKS[PAPER_LOOK].dark).toBeFalsy();
    for (const id of ADULT_LOOKS) expect(LOOKS[id]).toBeTruthy();
  });
  it('the board panel keeps chalk readable in every look', () => {
    expect(contrast(BOARD.text, BOARD.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(BOARD.chalk, BOARD.bg)).toBeGreaterThanOrEqual(4.5);
  });
});

const q = (answer = 0) => ({ question: 'Q?', options: ['a', 'b', 'c'], answer, explain: 'Because.' });
function lesson(id: string): CourseLesson {
  return {
    id,
    title: `Lesson ${id}`,
    minutes: 30,
    goal: 'Do it.',
    hook: 'Why.',
    pages: [],
    examples: [],
    together: [q()],
    practice: [q(), q(1)],
    remember: ['r'],
    tutor: { prepare: 'p', steps: ['s'], mistakes: ['m'], ifStuck: 'i', stretch: 's' },
  };
}
function chapter(n: number, written: boolean): CourseChapter {
  const id = chapterId('mathematics', '9-11', n);
  return {
    id,
    n,
    title: `Chapter ${n}`,
    bigIdea: 'Big.',
    learn: ['a'],
    plan: ['one', 'two'],
    words: [],
    boards: [],
    needs: [],
    steps: [],
    hardPart: 'h',
    teachTip: 't',
    ...(written ? { lessons: [lesson(`${id}-l1`), lesson(`${id}-l2`)], test: [q(), q(), q()] } : {}),
  };
}
const book: CourseBook = { subject: 'mathematics', band: '9-11', intro: 'Intro', chapters: [chapter(1, true), chapter(2, true), chapter(3, false)] };

describe('the class book engine (D-166)', () => {
  it('builds and reads chapter, lesson and test ids', () => {
    expect(chapterId('science', '12-14', 4)).toBe('sc-1214-c04');
    expect(chapterId('history', '3-5', 12)).toBe('hi-35-c12');
    expect(parseChapterId('ge-1517-c07')).toEqual({ subject: 'geography', band: '15-17', n: 7 });
    expect(parseChapterId('ma-1011-c01')).toBeUndefined();
    expect(parseLessonId('ma-911-c03-l2')).toEqual({ chapterId: 'ma-911-c03', n: 2 });
    expect(parseLessonId('ma-911-c03')).toBeUndefined();
    expect(testIdOf('sc-68-c01')).toBe('sc-68-c01-test');
    expect(isCourseEventId('sc-68-c01-test')).toBe(true);
    expect(isCourseEventId('ma-911-c03-l2')).toBe(true);
    expect(isCourseEventId('ma-paper-ball-scores')).toBe(false);
    expect(bookKey('science', '6-8')).toBe('science-6-8');
  });
  it('works out each chapter: to do, started, done (lessons and a passed test) and planned', () => {
    const none = new Map<string, number>();
    expect(chapterProgress(book.chapters[0], none, none).status).toBe('todo');
    expect(chapterProgress(book.chapters[2], none, none).status).toBe('planned');
    const one = new Map([['ma-911-c01-l1', 1]]);
    expect(chapterProgress(book.chapters[0], one, none)).toMatchObject({ status: 'started', lessonsDone: 1, lessons: 2 });
    const both = new Map([['ma-911-c01-l1', 1], ['ma-911-c01-l2', 1]]);
    expect(chapterProgress(book.chapters[0], both, none).status).toBe('started'); // the test is still to pass
    expect(chapterProgress(book.chapters[0], both, new Map([['ma-911-c01-test', 0.5]])).status).toBe('started');
    expect(chapterProgress(book.chapters[0], both, new Map([['ma-911-c01-test', PASS_MARK]])).status).toBe('done');
    // A passed test counts even if a lesson was skipped (the child already knew it).
    expect(chapterProgress(book.chapters[0], none, new Map([['ma-911-c01-test', 1]])).status).toBe('done');
  });
  it('points to the next lesson, then the chapter test, then the next chapter', () => {
    const none = new Map<string, number>();
    expect(bookProgress(book, none, none).next).toMatchObject({ chapter: { id: 'ma-911-c01' }, lesson: { id: 'ma-911-c01-l1' } });
    const both = new Map([['ma-911-c01-l1', 1], ['ma-911-c01-l2', 1]]);
    const atTest = bookProgress(book, both, none);
    expect(atTest.next?.chapter.id).toBe('ma-911-c01');
    expect(atTest.next?.lesson).toBeUndefined();
    const passed = bookProgress(book, both, new Map([['ma-911-c01-test', 0.9]]));
    expect(passed).toMatchObject({ done: 1, written: 2 });
    expect(passed.next?.lesson?.id).toBe('ma-911-c02-l1');
    const all = bookProgress(book, both, new Map([['ma-911-c01-test', 0.9], ['ma-911-c02-test', 0.8]]));
    expect(all.next).toBeUndefined(); // only planned chapters are left
  });
  it('shows a board line laid out in columns in an even-width font, and an ordinary line in chalk handwriting', () => {
    expect(isAlignedLine('   347')).toBe(true);
    expect(isAlignedLine('+  125')).toBe(true);
    expect(isAlignedLine('Row 2:  [ ]  [ ]  [▲]')).toBe(true);
    expect(isAlignedLine('1 part = 36 / 3 = 12')).toBe(false);
    expect(isAlignedLine('Equivalent fractions name the same amount')).toBe(false);
  });

  it('finds lessons, the lesson after and scores a test', () => {
    expect(findInBook(book, 'ma-911-c02-l2')).toMatchObject({ chapter: { id: 'ma-911-c02' }, index: 1 });
    expect(findInBook(book, 'ma-911-c02-test')?.chapter.id).toBe('ma-911-c02');
    expect(findInBook(book, 'ma-911-c09-l1')).toBeUndefined();
    expect(findInBook(book, 'ma-911-c01-l7')).toBeUndefined();
    expect(lessonAfter(book.chapters[0], 'ma-911-c01-l1')?.id).toBe('ma-911-c01-l2');
    expect(lessonAfter(book.chapters[0], 'ma-911-c01-l2')).toBeUndefined();
    expect(scoreTest([0, 1, 2, undefined], [0, 1, 0, 0])).toBe(0.5);
    expect(scoreTest([], [])).toBe(0);
  });
});

describe('the class books (D-166)', () => {
  const steps = new Set(readSources(root).ladders.flatMap((l) => l.steps.map((s) => s.id)));
  const books = readCourseBooks(root);
  let tmp = '';
  afterEach(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    tmp = '';
  });

  it('there is one book per class-book subject and age band, and every one passes the validator', () => {
    for (const s of COURSE_SUBJECTS) for (const b of AGE_BANDS) expect(books.has(bookKey(s, b)), bookKey(s, b)).toBe(true);
    const stats: Record<string, number> = {};
    expect(validateCourse(root, steps, stats)).toEqual([]);
    expect(stats.courseBooks).toBe(20);
    expect(stats.courseChapters).toBeGreaterThanOrEqual(200);
  });

  it('every maths and science book has its first chapters written in full', () => {
    for (const s of ['mathematics', 'science'] as const)
      for (const b of AGE_BANDS) {
        const bk = books.get(bookKey(s, b))!;
        expect(bk.chapters.slice(0, 3).every((c) => c.lessons?.length), bookKey(s, b)).toBe(true);
      }
  });

  it('a written lesson teaches before it asks: pages and board notes come before the practice', () => {
    for (const bk of books.values())
      for (const c of bk.chapters)
        for (const l of c.lessons ?? []) {
          expect(l.pages.length, l.id).toBeGreaterThanOrEqual(3);
          expect(l.examples.length, l.id).toBeGreaterThanOrEqual(2);
          expect(l.pages.reduce((n, p) => n + p.text.split(/\s+/).length, 0), l.id).toBeGreaterThanOrEqual(bk.band === '3-5' ? 90 : 180);
          expect(l.tutor.steps.length, l.id).toBeGreaterThanOrEqual(4);
        }
  });

  it('every chapter names at least two school boards and the ladder steps it links exist', () => {
    for (const bk of books.values())
      for (const c of bk.chapters) {
        expect(c.boards.length, c.id).toBeGreaterThanOrEqual(2);
        for (const s of c.steps) expect(steps.has(s), `${c.id} ${s}`).toBe(true);
      }
  });

  it('the validator refuses a broken chapter (a lesson that only asks, a wrong answer index, no source)', () => {
    tmp = mkdtempSync(join(tmpdir(), 'ht-course-'));
    cpSync(join(root, 'content'), join(tmp, 'content'), { recursive: true });
    const file = join(tmp, 'content', 'course', 'mathematics-9-11.json');
    const bk = JSON.parse(readFileSync(file, 'utf8')) as CourseBook;
    const ch = bk.chapters.find((c) => c.lessons?.length)!;
    ch.lessons![0].pages = ch.lessons![0].pages.slice(0, 1);
    ch.lessons![0].practice[0].answer = 9;
    ch.boards = [{ board: 'X', where: 'Y', url: 'http://not-secure.example' }];
    ch.lessons![1].examples[0].steps[0] = '1. Count the tens.';
    ch.lessons![1].practice[0].explain = 'The second option is right because 4 tens are 40.';
    writeFileSync(file, JSON.stringify(bk));
    const errs = validateCourse(tmp, steps).join('\n');
    expect(errs).toContain('pages needs 3-6');
    expect(errs).toContain('answer index out of range');
    expect(errs).toContain('boards needs 2-8');
    expect(errs).toContain('a step starts with its own number');
    expect(errs).toContain('names an option by its place');
  });
});
