/**
 * Web content loader: content packs are static files on the Cloudflare edge, fetched on demand
 * and cached by the service worker, so the JavaScript bundle stays small for slow connections.
 */
import type { Catalog } from '../core/catalog';
import type { AgeBand, AreaPack, Book, Career, CourseBook, CourseChapterPart, CourseSubject, CurriculumSpine, EmergencyNumber, Ladder, Photo, VocabPack } from '../core/content-types';
import { COURSE_BANDS, bookKey, isWritten } from '../core/course';
import { COURSE_SUBJECTS } from '../core/content-types';
import { COURSE_TEXT_LANGS, type CourseBookText } from '../i18n/course-text';
import { getLanguage } from '../i18n';
import { fetchJson } from '../core/fetch-json';
import { PermanentError } from '../core/keep-trying';

let catalog: Catalog | undefined;
const packCache = new Map<string, AreaPack>();
const jsonCache = new Map<string, unknown>();
/** Downloads under way: several hooks that want one file share it. */
const inFlight = new Map<string, Promise<unknown>>();

async function getJson<T>(path: string): Promise<T> {
  if (jsonCache.has(path)) return jsonCache.get(path) as T;
  let p = inFlight.get(path) as Promise<T> | undefined;
  if (!p) {
    p = fetchJson<T>(path)
      .then((data) => {
        jsonCache.set(path, data);
        return data;
      })
      .finally(() => inFlight.delete(path));
    inFlight.set(path, p);
  }
  return p;
}
/** Round 48 (D-273): undefined only for a file that is not there; any other failure is the caller's to try again. */
const orMissing = (e: unknown): undefined => {
  if (e instanceof PermanentError) return undefined;
  throw e;
};

export async function loadCatalog(): Promise<Catalog> {
  if (!catalog) catalog = await getJson<Catalog>('/content/catalog.json');
  return catalog;
}

export function getCatalogSync(): Catalog | undefined {
  return catalog;
}

export async function loadPack(area: string): Promise<AreaPack> {
  if (!packCache.has(area)) packCache.set(area, await getJson<AreaPack>(`/content/areas/${area}.json`));
  return packCache.get(area)!;
}

export const loadSpine = () => getJson<CurriculumSpine>('/content/spine.json');
export const loadLadders = () => getJson<Ladder[]>('/content/ladders.json');
export const loadEmergencyNumbers = () => getJson<EmergencyNumber[]>('/content/emergency-numbers.json');
export const loadCareers = () => getJson<Career[]>('/content/careers.json');
export const loadBooks = () => getJson<Book[]>('/content/books.json');
export const loadPhotos = () => getJson<Photo[]>('/content/photos.json');
export const loadVocab = (code: string) => getJson<VocabPack>(`/content/languages/${code}.json`).catch(orMissing);
/** Round 23 (D-166): one class book (subject and age band), fetched on first use and cached by the service worker. */
export const loadCourseBook = (subject: CourseSubject, band: AgeBand) => getJson<CourseBook>(`/content/course/${bookKey(subject, band)}.json`).catch(orMissing);
/**
 * Round 24 (D-170): a class book's Hindi or Gujarati text, laid over the English book; fetched when the
 * book opens in that language and cached by the service worker like the English books (never precached).
 */
export const loadCourseBookText = (lang: string, subject: CourseSubject, band: AgeBand) =>
  COURSE_TEXT_LANGS.includes(lang) ? getJson<CourseBookText>(`/content/course/${lang}/${bookKey(subject, band)}.json`).catch(orMissing) : Promise.resolve(undefined);
/**
 * Round 25 (D-174): the books are served split. A book's file holds its contents (an outline for each
 * written chapter); a written chapter's lessons and test are its part, fetched when the chapter or one
 * of its lessons opens and cached by the service worker like the books.
 */
export const loadCourseChapter = (subject: CourseSubject, band: AgeBand, chapterId: string) =>
  getJson<CourseChapterPart>(`/content/course/${bookKey(subject, band)}/${chapterId}.json`).catch(orMissing);
/** Round 25 (D-174): the Hindi or Gujarati lessons and test of a chapter translated in full. */
export const loadCourseChapterText = (lang: string, subject: CourseSubject, band: AgeBand, chapterId: string) =>
  COURSE_TEXT_LANGS.includes(lang)
    ? getJson<{ lessons: unknown[]; test: unknown[] }>(`/content/course/${lang}/${bookKey(subject, band)}/${chapterId}.json`).catch(orMissing)
    : Promise.resolve(undefined);

/**
 * Round 25 (D-174): every file of the class books for offline use: each book's contents and the part of
 * each written chapter, and in the family's language the contents and the parts of the chapters
 * translated in full. The contents are read first (in memory afterwards) to know which parts exist.
 */
export async function courseOfflinePaths(lang: string): Promise<string[]> {
  const keys = COURSE_SUBJECTS.flatMap((s) => COURSE_BANDS.map((b) => bookKey(s, b)));
  const paths: string[] = [];
  for (const key of keys) {
    const path = `/content/course/${key}.json`;
    paths.push(path);
    const book = await getJson<CourseBook>(path).catch(() => undefined);
    for (const ch of book?.chapters ?? []) if (isWritten(ch)) paths.push(`/content/course/${key}/${ch.id}.json`);
  }
  // Round 24 (D-170): the class books in the family's language too (a book with no translation answers 404).
  if (COURSE_TEXT_LANGS.includes(lang)) {
    for (const key of keys) {
      const path = `/content/course/${lang}/${key}.json`;
      paths.push(path);
      const text = await getJson<CourseBookText>(path).catch(() => undefined);
      for (const [id, ch] of Object.entries(text?.chapters ?? {})) if (ch && typeof ch === 'object' && 'outline' in ch) paths.push(`/content/course/${lang}/${key}/${id}.json`);
    }
  }
  return paths;
}

/** Fetch every pack once so the service worker keeps them for offline use. */
export async function downloadAllForOffline(onProgress?: (done: number, total: number) => void): Promise<number> {
  const c = await loadCatalog();
  const langs = ['ja', 'de', 'ru', 'zh', 'ar', 'fr', 'hi', 'gu', 'es'];
  const paths = [
    ...c.areas.map((a) => `/content/areas/${a.area}.json`),
    ...[...new Set(c.items.map((i) => i.part).filter((p): p is string => !!p))].map((p) => `/content/areas/${p}.json`),
    '/content/spine.json',
    '/content/ladders.json',
    '/content/emergency-numbers.json',
    '/content/careers.json',
    '/content/books.json',
    '/content/photos.json',
    ...langs.map((l) => `/content/languages/${l}.json`),
    // Round 25 (D-174): every part of the split class books (and the family language's).
    ...(await courseOfflinePaths(getLanguage())),
  ];
  let done = 0;
  for (const p of paths) {
    await fetch(p).catch(() => undefined);
    done++;
    onProgress?.(done, paths.length);
  }
  return paths.length;
}
