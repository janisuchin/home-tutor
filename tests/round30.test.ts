/**
 * Round 30: twelve English chapters (D-198, D-199), their contents in Hindi and Gujarati, chapter 7 of the
 * books in Hindi and Gujarati (D-200), an English slip found by a rechecker (D-202), and the read-aloud
 * button of the class book saying the options in the order the screen shows them (D-201).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { isWritten, optionOrder, spokenQuestion } from '../src/core/course';
import type { CourseBookText } from '../src/i18n/course-text';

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

/** The chapters written in English in round 30: history and geography chapter 8, maths and science 12-14 chapter 9. */
const R30_ENGLISH = [
  'hi-35-c08', 'hi-68-c08', 'hi-911-c08', 'hi-1214-c08', 'hi-1517-c08',
  'ge-35-c08', 'ge-68-c08', 'ge-911-c08', 'ge-1214-c08', 'ge-1517-c08',
  'ma-1214-c09', 'sc-1214-c09',
];

describe('round 30: twelve English chapters (D-198, D-199)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R30_ENGLISH).toHaveLength(12);
    for (const id of R30_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R30_ENGLISH) {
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
    const usesRisky = /\bhot water|kettle|boil|\bheat|flame|candle|scissors|knife|sharp|\bwater\b|\bice\b|glass jar|glass bowl|torch|freezer|balloon|diya|sparkler/i;
    const doesRisky = /kettle|boil|flame|candle|scissors|knife|outdoors|go outside|garden|\bpark\b|\bstreet\b|freezer|hot water|beach|coast|walk/i;
    let risky = 0;
    for (const id of R30_ENGLISH)
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        if (!usesRisky.test(JSON.stringify(a.materials).replace(/ice-cream/gi, '')) && !doesRisky.test(JSON.stringify(a.steps))) continue;
        risky++;
        expect(a.safety?.trim(), `${l.id} ${a.title}`).toBeTruthy();
      }
    expect(risky).toBeGreaterThanOrEqual(14);
  });

  it('teach the Holocaust calmly: figures as historians estimate them, Article 1 quoted exactly, no photographs, symbols or slogans, and a stop to talk', () => {
    const c = chapter('hi-1517-c08');
    const all = strings(c);
    expect(JSON.stringify(c)).not.toMatch(/swastika|sieg heil|heil hitler|gas chamber/i);
    expect(all.some((s) => s.includes("'All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood.'"))).toBe(true);
    expect(all.filter((s) => /about six million/.test(s)).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((s) => /historians'? estimat/i.test(s)).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((s) => /do not show photographs/i.test(s)).length).toBeGreaterThanOrEqual(3);
    expect(all.some((s) => /either of you can stop at any time to talk/.test(s))).toBe(true);
  });

  it('keep every separation activity in science 12-14 chapter 9 safe: never taste, heat only by the adult, distillation only described', () => {
    const c = chapter('sc-1214-c09');
    for (const l of c.lessons!) {
      const a = l.activity;
      if (!a) continue;
      expect(a.safety, l.id).toMatch(/In science we never taste anything/);
      for (const s of a.steps) {
        if (/kettle|hot water|hot solution/i.test(s)) expect(s, l.id).toMatch(/the adult/i);
        expect(s, l.id).not.toMatch(/flame|candle|stove|bunsen|burner|\bboil\b/i);
      }
      for (const m of a.materials) expect(m, l.id).not.toMatch(/mercury|glass (cup|beaker|jar)|flame|candle|stove|methylated|acetone|nail varnish remover/i);
    }
    expect(has('sc-1214-c09', /Only the adult runs the warm water/)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1214-c09', /Real distillation with heating is done only by a teacher/)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1214-c09', /retardation factor/)).toBe(1);
  });

  it('let young children walk out only holding hands near roads, and never look at the Sun', () => {
    expect(has('hi-35-c08', /hold hands near roads/i)).toBeGreaterThanOrEqual(3);
    expect(has('ge-68-c08', /never look (straight )?at the Sun/i)).toBeGreaterThanOrEqual(2);
    expect(has('ge-911-c08', /safe distance/i)).toBeGreaterThanOrEqual(2);
    expect(has('ge-911-c08', /only your grown-up handles the hot drink/i)).toBeGreaterThanOrEqual(1);
  });

  it('never rank homes around the world (geography 3-5 chapter 8)', () => {
    expect(JSON.stringify(chapter('ge-35-c08'))).not.toMatch(/\b(better|best|worse|worst|poor|primitive|strange|weird|backward|nicer)\b/i);
    expect(has('ge-35-c08', /every home suits its place/)).toBeGreaterThanOrEqual(1);
  });

  it('teach people who made a difference from more than one country, with a pioneer in science as history (history 6-8 chapter 8)', () => {
    const c = chapter('hi-68-c08');
    expect(c.plan).toContain('A pioneer in science');
    expect(JSON.stringify(c)).not.toMatch(/disease|illness|medicin|vaccin|\bcure\b/i);
    expect(has('hi-68-c08', /Kenya/)).toBeGreaterThanOrEqual(2);
  });

  it('say who could not vote in Athens (history 9-11 chapter 8)', () => {
    expect(has('hi-911-c08', /women, enslaved people and foreigners could not vote/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-911-c08', /enslaved/)).toBeGreaterThanOrEqual(10);
  });

  it('show the Renaissance drawing on the Islamic world, India and China (history 12-14 chapter 8)', () => {
    expect(has('hi-1214-c08', /the Islamic world, India and China/)).toBeGreaterThanOrEqual(3);
  });

  it('give population policies with their dates and never judge how many children a family has (geography 15-17 chapter 8)', () => {
    const c = chapter('ge-1517-c08');
    expect(has('ge-1517-c08', /1980-2015: one-child policy/)).toBe(1);
    expect(has('ge-1517-c08', /2016: two for all · 2021: three/)).toBe(1);
    expect(has('ge-1517-c08', /how many children to have is a family's own choice/)).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(c)).not.toMatch(/too many children|selfish|irresponsible/i);
  });

  it('name Virahanka before Fibonacci and give Liber Abaci its year (maths 12-14 chapter 9)', () => {
    expect(has('ma-1214-c09', /Virahanka/)).toBeGreaterThanOrEqual(10);
    expect(has('ma-1214-c09', /1202/)).toBeGreaterThanOrEqual(2);
  });
});

describe('round 30: words in the contents (D-203)', () => {
  it('write the Nazi-era ghetto in Gujarati as ઘેટ્ટો, never ઘેટો (a ram) or ઘેટાં (sheep), and in Hindi as घेटो', () => {
    const gu = JSON.stringify(text('gu', 'history-15-17'));
    expect(gu).toMatch(/ઘેટ્ટો/);
    expect(gu).not.toMatch(/ઘેટો|ઘેટા/);
    expect(JSON.stringify(text('hi', 'history-15-17'))).toMatch(/घेटो/);
  });

  it('never write the anti-natalist policy with a word that reads as birth control', () => {
    const t = (lang: string) => JSON.stringify(text(lang, 'geography-15-17').chapters['ge-1517-c08']);
    expect(t('gu')).toMatch(/જન્મદર ઘટાડવાની નીતિ/);
    expect(t('gu')).not.toMatch(/જન્મ-નિયંત્રક|સંતતિ નિયમન/);
    expect(t('hi')).toMatch(/जन्म दर घटाने वाली नीति/);
    expect(t('hi')).not.toMatch(/परिवार नियोजन|गर्भनिरोध/);
  });
});

describe('round 30: an English slip found by a rechecker, fixed in the English (D-202)', () => {
  it('say that argon is in air as single atoms, not molecules (science 12-14 chapter 8)', () => {
    const s = JSON.stringify(chapter('sc-1214-c08'));
    expect(s).toMatch(/molecules of nitrogen and oxygen and single atoms of argon/);
    expect(s).not.toMatch(/molecules of nitrogen, oxygen and argon/);
  });
});

describe('round 30: the read-aloud button says the options in the order the screen shows them (D-201)', () => {
  const q = { question: 'Which of these is a mixture?', options: ['air', 'oxygen', 'water', 'gold'] };

  it('optionOrder is a fixed mix of every option, and spokenQuestion follows it', () => {
    const order = optionOrder(q);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
    expect(optionOrder(q)).toEqual(order);
    expect(spokenQuestion(q)).toBe(`${q.question}. ${order.map((i) => q.options[i]).join('. ')}`);
  });

  it('does not always say the stored first option (usually the right answer) first', () => {
    const firsts = new Set<number>();
    for (let n = 10; n < 20; n++) firsts.add(optionOrder({ question: 'x'.repeat(n), options: ['a', 'b', 'c', 'd'] })[0]);
    expect(firsts.size).toBeGreaterThan(1);
    expect(firsts.has(0) && firsts.size === 1).toBe(false);
  });

  it('is what the class book practice and quiz screens read aloud', () => {
    for (const f of ['src/ui/Practice.tsx', 'src/ui/Course.tsx']) {
      const src = readFileSync(join(root, f), 'utf8');
      expect(src, f).toMatch(/<SpeakButton text=\{spokenQuestion\(q\)\} \/>/);
      expect(src, f).not.toMatch(/q\.options\.join/);
    }
  });
});
