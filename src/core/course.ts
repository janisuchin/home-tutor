/**
 * Round 23 (D-166): the class book engine. Pure functions over a CourseBook and the child's progress
 * (completed lessons and test scores from the event log), shared by the screens and the tests.
 *
 * Ids: chapter `<prefix>-<band digits>-c<nn>` (ma-911-c03), lesson `<chapter>-l<n>` (ma-911-c03-l2),
 * chapter test `<chapter>-test`. Finishing a lesson writes a `completed` event with the lesson id;
 * the chapter test writes a `check` event with the test id and the score (no new event kinds, so sync,
 * the passport and the reports keep working unchanged).
 */
import { AGE_BANDS, COURSE_SUBJECTS, type AgeBand, type CourseBook, type CourseChapter, type CourseLesson, type CourseSubject } from './content-types';

export const COURSE_PREFIX: Record<CourseSubject, string> = { mathematics: 'ma', science: 'sc', history: 'hi', geography: 'ge' };
export const BAND_DIGITS: Record<AgeBand, string> = { '3-5': '35', '6-8': '68', '9-11': '911', '12-14': '1214', '15-17': '1517' };
/** A chapter test is passed with 70% or more. */
export const PASS_MARK = 0.7;

const PREFIX_SUBJECT = Object.fromEntries(Object.entries(COURSE_PREFIX).map(([s, p]) => [p, s])) as Record<string, CourseSubject>;
const DIGITS_BAND = Object.fromEntries(Object.entries(BAND_DIGITS).map(([b, d]) => [d, b])) as Record<string, AgeBand>;
const CHAPTER_RE = /^(ma|sc|hi|ge)-(35|68|911|1214|1517)-c(\d{2})$/;
const LESSON_RE = /^((?:ma|sc|hi|ge)-(?:35|68|911|1214|1517)-c\d{2})-l(\d)$/;

export function isCourseSubject(s: string): s is CourseSubject {
  return (COURSE_SUBJECTS as readonly string[]).includes(s);
}

export function chapterId(subject: CourseSubject, band: AgeBand, n: number): string {
  return `${COURSE_PREFIX[subject]}-${BAND_DIGITS[band]}-c${String(n).padStart(2, '0')}`;
}

export function parseChapterId(id: string): { subject: CourseSubject; band: AgeBand; n: number } | undefined {
  const m = CHAPTER_RE.exec(id);
  if (!m) return undefined;
  return { subject: PREFIX_SUBJECT[m[1]], band: DIGITS_BAND[m[2]], n: Number(m[3]) };
}

export function parseLessonId(id: string): { chapterId: string; n: number } | undefined {
  const m = LESSON_RE.exec(id);
  return m ? { chapterId: m[1], n: Number(m[2]) } : undefined;
}

export function testIdOf(chapterIdValue: string): string {
  return `${chapterIdValue}-test`;
}

/** True for any id the class book writes into the event log (a lesson or a chapter test). */
export function isCourseEventId(id: string): boolean {
  return LESSON_RE.test(id) || (id.endsWith('-test') && CHAPTER_RE.test(id.slice(0, -5)));
}

export function isWritten(ch: CourseChapter): boolean {
  return !!ch.lessons?.length;
}

export type ChapterStatus = 'done' | 'started' | 'todo' | 'planned';

export interface ChapterProgress {
  chapter: CourseChapter;
  written: boolean;
  lessons: number;
  lessonsDone: number;
  testScore?: number;
  status: ChapterStatus;
}

/** Progress of one chapter from the completed lessons and the best test score. */
export function chapterProgress(ch: CourseChapter, completed: ReadonlyMap<string, number>, scores: ReadonlyMap<string, number>): ChapterProgress {
  const written = isWritten(ch);
  const lessons = ch.lessons?.length ?? 0;
  const lessonsDone = (ch.lessons ?? []).filter((l) => completed.has(l.id)).length;
  const testScore = scores.get(testIdOf(ch.id));
  let status: ChapterStatus;
  if (!written) status = 'planned';
  else if ((testScore ?? 0) >= PASS_MARK || (lessonsDone === lessons && !ch.test?.length)) status = 'done';
  else if (lessonsDone > 0 || testScore !== undefined) status = 'started';
  else status = 'todo';
  return { chapter: ch, written, lessons, lessonsDone, testScore, status };
}

export interface NextInBook {
  chapter: CourseChapter;
  /** The lesson to open next; undefined means the chapter test is next. */
  lesson?: CourseLesson;
}

export interface BookProgress {
  chapters: ChapterProgress[];
  written: number;
  done: number;
  /** The first written chapter that is not done: its first unfinished lesson, or its test. */
  next?: NextInBook;
}

export function bookProgress(book: CourseBook, completed: ReadonlyMap<string, number>, scores: ReadonlyMap<string, number>): BookProgress {
  const chapters = book.chapters.map((c) => chapterProgress(c, completed, scores));
  const written = chapters.filter((c) => c.written).length;
  const done = chapters.filter((c) => c.status === 'done').length;
  let next: NextInBook | undefined;
  for (const c of chapters) {
    if (!c.written || c.status === 'done') continue;
    const lesson = c.chapter.lessons!.find((l) => !completed.has(l.id));
    next = { chapter: c.chapter, lesson };
    break;
  }
  return { chapters, written, done, next };
}

/** Find a chapter and, for a lesson id, the lesson, in a loaded book. */
export function findInBook(book: CourseBook, id: string): { chapter: CourseChapter; lesson?: CourseLesson; index?: number } | undefined {
  const lp = parseLessonId(id);
  const cid = lp ? lp.chapterId : id.endsWith('-test') ? id.slice(0, -5) : id;
  const chapter = book.chapters.find((c) => c.id === cid);
  if (!chapter) return undefined;
  if (!lp) return { chapter };
  const index = (chapter.lessons ?? []).findIndex((l) => l.id === id);
  return index >= 0 ? { chapter, lesson: chapter.lessons![index], index } : undefined;
}

/** The lesson after this one in the same chapter, if any. */
export function lessonAfter(chapter: CourseChapter, lessonId: string): CourseLesson | undefined {
  const ls = chapter.lessons ?? [];
  const i = ls.findIndex((l) => l.id === lessonId);
  return i >= 0 ? ls[i + 1] : undefined;
}

/** Score a test: the share of right answers (0..1). */
export function scoreTest(answers: (number | undefined)[], correct: number[]): number {
  if (!correct.length) return 0;
  const right = correct.filter((a, i) => answers[i] === a).length;
  return right / correct.length;
}

/** Bands in order, for the band chips (a child can open a younger or older book). */
export const COURSE_BANDS: readonly AgeBand[] = AGE_BANDS;

/** The file name of a book, also used by the loaders: <subject>-<band>. */
export function bookKey(subject: CourseSubject, band: AgeBand): string {
  return `${subject}-${band}`;
}

/**
 * A "Your country" chapter (history and geography) lists the family's own country items: native to
 * the home or heritage country, in the chapter's subject and age band, home country first.
 */
export function countryItems<T extends { id: string; countries?: string[]; ageBands: readonly string[] }>(
  items: readonly T[],
  subjectOf: (i: T) => string | undefined,
  subject: CourseSubject,
  band: AgeBand,
  countries: { home?: string; heritage?: string },
): T[] {
  const list = [countries.home, countries.heritage].filter((c): c is string => !!c);
  const out: T[] = [];
  for (const c of list) for (const i of items) if (i.countries?.includes(c) && subjectOf(i) === subject && i.ageBands.includes(band) && !out.includes(i)) out.push(i);
  return out;
}

/**
 * A board line laid out in columns (a column sum, a grid, a table): it starts with a space or has two
 * spaces in a row between words. The Board shows such a line in an even-width font so it lines up.
 */
export function isAlignedLine(line: string): boolean {
  return /^ +\S/.test(line) || /\S {2,}\S/.test(line);
}
