/**
 * Round 23 (D-166): rules for the class books in content/course/<subject>-<band>.json.
 *  - one book per class-book subject and age band (4 x 5 = 20), its subject and band matching the file name;
 *  - chapters numbered from 1 with ids <prefix>-<band digits>-c<nn>, a big idea, 3-7 things to learn,
 *    a 2-5 lesson plan, key words, at least two school boards with an https source, earlier chapters
 *    it needs (that exist), ladder steps that exist, what children find hard and a way to teach it;
 *  - a written chapter has one lesson per plan line (same titles, ids <chapter>-l<n>) and an 8-12
 *    question test; a lesson teaches before it asks: a goal, a hook, 3-6 pages of 30-220 words with
 *    board notes, 2-4 worked examples, 1-2 questions together, 5-10 practice questions, 3-7 points to
 *    remember and a tutor script (get ready, 4-10 steps, 2-6 usual mistakes, if stuck, stretch).
 *
 * Run alone while writing: npx tsx scripts/validate-course.ts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AGE_BANDS, COURSE_SUBJECTS, type CheckQuestion, type CourseBook, type CourseChapter, type CourseLesson } from '../src/core/content-types';
import { bookKey, chapterId } from '../src/core/course';

const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

function checkQ(where: string, q: CheckQuestion | undefined, e: string[]) {
  if (!q || !str(q.question)) return void e.push(`${where}: question text required`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) return void e.push(`${where}: 2-4 options required`);
  if (q.options.some((o) => !str(o))) e.push(`${where}: every option needs text`);
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== q.options.length) e.push(`${where}: options must differ`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) e.push(`${where}: answer index out of range`);
  if (!str(q.explain)) e.push(`${where}: explain required`);
  else if (BY_POSITION.test(q.explain)) e.push(`${where}: the explanation names an option by its place (the screen mixes the order)`);
}

/** The screen mixes the order of the options, so "the first option" or "option B" can point at the wrong one. */
const BY_POSITION = /\b(first|second|third|fourth|last|top|bottom)( two| three)? (options?|answers?|choices?)\b|\b(option|answer|choice) ?[(]?[A-D1-4]\b[)]?/i;

function between(where: string, what: string, list: unknown, lo: number, hi: number, e: string[]): list is unknown[] {
  if (!Array.isArray(list)) {
    e.push(`${where}: ${what} must be a list`);
    return false;
  }
  if (list.length < lo || list.length > hi) e.push(`${where}: ${what} needs ${lo}-${hi} (has ${list.length})`);
  return true;
}

function checkLesson(w: string, l: CourseLesson, e: string[], stats: Record<string, number>) {
  if (typeof l.minutes !== 'number' || l.minutes < 10 || l.minutes > 60) e.push(`${w}: minutes must be 10-60`);
  for (const f of ['title', 'goal', 'hook'] as const) if (!str(l[f])) e.push(`${w}: ${f} required`);
  if (l.warmUp) checkQ(`${w} warmUp`, l.warmUp, e);
  if (between(w, 'pages', l.pages, 3, 6, e))
    l.pages.forEach((p, i) => {
      const pw = `${w} page ${i + 1}`;
      if (!str(p.heading)) e.push(`${pw}: heading required`);
      if (!str(p.text)) e.push(`${pw}: text required`);
      else if (words(p.text) < 30 || words(p.text) > 220) e.push(`${pw}: text must be 30-220 words (has ${words(p.text)})`);
      if (p.board !== undefined) {
        if (!Array.isArray(p.board) || p.board.length < 1 || p.board.length > 8) e.push(`${pw}: board needs 1-8 lines`);
        else for (const b of p.board) if (!str(b) || b.length > 140) e.push(`${pw}: board lines need text of at most 140 characters`);
      }
      if (p.check) checkQ(`${pw} check`, p.check, e);
      stats.coursePages = (stats.coursePages ?? 0) + 1;
    });
  if (Array.isArray(l.pages) && !l.pages.some((p) => p.board?.length)) e.push(`${w}: at least one page needs board notes`);
  if (between(w, 'examples', l.examples, 2, 4, e))
    l.examples.forEach((x, i) => {
      if (!str(x.problem) || !Array.isArray(x.steps) || !x.steps.length || x.steps.some((s) => !str(s)) || !str(x.answer)) e.push(`${w} example ${i + 1}: problem, steps and answer required`);
      else if (x.steps.some(numbered)) e.push(`${w} example ${i + 1}: a step starts with its own number (the screen numbers the steps)`);
    });
  if (between(w, 'together', l.together, 1, 2, e)) l.together.forEach((q, i) => checkQ(`${w} together ${i + 1}`, q, e));
  if (between(w, 'practice', l.practice, 5, 10, e)) l.practice.forEach((q, i) => checkQ(`${w} practice ${i + 1}`, q, e));
  stats.coursePractice = (stats.coursePractice ?? 0) + (l.practice?.length ?? 0);
  if (between(w, 'remember', l.remember, 3, 7, e)) for (const r of l.remember) if (!str(r)) e.push(`${w}: remember lines need text`);
  if (l.activity) {
    const a = l.activity;
    if (!str(a.title) || !Array.isArray(a.materials) || !a.materials.length || !Array.isArray(a.steps) || !a.steps.length) e.push(`${w} activity: title, materials and steps required`);
    if (a.safety !== undefined && !str(a.safety)) e.push(`${w} activity: safety must have text`);
    if (Array.isArray(a.steps) && a.steps.some(numbered)) e.push(`${w} activity: a step starts with its own number (the screen numbers the steps)`);
  }
  const t = l.tutor;
  if (!t) e.push(`${w}: tutor script required`);
  else {
    if (!str(t.prepare)) e.push(`${w} tutor: prepare required`);
    if (between(`${w} tutor`, 'steps', t.steps, 4, 10, e)) for (const s of t.steps) if (!str(s)) e.push(`${w} tutor: steps need text`);
    if (Array.isArray(t.steps) && t.steps.some(numbered)) e.push(`${w} tutor: a step starts with its own number (the screen numbers the steps)`);
    if (between(`${w} tutor`, 'mistakes', t.mistakes, 2, 6, e)) for (const s of t.mistakes) if (!str(s)) e.push(`${w} tutor: mistakes need text`);
    if (!str(t.ifStuck)) e.push(`${w} tutor: ifStuck required`);
    if (!str(t.stretch)) e.push(`${w} tutor: stretch required`);
  }
}

/** Steps are numbered on screen, so a step that starts with its own number would show twice (1. 1. ...). */
const numbered = (s: unknown) => typeof s === 'string' && /^\s*(step\s*)?\d+[.)]\s/i.test(s);

export function checkChapter(book: CourseBook, ch: CourseChapter, i: number, ctx: { chapterIds: Set<string>; stepIds: Set<string> }, e: string[], stats: Record<string, number>) {
  const w = `course ${bookKey(book.subject, book.band)} chapter ${i + 1}`;
  if (ch.n !== i + 1) e.push(`${w}: n must be ${i + 1}`);
  if (ch.id !== chapterId(book.subject, book.band, i + 1)) e.push(`${w}: id must be ${chapterId(book.subject, book.band, i + 1)} (is ${ch.id})`);
  for (const f of ['title', 'bigIdea', 'hardPart', 'teachTip'] as const) if (!str(ch[f])) e.push(`${w}: ${f} required`);
  if (between(w, 'learn', ch.learn, 3, 7, e)) for (const s of ch.learn) if (!str(s)) e.push(`${w}: learn lines need text`);
  if (between(w, 'plan', ch.plan, 2, 5, e)) for (const s of ch.plan) if (!str(s)) e.push(`${w}: plan lines need text`);
  // Key words: a written chapter gives every word its meaning; a planned one may list the words only.
  if (between(w, 'words', ch.words, 3, 14, e))
    for (const k of ch.words) if (!str(k?.word) || (ch.lessons !== undefined && !str(k?.meaning))) e.push(`${w}: every key word needs word${ch.lessons !== undefined ? ' and meaning' : ''}`);
  if (between(w, 'boards', ch.boards, 2, 8, e))
    for (const b of ch.boards) if (!str(b?.board) || !str(b?.where) || !/^https:\/\//.test(b?.url ?? '')) e.push(`${w}: every board needs board, where and an https url`);
  if (!Array.isArray(ch.needs)) e.push(`${w}: needs must be a list`);
  else for (const n of ch.needs) if (!ctx.chapterIds.has(n)) e.push(`${w}: needs unknown chapter ${n}`);
  if (!Array.isArray(ch.steps)) e.push(`${w}: steps must be a list`);
  else for (const s of ch.steps) if (!ctx.stepIds.has(s)) e.push(`${w}: unknown ladder step ${s}`);
  stats.courseChapters = (stats.courseChapters ?? 0) + 1;
  if (ch.lessons === undefined) {
    if (ch.test !== undefined) e.push(`${w}: a test needs written lessons`);
    return;
  }
  stats.courseChaptersWritten = (stats.courseChaptersWritten ?? 0) + 1;
  if (!between(w, 'lessons', ch.lessons, 2, 5, e)) return;
  if (Array.isArray(ch.plan) && (ch.plan.length !== ch.lessons.length || ch.plan.some((p, k) => p !== ch.lessons![k].title))) e.push(`${w}: plan must list the lesson titles in order`);
  ch.lessons.forEach((l, k) => {
    if (l.id !== `${ch.id}-l${k + 1}`) e.push(`${w} lesson ${k + 1}: id must be ${ch.id}-l${k + 1}`);
    checkLesson(`${w} lesson ${k + 1}`, l, e, stats);
  });
  stats.courseLessons = (stats.courseLessons ?? 0) + ch.lessons.length;
  if (between(w, 'test', ch.test, 8, 12, e)) ch.test!.forEach((q, k) => checkQ(`${w} test ${k + 1}`, q, e));
  stats.courseTestQuestions = (stats.courseTestQuestions ?? 0) + (ch.test?.length ?? 0);
}

export const COURSE_DIR = join('content', 'course');

/** Reads every book that exists (keyed <subject>-<band>). */
export function readCourseBooks(root: string): Map<string, CourseBook> {
  const dir = join(root, COURSE_DIR);
  const out = new Map<string, CourseBook>();
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.startsWith('syllabus'))) out.set(f.replace(/\.json$/, ''), JSON.parse(readFileSync(join(dir, f), 'utf8')) as CourseBook);
  return out;
}

export function validateCourse(root: string, stepIds: Set<string>, stats: Record<string, number> = {}): string[] {
  const e: string[] = [];
  let books: Map<string, CourseBook>;
  try {
    books = readCourseBooks(root);
  } catch (err) {
    return [`course: a book is not valid JSON (${(err as Error).message})`];
  }
  for (const s of COURSE_SUBJECTS) for (const b of AGE_BANDS) if (!books.has(bookKey(s, b))) e.push(`course: book ${bookKey(s, b)} missing`);
  const chapterIds = new Set<string>();
  for (const book of books.values()) for (const c of book.chapters ?? []) chapterIds.add(c.id);
  for (const [key, book] of books) {
    if (bookKey(book.subject, book.band) !== key) {
      e.push(`course ${key}: subject and band must match the file name`);
      continue;
    }
    if (!str(book.intro)) e.push(`course ${key}: intro required`);
    if (!Array.isArray(book.chapters) || book.chapters.length < 4) {
      e.push(`course ${key}: at least 4 chapters required`);
      continue;
    }
    book.chapters.forEach((ch, i) => checkChapter(book, ch, i, { chapterIds, stepIds }, e, stats));
  }
  const ids = [...books.values()].flatMap((b) => (b.chapters ?? []).flatMap((c) => [c.id, ...(c.lessons ?? []).map((l) => l.id)]));
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) e.push(`course: duplicate ids ${[...new Set(dup)].join(', ')}`);
  stats.courseBooks = books.size;
  return e;
}

if (require.main === module) {
  const root = join(__dirname, '..');
  const ladders = ['mathematics', 'mathematics-2', 'mathematics-3', 'science', 'reading', 'writing', 'history', 'geography']
    .map((f) => join(root, 'content', 'curriculum', 'ladders', `${f}.json`))
    .filter(existsSync)
    .flatMap((p) => (JSON.parse(readFileSync(p, 'utf8')).steps as { id: string }[]).map((s) => s.id));
  const stats: Record<string, number> = {};
  const errors = validateCourse(root, new Set(ladders), stats);
  for (const x of errors) console.error('error:', x);
  console.log(JSON.stringify(stats));
  process.exit(errors.length ? 1 : 0);
}
