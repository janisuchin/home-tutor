/**
 * Round 43: the round 42 leftovers that a test can settle (D-254: one style for the adult and the address form of a
 * Hindi safety line; D-255: one spelling for the names and words of the class book) and the errors-only recheck of the
 * Hindi and Gujarati 12-14 and 15-17 books (D-256).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
const bookKeys = () =>
  readdirSync(join(root, 'content', 'course'))
    .filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'))
    .map((f) => f.replace(/\.json$/, ''));
/** Pairs of [chapter id, English, translation] strings at the same place in one translated book (contents included). */
const pairs = (lang: string, k: string): [string, string, string][] => {
  const en = read<CourseBook>(`content/course/${k}.json`);
  const tr = read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters;
  const out: [string, string, string][] = [];
  for (const c of en.chapters) {
    if (!tr[c.id]) continue;
    const walk = (e: unknown, t: unknown) => {
      if (typeof e === 'string' && typeof t === 'string') out.push([c.id, e, t]);
      else if (e && t && typeof e === 'object' && typeof t === 'object')
        for (const key of Object.keys(t as object)) walk((e as Record<string, unknown>)[key], (t as Record<string, unknown>)[key]);
    };
    walk(c, tr[c.id]);
  }
  return out;
};
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const DEV = '\\u0900-\\u0963\\u0966-\\u097F'; // Devanagari letters and signs, not the danda
const GUJ = '\\u0A80-\\u0AFF';
const word = (w: string, script: string) => new RegExp(`(?<![${script}])(?:${w})(?![${script}])`, 'g');
const start = (w: string, script: string) => new RegExp(`(?<![${script}])(?:${w})`, 'g');

/** One string of a chapter: English from the course file, a translation from its i18n file. */
const at = (lang: string, k: string, id: string, path: string): string => {
  const c =
    lang === 'en'
      ? read<CourseBook>(`content/course/${k}.json`).chapters.find((x) => x.id === id)
      : read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters[id];
  const v = path.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown> | undefined)?.[p], c);
  if (typeof v !== 'string') throw new Error(`${lang} ${k} ${id} ${path} is not a string`);
  return v;
};

type Lesson = { activity?: { safety?: string } };
/** Every Hindi activity safety line of every book: [book, chapter id, lesson index, English, Hindi]. */
const safetyLines = (): [string, string, number, string, string][] => {
  const out: [string, string, number, string, string][] = [];
  for (const k of bookKeys()) {
    const en = read<CourseBook>(`content/course/${k}.json`);
    const tr = read<{ chapters: Record<string, { lessons?: Lesson[] }> }>(`content/i18n/course/hi-${k}.json`).chapters;
    for (const c of en.chapters)
      ((c.lessons ?? []) as Lesson[]).forEach((l, i) => {
        const t = tr[c.id]?.lessons?.[i]?.activity?.safety;
        if (l.activity?.safety && t) out.push([k, c.id, i, l.activity.safety, t]);
      });
  }
  return out;
};
/** Your grown-up; the grown-up whose acquaintances may be asked is the child's own one too (D-254). */
const YOUR = /\byour (?:grown-ups?|adults?)\b|\bpeople the grown-up knows\b/gi;
/** The adult with a qualifier: कोई / किसी (an adult), अपने / तुम्हारे (your grown-up), वही / उसी (the same one). */
const BARE_ADULT =
  /(?<!(?:कोई|किसी|अपने|तुम्हारे|वही|उसी|प्रशिक्षित|स्थानीय|घर के|घर का) )बड़(?:ा|े)(?= (?:के साथ|के पास|के बिना|से पूछ|ही |देख|करे|करें|काटे|काटें|रखे|रखें|को |पर छोड़|उठा|खोल|डाल|जला|सँभाल|तैयार|चला|पकड़|मदद))/;
/** A polite (आप) imperative or wish at the end of a clause; the subjects of other people are handled in the test. */
const AAP = /(?:^|\s)(?:करें|रखें|धोएँ|पोंछ दें|कर लें|पहनें|लें|छुएँ|चखें|पिएँ|खाएँ|चढ़ें|झुकें|डालें|फेंकें|पकड़ें|निकालें|उठाएँ|चलाएँ|जलाएँ|तराशें|लिखें|देखें|बैठें|बचें|घुमाएँ|उतार दें)\s*$/;
const OTHER_SUBJECT = /तुम्हारे बड़े|बड़े लोग|प्रशिक्षित|बच्चे|(?:^|\s)वे\s|लोग|कोई|सब|हम|चीज़ें|दोनों|जो /;

describe('round 43: one style for the adult and the address form of a Hindi safety line (D-254)', () => {
  it('never names the adult बड़ा व्यक्ति, बड़े व्यक्ति or वयस्क in a safety line', () => {
    const lines = safetyLines();
    expect(lines.length).toBeGreaterThan(800);
    for (const [k, id, i, , t] of lines) expect(t, `${k} ${id} lesson ${i + 1}`).not.toMatch(/बड़ा व्यक्ति|बड़े व्यक्ति|वयस्क/);
  });
  it('says अपने बड़े / तुम्हारे बड़े for your grown-up and कोई बड़ा / किसी बड़े for any adult', () => {
    let your = 0;
    let any = 0;
    for (const [k, id, i, e, t] of safetyLines()) {
      const hasYour = (e.match(YOUR) ?? []).length > 0;
      const other = /\b(?:adult|grown-up)s?\b/i.test(e.replace(YOUR, ''));
      if (hasYour) {
        your++;
        expect(t, `${k} ${id} lesson ${i + 1}: ${e}`).toMatch(/तुम्हारे बड़े|अपने बड़े/);
        if (!other) expect(t, `${k} ${id} lesson ${i + 1}: ${e}`).not.toMatch(/कोई बड़ा|किसी बड़े(?!-)/);
      } else if (other) {
        any++;
        expect(t, `${k} ${id} lesson ${i + 1}: ${e}`).toMatch(/कोई बड़ा|किसी बड़े|बड़े लोग|प्रशिक्षित बड़|बड़ों/);
        expect(t, `${k} ${id} lesson ${i + 1}: ${e}`).not.toMatch(/तुम्हारे बड़|अपने बड़/);
      }
    }
    expect(your).toBeGreaterThan(150);
    expect(any).toBeGreaterThan(350);
  });
  it('never leaves the adult a bare बड़ा / बड़े (बड़े के साथ, बड़ा काटे) in a safety line', () => {
    for (const [k, id, i, , t] of safetyLines()) expect(t, `${k} ${id} lesson ${i + 1}`).not.toMatch(BARE_ADULT);
  });
  it('names the same adult again with वही / उसी, never with a second कोई बड़ा in one sentence (round 43 recheck)', () => {
    const lines: [string, string, number, string][] = [
      ['mathematics-6-8', 'ma-68-c14', 0, 'जिन्हें तुम्हारे बड़े जानते हैं, घर पर या अपने बड़े के साथ रहकर'],
      ['mathematics-6-8', 'ma-68-c14', 3, 'जिन्हें तुम्हारे बड़े जानते हैं, घर पर या अपने बड़े के साथ रहकर'],
      ['mathematics-9-11', 'ma-911-c10', 3, 'और वही बड़ा इस्तेमाल के तुरंत बाद परकार रख दे'],
      ['mathematics-9-11', 'ma-911-c11', 3, 'बच्चा उसी की निगरानी में'],
      ['science-9-11', 'sc-911-c16', 1, 'तुम्हारे अपने बगीचे या किसी गमले से'],
      ['science-12-14', 'sc-1214-c01', 3, 'पानी वही डाले'],
      ['science-12-14', 'sc-1214-c09', 2, 'जो वही बड़ा निकाले'],
      ['science-12-14', 'sc-1214-c16', 0, 'तो वही बड़ा पास से देखता रहे'],
      ['science-15-17', 'sc-1517-c16', 3, 'तो वही बड़ा पास से देखता रहे'],
    ];
    for (const [k, id, i, text] of lines) {
      const t = at('hi', k, id, `lessons.${i}.activity.safety`);
      expect(t, `${k} ${id} lesson ${i + 1}`).toContain(text);
      for (const sentence of t.split('।')) expect(count(sentence, /कोई बड़ा|किसी बड़े(?!-)/g), `${id}: ${sentence}`).toBeLessThan(2);
    }
  });
  it('speaks to the child with the तुम forms in the safety lines of the 6-17 books, unless the English speaks about the child', () => {
    let n = 0;
    for (const [k, id, i, e, t] of safetyLines()) {
      if (k.endsWith('-3-5') || /\b(?:the child|your child|child's|a child|the children|older child)\b/i.test(e)) continue;
      n++;
      for (const sentence of t.split('।'))
        if (!OTHER_SUBJECT.test(sentence))
          for (const clause of sentence.split(/[;:,]/)) expect(clause, `${k} ${id} lesson ${i + 1}`).not.toMatch(AAP);
    }
    expect(n).toBeGreaterThan(700);
  });
});

describe('round 43: one spelling per name and word in the class book (D-255)', () => {
  it('Hindi hot is गर्म (गर्मी, गर्माहट) in the whole Hindi app, never गरम (मगरमच्छ and सगरमाथा hold the letters inside a word)', () => {
    const files: string[] = [];
    const list = (d: string) => {
      for (const e of readdirSync(d, { withFileTypes: true }))
        if (e.isDirectory()) list(join(d, e.name));
        else if (/^hi[-.].*\.json$/.test(e.name)) files.push(join(d, e.name));
    };
    list(join(root, 'content', 'i18n'));
    expect(files.length).toBeGreaterThan(60);
    for (const p of files) expect(readFileSync(p, 'utf8').match(start('गरम', DEV)) ?? [], p).toEqual([]);
    expect(count(readFileSync(join(root, 'content', 'i18n', 'course', 'hi-science-9-11.json'), 'utf8'), start('गर्म', DEV))).toBeGreaterThan(900);
  });
  it('spells the English Tomás with its accent in every book', () => {
    for (const k of bookKeys()) expect(readFileSync(join(root, 'content', 'course', `${k}.json`), 'utf8'), k).not.toMatch(/\bTomas\b/);
  });
  it('writes Tomás as तोमास / તોમાસ everywhere', () => {
    let n = 0;
    for (const k of bookKeys())
      for (const lang of ['hi', 'gu'] as const)
        for (const [id, e, t] of pairs(lang, k)) {
          const m = count(e, /\bTomás\b/g);
          if (!m) continue;
          n += m;
          if (lang === 'hi') {
            expect(count(t, /तोमास/g), `${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
            expect(t, `${k} ${id}`).not.toMatch(/टॉमस|टोमास|तोमस(?!\u093E)/);
          } else {
            expect(count(t, /તોમાસ/g), `${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
            expect(t, `${k} ${id}`).not.toMatch(/ટોમસ|ટોમાસ/);
          }
        }
    expect(n).toBeGreaterThan(30);
  });
  it('writes the Gujarati Sara as સારાહ, because સારા is also the word for good', () => {
    for (const k of bookKeys())
      for (const [id, e, t] of pairs('gu', k)) {
        const m = count(e, /\bSara\b/g);
        if (m) expect(count(t, /સારાહ/g), `${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
      }
  });
  it('writes Ana as एना / અના, never अना, आना (to come), ઍના, આના (of this) or એના (his)', () => {
    for (const k of bookKeys()) {
      for (const [id, e, t] of pairs('hi', k)) {
        const m = count(e, /\bAna\b/g);
        if (!m) continue;
        expect(count(t, word('एना', DEV)), `${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
        expect(t, `${k} ${id}`).not.toMatch(word('अना|ऐना', DEV));
      }
      for (const [id, e, t] of pairs('gu', k)) {
        const m = count(e, /\bAna\b/g);
        if (!m) continue;
        expect(count(t, start('અના', GUJ)), `${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
        expect(t, `${k} ${id}`).not.toMatch(start('ઍના', GUJ));
      }
    }
  });
  it('calls a Hindi goat kid छौना, never मेमना, which is the lamb of a sheep (science 3-5 and 6-8)', () => {
    let n = 0;
    for (const k of ['science-3-5', 'science-6-8'])
      for (const [id, e, t] of pairs('hi', k)) {
        if (!/\bkids?\b/.test(e) || /\blambs?\b/.test(e)) continue;
        n++;
        expect(t, `${k} ${id}`).not.toMatch(/मेमन/);
        expect(t, `${k} ${id}`).toMatch(/छौन|बकरी (?:का|के) बच्च/);
      }
    expect(n).toBeGreaterThan(4);
    for (const [, e, t] of pairs('hi', 'science-3-5')) if (/\blamb\b/.test(e) && !/\bkid\b/.test(e)) expect(t).toMatch(/मेमन/);
  });
  it('writes tens of thousands as दसियों हज़ार / કેટલાય દસ હજાર, never thousands and thousands or a few tens of thousands', () => {
    let n = 0;
    for (const k of bookKeys())
      for (const lang of ['hi', 'gu'] as const)
        for (const [id, e, t] of pairs(lang, k)) {
          const m = count(e, /tens of thousands/gi);
          if (!m) continue;
          n += m;
          expect(count(t, lang === 'hi' ? /दसियों हज़ार/g : /કેટલાય દસ હજાર/g), `${lang} ${k} ${id}: ${t}`).toBeGreaterThanOrEqual(m);
          expect(t, `${lang} ${k} ${id}`).not.toMatch(/હજારો ને હજારો|કેટલાક દસ હજાર|हज़ारों-हज़ार/);
        }
    expect(n).toBeGreaterThan(150);
  });
});

const chapterText = (lang: string, k: string, id: string) => JSON.stringify(read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters[id]);

describe('round 43: the errors-only recheck of the 12-14 books (D-256)', () => {
  it('maths 12-14: the map scale explanation says why dividing is wrong, in all three languages', () => {
    const p = 'lessons.4.practice.6.explain';
    expect(at('en', 'mathematics-12-14', 'ma-1214-c11', p)).toMatch(/gives less than 1 km, but each 1 cm already stands for 4 km/);
    expect(at('hi', 'mathematics-12-14', 'ma-1214-c11', p)).toMatch(/1 किमी से भी कम/);
    expect(at('gu', 'mathematics-12-14', 'ma-1214-c11', p)).toMatch(/1 કિમીથી પણ ઓછું/);
  });
  it('maths 12-14: 9 out of 10 is a rate (हर 10 में से, દર 10માંથી), never a total of 10 people asked', () => {
    expect(chapterText('hi', 'mathematics-12-14', 'ma-1214-c15')).not.toMatch(/कुल \d+ में से/);
    expect(chapterText('gu', 'mathematics-12-14', 'ma-1214-c15')).not.toMatch(/કુલ \d+માંથી/);
    expect(at('hi', 'mathematics-12-14', 'ma-1214-c15', 'lessons.4.practice.4.question')).toMatch(/हर 10 में से/);
    expect(at('gu', 'mathematics-12-14', 'ma-1214-c15', 'lessons.4.practice.4.question')).toMatch(/દર 10માંથી/);
  });
  it('the Hindi leaf is पत्ती in every science book (playing cards and cabbage are other words)', () => {
    for (const k of bookKeys().filter((b) => b.startsWith('science-'))) {
      const bad = pairs('hi', k)
        .filter(([, , t]) => !/ताश/.test(t)) // a line about a pack of playing cards (ताश) may say पत्ता for a card
        .flatMap(([id, , t]) => (t.replace(/पत्तागोभ/g, '').match(/\S*पत्त[ाे]\S*/g) ?? []).map((w) => `${id} ${w}`));
      expect(bad, k).toEqual([]);
    }
  });
  it('science 12-14 Gujarati: people choose the parents, the wood carries an electric current, compaction is asked in English', () => {
    expect(at('gu', 'science-12-14', 'sc-1214-c06', 'lessons.4.pages.3.check.explain')).toMatch(/લોકો માતા-પિતા પસંદ કરે છે/);
    expect(at('gu', 'science-12-14', 'sc-1214-c08', 'lessons.1.practice.5.explain')).toMatch(/વિદ્યુતપ્રવાહ/);
    expect(at('gu', 'science-12-14', 'sc-1214-c16', 'lessons.1.practice.4.question')).toMatch(/^compaction /);
  });
  it('history 12-14: a self-explaining word never asks its own question (D-206: ask with the English word)', () => {
    const q = (lang: string, id: string, p: string) => at(lang, 'history-12-14', id, p);
    const cases: [string, string, RegExp][] = [
      ['hi-1214-c03', 'lessons.2.warmUp.question', /tithe/],
      ['hi-1214-c03', 'lessons.0.practice.3.question', /tithe/],
      ['hi-1214-c03', 'lessons.2.practice.3.question', /excommunication/],
      ['hi-1214-c05', 'lessons.3.practice.1.question', /poll tax/],
      ['hi-1214-c08', 'lessons.2.pages.0.check.question', /indulgence/],
      ['hi-1214-c08', 'lessons.2.warmUp.question', /purgatory/],
      ['hi-1214-c10', 'lessons.0.pages.0.check.question', /chattel slavery/],
    ];
    for (const lang of ['hi', 'gu']) for (const [id, p, re] of cases) expect(q(lang, id, p), `${lang} ${id} ${p}`).toMatch(re);
    expect(q('hi', 'hi-1214-c03', 'lessons.2.warmUp.question')).not.toMatch(/दशमांश/);
    expect(q('gu', 'hi-1214-c03', 'lessons.2.warmUp.question')).not.toMatch(/દશાંશ/);
    expect(q('hi', 'hi-1214-c08', 'lessons.2.warmUp.question')).not.toMatch(/शुद्धि/);
    expect(q('hi', 'hi-1214-c08', 'lessons.0.practice.0.question')).not.toMatch(/पुनर्/);
    expect(q('gu', 'hi-1214-c08', 'lessons.0.practice.0.question')).not.toMatch(/પુનર/);
    expect(q('gu', 'hi-1214-c14', 'lessons.1.pages.1.check.question')).toMatch(/communication trenches/);
    // the English word asked is shown once on the page or in the word list
    expect(q('hi', 'hi-1214-c03', 'lessons.2.pages.2.text')).toMatch(/excommunication/);
    expect(q('gu', 'hi-1214-c03', 'lessons.2.pages.2.text')).toMatch(/excommunication/);
    expect(q('hi', 'hi-1214-c10', 'lessons.0.pages.0.text')).toMatch(/chattel slavery/);
    expect(q('gu', 'hi-1214-c14', 'lessons.1.pages.1.text')).toMatch(/communication trenches/);
  });
  it('geography 12-14: a question that asks what a self-explaining word means asks with the English word (D-206)', () => {
    const g = (lang: string, id: string, p: string) => at(lang, 'geography-12-14', id, p);
    const both: [string, string, RegExp][] = [
      ['ge-1214-c01', 'lessons.0.practice.0.question', /contour/],
      ['ge-1214-c02', 'lessons.2.practice.5.question', /isobars/],
      ['ge-1214-c06', 'lessons.2.practice.0.question', /isobar/],
      ['ge-1214-c03', 'lessons.1.practice.2.options.0', /scree/],
      ['ge-1214-c08', 'lessons.1.practice.1.question', /abstraction/],
    ];
    for (const lang of ['hi', 'gu']) for (const [id, p, re] of both) expect(g(lang, id, p), `${lang} ${id} ${p}`).toMatch(re);
    expect(g('hi', 'ge-1214-c05', 'lessons.0.practice.0.question')).toMatch(/tributary/);
    expect(g('hi', 'ge-1214-c05', 'lessons.0.practice.7.question')).toMatch(/estuary/);
    expect(g('hi', 'ge-1214-c11', 'lessons.2.pages.3.check.question')).toMatch(/security of tenure/);
    expect(g('gu', 'ge-1214-c05', 'lessons.2.practice.1.options.0')).toMatch(/swash/);
    expect(g('gu', 'ge-1214-c05', 'lessons.2.warmUp.options.0')).toMatch(/attrition/);
    expect(g('gu', 'ge-1214-c05', 'lessons.3.pages.2.check.question')).toMatch(/striations/);
    expect(g('gu', 'ge-1214-c08', 'lessons.1.pages.0.text')).toMatch(/abstraction/);
    expect(g('hi', 'ge-1214-c05', 'lessons.0.pages.1.text')).toMatch(/tributary/);
    expect(g('hi', 'ge-1214-c05', 'lessons.0.pages.1.text')).toMatch(/estuary/);
    expect(g('gu', 'ge-1214-c05', 'lessons.2.pages.1.text')).toMatch(/attrition[\s\S]*abrasion|abrasion[\s\S]*attrition/);
  });
  it('geography: a megacity is मेगासिटी in Hindi (महानगर is a city of a million), the Gujarati convergent is અભિસારી and a biome is never the biosphere word', () => {
    for (const k of bookKeys().filter((b) => b.startsWith('geography-'))) {
      for (const [id, e, t] of pairs('hi', k)) if (/megacit/i.test(e)) expect(t, `${k} ${id}: ${e}`).not.toMatch(/महानगर/);
      for (const [id, e, t] of pairs('gu', k)) {
        if (/converg/i.test(e)) expect(t, `${k} ${id}: ${e}`).not.toMatch(/સંકેન્દ્રી/);
        if (/biome/i.test(e)) expect(t, `${k} ${id}: ${e}`).not.toMatch(/જીવાવરણ/);
      }
    }
    expect(at('hi', 'geography-15-17', 'ge-1517-c09', 'test.4.question')).toMatch(/मेगासिटी/);
  });
  it('geography pass 2: a megacity is મેગાસિટી in Gujarati too (મહાનગર is a city of a million), in the class book, the older lesson and the steps', () => {
    for (const k of bookKeys().filter((b) => b.startsWith('geography-')))
      for (const [id, e, t] of pairs('gu', k)) if (/megacit/i.test(e)) expect(t, `${k} ${id}: ${e}`).not.toMatch(/મહાનગર/);
    expect(at('gu', 'geography-12-14', 'ge-1214-c11', 'lessons.0.practice.3.question')).toBe('મેગાસિટી (megacity) એટલે શું?');
    expect(at('gu', 'geography-15-17', 'ge-1517-c09', 'test.4.question')).toBe('મેગાસિટી (megacity) એટલે શું?');
    for (const lang of ['hi', 'gu']) {
      const steps = readFileSync(join(root, `content/i18n/steps/${lang}-step-fields-geography.json`), 'utf8');
      const teach = readFileSync(join(root, `content/i18n/steps/${lang}-step-teach-geography.json`), 'utf8');
      const older = readFileSync(join(root, `content/i18n/lessons/${lang}-geography-1214.json`), 'utf8');
      for (const text of [steps, teach, older]) expect(text).not.toMatch(/महानगर|મહાનગર/);
      expect(steps).toMatch(/(?:मेगासिटी|મેગાસિટી) \(megacity\)/);
      expect(older).toMatch(/(?:मेगासिटी|મેગાસિટી) \(megacity\)/);
    }
  });
  it('geography 12-14 pass 2: a rainfall type named by its own stem, the focus of an earthquake and attrition ask with the English word (D-206)', () => {
    const k = 'geography-12-14';
    for (const lang of ['hi', 'gu']) {
      // moist air forced up over mountains: the answer may not be the word for mountain rainfall
      for (const p of ['lessons.1.practice.3', 'test.1']) {
        expect(at(lang, k, 'ge-1214-c06', `${p}.options.0`), `${lang} ${p}`).toMatch(/\(relief rainfall\)$/);
        expect(at(lang, k, 'ge-1214-c06', `${p}.options.1`), `${lang} ${p}`).toMatch(/\(convectional rainfall\)$/);
        expect(at(lang, k, 'ge-1214-c06', `${p}.options.2`), `${lang} ${p}`).toMatch(/\(frontal rainfall\)$/);
        expect(at(lang, k, 'ge-1214-c06', `${p}.explain`), `${lang} ${p}`).toMatch(/पर्वतीय वर्षा|પર્વતીય વરસાદ/);
      }
      expect(at(lang, k, 'ge-1214-c06', 'test.2.options.0')).toMatch(/\(convectional\)$/);
      expect(at(lang, k, 'ge-1214-c06', 'lessons.1.together.1.options.0')).toMatch(/\(convectional\), B .*\(relief\)$/);
      // the page that teaches each type shows its English name once
      expect(at(lang, k, 'ge-1214-c06', 'lessons.1.pages.2.heading')).toMatch(/\(relief rainfall\)$/);
      expect(at(lang, k, 'ge-1214-c06', 'lessons.1.pages.3.heading')).toMatch(/\(convectional rainfall\)$/);
      expect(at(lang, k, 'ge-1214-c06', 'lessons.1.pages.4.heading')).toMatch(/\(frontal rainfall\)$/);
      // the focus of an earthquake: उद्गम केंद्र / ઉદ્ગમ કેન્દ્ર (origin centre) is its own answer, as in the 9-11 book
      expect(at(lang, k, 'ge-1214-c04', 'lessons.2.practice.3.question'), lang).toMatch(/focus/);
      expect(at(lang, k, 'ge-1214-c04', 'lessons.2.practice.3.question'), lang).not.toMatch(/उद्गम|ઉદ્ગમ/);
      expect(at(lang, k, 'ge-1214-c04', 'lessons.2.pages.4.text'), lang).toMatch(/(?:उद्गम केंद्र|ઉદ્ગમ કેન્દ્ર) \(focus\)/);
    }
    for (const p of ['test.7', 'lessons.2.together.0']) {
      expect(at('gu', k, 'ge-1214-c03', `${p}.options.0`), p).toBe('ઍટ્રિશન (attrition)');
      expect(at('gu', k, 'ge-1214-c03', `${p}.explain`), p).toMatch(/ઍટ્રિશન \(પરસ્પર ઘસારો\)માં/);
    }
    expect(at('gu', k, 'ge-1214-c03', 'lessons.2.pages.2.text')).toMatch(/પરસ્પર ઘસારા \(attrition\)માં/);
  });
  it('geography 12-14: the Brandt Line bent south to put Australia and New Zealand in the North, in all three languages', () => {
    for (const p of ['lessons.2.pages.0.text', 'lessons.2.pages.0.check.explain']) {
      expect(at('en', 'geography-12-14', 'ge-1214-c13', p)).toMatch(/bend far south to put Australia and New Zealand in the (rich )?North/);
      expect(at('hi', 'geography-12-14', 'ge-1214-c13', p)).toMatch(/दूर दक्षिण तक मुड़ना पड़ा/);
      expect(at('gu', 'geography-12-14', 'ge-1214-c13', p)).toMatch(/છેક દક્ષિણ સુધી વળવું પડ્યું/);
    }
  });
  it('pass 2: taking away -3 is adding 3, the rope model asks what stands for the current, the fittest is asked in English', () => {
    const p = 'lessons.1.pages.1.check.explain';
    expect(at('en', 'mathematics-12-14', 'ma-1214-c10', p)).toContain('Taking away -3 is the same as adding 3.');
    expect(at('hi', 'mathematics-12-14', 'ma-1214-c10', p)).toContain('-3 घटाना 3 जोड़ने जैसा ही है।');
    expect(at('gu', 'mathematics-12-14', 'ma-1214-c10', p)).toContain('-3 બાદ કરવા એ 3 ઉમેરવા બરાબર છે.');
    expect(at('hi', 'science-12-14', 'sc-1214-c14', 'lessons.0.pages.4.check.question')).toContain('कौन-सी बात धारा की जगह है');
    for (const lang of ['hi', 'gu']) {
      expect(at(lang, 'science-12-14', 'sc-1214-c06', 'lessons.3.pages.1.check.question')).toContain("'the fittest'");
      expect(at(lang, 'science-12-14', 'sc-1214-c06', 'lessons.3.pages.1.text')).toContain('survival of the fittest');
    }
  });
  it('a Gujarati safety line keeps the child on paths (પગદંડી, કેડી), never on the road (રસ્તા પર જ), where the English says paths', () => {
    let n = 0;
    for (const k of bookKeys()) {
      const en = read<CourseBook>(`content/course/${k}.json`);
      const tr = read<{ chapters: Record<string, { lessons?: Lesson[] }> }>(`content/i18n/course/gu-${k}.json`).chapters;
      for (const c of en.chapters)
        ((c.lessons ?? []) as Lesson[]).forEach((l, i) => {
          const e = l.activity?.safety;
          const t = tr[c.id]?.lessons?.[i]?.activity?.safety;
          if (!e || !t || !/\b(?:stay|walk|stand) (?:only )?on (?:the |safe )?paths?\b|\bon (?:the )?paths and pavements\b/i.test(e)) return;
          n++;
          expect(t, `${k} ${c.id} lesson ${i + 1}: ${e}`).not.toMatch(/રસ્તા(?:ઓ)? પર જ|રસ્તા અને ફૂટપાથ/);
        });
    }
    expect(n).toBeGreaterThan(8);
  });
  it('history 12-14 pass 2: diffusion and the second excommunication question ask in English, the law limited forced labour, one vote for each estate', () => {
    const h = (p: string, id: string) => at('hi', 'history-12-14', id, p);
    expect(h('lessons.4.pages.0.check.question', 'hi-1214-c06')).toMatch(/diffusion/);
    expect(h('lessons.4.pages.0.text', 'hi-1214-c06')).toMatch(/प्रसार \(diffusion\)/);
    expect(h('lessons.3.warmUp.question', 'hi-1214-c03')).toMatch(/excommunication/);
    expect(h('lessons.2.practice.6.explain', 'hi-1214-c09')).toMatch(/ज़बरन मज़दूरी करवाने को सीमित किया/);
    expect(h('lessons.2.pages.1.check.explain', 'hi-1214-c11')).toMatch(/एक वोट होने के कारण/);
    expect(at('gu', 'history-12-14', 'hi-1214-c16', 'lessons.4.activity.safety')).toMatch(/કેડીઓ અને ફૂટપાથ પર જ રહો/);
  });
  it('history 12-14: the worked paragraph gives three kinds of evidence, in all three languages', () => {
    const p = 'lessons.4.examples.0.steps.3';
    expect(at('en', 'history-12-14', 'hi-1214-c15', p)).toMatch(/three kinds of evidence/);
    expect(at('hi', 'history-12-14', 'hi-1214-c15', p)).toMatch(/तीन तरह के सबूत/);
    expect(at('gu', 'history-12-14', 'hi-1214-c15', p)).toMatch(/ત્રણ પ્રકારના પુરાવા/);
  });
});

describe('round 43: the errors-only recheck of the 15-17 books (D-256)', () => {
  it('maths 15-17: the HCF check has one right option, and the instalment plan asks how much more than cash', () => {
    const p = 'lessons.1.pages.1.check.question';
    expect(at('en', 'mathematics-15-17', 'ma-1517-c16', p)).toBe('Use HCF(a, b) = HCF(b, r) once. What does HCF(91, 35) become?');
    expect(at('hi', 'mathematics-15-17', 'ma-1517-c16', p)).toMatch(/HCF\(a, b\) = HCF\(b, r\) का एक बार इस्तेमाल करो/);
    expect(at('gu', 'mathematics-15-17', 'ma-1517-c16', p)).toMatch(/એક વાર ઉપયોગ કરો/);
    expect(at('hi', 'mathematics-15-17', 'ma-1517-c08', 'lessons.3.practice.5.question')).toMatch(/नक़द दाम से कितना ज़्यादा महँगा/);
  });
  it('a Hindi season is ऋतु in every class book: a line whose English says season never says only मौसम (D-203)', () => {
    let n = 0;
    for (const k of bookKeys())
      for (const [id, e, t] of pairs('hi', k)) {
        if (!/\bseasons?\b/i.test(e) || /weather|warms up/i.test(e)) continue;
        n++;
        if (/मौसम(?!ी)/.test(t)) expect(t, `${k} ${id}: ${e}`).toMatch(/ऋतु/);
      }
    expect(n).toBeGreaterThan(300);
    expect(at('hi', 'mathematics-15-17', 'ma-1517-c14', 'lessons.4.practice.8.question')).toMatch(/गर्मी की एक ऋतु/);
    expect(at('hi', 'history-12-14', 'hi-1214-c04', 'test.0.options.0')).toMatch(/हर ऋतु में/);
  });
  it('science 15-17: ten wavelengths are ten gaps between bright lines, never ten lines (in all three languages)', () => {
    const p = 'lessons.1.pages.3';
    expect(at('en', 'science-15-17', 'sc-1517-c15', `${p}.check.question`)).toBe(
      'In a ripple tank, the distance from one bright line to the tenth line after it is 12 cm. What is the wavelength?',
    );
    expect(at('en', 'science-15-17', 'sc-1517-c15', `${p}.text`)).not.toMatch(/across, say, 10 bright lines/);
    expect(at('en', 'science-15-17', 'sc-1517-c15', `${p}.board.2`)).toMatch(/to the 10th line after it/);
    expect(at('hi', 'science-15-17', 'sc-1517-c15', `${p}.check.question`)).toMatch(/उसके बाद की दसवीं रेखा तक की दूरी 12 सेमी/);
    expect(at('hi', 'science-15-17', 'sc-1517-c15', `${p}.board.2`)).toMatch(/10वीं रेखा तक/);
    expect(at('gu', 'science-15-17', 'sc-1517-c15', `${p}.check.question`)).toMatch(/તેના પછીની દસમી રેખા સુધીનું અંતર 12 સેમી/);
    expect(at('gu', 'science-15-17', 'sc-1517-c15', `${p}.board.2`)).toMatch(/10મી રેખા સુધીનું/);
    for (const lang of ['hi', 'gu'])
      for (const part of ['text', 'board.2', 'check.question'])
        expect(at(lang, 'science-15-17', 'sc-1517-c15', `${p}.${part}`), `${lang} ${part}`).not.toMatch(/10 (?:चमकीली )?रेखाओं के आर-पार|10 चमकीली रेखाएँ|10 (?:તેજસ્વી )?રેખાઓ/);
  });
  it('science 15-17 Hindi: cryolite does not dissolve the anodes away, and the ball bounces higher when dropped from 2 m', () => {
    expect(at('hi', 'science-15-17', 'sc-1517-c10', 'lessons.4.pages.4.check.options.2')).toBe('कार्बन के ऐनोड क्रायोलाइट में घुलकर ख़त्म हो जाते हैं');
    expect(at('hi', 'science-15-17', 'sc-1517-c01', 'lessons.0.pages.0.check.explain')).toMatch(/2 मीटर से गिराने पर गेंद ज़्यादा ऊँची उछलेगी/);
  });
  /** [languages, book, chapter, question path, English word asked with, page text that glosses it once] (D-206). */
  const ASKED: [string, string, string, string, RegExp, string][] = [
    ['hi gu', 'history-15-17', 'hi-1517-c01', 'lessons.0.practice.0', /provenance/, 'lessons.0.pages.0.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c04', 'lessons.0.pages.1.check', /armistice/, 'lessons.0.pages.0.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c08', 'lessons.0.practice.0', /antisemitism/, 'lessons.0.pages.0.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c08', 'lessons.3.practice.4', /abstained/, 'lessons.3.pages.1.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c12', 'lessons.2.warmUp', /tariffs/, 'lessons.0.pages.4.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c13', 'lessons.3.practice.0', /commemoration/, 'lessons.3.pages.0.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c15', 'lessons.1.practice.4', /historiography/, 'lessons.1.pages.3.text'],
    ['hi', 'history-12-14', 'hi-1214-c03', 'lessons.1.pages.3.check', /charter/, 'lessons.1.pages.3.text'],
    ['hi gu', 'history-12-14', 'hi-1214-c03', 'lessons.2.practice.2', /Investiture Controversy/, 'lessons.2.pages.2.text'],
    ['hi gu', 'history-12-14', 'hi-1214-c05', 'lessons.0.practice.5', /pandemic/, 'lessons.0.pages.4.text'],
    ['gu', 'geography-12-14', 'ge-1214-c07', 'lessons.2.pages.1.check', /buttress roots/, 'lessons.2.pages.1.text'],
    ['gu', 'science-15-17', 'sc-1517-c03', 'lessons.3.practice.0', /translocation/, 'lessons.3.pages.0.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c04', 'lessons.0.practice.2', /endothermic/, 'lessons.0.pages.0.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c04', 'lessons.2.practice.2', /exothermic/, 'lessons.2.pages.0.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c06', 'lessons.3.pages.0.check', /fittest/, 'lessons.3.pages.0.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c08', 'lessons.4.practice.0', /alloy/, 'lessons.4.pages.0.text'],
    ['hi gu', 'science-12-14', 'sc-1214-c06', 'lessons.4.practice.0', /biodiversity/, 'lessons.4.pages.0.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c07', 'lessons.3.practice.0', /biodiversity/, 'lessons.3.pages.0.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c05', 'lessons.0.practice.5', /biodiversity/, 'lessons.0.pages.3.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c01', 'lessons.2.practice.7', /dendritic/, 'lessons.2.pages.2.text'],
    ['hi', 'geography-15-17', 'ge-1517-c06', 'lessons.0.practice.0', /tributar/, 'lessons.0.pages.0.text'],
    ['hi', 'geography-15-17', 'ge-1517-c06', 'test.0', /watershed/, 'lessons.0.pages.0.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c06', 'lessons.4.practice.1', /washland/, 'lessons.4.pages.0.text'],
    ['gu', 'geography-15-17', 'ge-1517-c06', 'lessons.2.practice.4', /flocculation/, 'lessons.2.pages.4.text'],
    ['hi', 'geography-15-17', 'ge-1517-c07', 'lessons.3.practice.5', /pneumatophores/, 'lessons.3.pages.3.text'],
    ['hi', 'geography-15-17', 'ge-1517-c08', 'lessons.4.pages.5.check', /remittances/, 'lessons.4.pages.5.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c09', 'lessons.2.pages.0.check', /security of tenure/, 'lessons.2.pages.0.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c16', 'lessons.0.practice.3', /distance decay/, 'lessons.0.pages.1.text'],
    ['hi gu', 'geography-15-17', 'ge-1517-c16', 'test.1', /distance decay/, 'lessons.0.pages.1.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c04', 'lessons.1.pages.2.check', /demilitarised/, 'lessons.1.pages.2.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c08', 'lessons.0.pages.4.check', /bystander/, 'lessons.0.pages.4.text'],
    ['hi gu', 'history-15-17', 'hi-1517-c12', 'lessons.2.pages.1.check', /consensus/, 'lessons.2.pages.1.text'],
    ['gu', 'geography-15-17', 'ge-1517-c05', 'lessons.1.practice.3', /buttress/, 'lessons.1.pages.4.text'],
    ['hi gu', 'science-15-17', 'sc-1517-c07', 'lessons.3.warmUp', /eutrophication/, 'lessons.3.pages.2.text'],
    ['hi gu', 'geography-12-14', 'ge-1214-c06', 'lessons.4.practice.0', /flash flood/i, 'lessons.4.pages.0.text'],
    ['gu', 'geography-12-14', 'ge-1214-c06', 'lessons.3.practice.4', /storm surge/i, 'lessons.3.pages.3.text'],
  ];
  it('a question about a word that explains itself in Hindi or Gujarati asks with the English word, glossed on the page (D-206)', () => {
    for (const [langs, k, id, q, re, page] of ASKED)
      for (const lang of langs.split(' ')) {
        expect(at(lang, k, id, `${q}.question`), `${lang} ${id} ${q}`).toMatch(re);
        expect(at(lang, k, id, page), `${lang} ${id} ${page}`).toMatch(re);
      }
  });
  it('the estates vote two against one, a sign change lies between integers, and the 1789 Assembly sat at Versailles', () => {
    for (const p of ['lessons.2.pages.1.text', 'lessons.2.pages.1.check.options.0']) {
      expect(at('hi', 'history-12-14', 'hi-1214-c11', p)).toMatch(/एक के मुक़ाबले दो वोटों से हरा/);
      expect(at('gu', 'history-12-14', 'hi-1214-c11', p)).toMatch(/એક સામે બે મતે હરાવી/);
    }
    for (const q of ['lessons.2.pages.0.check.question', 'test.8.question']) {
      expect(at('hi', 'mathematics-15-17', 'ma-1517-c16', q)).toMatch(/पूर्णांकों/);
      expect(at('gu', 'mathematics-15-17', 'ma-1517-c16', q)).toMatch(/પૂર્ણાંકોની/);
    }
    expect(at('hi', 'history-12-14', 'hi-1214-c11', 'lessons.2.examples.0.steps.1')).toMatch(/वर्साय/);
    expect(at('gu', 'history-12-14', 'hi-1214-c11', 'lessons.2.examples.0.steps.1')).toMatch(/વર્સાય/);
  });
  it('the anemometer, buttress roots and litter questions do not name their own answer', () => {
    expect(at('hi', 'geography-12-14', 'ge-1214-c06', 'lessons.0.practice.6.options.0')).toBe('एनीमोमीटर');
    expect(at('gu', 'geography-15-17', 'ge-1517-c05', 'test.5.options.0')).toBe('બટ્રેસ મૂળ');
    expect(at('gu', 'geography-15-17', 'ge-1517-c05', 'lessons.1.warmUp.question')).not.toMatch(/પાંદડાં/);
  });
  it('English facts the recheck corrected: Locke, Cromford, Gorbachev, the Caribbean, the suffrage leaflet and Bhadla', () => {
    const FACTS: [string, string, string, RegExp, RegExp, RegExp][] = [
      ['history-12-14', 'hi-1214-c11', 'lessons.0.pages.1.text', /In 1689, the same year that/, /बिठाने के ही साल/, /તે જ વર્ષે, 1689માં/],
      ['history-12-14', 'hi-1214-c11', 'lessons.0.examples.0.steps.1', /the same year that Parliament/, /बिठाने के ही साल/, /તે જ વર્ષે/],
      ['history-12-14', 'hi-1214-c12', 'lessons.1.practice.2.explain', /steadily flowing streams/, /लगातार बहने वाली धाराओं/, /સતત વહેતાં ઝરણાં/],
      ['history-15-17', 'hi-1517-c09', 'lessons.4.examples.1.steps.1', /nearly four years/, /लगभग चार साल/, /લગભગ ચાર વર્ષ/],
      ['history-15-17', 'hi-1517-c10', 'lessons.4.pages.1.check.options.0', /from the 1960s/, /1960 के दशक से/, /1960ના દાયકાથી/],
      ['history-15-17', 'hi-1517-c13', 'lessons.0.examples.0.problem', /and then the short-term steps/, /फिर अल्पकालिक कदमों/, /પછી ટૂંકા ગાળાનાં પગલાં/],
      ['geography-15-17', 'ge-1517-c13', 'lessons.2.practice.1.options.0', /Phalodi district/, /फलोदी ज़िले/, /ફલોદી જિલ્લા/],
      ['mathematics-15-17', 'ma-1517-c05', 'lessons.4.practice.3.question', /two x-values of the table/, /सारणी के किन दो x-मानों/, /કોષ્ટકની કઈ બે x-કિંમતો/],
    ];
    for (const [k, id, p, en, hi, gu] of FACTS) {
      expect(at('en', k, id, p), `en ${id}`).toMatch(en);
      expect(at('hi', k, id, p), `hi ${id}`).toMatch(hi);
      expect(at('gu', k, id, p), `gu ${id}`).toMatch(gu);
    }
    expect(at('en', 'history-15-17', 'hi-1517-c11', 'lessons.0.examples.0.problem')).toMatch(/Supporting Woman's Suffrage/);
    expect(at('en', 'science-15-17', 'sc-1517-c10', 'lessons.4.warmUp.question')).not.toMatch(/solid/);
    expect(at('hi', 'science-15-17', 'sc-1517-c10', 'lessons.4.warmUp.question')).not.toMatch(/ठोस/);
    expect(at('gu', 'science-15-17', 'sc-1517-c10', 'lessons.4.warmUp.question')).not.toMatch(/ઘન/);
  });
  it('a number never runs into the next number: a category and its wind speed read apart (geography 15-17 chapter 3)', () => {
    for (const [, , t] of pairs('gu', 'geography-15-17')) expect(t).not.toMatch(/કેટેગરી \d \d/);
    for (const [, , t] of pairs('hi', 'geography-15-17')) expect(t).not.toMatch(/श्रेणी \d \d/);
  });
  it('every other part of Africa is the rest of it in Hindi, and night after night is not overnight in Gujarati', () => {
    for (const p of ['lessons.2.pages.1.check.explain', 'test.6.explain']) expect(at('hi', 'history-12-14', 'hi-1214-c13', p)).toMatch(/बाक़ी हर हिस्/);
    for (const [, , t] of pairs('gu', 'history-12-14')) expect(t).not.toMatch(/રાતોરાત/);
  });
  it('safety: gloves go on while the soil is handled, and the child stops at the doorstep (Hindi)', () => {
    expect(at('hi', 'geography-15-17', 'ge-1517-c12', 'lessons.4.activity.safety')).toMatch(/मिट्टी छूते समय दस्ताने पहनो/);
    expect(at('hi', 'science-12-14', 'sc-1214-c16', 'lessons.4.activity.safety')).toMatch(/दहलीज़ तक बाहर जाओ/);
  });
});
