/**
 * Round 41: the round 40 leftovers (D-250: one spelling per book) and the last five chapters (chapter 16 of
 * history 9-11 and 12-14 and of geography 9-17) in full in Hindi and Gujarati, so that all 280 chapters read in
 * full in English, Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
const bookKeys = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus')).map((f) => f.replace(/\.json$/, ''));
const book = (lang: string, k: string) => read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters;
const texts = (o: unknown): string[] => {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v as object)) walk(x);
  };
  walk(o);
  return out;
};
/** Pairs of [English, translation] strings at the same place, per translated chapter of one book. */
const pairs = (lang: string, k: string) => {
  const en = read<CourseBook>(`content/course/${k}.json`);
  const tr = book(lang, k);
  const out: Record<string, [string, string][]> = {};
  for (const c of en.chapters) {
    if (!tr[c.id]) continue;
    const acc: [string, string][] = [];
    const walk = (e: unknown, t: unknown) => {
      if (typeof e === 'string' && typeof t === 'string') acc.push([e, t]);
      else if (e && t && typeof e === 'object' && typeof t === 'object')
        for (const key of Object.keys(t as object)) walk((e as Record<string, unknown>)[key], (t as Record<string, unknown>)[key]);
    };
    walk(c, tr[c.id]);
    out[c.id] = acc;
  }
  return out;
};
const bookText = (lang: string, k: string) => texts(book(lang, k)).join('\n');

describe('round 41: one spelling per book (D-250)', () => {
  it('write the Hindi science 15-17 alpha ऐल्फ़ा and unstable अस्थिर (stable स्थिर) in every chapter', () => {
    const s = bookText('hi', 'science-15-17');
    expect(s).not.toMatch(/अल्फ़ा|अल्फा/);
    for (const [e, t] of Object.values(pairs('hi', 'science-15-17')).flat())
      if (/\bunstable\b/i.test(e)) expect(t, e).not.toMatch(/अस्थायी/);
  });
  it('write the Hindi generator जनरेटर in the science 15-17 book, as chapter 13 teaches it', () => {
    expect(bookText('hi', 'science-15-17')).not.toMatch(/जनित्र/);
  });
  it('write the Hindi spring tide बृहत् ज्वार in every book (science 12-14 teaches it)', () => {
    for (const k of bookKeys()) expect(bookText('hi', k), k).not.toMatch(/दीर्घ ज्वार/);
  });
  it('write the Hindi push and pull reasons as the geography key words धक्का कारक / खिंचाव कारक', () => {
    for (const k of bookKeys()) expect(bookText('hi', k), k).not.toMatch(/(?:खिंचाव|धक्के) वाल[ाेी] कारण/);
  });
  it('write the Hindi overlap ओवरलैप all through the maths 12-14 book', () => {
    expect(bookText('hi', 'mathematics-12-14')).not.toMatch(/एक-दूसरे पर (?:थोड़े )?चढ़/);
  });
  it('write the Gujarati table column સ્તંભ in every book, and કૉલમ only in geography 15-17 chapter 13 (pillars and stacks)', () => {
    for (const k of bookKeys())
      for (const [id, ps] of Object.entries(pairs('gu', k))) {
        if (id === 'ge-1517-c13') continue;
        for (const [e, t] of ps) expect(t, `${id}: ${e}`).not.toMatch(/કૉલમ|કોલમ/);
      }
  });
  it('write the sketch map कच्चा नक्शा / કાચો નકશો wherever the English says sketch map', () => {
    for (const lang of ['hi', 'gu'])
      for (const k of bookKeys())
        for (const [id, ps] of Object.entries(pairs(lang, k)))
          for (const [e, t] of ps)
            if (/sketch maps?\b/i.test(e)) {
              expect(t, `${lang} ${id}: ${e}`).not.toMatch(/रेखा-नक्श|रेखा-मानचित्र|रेखाचित्र|રેખાચિત્ર|રેખા-નકશ/);
              expect(t, `${lang} ${id}: ${e}`).toMatch(lang === 'hi' ? /कच्च[ाेी] नक्श|sketch map/i : /કાચ[ોાી] નકશ|sketch map/i);
            }
  });
  it('ask what a protectorate is with the English word in history 12-14 chapters 13 and 16, in Hindi and Gujarati (D-206)', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of ['hi-1214-c13', 'hi-1214-c16']) {
        const ps = pairs(lang, 'history-12-14')[id] ?? [];
        const asks = ps.filter(([e]) => /^What is a protectorate\?/i.test(e));
        if (id === 'hi-1214-c13') expect(asks.length, `${lang} ${id}`).toBeGreaterThan(0);
        for (const [e, t] of asks) expect(t, `${lang} ${id}: ${e}`).toMatch(/protectorate/);
      }
  });
});

describe('round 41: the class book complete in three languages (D-251)', () => {
  it('has every one of the 280 chapters in full (lessons and test) in Hindi and in Gujarati', () => {
    for (const lang of ['hi', 'gu']) {
      let n = 0;
      for (const k of bookKeys()) {
        const tr = book(lang, k) as Record<string, { lessons?: unknown[]; test?: unknown[] }>;
        for (const c of read<CourseBook>(`content/course/${k}.json`).chapters) {
          const t = tr[c.id];
          expect(t?.lessons?.length, `${lang} ${c.id}`).toBe(c.lessons?.length);
          expect(t?.test?.length, `${lang} ${c.id}`).toBe(c.test?.length);
          n++;
        }
      }
      expect(n, lang).toBe(280);
    }
  });
  it('asks what a null hypothesis is with the English word in geography 15-17 chapter 16 (D-206)', () => {
    for (const lang of ['hi', 'gu'])
      for (const [e, t] of pairs(lang, 'geography-15-17')['ge-1517-c16'] ?? [])
        if (/^(?:What|Which)\b[^?]*\bnull hypothesis\b/i.test(e) && /\?$/.test(e)) expect(t, `${lang}: ${e}`).toMatch(/null hypothesis/i);
  });
});
