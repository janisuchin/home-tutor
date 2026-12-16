/**
 * Native content loader: all content is bundled in the app (works with no network at all).
 * The web build uses loader.web.ts instead.
 */
import type { Catalog } from '../core/catalog';
import type { AgeBand, AreaPack, Book, Career, CourseBook, CourseChapterPart, CourseSubject, CurriculumSpine, EmergencyNumber, Ladder, Photo, VocabPack } from '../core/content-types';
import { bookKey } from '../core/course';
import * as gen from '../content-generated';
import type { CourseBookText } from '../i18n/course-text';

export async function loadCatalog(): Promise<Catalog> {
  return gen.catalog as Catalog;
}
export function getCatalogSync(): Catalog | undefined {
  return gen.catalog as Catalog;
}
export async function loadPack(area: string): Promise<AreaPack> {
  return gen.packs[area] as AreaPack;
}
export const loadSpine = async () => gen.spine as CurriculumSpine;
export const loadLadders = async () => gen.ladders as Ladder[];
export const loadEmergencyNumbers = async () => gen.emergencyNumbers as EmergencyNumber[];
export const loadCareers = async () => gen.careers as Career[];
export const loadBooks = async () => gen.books as Book[];
export const loadPhotos = async () => gen.photos as Photo[];
export const loadVocab = async (code: string) => gen.languages[code] as VocabPack | undefined;
export const loadCourseBook = async (subject: CourseSubject, band: AgeBand) => gen.course[bookKey(subject, band)] as CourseBook | undefined;
/** Round 24 (D-170): a class book's Hindi or Gujarati text (bundled on native). */
export const loadCourseBookText = async (lang: string, subject: CourseSubject, band: AgeBand) => gen.courseText[`${lang}/${bookKey(subject, band)}`] as CourseBookText | undefined;
/** Round 25 (D-174): a written chapter's part (its lessons and test), bundled on native. */
export const loadCourseChapter = async (subject: CourseSubject, band: AgeBand, chapterId: string) =>
  gen.courseParts[`${bookKey(subject, band)}/${chapterId}`] as CourseChapterPart | undefined;
/** Round 25 (D-174): the Hindi or Gujarati lessons and test of a chapter translated in full, bundled on native. */
export const loadCourseChapterText = async (lang: string, subject: CourseSubject, band: AgeBand, chapterId: string) =>
  gen.courseTextParts[`${lang}/${bookKey(subject, band)}/${chapterId}`] as { lessons: unknown[]; test: unknown[] } | undefined;
export async function downloadAllForOffline(_onProgress?: (done: number, total: number) => void): Promise<number> {
  return 0; // already on the device
}
