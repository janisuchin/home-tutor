/**
 * Round 31: eleven English chapters (D-204, D-205) and their contents in Hindi and Gujarati, and chapter 8 of the
 * books in Hindi and Gujarati (D-206).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { isWritten } from '../src/core/course';
import { translateBook, type CourseBookText } from '../src/i18n/course-text';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const books = new Map(
  readdirSync(join(root, 'content', 'course'))
    .filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'))
    .map((f) => [f.replace(/\.json$/, ''), read<CourseBook>(`content/course/${f}`)]),
);
const chapter = (id: string): CourseChapter => books.get(keyOf(id))!.chapters.find((c) => c.id === id)!;
const text = (lang: string, key: string) => read<CourseBookText>(`content/i18n/course/${lang}-${key}.json`);
const strings = (o: unknown, out: string[] = []): string[] => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out);
  return out;
};
const has = (id: string, re: RegExp) => strings(chapter(id)).filter((s) => re.test(s)).length;
const fullIn = (lang: string, id: string) => translateBook(books.get(keyOf(id))!, text(lang, keyOf(id))).full.has(id);

/** The chapters written in English in round 31: history chapter 9, geography 6-17 chapter 9, maths and science 15-17 chapter 9. */
const R31_ENGLISH = [
  'hi-35-c09', 'hi-68-c09', 'hi-911-c09', 'hi-1214-c09', 'hi-1517-c09',
  'ge-68-c09', 'ge-911-c09', 'ge-1214-c09', 'ge-1517-c09',
  'ma-1517-c09', 'sc-1517-c09',
];

describe('round 31: eleven English chapters (D-204, D-205)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R31_ENGLISH).toHaveLength(11);
    for (const id of R31_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R31_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no symptom, treatment, medicine or vaccine in any new chapter', () => {
    for (const id of R31_ENGLISH) expect(JSON.stringify(chapter(id)), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|antacid|nutrition|puberty/i);
  });

  it('teach your country for any country, never ranking flags or countries and naming no disputed territory (history 3-5 chapter 9)', () => {
    const c = chapter('hi-35-c09');
    expect(c.country).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(/disputed|Kashmir|Taiwan|Crimea|Palestin|Western Sahara|Kosovo/i);
    expect(has('hi-35-c09', /no flag is better than another/i)).toBeGreaterThanOrEqual(3);
    expect(has('hi-35-c09', /hold hands near roads/i)).toBeGreaterThanOrEqual(1);
  });

  it('visit an old place only with an adult, holding hands near roads, never climbing walls or ruins (history 6-8 chapter 9)', () => {
    const c = chapter('hi-68-c09');
    for (const l of c.lessons!) if (l.activity) expect(l.activity.safety, l.id).toMatch(/only with your grown-up and hold hands near roads/i);
    expect(has('hi-68-c09', /never climb/i)).toBeGreaterThanOrEqual(4);
  });

  it('give Rome its legend as a legend and slavery as a range with who estimates it (history 9-11 chapter 9)', () => {
    expect(has('hi-911-c09', /753 BCE/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c09', /legend/i)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c09', /Scheidel/)).toBeGreaterThanOrEqual(1);
  });

  it('teach the Columbian exchange as history: one plain disease line, ranges with who estimates them, reached never discovered (history 12-14 chapter 9)', () => {
    expect(has('hi-1214-c09', /smallpox/i)).toBeLessThanOrEqual(2);
    expect(has('hi-1214-c09', /12\.5 million/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c09', /10\.7 million/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c09', /SlaveVoyages/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-1214-c09', /Denevan/)).toBeGreaterThanOrEqual(1);
    for (const s of strings(chapter('hi-1214-c09'))) if (/discovered/i.test(s)) expect(s).toMatch(/reached|arrived|already li/i);
  });

  it('teach the Cold War calmly with dated facts and a stop to talk, no slogans (history 15-17 chapter 9)', () => {
    expect(has('hi-1517-c09', /either of you can stop/i)).toBeGreaterThanOrEqual(2);
    expect(has('hi-1517-c09', /1991/)).toBeGreaterThanOrEqual(5);
    expect(has('hi-1517-c09', /1962/)).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(chapter('hi-1517-c09'))).not.toMatch(/hammer and sickle|better dead than red|workers of the world/i);
  });

  it('never rank continents, and say no country owns Antarctica under the treaty (geography 6-8 chapter 9)', () => {
    expect(has('ge-68-c09', /No continent is better than another/)).toBeGreaterThanOrEqual(1);
    expect(has('ge-68-c09', /Antarctic Treaty/)).toBeGreaterThanOrEqual(2);
  });

  it('keep river fieldwork with an adult, away from fast or deep water, never after heavy rain (geography 9-11 chapter 9)', () => {
    const l3 = chapter('ge-911-c09').lessons![2];
    expect(l3.activity?.safety).toMatch(/only with your grown-up/);
    expect(l3.activity?.safety).toMatch(/never after heavy rain/);
    expect(has('ge-911-c09', /fast or deep water/i)).toBeGreaterThanOrEqual(2);
    expect(has('ge-911-c09', /6,650 km/)).toBeGreaterThanOrEqual(1);
  });

  it('give energy and city figures with a source and never judge a city or where a family lives (geography 12-17 chapter 9)', () => {
    expect(has('ge-1214-c09', /Ember/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1214-c09', /never look (straight |directly )?at the Sun/i)).toBeGreaterThanOrEqual(1);
    expect(has('ge-1517-c09', /UN-Habitat/)).toBeGreaterThanOrEqual(2);
    for (const id of ['ge-1214-c09', 'ge-1517-c09'])
      expect(JSON.stringify(chapter(id)), id).not.toMatch(/\b(worse|better) (place|city) to live\b|\bslum dwellers\b|backward/i);
  });

  it('write a column vector one way, explained once (maths 15-17 chapter 9)', () => {
    expect(has('ma-1517-c09', /⟨/)).toBeGreaterThanOrEqual(20);
    expect(has('ma-1517-c09', /\[\s*-?\d+\s*,\s*-?\d+\s*\]/)).toBe(0);
  });

  it('keep every reaction safe: never taste, no sealed container, the student only mixes bicarbonate of soda and vinegar in an open cup (science 15-17 chapter 9)', () => {
    const c = chapter('sc-1517-c09');
    for (const l of c.lessons!) {
      const a = l.activity;
      if (!a) continue;
      expect(a.safety, l.id).toMatch(/^In science we never taste anything/);
      for (const s of [...a.steps, ...a.materials]) expect(s, l.id).not.toMatch(/flame|candle|stove|bunsen|burner|\bboil|bleach|antacid|hydrochloric|sulfuric/i);
    }
    expect(has('sc-1517-c09', /average bond energ/i)).toBeGreaterThanOrEqual(2);
  });
});

/** Chapter 8 of every book, translated into Hindi and Gujarati in round 31 (D-206). */
const R31_C08 = [
  'ma-35-c08', 'ma-68-c08', 'ma-911-c08', 'ma-1214-c08', 'ma-1517-c08',
  'sc-35-c08', 'sc-68-c08', 'sc-911-c08', 'sc-1214-c08', 'sc-1517-c08',
  'hi-35-c08', 'hi-68-c08', 'hi-911-c08', 'hi-1214-c08', 'hi-1517-c08',
  'ge-35-c08', 'ge-68-c08', 'ge-911-c08', 'ge-1214-c08', 'ge-1517-c08',
];

describe('round 31: chapter 8 of every book in Hindi and Gujarati (D-206)', () => {
  it('reads in full in both languages', () => {
    expect(R31_C08).toHaveLength(20);
    for (const id of R31_C08) expect(isWritten(chapter(id)), id).toBe(true);
    for (const lang of ['hi', 'gu'] as const) for (const id of R31_C08) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });
});

describe('round 31: words and English slips settled with chapter 8 (D-207)', () => {
  it('write relative atomic mass in Hindi as आपेक्षिक, as NCERT does, in science 15-17 chapters 8 and 9', () => {
    const t = text('hi', 'science-15-17').chapters;
    for (const id of ['sc-1517-c08', 'sc-1517-c09']) {
      expect(JSON.stringify(t[id]), id).toMatch(/आपेक्षिक/);
      expect(JSON.stringify(t[id]), id).not.toMatch(/सापेक्ष (परमाणु )?द्रव्यमान/);
    }
  });

  it('call the United States संयुक्त राज्य अमेरिका in Hindi history 6-8 chapter 8, as chapters 6 and 7 do', () => {
    const c = JSON.stringify(text('hi', 'history-6-8').chapters['hi-68-c08']);
    expect(c).toMatch(/संयुक्त राज्य अमेरिका/);
    expect(c).not.toMatch(/उत्तरी अमेरिका में अमेरिका/);
  });

  it('write a coin landing heads as છાપ in Gujarati maths 15-17 chapter 8, tails કાંટો', () => {
    expect(JSON.stringify(text('gu', 'mathematics-15-17').chapters['ma-1517-c08'])).toMatch(/છાપ/);
  });

  it('keep the English exact: a liquid can hardly be squashed, and only Plutarch wrote long after Sparta', () => {
    expect(has('sc-911-c08', /cannot be squashed/)).toBe(0);
    expect(has('sc-911-c08', /hardly be squashed/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-911-c08', /Xenophon, Aristotle and Plutarch, who wrote long after/)).toBe(0);
  });
});

describe('round 31: the Holocaust chapter tells the student in every lesson that either of them can stop (D-199, D-207)', () => {
  it('has the line in the tutor steps of all four lessons, in English, Hindi and Gujarati', () => {
    const c = chapter('hi-1517-c08');
    expect(c.lessons).toHaveLength(4);
    for (const l of c.lessons!) expect(l.tutor.steps.join(' '), l.id).toMatch(/either of you can stop at any time to talk/);
    const hi = text('hi', 'history-15-17').chapters['hi-1517-c08'] as { lessons: { tutor: { steps: string[] } }[] };
    for (const l of hi.lessons) expect(l.tutor.steps.join(' ')).toMatch(/आप दोनों/);
    const gu = text('gu', 'history-15-17').chapters['hi-1517-c08'] as { lessons: { tutor: { steps: string[] } }[] };
    for (const l of gu.lessons) expect(l.tutor.steps.join(' ')).toMatch(/તમે બંને/);
  });
});

describe('round 31: chapter 8 checks that do not give the answer by the key word (D-200, D-207)', () => {
  it('ask about pro- and anti-natalist policies and heliocentric with the English word, in Hindi and Gujarati', () => {
    for (const lang of ['hi', 'gu'] as const) {
      const ge = JSON.stringify(text(lang, 'geography-15-17').chapters['ge-1517-c08']);
      expect(ge, lang).toMatch(/pro-natalist/);
      expect(ge, lang).toMatch(/anti-natalist/);
      expect(JSON.stringify(text(lang, 'history-12-14').chapters['hi-1214-c08']), lang).toMatch(/heliocentric/);
    }
  });

  it('write the mid-2000s as a decade without reading as a century, and the Gujarati salt as ક્ષાર beside fresh water', () => {
    expect(JSON.stringify(text('hi', 'geography-15-17').chapters['ge-1517-c08'])).toMatch(/2000 वाले दशक/);
    expect(JSON.stringify(text('gu', 'geography-15-17').chapters['ge-1517-c08'])).toMatch(/2000વાળા દાયકા/);
    expect(JSON.stringify(text('gu', 'geography-9-11').chapters['ge-911-c08'])).toMatch(/ક્ષાર/);
  });
});
