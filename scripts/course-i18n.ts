/**
 * Round 24 (D-170): the class book in Hindi and Gujarati.
 *
 * One translation file per language and book: content/i18n/course/<lang>-<subject>-<band>.json
 *
 *   { "language": "hi", "book": "mathematics-9-11", "intro": "...",
 *     "chapters": { "<chapter id>": { title, bigIdea, learn, plan, words, hardPart, teachTip,
 *                                     lessons?: [...], test?: [...] } } }
 *
 * A book file, once it exists, translates the whole table of contents: the intro and, for every
 * chapter, its title, big idea, what the child will learn, the lesson plan, the key words (word and
 * meaning), what children find hard and the teaching tip. A written chapter may also carry its full
 * text: every lesson (title, goal, hook, warm-up, pages with their board notes and checks, worked
 * examples, questions done together, practice, points to remember, the activity and the tutor guide)
 * and the chapter test. Questions keep their answer index in the English book; the translation holds
 * only the question, the options in the same order and the explanation, so a translation can never
 * move a right answer. Ids, numbers of chapters, minutes, boards, needs and steps are never translated.
 *
 * The app lays the file over the English book (src/i18n/course.ts, the same overlay as the lessons:
 * strings replace strings, arrays need the same length), so a part whose shape does not match stays
 * English. The files are static content (public/content/course/<lang>/<subject>-<band>.json, built by
 * scripts/build-content.ts), fetched when a book opens in that language, cached by the service worker
 * on first use like the English books and never precached.
 *
 * The check (run by the content validator): the right file names and languages, the whole table of
 * contents, every text in the language's script when the English has words, the tokens kept and the
 * same numbers in the same order (scripts/step-fields-i18n.ts checkFieldText), a full chapter only for a
 * written English chapter and only with every lesson and the test, its plan equal to its lesson
 * titles. The rule of one word for one English key word (the class books and the ladder steps
 * together) is scripts/key-words.ts.
 *
 * Run: npx tsx scripts/course-i18n.ts skeleton <outDir> [chapter ids...]   English skeletons to translate
 *      npx tsx scripts/course-i18n.ts toc-skeleton <outDir> [--skip written,<id>,...] [book keys...]
 *      npx tsx scripts/course-i18n.ts lessons-skeleton <outDir> [chapter ids...]   lessons and test only
 *        (a lessons draft {id, lessons, test} merges over the chapter's translated contents)
 *                                                                            the contents of books
 *      npx tsx scripts/course-i18n.ts check [lang]                           checks the book files
 *      npx tsx scripts/course-i18n.ts check-draft <lang> <file...>           checks drafts (chapter or toc)
 *      npx tsx scripts/course-i18n.ts merge <lang> <file...>                 puts checked drafts in the book files
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AGE_BANDS, COURSE_SUBJECTS, type CheckQuestion, type CourseBook, type CourseChapter, type CourseLesson } from '../src/core/content-types';
import { bookKey, isWritten, parseChapterId } from '../src/core/course';
import { checkActivityTranslation } from './activity-i18n';
import { findSlips, GLOSSARY_FILE, HOUSE_LANGS, houseRules, loadGlossary, strings, type HouseLang } from './house-glossary';
import { LESSON_SCRIPTS } from './lesson-i18n';

export const COURSE_I18N_LANGS = ['hi', 'gu'] as const;
export const COURSE_I18N_DIR = 'content/i18n/course';
export const courseI18nName = (lang: string, key: string) => `${COURSE_I18N_DIR}/${lang}-${key}.json`;
/** The table-of-contents fields of a chapter, translated for every chapter of a book. */
export const TOC_FIELDS = ['title', 'bigIdea', 'learn', 'plan', 'words', 'hardPart', 'teachTip'] as const;

export interface CourseI18nFile {
  language: string;
  book: string;
  intro: string;
  chapters: Record<string, Record<string, unknown>>;
}

const question = (q: CheckQuestion) => ({ question: q.question, options: q.options, explain: q.explain });

/** The translatable text of one lesson, in the order the screens show it. */
export function lessonSkeleton(l: CourseLesson): Record<string, unknown> {
  const out: Record<string, unknown> = { title: l.title, goal: l.goal, hook: l.hook };
  if (l.warmUp) out.warmUp = question(l.warmUp);
  out.pages = l.pages.map((p) => {
    const page: Record<string, unknown> = { heading: p.heading, text: p.text };
    if (p.board?.length) page.board = p.board;
    if (p.check) page.check = question(p.check);
    return page;
  });
  out.examples = l.examples.map((e) => ({ problem: e.problem, steps: e.steps, answer: e.answer }));
  out.together = l.together.map(question);
  out.practice = l.practice.map(question);
  out.remember = l.remember;
  if (l.activity) {
    const a: Record<string, unknown> = { title: l.activity.title, materials: l.activity.materials, steps: l.activity.steps };
    if (l.activity.safety) a.safety = l.activity.safety;
    out.activity = a;
  }
  out.tutor = { prepare: l.tutor.prepare, steps: l.tutor.steps, mistakes: l.tutor.mistakes, ifStuck: l.tutor.ifStuck, stretch: l.tutor.stretch };
  return out;
}

/** The table of contents of a chapter (every chapter of a translated book has it). */
export function tocSkeleton(ch: CourseChapter): Record<string, unknown> {
  return {
    title: ch.title,
    bigIdea: ch.bigIdea,
    learn: ch.learn,
    plan: ch.plan,
    // A planned chapter's key words may have no meaning yet (an empty meaning is not translated).
    words: ch.words.map((w) => (w.meaning?.trim() ? { word: w.word, meaning: w.meaning } : { word: w.word })),
    hardPart: ch.hardPart,
    teachTip: ch.teachTip,
  };
}

/** A written chapter's lessons and test only (its contents are translated with the book's contents). */
export function lessonsSkeleton(ch: CourseChapter): Record<string, unknown> {
  return { lessons: ch.lessons!.map(lessonSkeleton), test: (ch.test ?? []).map(question) };
}

/** A chapter's whole translatable text: the contents and, when written, every lesson and the test. */
export function chapterSkeleton(ch: CourseChapter): Record<string, unknown> {
  const out = tocSkeleton(ch);
  if (isWritten(ch)) {
    out.lessons = ch.lessons!.map(lessonSkeleton);
    out.test = (ch.test ?? []).map(question);
  }
  return out;
}

export function readBooks(root: string): Map<string, CourseBook> {
  const out = new Map<string, CourseBook>();
  for (const s of COURSE_SUBJECTS)
    for (const b of AGE_BANDS) {
      const f = join(root, 'content', 'course', `${bookKey(s, b)}.json`);
      if (existsSync(f)) out.set(bookKey(s, b), JSON.parse(readFileSync(f, 'utf8')) as CourseBook);
    }
  return out;
}

/** The part of a key word before a gloss in brackets: अंक (digit) -> अंक. */
export const keyWordBase = (w: string) => w.replace(/\s*\([^)]*\)\s*$/u, '').trim();

/** The words of one language that may differ for one English key word (house-glossary `senses`). */
export function keyWordSenses(root: string, lang: string): Map<string, Set<string>> {
  const f = join(root, 'content', 'house-glossary.json');
  const out = new Map<string, Set<string>>();
  if (!existsSync(f)) return out;
  const g = JSON.parse(readFileSync(f, 'utf8'));
  for (const [en, list] of Object.entries((g[lang]?.senses ?? {}) as Record<string, string[]>)) out.set(en.toLowerCase(), new Set(list.map(keyWordBase)));
  return out;
}

/** Checks one chapter's translation; `full` is set when it carries the whole text. */
export function checkChapterTranslation(ch: CourseChapter, tr: unknown, where: string, lang: string, errors: string[]): { full: boolean } {
  const script = LESSON_SCRIPTS[lang];
  if (!tr || typeof tr !== 'object' || Array.isArray(tr)) {
    errors.push(`${where}: object required`);
    return { full: false };
  }
  const t = tr as Record<string, unknown>;
  const hasLessons = 'lessons' in t;
  const hasTest = 'test' in t;
  if (hasLessons !== hasTest) errors.push(`${where}: a full chapter needs both its lessons and its test`);
  const full = hasLessons && hasTest;
  if (full && !isWritten(ch)) {
    errors.push(`${where}: the English chapter has no lessons yet, so only its contents can be translated`);
    return { full: false };
  }
  const en = full ? chapterSkeleton(ch) : tocSkeleton(ch);
  const before = errors.length;
  checkActivityTranslation(en, t, where, script, errors);
  if (full && errors.length === before) {
    const plan = t.plan as string[];
    const lessons = t.lessons as { title: string }[];
    lessons.forEach((l, i) => {
      if (plan[i] !== l.title) errors.push(`${where}.plan[${i}]: must be the same as the title of lesson ${i + 1} (${l.title})`);
    });
  }
  return { full: full && errors.length === before };
}

export interface CourseI18nStats {
  books: number;
  chapters: number;
  fullChapters: number;
  lessons: number;
  writtenChapters: number;
}

/** Errors in one language's class-book files; `stats` gets the counts. */
export function checkCourseI18n(root: string, lang: string, stats?: CourseI18nStats, books = readBooks(root)): string[] {
  const errors: string[] = [];
  const dir = join(root, COURSE_I18N_DIR);
  const st: CourseI18nStats = stats ?? { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
  for (const b of books.values()) st.writtenChapters += b.chapters.filter(isWritten).length;
  if (!existsSync(dir)) return errors;
  for (const f of readdirSync(dir).sort()) {
    const m = f.match(/^(hi|gu)-([a-z]+-\d+-\d+)\.json$/);
    if (!m) {
      errors.push(`${COURSE_I18N_DIR}/${f}: not a class-book translation file name (<lang>-<subject>-<band>.json)`);
      continue;
    }
    if (m[1] !== lang) continue;
    const name = `${COURSE_I18N_DIR}/${f}`;
    const book = books.get(m[2]);
    if (!book) {
      errors.push(`${name}: no class book ${m[2]}`);
      continue;
    }
    let data: CourseI18nFile;
    try {
      data = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    } catch (e) {
      errors.push(`${name} is not valid JSON: ${(e as Error).message}`);
      continue;
    }
    errors.push(...checkBookTranslation(book, data, name, lang, st));
  }
  return errors;
}

/** Checks one book file (all chapters' contents, any full chapters) and collects its key words. */
export function checkBookTranslation(book: CourseBook, data: CourseI18nFile, name: string, lang: string, st: CourseI18nStats): string[] {
  const errors: string[] = [];
  const script = LESSON_SCRIPTS[lang];
  const key = bookKey(book.subject, book.band);
  if (data.language !== lang) errors.push(`${name}: language must be ${lang}`);
  if (data.book !== key) errors.push(`${name}: book must be ${key}`);
  checkActivityTranslation(book.intro, data.intro, `${name}: intro`, script, errors);
  const chapters = data.chapters ?? {};
  for (const id of Object.keys(chapters)) if (!book.chapters.some((c) => c.id === id)) errors.push(`${name}: ${id} is not a chapter of ${key}`);
  let ok = true;
  for (const ch of book.chapters) {
    const tr = chapters[ch.id];
    if (!tr) {
      errors.push(`${name}: ${ch.id} missing (every chapter needs at least its contents)`);
      ok = false;
      continue;
    }
    const before = errors.length;
    const { full } = checkChapterTranslation(ch, tr, `${name}: ${ch.id}`, lang, errors);
    if (errors.length > before) ok = false;
    else {
      st.chapters++;
      if (full) {
        st.fullChapters++;
        st.lessons += ch.lessons!.length;
      }
    }
  }
  if (ok) st.books++;
  return errors;
}

// ---- drafts (the helpers translate one chapter, or the contents of one book, per file) ----

/**
 * A chapter draft is { id, ...chapter translation }; a contents draft is { book, intro, chapters: { id: toc } }.
 * Round 26: a draft also passes the house glossary (D-162) as it will in its book file, so a form the
 * validator refuses (नुकसान for नुक़सान) is found by the helper and not after the merge.
 */
export function checkDraft(root: string, lang: string, file: string, books = readBooks(root)): string[] {
  const errors = checkDraftShape(root, lang, file, books);
  if (errors.length) return errors;
  return draftHouseSlips(root, lang, file, JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>);
}

/** The house glossary's forms to avoid in a draft, each at the path its text will have in the book file. */
export function draftHouseSlips(root: string, lang: string, file: string, d: Record<string, unknown>): string[] {
  if (!(HOUSE_LANGS as readonly string[]).includes(lang) || !existsSync(join(root, GLOSSARY_FILE))) return [];
  const rules = houseRules(loadGlossary(root), lang as HouseLang);
  let place: string;
  let text: unknown;
  if (typeof d.book === 'string') {
    place = courseI18nName(lang, d.book);
    text = { intro: d.intro, chapters: d.chapters };
  } else {
    const p = parseChapterId(String(d.id))!;
    const { id, ...rest } = d;
    place = `${courseI18nName(lang, bookKey(p.subject, p.band))}/chapters/${id}`;
    text = rest;
  }
  const out: string[] = [];
  for (const [path, s] of strings(text, '', []))
    for (const slip of findSlips(s, rules, place + path)) out.push(`${file}${path}: ${slip.avoid} -> ${slip.use} (house glossary)`);
  return out;
}

function checkDraftShape(root: string, lang: string, file: string, books: Map<string, CourseBook>): string[] {
  const errors: string[] = [];
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    return [`${file} is not valid JSON: ${(e as Error).message}`];
  }
  if (typeof d.book === 'string') {
    const book = books.get(d.book);
    if (!book) return [`${file}: no class book ${d.book}`];
    checkActivityTranslation(book.intro, d.intro, `${file}: intro`, LESSON_SCRIPTS[lang], errors);
    // A contents draft may cover some chapters only (the others come with their full text).
    const chapters = (d.chapters ?? {}) as Record<string, unknown>;
    if (!Object.keys(chapters).length) errors.push(`${file}: no chapters`);
    for (const ch of book.chapters) if (chapters[ch.id]) checkActivityTranslation(tocSkeleton(ch), chapters[ch.id], `${file}: ${ch.id}`, LESSON_SCRIPTS[lang], errors);
    for (const id of Object.keys(chapters)) if (!book.chapters.some((c) => c.id === id)) errors.push(`${file}: ${id} is not a chapter of ${d.book}`);
    return errors;
  }
  const p = typeof d.id === 'string' ? parseChapterId(d.id) : undefined;
  if (!p) return [`${file}: needs "id" (a chapter id) or "book" (a book key)`];
  const ch = books.get(bookKey(p.subject, p.band))?.chapters.find((c) => c.id === d.id);
  if (!ch) return [`${file}: no chapter ${d.id}`];
  const { id: _id, ...tr } = d;
  if (!('title' in tr) && 'lessons' in tr) {
    // A lessons draft: the lessons and test of a written chapter whose contents come from the book's contents.
    if (!isWritten(ch)) return [`${file}: ${d.id} has no lessons in English yet`];
    checkActivityTranslation(lessonsSkeleton(ch), tr, `${file}: ${d.id}`, LESSON_SCRIPTS[lang], errors);
    return errors;
  }
  checkChapterTranslation(ch, tr, `${file}: ${d.id}`, lang, errors);
  if (!('lessons' in tr) && isWritten(ch)) errors.push(`${file}: ${d.id} is written in English, so the draft must translate its lessons and test too`);
  return errors;
}

/** Puts drafts into the book files (contents drafts first, so a new file starts with the whole contents). */
export function mergeDrafts(root: string, lang: string, files: string[]): string[] {
  const out: string[] = [];
  const docs = new Map<string, CourseI18nFile>();
  const load = (key: string): CourseI18nFile => {
    if (!docs.has(key)) {
      const f = join(root, courseI18nName(lang, key));
      docs.set(key, existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { language: lang, book: key, intro: '', chapters: {} });
    }
    return docs.get(key)!;
  };
  const drafts = files.map((f) => ({ f, d: JSON.parse(readFileSync(f, 'utf8')) as Record<string, any> }));
  // Contents first, then whole chapters, then lessons drafts (which need the chapter's contents).
  const rank = (d: Record<string, any>) => (typeof d.book === 'string' ? 0 : 'title' in d ? 1 : 2);
  drafts.sort((a, b) => rank(a.d) - rank(b.d));
  for (const { f, d } of drafts) {
    if (typeof d.book === 'string') {
      const doc = load(d.book);
      doc.intro = d.intro;
      for (const [id, toc] of Object.entries(d.chapters as Record<string, Record<string, unknown>>)) {
        const prev = doc.chapters[id] ?? {};
        // The contents replace the contents; a full chapter keeps its lessons and test.
        doc.chapters[id] = { ...toc, ...(prev.lessons ? { lessons: prev.lessons, test: prev.test } : {}) };
        // A full chapter's plan is its lesson titles.
        if (prev.lessons) doc.chapters[id].plan = (prev.lessons as { title: string }[]).map((l) => l.title);
      }
      out.push(`${f}: contents of ${d.book}`);
    } else {
      const p = parseChapterId(d.id)!;
      const key = bookKey(p.subject, p.band);
      const doc = load(key);
      const { id, ...tr } = d;
      if ('title' in tr) doc.chapters[id] = tr;
      else {
        const prev = doc.chapters[id];
        if (!prev?.title) throw new Error(`${f}: translate the contents of ${id} (the ${key} contents draft) before its lessons`);
        doc.chapters[id] = { ...prev, lessons: tr.lessons, test: tr.test, plan: (tr.lessons as { title: string }[]).map((l) => l.title) };
      }
      out.push(`${f}: ${id} in ${key}`);
    }
  }
  const books = readBooks(root);
  for (const [key, doc] of docs) {
    // Chapters in book order.
    const order = books.get(key)!.chapters.map((c) => c.id);
    doc.chapters = Object.fromEntries(order.filter((id) => doc.chapters[id]).map((id) => [id, doc.chapters[id]]));
    mkdirSync(join(root, COURSE_I18N_DIR), { recursive: true });
    writeFileSync(join(root, courseI18nName(lang, key)), JSON.stringify({ language: lang, book: key, intro: doc.intro, chapters: doc.chapters }, null, 2) + '\n');
  }
  return out;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/course-i18n.ts')) {
  const root = join(__dirname, '..');
  const [cmd, ...args] = process.argv.slice(2);
  const books = readBooks(root);
  if (cmd === 'skeleton') {
    const [outDir, ...ids] = args;
    mkdirSync(outDir, { recursive: true });
    let n = 0;
    for (const b of books.values())
      for (const ch of b.chapters) {
        if (!isWritten(ch) || (ids.length && !ids.includes(ch.id))) continue;
        writeFileSync(join(outDir, `${ch.id}.json`), JSON.stringify({ id: ch.id, ...chapterSkeleton(ch) }, null, 2) + '\n');
        n++;
      }
    console.log(`${n} chapter skeletons in ${outDir}`);
  } else if (cmd === 'lessons-skeleton') {
    const [outDir, ...ids] = args;
    mkdirSync(outDir, { recursive: true });
    let n = 0;
    for (const b of books.values())
      for (const ch of b.chapters) {
        if (!isWritten(ch) || (ids.length && !ids.includes(ch.id))) continue;
        writeFileSync(join(outDir, `${ch.id}.json`), JSON.stringify({ id: ch.id, ...lessonsSkeleton(ch) }, null, 2) + '\n');
        n++;
      }
    console.log(`${n} lessons skeletons in ${outDir}`);
  } else if (cmd === 'toc-skeleton') {
    // --skip <id,id,...> leaves out chapters (those translated in full with their lessons).
    const skipAt = args.indexOf('--skip');
    const skip = new Set(skipAt >= 0 ? args.splice(skipAt, 2)[1].split(',') : []);
    const [outDir, ...keys] = args;
    mkdirSync(outDir, { recursive: true });
    for (const [key, b] of books) {
      if (keys.length && !keys.includes(key)) continue;
      const chapters = Object.fromEntries(b.chapters.filter((c) => !skip.has(c.id) && !(skip.has('written') && isWritten(c))).map((c) => [c.id, tocSkeleton(c)]));
      writeFileSync(join(outDir, `toc-${key}.json`), JSON.stringify({ book: key, intro: b.intro, chapters }, null, 2) + '\n');
    }
    console.log(`contents skeletons in ${outDir}`);
  } else if (cmd === 'check-draft') {
    const [lang, ...files] = args;
    let bad = 0;
    for (const f of files) {
      const e = checkDraft(root, lang, f, books);
      for (const x of e.slice(0, 40)) console.error(x);
      if (e.length > 40) console.error(`... and ${e.length - 40} more`);
      if (e.length) bad++;
      else console.log(`${f}: ok`);
    }
    process.exit(bad ? 1 : 0);
  } else if (cmd === 'merge') {
    const [lang, ...files] = args;
    const bad = files.filter((f) => checkDraft(root, lang, f, books).length);
    if (bad.length) {
      console.error(`not merged: these drafts do not pass check-draft: ${bad.join(', ')}`);
      process.exit(1);
    }
    for (const line of mergeDrafts(root, lang, files)) console.log(line);
  } else {
    const langs = args.length ? args : [...COURSE_I18N_LANGS];
    let bad = 0;
    for (const lang of langs) {
      const st: CourseI18nStats = { books: 0, chapters: 0, fullChapters: 0, lessons: 0, writtenChapters: 0 };
      const e = checkCourseI18n(root, lang, st, books);
      for (const x of e) console.error(x);
      bad += e.length;
      console.log(`${lang}: ${st.books} books with their contents, ${st.fullChapters} of ${st.writtenChapters} written chapters in full (${st.lessons} lessons), ${e.length} errors`);
    }
    process.exit(bad ? 1 : 0);
  }
}
