/**
 * Web content loader: content packs are static files on the Cloudflare edge, fetched on demand
 * and cached by the service worker, so the JavaScript bundle stays small for slow connections.
 */
import type { Catalog } from '../core/catalog';
import type { AgeBand, AreaPack, Book, Career, CourseBook, CourseSubject, CurriculumSpine, EmergencyNumber, Ladder, Photo, VocabPack } from '../core/content-types';
import { COURSE_BANDS, bookKey } from '../core/course';
import { COURSE_SUBJECTS } from '../core/content-types';
import { COURSE_TEXT_LANGS, type CourseBookText } from '../i18n/course-text';
import { getLanguage } from '../i18n';

let catalog: Catalog | undefined;
const packCache = new Map<string, AreaPack>();
const jsonCache = new Map<string, unknown>();

async function getJson<T>(path: string): Promise<T> {
  if (jsonCache.has(path)) return jsonCache.get(path) as T;
  const res = await fetch(path);
  if (!res.ok) throw new Error(`content ${path}: ${res.status}`);
  const data = (await res.json()) as T;
  jsonCache.set(path, data);
  return data;
}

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
export const loadVocab = (code: string) => getJson<VocabPack>(`/content/languages/${code}.json`).catch(() => undefined);
/** Round 23 (D-166): one class book (subject and age band), fetched on first use and cached by the service worker. */
export const loadCourseBook = (subject: CourseSubject, band: AgeBand) => getJson<CourseBook>(`/content/course/${bookKey(subject, band)}.json`).catch(() => undefined);
/**
 * Round 24 (D-170): a class book's Hindi or Gujarati text, laid over the English book; fetched when the
 * book opens in that language and cached by the service worker like the English books (never precached).
 */
export const loadCourseBookText = (lang: string, subject: CourseSubject, band: AgeBand) =>
  COURSE_TEXT_LANGS.includes(lang) ? getJson<CourseBookText>(`/content/course/${lang}/${bookKey(subject, band)}.json`).catch(() => undefined) : Promise.resolve(undefined);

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
    ...COURSE_SUBJECTS.flatMap((s) => COURSE_BANDS.map((b) => `/content/course/${bookKey(s, b)}.json`)),
  ];
  // Round 24 (D-170): the class books in the family's language too (a book with no translation answers 404).
  const lang = getLanguage();
  if (COURSE_TEXT_LANGS.includes(lang)) paths.push(...COURSE_SUBJECTS.flatMap((s) => COURSE_BANDS.map((b) => `/content/course/${lang}/${bookKey(s, b)}.json`)));
  let done = 0;
  for (const p of paths) {
    await fetch(p).catch(() => undefined);
    done++;
    onProgress?.(done, paths.length);
  }
  return paths.length;
}
