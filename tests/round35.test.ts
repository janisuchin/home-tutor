/**
 * Round 35: the round 34 follow-ups (D-222 to D-224), twelve English chapters and their contents in Hindi and
 * Gujarati, and chapter 11 of maths and science 6-17 and chapter 12 of history and geography 6-11 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';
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
type Tr = { chapters: Record<string, unknown> };
const text = (lang: string, key: string) => read<Tr>(`content/i18n/course/${lang}-${key}.json`);
/** English and translated strings at the same place of two objects of the same shape. */
const pairs = (en: unknown, tr: unknown, out: [string, string][] = []): [string, string][] => {
  if (typeof en === 'string' && typeof tr === 'string') out.push([en, tr]);
  else if (en && tr && typeof en === 'object' && typeof tr === 'object')
    for (const k of Object.keys(tr as object)) pairs((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], out);
  return out;
};
/** Every English/translated pair of the class book in one language. */
const allPairs = (lang: 'hi' | 'gu') => {
  const out: { id: string; en: string; tr: string }[] = [];
  for (const [key, book] of books) {
    const tr = text(lang, key).chapters;
    for (const c of book.chapters) if (tr[c.id]) for (const [en, t] of pairs(c, tr[c.id])) out.push({ id: c.id, en, tr: t });
  }
  return out;
};
type Q = { question: string; explain: string };
type L = { pages: { text: string }[]; tutor: { prepare: string } };
const chapterText = (lang: string, id: string) =>
  text(lang, keyOf(id)).chapters[id] as { lessons: L[]; test: Q[] };

describe('round 35: follow-ups of round 34 (D-222 to D-224)', () => {
  it('write the Hindi alkali क्षार and base क्षारक (NCERT), never घुलनशील क्षार for an alkali', () => {
    let alk = 0;
    let base = 0;
    for (const { id, en, tr } of allPairs('hi')) {
      if (!id.startsWith('sc-')) continue;
      expect(tr, `${id}: ${en}`).not.toMatch(/(?<!अ)घुलनशील क्षार/u);
      if (/\balkalis?\b/i.test(en) && !/\bbases?\b|alkaline|alkali metal/i.test(en)) {
        alk++;
        expect(tr, `${id}: ${en}`).toMatch(/क्षार(?!क)/u);
      }
      if (/\b(insoluble )?bases?\b/i.test(en) && /acid|neutralis|oxide|hydroxide|salt/i.test(en) && !/alkali|base (of|line|units?)|database|based/i.test(en)) {
        base++;
        expect(tr, `${id}: ${en}`).toMatch(/क्षारक|आधार/u);
      }
    }
    expect(alk).toBeGreaterThan(20);
    expect(base).toBeGreaterThan(20);
    const files = (dir: string): string[] =>
      readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? files(join(dir, e.name)) : e.name.startsWith('hi') && e.name.endsWith('.json') ? [join(dir, e.name)] : [],
      );
    for (const f of files('content/i18n')) expect(readFileSync(join(root, f), 'utf8'), f).not.toMatch(/(?<!अ)घुलनशील क्षार/u);
  });

  it('write the Gujarati weak acid and weak alkali નિર્બળ (GSEB), as the strong ones are પ્રબળ', () => {
    let seen = 0;
    for (const { id, en, tr } of allPairs('gu')) {
      if (!id.startsWith('sc-') || !/\bweak(ly)? (acids?|alkalis?|acidic|alkaline)\b/i.test(en)) continue;
      seen++;
      expect(tr, `${id}: ${en}`).toMatch(/નિર્બળ/u);
      expect(tr, `${id}: ${en}`).not.toMatch(/નબળ(ો|ા|ું|ાં|ી) (ઍસિડ|આલ્કલી)/u);
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('say where the Gujarati UDHR Article 2 words come from (a marked translation, D-224, until round 36 read the official text, D-230)', () => {
    const t = JSON.stringify(text('gu', 'history-15-17').chapters['hi-1517-c11']);
    expect(t).toMatch(/કલમ 2 કહે છે કે તેમાં ગણાવેલા અધિકારો દરેકને છે, (ગુજરાતી અનુવાદમાં|સત્તાવાર ગુજરાતી અનુવાદના શબ્દોમાં):/u);
  });
});

const chapter = (id: string) => books.get(keyOf(id))!.chapters.find((c) => c.id === id)!;
const strings = (o: unknown, out: string[] = []): string[] => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out);
  return out;
};
const has = (id: string, re: RegExp) => strings(chapter(id)).filter((s) => re.test(s)).length;
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...l.activity }] : []));
const tutorSteps = (id: string) => chapter(id).lessons!.flatMap((l) => l.tutor.steps);

/** The chapters written in English in round 35: chapter 12 of maths and science 6-17, of history and geography 12-17. */
const R35_ENGLISH = [
  'ma-68-c12', 'ma-911-c12', 'ma-1214-c12', 'ma-1517-c12',
  'sc-68-c12', 'sc-911-c12', 'sc-1214-c12', 'sc-1517-c12',
  'hi-1214-c12', 'hi-1517-c12', 'ge-1214-c12', 'ge-1517-c12',
];

describe('round 35: twelve English chapters (D-225, D-226)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R35_ENGLISH).toHaveLength(12);
    for (const id of R35_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R35_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no illness, disease, medicine, diet, sunburn or body temperature in any new chapter', () => {
    for (const id of R35_ENGLISH)
      expect(JSON.stringify(chapter(id)).replace(/Food Security and Nutrition in the World|plant diseases|details of illness or injury/g, ''), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|cholera|sunburn|sunscreen|body temperature|fever|poisoning|COVID/i);
  });

  it('write every price with the currency token and never ask about a family’s own money (maths 6-8 and 9-11 chapter 12)', () => {
    for (const id of ['ma-68-c12', 'ma-911-c12']) {
      expect(has(id, /\{cur\}/), id).toBeGreaterThan(30);
      for (const s of strings(chapter(id))) expect(s, id).not.toMatch(/[$£€₹]\s?\d|your family('s)? (income|earn|salary|savings)|how much (does|do) your (family|parents?)/i);
    }
  });

  it('use an unbreakable mirror or a spoon, never a glass mirror held by the child (maths 12-14 chapter 12, science 6-8 chapter 12)', () => {
    for (const id of ['ma-1214-c12', 'sc-68-c12'])
      for (const a of activities(id))
        if (/mirror/i.test([...a.steps, ...a.materials].join(' '))) expect(a.materials.join(' ') + ' ' + (a.safety ?? ''), a.id).toMatch(/plastic|acrylic|unbreakable|spoon/i);
  });

  it('never look at the Sun, into a lamp or a laser, nor shine light into anyone’s eyes (science 6-8 chapter 12)', () => {
    expect(has('sc-68-c12', /never look (directly )?at the Sun/i)).toBeGreaterThanOrEqual(2);
    for (const s of strings(chapter('sc-68-c12'))) if (/laser/i.test(s)) expect(s).toMatch(/never|not|no /i);
    for (const a of activities('sc-68-c12')) expect(a.safety, a.id).toBeTruthy();
  });

  it('use only cells of 1.5 to 9 volts, never the mains, a socket or a plug in any activity (science 9-11 chapter 12)', () => {
    for (const a of activities('sc-911-c12')) {
      expect(a.safety, a.id).toMatch(/mains/i);
      expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/socket|plug in|charger|mains (lead|power)/i);
    }
    expect(has('sc-911-c12', /few seconds/i)).toBeGreaterThanOrEqual(1);
  });

  it('lift nothing heavy, never climb, and keep every ramp at table height (science 12-14 chapter 12)', () => {
    for (const a of activities('sc-1214-c12')) expect(a.safety, a.id).toMatch(/table/i);
    for (const a of activities('sc-1214-c12')) expect(a.safety, a.id).toMatch(/climb/i);
  });

  it('light no flame and heat nothing in a student step, with dated electricity figures (science 15-17 chapter 12)', () => {
    for (const a of activities('sc-1517-c12')) expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/kettle|stove|candle|match(es)?\b|flame|hot water|burner|heat the/i);
    expect(has('sc-1517-c12', /Ember/)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1517-c12', /demonstration|video/i)).toBeGreaterThanOrEqual(1);
  });

  it('tell child labour in one calm line, never as a question or game, and let either of you stop to talk (history 12-14 chapter 12)', () => {
    const c = chapter('hi-1214-c12');
    const qs = [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])];
    for (const q of qs) expect(strings(q).join(' ')).not.toMatch(/child(ren)? (labour|workers?)/i);
    for (const a of activities('hi-1214-c12')) expect(strings(a).join(' ')).not.toMatch(/child(ren)? (labour|workers?)/i);
    expect(tutorSteps('hi-1214-c12').filter((s) => /either of you can stop at any time to talk/i.test(s)).length).toBeGreaterThanOrEqual(1);
  });

  it('date the world since 1990 with sources and use no slogans (history 15-17 chapter 12)', () => {
    for (const y of ['1991', '1995', '2015']) expect(has('hi-1517-c12', new RegExp(y)), y).toBeGreaterThanOrEqual(1);
    expect(has('hi-1517-c12', /World Bank/)).toBeGreaterThanOrEqual(1);
  });

  it('judge no job, family or country and date every figure with its source (geography 12-14 and 15-17 chapter 12)', () => {
    for (const id of ['ge-1214-c12', 'ge-1517-c12'])
      for (const s of strings(chapter(id))) expect(s, id).not.toMatch(/\b(backward|primitive|lazy|poor people are|uncivili[sz]ed)\b/i);
    expect(has('ge-1517-c12', /FAO/)).toBeGreaterThanOrEqual(1);
  });
});

describe('round 35: chapter 11 of maths and science 6-17 and chapter 12 of history and geography 6-11 in Hindi and Gujarati (D-227, D-228)', () => {
  const R35_TR = [
    'ma-68-c11', 'ma-911-c11', 'ma-1214-c11', 'ma-1517-c11',
    'sc-68-c11', 'sc-911-c11', 'sc-1214-c11', 'sc-1517-c11',
    'hi-68-c12', 'hi-911-c12', 'ge-68-c12', 'ge-911-c12',
  ];
  const fullIn = (lang: string, id: string) =>
    translateBook(books.get(keyOf(id))!, read<CourseBookText>(`content/i18n/course/${lang}-${keyOf(id)}.json`)).full.has(id);
  it('reads in full in both languages', () => {
    for (const lang of ['hi', 'gu'] as const) for (const id of R35_TR) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });
  it('writes Ling as लीना / લીના, as the maths books always have (D-172)', () => {
    const files = readdirSync(join(root, 'content/i18n/course')).filter((f) => /^(hi|gu)-/.test(f));
    for (const f of files) expect(readFileSync(join(root, 'content/i18n/course', f), 'utf8'), f).not.toMatch(/लिङ|લિન્ગ/u);
  });
  it('writes the bond words of science 15-17 the way chapter 8 does', () => {
    const c11 = JSON.stringify(text('hi', 'science-15-17').chapters['sc-1517-c11']);
    expect(c11).toMatch(/आबंध/);
    expect(c11).not.toMatch(/एकल बंध|द्विबंध/u);
  });
  it('keeps solution as each Hindi science book writes it', () => {
    expect(JSON.stringify(text('hi', 'science-12-14').chapters['sc-1214-c11'])).not.toMatch(/विलयन/);
    expect(JSON.stringify(text('hi', 'science-15-17').chapters['sc-1517-c11'])).not.toMatch(/घोल(?![\u093e-\u094c])/u);
  });
});
