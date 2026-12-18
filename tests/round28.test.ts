/**
 * Round 28: twelve English chapters (D-186, D-187), their contents in Hindi and Gujarati, chapter 5 of the
 * books in Hindi and Gujarati (D-188, D-189) and one spelling for शृंखला (D-190).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { isWritten } from '../src/core/course';
import { matchForm } from '../src/core/search';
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
/** English and translated strings at the same place of two objects of the same shape. */
const pairs = (en: unknown, tr: unknown, out: [string, string][] = []): [string, string][] => {
  if (typeof en === 'string' && typeof tr === 'string') out.push([en, tr]);
  else if (en && tr && typeof en === 'object' && typeof tr === 'object')
    for (const k of Object.keys(tr as object)) pairs((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], out);
  return out;
};

/** The chapters written in English in round 28: maths and science 6-8 chapter 9, history and geography chapter 6. */
const R28_ENGLISH = [
  'ma-68-c09', 'sc-68-c09',
  'hi-35-c06', 'hi-68-c06', 'hi-911-c06', 'hi-1214-c06', 'hi-1517-c06',
  'ge-35-c06', 'ge-68-c06', 'ge-911-c06', 'ge-1214-c06', 'ge-1517-c06',
];
/** Chapter 5 of every book, translated in full this round in both languages. */
const R28_C05 = [...books.keys()].map((key) => books.get(key)!.chapters[4].id).sort();

describe('round 28: twelve English chapters (D-186, D-187)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R28_ENGLISH).toHaveLength(12);
    for (const id of R28_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R28_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('give every activity that uses water, ice, heat, a sharp tool or the outdoors a safety line', () => {
    // what the child handles (materials) and what the child does (steps); a drawn sun or river is no risk
    const usesRisky = /\bhot water|kettle|boil|\bheat|flame|candle|scissors|knife|sharp|\bwater\b|\bice\b|glass jar|glass bowl|torch|freezer/i;
    const doesRisky = /kettle|boil|flame|candle|scissors|knife|outdoors|go outside|garden|\bpark\b|\bstreet\b|freezer|hot water/i;
    let risky = 0;
    for (const id of R28_ENGLISH)
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        if (!usesRisky.test(JSON.stringify(a.materials).replace(/ice-cream/gi, '')) && !doesRisky.test(JSON.stringify(a.steps))) continue;
        risky++;
        expect(a.safety?.trim(), `${l.id} ${a.title}`).toBeTruthy();
      }
    expect(risky).toBeGreaterThanOrEqual(15);
  });

  it('melt and freeze in science 6-8 chapter 9 with warm tap water: no boiling water for the child, the kettle only described', () => {
    const c = chapter('sc-68-c09');
    expect(JSON.stringify(c)).not.toMatch(/antibod|pathogen|vaccin|immun|infect|disease|food poisoning|puberty|reproduc|medicin|\bdiet\b|nutrition|dry ice/i);
    for (const l of c.lessons!) {
      const a = l.activity;
      if (!a) continue;
      for (const s of [...a.materials, ...a.steps]) expect(s, l.id).not.toMatch(/kettle|boiling/i);
    }
    expect(strings(c).some((s) => /only an adult uses a kettle/i.test(s))).toBe(true);
  });

  it('keep the trade routes to one plain point on disease: diseases travelled too, nothing on illness', () => {
    const c = chapter('hi-1214-c06');
    expect(JSON.stringify(c)).not.toMatch(/symptom|bubo|fever|vomit|\btreatment|antibiotic|vaccin|bacteri|\bcure[sd]?\b|hospital|smallpox|measles/i);
    expect(strings(c).some((s) => /diseases travelled too/.test(s))).toBe(true);
  });

  it('teach the Depression and the dictatorships with contested figures as ranges, and nothing on sterilisation', () => {
    const c = chapter('hi-1517-c06');
    const all = JSON.stringify(c);
    expect(all).not.toMatch(/sterili|reproduc|gas chamber|euthanas/i);
    expect(strings(c).some((s) => /Kristallnacht/.test(s) && /historians estimate several hundred to over 1,000/.test(s))).toBe(true);
    expect(strings(c).some((s) => /Night of the Long Knives \(at least 85 killed; some estimates/.test(s))).toBe(true);
    expect(strings(c).some((s) => /Nanjing/.test(s) && /estimates range from tens of thousands to about 300,000/.test(s))).toBe(true);
  });

  it('place the 1970 cyclone in what is now Bangladesh (then East Pakistan)', () => {
    const lines = strings(chapter('ge-1214-c06')).filter((s) => /1970, in /.test(s));
    expect(lines.length).toBeGreaterThan(0);
    for (const s of lines) expect(s).toMatch(/then East Pakistan/);
  });

  it('write the seasons chapter for ages 3 to 5 for any place: no test question about the child\'s own place, and season words that fit anywhere', () => {
    const c = chapter('ge-35-c06');
    for (const q of c.test!) expect(q.question, q.question).not.toMatch(/where you live|your (home|town|country|place)/i);
    const words = Object.fromEntries(c.words.map((w) => [w.word, w.meaning]));
    expect(words.summer).toMatch(/where you live/);
    expect(words.winter).toMatch(/where you live/);
  });
});

describe('round 28: English slips the translators found, fixed in the English first', () => {
  it('draw a food chain from the eaten to the eater, and ask which living things (the producers are not animals)', () => {
    const c = chapter('sc-1214-c05');
    expect(c.lessons![1].tutor.steps.join(' ')).toMatch(/kelp → urchin → otter/);
    expect(JSON.stringify(c)).not.toMatch(/otter → urchin → kelp/);
    expect(c.lessons![4].pages[0].check!.question).toMatch(/^Which living things in a food chain/);
    expect(JSON.stringify(text('hi', 'science-12-14').chapters['sc-1214-c05'])).toMatch(/केल्प → अर्चिन → ऊदबिलाव/);
  });
});

describe('round 28: Hindi and Gujarati (D-188 to D-190)', () => {
  it('the chapter 5s translated this round read in full: all 20 books in both languages', () => {
    expect(R28_C05).toHaveLength(20);
    for (const id of R28_C05) expect(id, id).toMatch(/-c05$/);
    for (const lang of ['hi', 'gu'] as const) for (const id of R28_C05) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });

  it('never write millions as lakhs (D-178): Gujarati કેટલાય મિલિયન, Hindi दसियों लाख, and no lakh or crore beside a digit', () => {
    let seen = 0;
    for (const key of books.keys())
      for (const lang of ['hi', 'gu'] as const) {
        const tr = text(lang, key).chapters as Record<string, unknown>;
        for (const c of books.get(key)!.chapters) {
          if (!tr[c.id]) continue;
          for (const [en, t] of pairs(c, tr[c.id])) {
            // the lessons on the Indian system name lakhs and crores themselves
            if (!/\bmillions?\b/i.test(en) || /hundreds? of thousands|hundred thousand|\d{3}[ ,]000\b|lakh|crore/i.test(en)) continue;
            seen++;
            // at the start of a word only: કરચલાખાઉ (crabeater) holds the letters of લાખ, કરોડરજ્જુ is the spinal cord
            // a crore is ten million: કરોડો / करोड़ों is a true count where the English says tens of millions
            if (lang === 'gu') expect(t, `${c.id}: ${en}`).not.toMatch(/tens of millions/i.test(en) ? /(?<![\u0A80-\u0AFF])લાખ/u : /(?<![\u0A80-\u0AFF])(લાખ|કરોડ(?!રજ્જુ))/u);
            else expect(t, `${c.id}: ${en}`).not.toMatch(/लाखों|\d\s*(लाख|करोड़)/);
          }
        }
      }
    expect(seen).toBeGreaterThan(300);
  });

  it('spell शृंखला one way in Hindi, and search finds it from the keyboard spelling श्रृंखला', () => {
    const glossary = read<{ hi: { spellings: Record<string, string> } }>('content/house-glossary.json');
    expect(glossary.hi.spellings['श्रृंखला']).toBe('शृंखला');
    for (const key of books.keys()) expect(JSON.stringify(text('hi', key)), key).not.toMatch(/श्रृंखला/);
    expect(matchForm('पर्वत श्रृंखला')).toBe(matchForm('पर्वत शृंखला'));
  });

  it('write the name Tunde तुंडे in Hindi (टुंडे reads as an unkind word)', () => {
    const s = JSON.stringify(text('hi', 'mathematics-12-14').chapters['ma-1214-c05']);
    expect(s).toMatch(/तुंडे/);
    for (const key of books.keys()) expect(JSON.stringify(text('hi', key)), key).not.toMatch(/टुंडे/);
  });

  it('say in Gujarati maths 9-11 chapter 5 that a number does not go even once, never that the division cannot be done', () => {
    const s = JSON.stringify(text('gu', 'mathematics-9-11').chapters['ma-911-c05']);
    expect(s).not.toMatch(/÷ \d+ ન થાય/);
    expect(s).toMatch(/એક વાર પણ ન સમાય/);
  });
});
