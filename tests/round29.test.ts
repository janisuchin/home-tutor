/**
 * Round 29: twelve English chapters (D-192, D-193), their contents in Hindi and Gujarati, chapter 6 of the
 * books in Hindi and Gujarati (D-194, D-195), and two English slips the translators found (D-196).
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
/** English and translated strings at the same place of two objects of the same shape. */
const pairs = (en: unknown, tr: unknown, out: [string, string][] = []): [string, string][] => {
  if (typeof en === 'string' && typeof tr === 'string') out.push([en, tr]);
  else if (en && tr && typeof en === 'object' && typeof tr === 'object')
    for (const k of Object.keys(tr as object)) pairs((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], out);
  return out;
};
/** Every English and translated pair of the chapters translated in one language, with the chapter's book. */
const allPairs = (lang: 'hi' | 'gu') => {
  const out: { key: string; id: string; en: string; tr: string }[] = [];
  for (const key of books.keys()) {
    const tr = text(lang, key).chapters as Record<string, unknown>;
    for (const c of books.get(key)!.chapters)
      if (tr[c.id]) for (const [en, t] of pairs(c, tr[c.id])) out.push({ key, id: c.id, en, tr: t });
  }
  return out;
};

/** The chapters written in English in round 29: history and geography chapter 7, maths and science 9-11 chapter 9. */
const R29_ENGLISH = [
  'hi-35-c07', 'hi-68-c07', 'hi-911-c07', 'hi-1214-c07', 'hi-1517-c07',
  'ge-35-c07', 'ge-68-c07', 'ge-911-c07', 'ge-1214-c07', 'ge-1517-c07',
  'ma-911-c09', 'sc-911-c09',
];
/** Chapter 6 of every book, translated in full this round in both languages. */
const R29_C06 = [...books.keys()].map((key) => books.get(key)!.chapters[5].id).sort();

describe('round 29: twelve English chapters (D-192, D-193)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R29_ENGLISH).toHaveLength(12);
    for (const id of R29_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R29_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('give every activity that uses water, ice, heat, flames, a sharp tool or the outdoors a safety line', () => {
    const usesRisky = /\bhot water|kettle|boil|\bheat|flame|candle|scissors|knife|sharp|\bwater\b|\bice\b|glass jar|glass bowl|torch|freezer|balloon|diya|sparkler/i;
    const doesRisky = /kettle|boil|flame|candle|scissors|knife|outdoors|go outside|garden|\bpark\b|\bstreet\b|freezer|hot water|beach|coast|walk/i;
    let risky = 0;
    for (const id of R29_ENGLISH)
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        if (!usesRisky.test(JSON.stringify(a.materials).replace(/ice-cream/gi, '')) && !doesRisky.test(JSON.stringify(a.steps))) continue;
        risky++;
        expect(a.safety?.trim(), `${l.id} ${a.title}`).toBeTruthy();
      }
    expect(risky).toBeGreaterThanOrEqual(18);
  });

  it('teach heat in science 9-11 chapter 9 with warm tap water and a shop thermometer: no kettle, flame or mercury for the child, nothing on body temperature', () => {
    const c = chapter('sc-911-c09');
    expect(JSON.stringify(c)).not.toMatch(/body temperature|illness|disease|medicin|dry ice|\bfeel(s|ing)? ill/i);
    for (const l of c.lessons!) {
      const a = l.activity;
      if (!a) continue;
      for (const s of a.steps) expect(s, l.id).not.toMatch(/kettle|boiling|flame|candle|stove/i);
      for (const s of a.materials) expect(s.replace(/never a mercury[^,.;)]*/gi, ''), l.id).not.toMatch(/kettle|boiling|flame|candle|stove|mercury/i);
    }
    expect(strings(c).some((s) => /never a mercury or glass fever thermometer/i.test(s))).toBe(true);
    expect(strings(c).some((s) => /only the adult runs the hot tap/i.test(s))).toBe(true);
  });

  it('give the Second World War its contested figures as ranges, and nothing graphic, no symbols, no slogans', () => {
    const c = chapter('hi-1517-c07');
    const all = strings(c);
    expect(JSON.stringify(c)).not.toMatch(/swastika|sieg heil|heil hitler|gas chamber/i);
    expect(all.some((s) => /70 to 85 million/.test(s))).toBe(true);
    expect(all.some((s) => /90,000 to 140,000/.test(s))).toBe(true);
    expect(all.some((s) => /60,000 to 80,000/.test(s))).toBe(true);
    expect(all.some((s) => /2 (to|and) 3 million/.test(s))).toBe(true);
    expect(all.some((s) => /about (six|6) million/.test(s))).toBe(true);
  });

  it('describe the world beliefs as their followers do, never ask the child to draw a holy figure, and never test which belief is right', () => {
    const c = chapter('hi-911-c07');
    for (const l of c.lessons!)
      for (const s of l.activity?.steps ?? [])
        expect(s, l.id).not.toMatch(/draw (a |the )?(prophet|buddha|jesus|muhammad|mahavira|guru nanak|confucius|god)/i);
    for (const q of c.test!) expect(q.question).not.toMatch(/which (religion|belief|faith) is (true|right|best|correct)/i);
    expect(strings(c).some((s) => /some people follow no religion/i.test(s))).toBe(true);
  });

  it('let only grown-ups light lamps and candles at celebrations (history 3-5 chapter 7)', () => {
    expect(strings(chapter('hi-35-c07')).some((s) => /only grown-ups light lamps and candles/i.test(s))).toBe(true);
  });

  it('never let a young child pick up litter with bare hands (geography 3-5 chapter 7)', () => {
    expect(strings(chapter('ge-35-c07')).filter((s) => /never pick up litter with (your )?bare hands/i.test(s)).length).toBeGreaterThanOrEqual(2);
  });

  it('teach the leap-year century rule and imperial units with about, never pints or gallons (maths 9-11 chapter 9)', () => {
    const c = chapter('ma-911-c09');
    const all = strings(c);
    for (const y of ['1900', '2000', '2100']) expect(all.some((s) => s.includes(y)), y).toBe(true);
    expect(all.some((s) => /1 mile is about 1\.6 km/.test(s))).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(/\bpints?\b|\bgallons?\b/i);
  });

  it('send coast fieldwork out only with an adult and the tide times, and keep the oxygen myth corrected', () => {
    expect(strings(chapter('ge-1517-c07')).filter((s) => /tide times/i.test(s)).length).toBeGreaterThanOrEqual(2);
    const g = chapter('ge-1214-c07');
    expect(JSON.stringify(g)).not.toMatch(/disease|malaria|illness/i);
    expect(strings(g).some((s) => /uses? about as much oxygen as/i.test(s))).toBe(true);
  });
});

describe('round 29: English slips the translators found, fixed in the English first (D-196)', () => {
  it('say the curve climbs as steeply as the tangent at x = 3 (a step of 1 is not tiny)', () => {
    const c = chapter('ma-1517-c06');
    const s = JSON.stringify(c);
    expect(s).toMatch(/climbs as steeply as the tangent, which rises 4 for every 1 to the right/);
    expect(s).not.toMatch(/for a tiny step of 1 to the right/);
  });

  it('plot a histogram, not a bar chart, for continuous variation, in English, Hindi and Gujarati', () => {
    expect(chapter('sc-1214-c06').teachTip).toMatch(/plot a histogram to see continuous variation/);
    expect((text('hi', 'science-12-14').chapters['sc-1214-c06'] as { teachTip: string }).teachTip).toMatch(/आयतचित्र/);
    expect((text('gu', 'science-12-14').chapters['sc-1214-c06'] as { teachTip: string }).teachTip).toMatch(/હિસ્ટોગ્રામ/);
  });
});

describe('round 29: Hindi and Gujarati (D-194, D-195)', () => {
  it('the chapter 6s translated this round read in full: all 20 books in both languages', () => {
    expect(R29_C06).toHaveLength(20);
    for (const id of R29_C06) expect(id, id).toMatch(/-c06$/);
    for (const lang of ['hi', 'gu'] as const) for (const id of R29_C06) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });

  it('write seaweed in Hindi as समुद्री शैवाल, never समुद्री घास (that is seagrass)', () => {
    const seen = allPairs('hi').filter((p) => /seaweed/i.test(p.en) && !/seagrass/i.test(p.en));
    expect(seen.length).toBeGreaterThanOrEqual(10);
    for (const p of seen) expect(p.tr, `${p.id}: ${p.en}`).not.toMatch(/समुद्री घास/);
  });

  it('write the season autumn in Hindi science and geography as पतझड़, the house key word', () => {
    const seen = allPairs('hi').filter((p) => /\bautumn\b/i.test(p.en) && /^(science|geography)-/.test(p.key));
    expect(seen.length).toBeGreaterThanOrEqual(20);
    for (const p of seen) expect(p.tr, `${p.id}: ${p.en}`).toMatch(/पतझड़/);
  });

  it('say in Gujarati that an atomic bomb splits atoms (પરમાણુ), not molecules (અણુ)', () => {
    const w = (text('gu', 'history-15-17').chapters['hi-1517-c07'] as { words: { word: string; meaning: string }[] }).words;
    const bomb = w.find((x) => /atomic bomb/.test(x.word))!;
    expect(bomb.meaning).toMatch(/પરમાણુઓના વિભાજન/);
    expect(bomb.meaning).not.toMatch(/(?<![઀-૿])અણુઓના/u);
  });
});
