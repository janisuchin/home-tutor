/**
 * Round 32: twelve English chapters (D-208, D-209) and their contents in Hindi and Gujarati, and chapter 9 of the
 * books in Hindi and Gujarati (D-210).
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

/** The chapters written in English in round 32: chapter 10 of history and geography 6-17 and of maths and science 6-11. */
const R32_ENGLISH = [
  'hi-68-c10', 'hi-911-c10', 'hi-1214-c10', 'hi-1517-c10',
  'ge-68-c10', 'ge-911-c10', 'ge-1214-c10', 'ge-1517-c10',
  'ma-68-c10', 'ma-911-c10', 'sc-68-c10', 'sc-911-c10',
];
const TERRITORIES = /Kashmir|Taiwan|Crimea|Palestin|Western Sahara|Kosovo|Arunachal|Aksai|Golan|Falkland|Malvinas/i;
const DISPUTED = new RegExp(`disputed (territor|area|region|land|border)|${TERRITORIES.source}`, 'i');

describe('round 32: twelve English chapters (D-208, D-209)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R32_ENGLISH).toHaveLength(12);
    for (const id of R32_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R32_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no symptom, treatment, medicine, vaccine, diet or infant mortality in any new chapter', () => {
    for (const id of R32_ENGLISH)
      expect(JSON.stringify(chapter(id)), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|antacid|nutrition|puberty|infant mortality|\bdiet\b/i);
  });

  it('never rank a family tradition, and keep cooking and outings with the adult (history 6-8 chapter 10)', () => {
    expect(has('hi-68-c10', /better than another/i)).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(chapter('hi-68-c10'))).not.toMatch(/\b(strange|weird)\b/i);
    for (const l of chapter('hi-68-c10').lessons!) if (l.activity) expect(l.activity.safety, l.id).toBeTruthy();
  });

  it('date ancient India across BCE and CE and never say which religion is right (history 9-11 chapter 10)', () => {
    expect(has('hi-911-c10', /321 BCE/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c10', /followers/i)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c10', /which (religion|belief|one) is (right|true)/i)).toBeGreaterThanOrEqual(1);
  });

  it('teach the slave trade calmly: ranges with SlaveVoyages, enslaved people named as people, a stop to talk (history 12-14 chapter 10)', () => {
    expect(has('hi-1214-c10', /12\.5 million/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c10', /10\.7 million/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c10', /SlaveVoyages/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c10', /Haiti/)).toBeGreaterThanOrEqual(5);
    expect(has('hi-1214-c10', /Equiano/)).toBeGreaterThanOrEqual(2);
    expect(chapter('hi-1214-c10').lessons![0].tutor.steps[0]).toMatch(/either of you can stop at any time to talk/);
    // "slaves" appears only where the book explains why historians say enslaved people.
    for (const s of strings(chapter('hi-1214-c10'))) if (/\bslaves\b/.test(s)) expect(s).toMatch(/enslaved (people|Africans)/);
  });

  it('teach the end of empires with dated facts, ranges with who estimates them and a stop to talk (history 15-17 chapter 10)', () => {
    expect(chapter('hi-1517-c10').lessons![0].tutor.steps[0]).toMatch(/either of you can stop at any time to talk/);
    expect(has('hi-1517-c10', /1947/)).toBeGreaterThanOrEqual(5);
    expect(has('hi-1517-c10', /200,000/)).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(chapter('hi-1517-c10'))).not.toMatch(DISPUTED);
    expect(JSON.stringify(chapter('hi-1517-c10'))).not.toMatch(/Inquilab|Do or die|Jai Hind|Merdeka|Uhuru|Pakistan Zindabad/);
  });

  it('find any country on the map, naming no disputed territory (geography 6-8 chapter 10)', () => {
    const c = chapter('ge-68-c10');
    expect(c.country).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(DISPUTED);
  });

  it('keep the earthquake drill indoors and give Everest from the 2020 survey (geography 9-11 chapter 10)', () => {
    expect(has('ge-911-c10', /indoors/i)).toBeGreaterThanOrEqual(2);
    expect(has('ge-911-c10', /8,849/)).toBeGreaterThanOrEqual(2);
    for (const l of chapter('ge-911-c10').lessons!) if (l.activity?.steps.join(' ').match(/drill/i)) expect(l.activity.safety, l.id).toMatch(/only indoors/i);
  });

  it('give population and development figures with a source, never judging a country or where a family lives (geography 12-17 chapter 10)', () => {
    expect(has('ge-1214-c10', /UNHCR/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1214-c10', /World Population Prospects/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1517-c10', /Human Development Report/)).toBeGreaterThanOrEqual(3);
    // A judging word appears only where the book teaches not to use it, or as a wrong option.
    const judging = /\b(worse|better) (place|country|city) to live\b|\bslum dwellers\b|backward country|third world/i;
    for (const id of ['ge-1214-c10', 'ge-1517-c10']) {
      const c = chapter(id);
      const wrongOptions = new Set<string>();
      for (const q of [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])])
        q.options.forEach((o, i) => i !== q.answer && wrongOptions.add(o));
      for (const s of strings(c)) if (judging.test(s) && !wrongOptions.has(s)) expect(s, id).toMatch(/\bnot\b|never|fairer/i);
    }
  });

  it('let only the adult cut, in fractions and in angles (maths 6-8 and 9-11 chapter 10)', () => {
    for (const id of ['ma-68-c10', 'ma-911-c10'])
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (a && /\bcut|scissors|knife/i.test([...a.steps, ...a.materials].join(' '))) expect(a.safety, l.id).toMatch(/adult/i);
      }
    expect(has('ma-68-c10', /equal parts/i)).toBeGreaterThanOrEqual(10);
    expect(has('ma-911-c10', /180°/)).toBeGreaterThanOrEqual(10);
  });

  it('keep magnets with the adult and away from mouths, phones and cards, and never taste (science 6-8 chapter 10)', () => {
    for (const l of chapter('sc-68-c10').lessons!) if (l.activity) expect(l.activity.safety, l.id).toMatch(/^In science we never taste anything/);
    expect(has('sc-68-c10', /mouth/i)).toBeGreaterThanOrEqual(2);
    expect(has('sc-68-c10', /bank card/i)).toBeGreaterThanOrEqual(1);
  });

  it('mix only water, salt and sugar, with every hot liquid the adult\'s and nothing tasted (science 9-11 chapter 10)', () => {
    for (const l of chapter('sc-911-c10').lessons!) {
      const a = l.activity;
      if (!a) continue;
      expect(a.safety, l.id).toMatch(/^In science we never taste anything/);
      for (const s of [...a.steps.filter((t) => !/^(Think of|Talk about)/.test(t)), ...a.materials])
        expect(s, l.id).not.toMatch(/flame|candle|stove|kettle|burner|\bboil|bleach|vinegar|baking soda|bicarbonate|magnet/i);
    }
  });
});

/** Chapter 9 of every book, translated into Hindi and Gujarati in round 32 (D-210). Geography 3-5 has 8 chapters. */
const R32_C09 = [
  'ma-35-c09', 'ma-68-c09', 'ma-911-c09', 'ma-1214-c09', 'ma-1517-c09',
  'sc-35-c09', 'sc-68-c09', 'sc-911-c09', 'sc-1214-c09', 'sc-1517-c09',
  'hi-35-c09', 'hi-68-c09', 'hi-911-c09', 'hi-1214-c09', 'hi-1517-c09',
  'ge-68-c09', 'ge-911-c09', 'ge-1214-c09', 'ge-1517-c09',
];

describe('round 32: chapter 9 of every book in Hindi and Gujarati (D-210)', () => {
  it('reads in full in both languages', () => {
    expect(R32_C09).toHaveLength(19);
    for (const id of R32_C09) expect(isWritten(chapter(id)), id).toBe(true);
    for (const lang of ['hi', 'gu'] as const) for (const id of R32_C09) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });
});

describe('round 32: words settled with chapter 9 (D-211)', () => {
  it('call a liquid तरल in Hindi science 15-17 chapter 9', () => {
    expect(JSON.stringify(text('hi', 'science-15-17').chapters['sc-1517-c09'])).toMatch(/तरल/);
  });

  it('call a lamp લૅમ્પ in Gujarati science 3-5 chapter 9, never a diya', () => {
    const c = JSON.stringify(text('gu', 'science-3-5').chapters['sc-35-c09']);
    expect(c).toMatch(/લૅમ્પ/);
    expect(c).not.toMatch(/દીવો/);
  });

  it('give expand both Gujarati senses in the house glossary', () => {
    const g = read<{ gu: { senses: Record<string, string[]> } }>('content/house-glossary.json');
    expect(g.gu.senses.expand).toEqual(['વિસ્તરણ કરવું', 'વિસ્તરણ પામવું']);
  });
});

describe('round 32: English slips fixed with chapter 9 (D-211)', () => {
  it('ask in which form a metal reacts fastest, call Kroeber and Dobyns scholars, make U Thant acting and list the scissors', () => {
    expect(has('sc-1517-c09', /Which piece of the same metal/)).toBe(0);
    expect(has('sc-1517-c09', /In which form does the same metal/)).toBe(1);
    expect(has('hi-1214-c09', /historians such as Kroeber|Two historians give/)).toBe(0);
    expect(has('hi-1214-c09', /scholars such as Kroeber/)).toBe(1);
    expect(has('hi-1517-c09', /acting (UN )?Secretary-General/)).toBe(2);
    const a = chapter('ge-1214-c09').lessons![3].activity!;
    expect(a.materials.join(' ')).toMatch(/scissors \(the adult uses them\)/);
  });
});
