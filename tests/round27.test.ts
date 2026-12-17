/**
 * Round 27: twelve English chapters (D-181, D-182), their contents in Hindi and Gujarati, chapter 4 of the
 * books in Hindi and Gujarati (D-183) and the English slips the translators found (D-184).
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
const fullIn = (lang: string, id: string) => translateBook(books.get(keyOf(id))!, text(lang, keyOf(id))).full.has(id);
const strings = (o: unknown, out: string[] = []): string[] => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out);
  return out;
};
type Q = { question: string; options: string[]; answer: number; explain?: string };
const questions = (o: unknown, out: Q[] = []): Q[] => {
  if (Array.isArray(o)) for (const v of o) questions(v, out);
  else if (o && typeof o === 'object') {
    const q = o as Partial<Q>;
    if (typeof q.question === 'string' && Array.isArray(q.options)) out.push(q as Q);
    for (const v of Object.values(o)) questions(v, out);
  }
  return out;
};

/** The chapters written in English in round 27: maths and science 3-5 end, history and geography reach chapter 5. */
const R27_ENGLISH = [
  'ma-35-c09', 'sc-35-c09',
  'hi-35-c05', 'hi-68-c05', 'hi-911-c05', 'hi-1214-c05', 'hi-1517-c05',
  'ge-35-c05', 'ge-68-c05', 'ge-911-c05', 'ge-1214-c05', 'ge-1517-c05',
];
/** Chapter 4s translated in full this round, per language. */
const R27_C04: Record<'hi' | 'gu', string[]> = {
  hi: ['ma-35-c04', 'ma-68-c04', 'ma-911-c04', 'ma-1214-c04', 'ma-1517-c04', 'sc-35-c04', 'sc-68-c04', 'sc-911-c04', 'sc-1214-c04', 'sc-1517-c04', 'hi-35-c04', 'hi-68-c04', 'hi-911-c04', 'hi-1214-c04', 'hi-1517-c04', 'ge-35-c04', 'ge-68-c04', 'ge-911-c04', 'ge-1214-c04', 'ge-1517-c04'],
  gu: ['ma-35-c04', 'ma-68-c04', 'ma-911-c04', 'ma-1214-c04', 'ma-1517-c04', 'sc-35-c04', 'sc-68-c04', 'sc-911-c04', 'sc-1214-c04', 'sc-1517-c04', 'hi-35-c04', 'hi-68-c04', 'hi-911-c04', 'hi-1214-c04', 'hi-1517-c04', 'ge-35-c04', 'ge-68-c04', 'ge-911-c04', 'ge-1214-c04', 'ge-1517-c04'],
};

describe('round 27: twelve English chapters (D-181, D-182)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R27_ENGLISH).toHaveLength(12);
    for (const id of R27_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('complete the maths and science books for ages 3 to 5: every chapter is written', () => {
    for (const key of ['mathematics-3-5', 'science-3-5']) {
      const book = books.get(key)!;
      expect(book.chapters.length, key).toBeGreaterThanOrEqual(9);
      for (const c of book.chapters) expect(isWritten(c), c.id).toBe(true);
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R27_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('give every activity with heat, water, sharp tools, the sun or the outdoors a safety line', () => {
    const risky = /\bhot\b|kettle|boil|\bheat|flame|candle|scissors|knife|sharp|outdoors|garden|\bpark\b|\bstreet\b|\bwater\b|\bice\b|glass|torch|\bsun\b/i;
    for (const id of R27_ENGLISH)
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        if (risky.test(JSON.stringify({ m: a.materials, s: a.steps }))) expect(a.safety?.trim(), `${l.id} ${a.title}`).toBeTruthy();
      }
  });

  it('keep the scope rule in the new science chapter: no disease, medicine or diet', () => {
    const out = /antibod|pathogen|influenza|\bflu\b|malaria|tubercul|measles|cholera|covid|vaccin|immun|infect|disease|food poisoning|puberty|reproduc|medicin|\bdiet\b|nutrition/i;
    expect(JSON.stringify(chapter('sc-35-c09'))).not.toMatch(out);
  });

  it('teach the Black Death as history: one plain line on the cause, no symptoms, treatment or modern health', () => {
    const c = chapter('hi-1214-c05');
    expect(JSON.stringify(c)).not.toMatch(/symptom|bubo|swelling|fever|vomit|\btreatment|antibiotic|vaccin|bacteri|yersinia|\bcure[sd]?\b|hospital|covid/i);
    // The cause is named in plain words (a germ carried by fleas on rats); the rest is how people explained it then.
    expect(strings(c).some((s) => /germ carried by fleas on rats/.test(s))).toBe(true);
    expect(strings(c).some((s) => /Nobody in the 1300s knew that germs existed/.test(s))).toBe(true);
  });

  it('give every Russian date of 1917-1918 in the old calendar its date in ours, 13 days later', () => {
    const c = chapter('hi-1517-c05');
    expect(JSON.stringify(c)).toMatch(/Julian/);
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const asked = questions(c).filter((q) => /old calendar|Russia's calendar|by that calendar/.test(q.question) && /date in (ours|our calendar)/.test(q.question));
    expect(asked.length).toBeGreaterThanOrEqual(3);
    for (const q of asked) {
      const m = q.question.match(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (19\d\d)/)!;
      const d = new Date(Date.UTC(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]) + 13));
      const ours = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
      expect(q.options[q.answer].startsWith(ours), `${q.question} -> ${ours}`).toBe(true);
      expect(q.explain, q.question).toMatch(/13/);
    }
  });

  it('write the Your country chapter for any country: country-wide, with no disputed territory named', () => {
    const c = chapter('ge-911-c05');
    expect(c.country).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(/Kashmir|Crimea|Taiwan|Western Sahara|Palestin|Falkland|Arunachal|Aksai|Kosovo|Golan/);
  });
});

describe('round 27: Hindi and Gujarati (D-183, D-184)', () => {
  it('the chapter 4s translated this round read in full: all 20 books in both languages', () => {
    for (const lang of ['hi', 'gu'] as const) expect(new Set(R27_C04[lang]).size, lang).toBe(20);
    for (const lang of ['hi', 'gu'] as const) for (const id of R27_C04[lang]) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });

  it('keep high and low (pitch) apart from loud and quiet in the contents of science 3-5 chapter 9', () => {
    const hi = JSON.stringify(text('hi', 'science-3-5').chapters['sc-35-c09']);
    expect(hi).toMatch(/ऊँचा और नीचा सुर/);
    expect(hi).not.toMatch(/ऊँची आवाज़/);
    const gu = JSON.stringify(text('gu', 'science-3-5').chapters['sc-35-c09']);
    expect(gu).toMatch(/ઊંચો અને નીચો સૂર/);
    expect(gu).not.toMatch(/ઊંચો અવાજ/);
  });

  it('name the electric lamp of a practical લૅમ્પ in Gujarati, never the oil lamp દીવો', () => {
    const book = (key: string) => text('gu', key).chapters as Record<string, unknown>;
    for (const [key, id] of [['science-9-11', 'sc-911-c04'], ['science-9-11', 'sc-911-c15'], ['science-12-14', 'sc-1214-c02'], ['science-12-14', 'sc-1214-c04'], ['science-12-14', 'sc-1214-c16'], ['science-15-17', 'sc-1517-c04']]) {
      const s = JSON.stringify(book(key)[id]);
      expect(s, id).not.toMatch(/દીવો|દીવા(?![લળ])/);
    }
    expect(JSON.stringify(book('science-15-17')['sc-1517-c04'])).toMatch(/લૅમ્પ/);
  });

  it('match one to one until the things run out in maths 3-5 chapter 4 lesson 1, in English and in the translations', () => {
    const l1 = chapter('ma-35-c04').lessons![0];
    const lines = [l1.pages[1].check!.question, l1.practice[1].question, l1.together[0].question, l1.examples[0].steps[0]];
    for (const s of lines) expect(s, s).toMatch(/until the \w+ run out|one child is left standing/);
    expect(JSON.stringify(l1)).not.toMatch(/each gets one but one has none/i);
    for (const lang of ['hi', 'gu'] as const) {
      if (!R27_C04[lang].includes('ma-35-c04')) continue;
      const t = text(lang, 'mathematics-3-5').chapters['ma-35-c04'] as { lessons: { together: { question: string }[] }[] };
      expect(t.lessons[0].together[0].question, lang).toMatch(lang === 'hi' ? /ख़त्म होने तक/ : /ખૂટી જાય|ખલાસ|પૂરા થાય|પતી જાય/);
    }
  });

  it('ask before giving the answer in the tutor hint of history 3-5 chapter 4 lesson 4', () => {
    const hint = chapter('hi-35-c04').lessons![3].tutor.ifStuck;
    expect(hint).toMatch(/could only do one thing\. Which one\?' \(Talking\.\)/);
    expect(hint).not.toMatch(/one thing: talk/);
    const hi = (text('hi', 'history-3-5').chapters['hi-35-c04'] as { lessons: { tutor: { ifStuck: string } }[] }).lessons[3].tutor.ifStuck;
    expect(hi).toMatch(/कौन-सा\?' \(बात करना।\)/);
  });

  it('write Versailles one way in Gujarati (વર્સાય), as in Hindi (वर्साय)', () => {
    const gu = JSON.stringify(text('gu', 'history-15-17'));
    expect(gu).not.toMatch(/વર્સેલ્સ/);
    expect(gu).toMatch(/વર્સાય/);
  });

  it('keep the Egyptian idea of ma\'at apart from ordinary words: माअत and માઆત, never मात or માત (defeat)', () => {
    for (const [lang, good, bad] of [['hi', /माअत/, /(^|[^\u0900-\u097F])मात([^\u0900-\u097F]|$)/], ['gu', /માઆત/, /(^|[^\u0A80-\u0AFF])માત([^\u0A80-\u0AFF]|$)/]] as const) {
      const s = JSON.stringify(text(lang, 'history-9-11').chapters['hi-911-c04']);
      expect(s, lang).toMatch(good);
      expect(s, lang).not.toMatch(bad);
    }
  });

  it('write the sea floor in Hindi as समुद्र की तली, never समुद्र तल (sea level), wherever the English says sea floor', () => {
    const pairs = (en: unknown, hi: unknown, out: [string, string][] = []): [string, string][] => {
      if (typeof en === 'string' && typeof hi === 'string') out.push([en, hi]);
      else if (en && hi && typeof en === 'object' && typeof hi === 'object')
        for (const k of Object.keys(hi as object)) pairs((en as Record<string, unknown>)[k], (hi as Record<string, unknown>)[k], out);
      return out;
    };
    let seen = 0;
    for (const [key, id] of [['science-12-14', 'sc-1214-c01'], ['geography-12-14', 'ge-1214-c04']]) {
      for (const [en, hi] of pairs(chapter(id), text('hi', key).chapters[id])) {
        if (!/sea[- ]?floor/i.test(en) || /sea level/i.test(en)) continue;
        seen++;
        expect(hi, `${id}: ${en}`).not.toMatch(/समुद्र तल/);
      }
    }
    expect(seen).toBeGreaterThanOrEqual(8);
  });
});
