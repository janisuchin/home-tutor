/**
 * Round 33: the round 32 one-word leftovers (D-212), twelve English chapters (D-213, D-214) and their contents in
 * Hindi and Gujarati, and chapter 10 of the books in Hindi and Gujarati (D-215).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook, CourseChapter } from '../src/core/content-types';
import { isWritten } from '../src/core/course';
import { translateBook, type CourseBookText } from '../src/i18n/course-text';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const courseText = (f: string) => readFileSync(join(root, 'content', 'i18n', 'course', f), 'utf8');
const i18nFiles = readdirSync(join(root, 'content', 'i18n', 'course')).filter((f) => f.endsWith('.json'));
type Q = { question: string; options: string[] };
type L = { pages: { text: string; check?: Q }[]; warmUp?: Q; practice: Q[]; together: Q[] };
const lessons = (lang: string, key: string, id: string) =>
  (read<{ chapters: Record<string, { lessons: L[] }> }>(`content/i18n/course/${lang}-${key}.json`).chapters[id]).lessons;

describe('round 33: one-word leftovers of round 32 (D-212)', () => {
  it('ask about exothermic and run-off with the English word in Gujarati, glossed once on the page (D-206)', () => {
    const sc = lessons('gu', 'science-15-17', 'sc-1517-c04')[2];
    expect(sc.pages[0].text).toMatch(/ઉષ્માક્ષેપક \(exothermic\)/);
    expect(sc.practice[2].question).toMatch(/^શ્વસન exothermic છે/);
    const c08 = lessons('gu', 'geography-9-11', 'ge-911-c08')[2];
    expect(c08.pages[3].text).toMatch(/સપાટી પરનું વહેણ \(run-off\)/);
    expect(c08.practice[2].question).toMatch(/^run-off/);
    expect(lessons('gu', 'geography-9-11', 'ge-911-c09')[0].warmUp!.question).toMatch(/^run-off/);
  });

  it('ask about the Sino-Soviet split with the English word in both languages', () => {
    for (const lang of ['hi', 'gu']) {
      const p = lessons(lang, 'history-15-17', 'hi-1517-c09')[2].pages[0];
      expect(p.check!.question, lang).toMatch(/^Sino-Soviet split/);
      expect(p.text, lang).toMatch(/Sino-Soviet split/);
    }
  });

  it('spell Cuba ક્યૂબા and the Yangtze યાંગ્ત્સે everywhere in Gujarati, and the glossary refuses the other forms', () => {
    const glossary = read<{ gu: { spellings: Record<string, string>; terms: { use: string; avoid: string[] }[] } }>('content/house-glossary.json');
    expect(glossary.gu.spellings['ક્યુબા']).toBe('ક્યૂબા');
    expect(glossary.gu.terms.find((t) => t.use === 'યાંગ્ત્સે')?.avoid).toContain('યાંગત્સે');
    for (const f of i18nFiles.filter((x) => x.startsWith('gu-'))) expect(courseText(f), f).not.toMatch(/ક્યુબા|યાંગત્સે/u);
  });

  it('write a decade as N के दशक / Nના દાયકા, and only a decade ending in 00 with वाले / વાળા, so it never reads as a century', () => {
    const notHundred = /(?<![0-9])([0-9]*[1-9][0-9]|[0-9]*[0-9][1-9]|[1-9]0) वाले दशक/u;
    for (const f of i18nFiles.filter((x) => x.startsWith('hi-'))) expect(courseText(f), f).not.toMatch(notHundred);
    const notHundredGu = /(?<![0-9])([0-9]*[1-9][0-9]|[0-9]*[0-9][1-9]|[1-9]0)વાળા દાયકા/u;
    for (const f of i18nFiles.filter((x) => x.startsWith('gu-'))) expect(courseText(f), f).not.toMatch(notHundredGu);
    const h = courseText('hi-history-15-17.json');
    expect(h).toMatch(/1970 के दशक/);
    expect(h).toMatch(/1930 के दशक/);
  });
});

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
/** Every option that is not the right one, in every question of a chapter. */
const wrongOptions = (c: CourseChapter) => {
  const out = new Set<string>();
  for (const q of [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])])
    q.options.forEach((o, i) => i !== q.answer && out.add(o));
  return out;
};

/** The chapters written in English in round 33: chapter 11 of history and geography 6-17 and chapter 10 of maths and science 12-17. */
const R33_ENGLISH = [
  'hi-68-c11', 'hi-911-c11', 'hi-1214-c11', 'hi-1517-c11',
  'ge-68-c11', 'ge-911-c11', 'ge-1214-c11', 'ge-1517-c11',
  'ma-1214-c10', 'ma-1517-c10', 'sc-1214-c10', 'sc-1517-c10',
];

describe('round 33: twelve English chapters (D-213, D-214)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R33_ENGLISH).toHaveLength(12);
    for (const id of R33_ENGLISH) {
      const c = chapter(id);
      expect(isWritten(c), id).toBe(true);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R33_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no symptom, treatment, medicine, vaccine, diet or illness in any new chapter', () => {
    for (const id of R33_ENGLISH)
      expect(JSON.stringify(chapter(id)), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|antacid|nutrition|puberty|infant mortality|\bdiet\b|illness/i);
    // Disease is one calm line of history (D-205); the pandemic only as the reason borders closed.
    expect(has('hi-911-c11', /disease/i)).toBeLessThanOrEqual(2);
    for (const s of strings(chapter('ge-1517-c11'))) if (/pandemic/i.test(s)) expect(s).toMatch(/border/i);
  });

  it('date the Stone Age as estimates, and never make or hold a sharp stone (history 6-8 chapter 11)', () => {
    expect(has('hi-68-c11', /radiocarbon/i)).toBeGreaterThanOrEqual(3);
    expect(has('hi-68-c11', /\babout [0-9,.]+ (million )?years/i)).toBeGreaterThanOrEqual(20);
    for (const l of chapter('hi-68-c11').lessons!) {
      const a = l.activity;
      if (!a) continue;
      for (const m of a.materials) expect(m, l.id).not.toMatch(/flint|stone|blade|knife/i);
      if (/scissors|cut/i.test([...a.steps, ...a.materials, a.safety ?? ''].join(' '))) expect(a.safety, l.id).toMatch(/grown-up|adult|Nothing in this activity is cut/i);
    }
    expect(has('hi-68-c11', /never make, strike or handle sharp stones/)).toBeGreaterThanOrEqual(1);
    // Cavemen is only the old, unfair picture.
    for (const s of strings(chapter('hi-68-c11'))) if (/cavemen/i.test(s)) expect(s).toMatch(/old|unfair|wrong|not wild|Sami says/i);
    expect(JSON.stringify(chapter('hi-68-c11'))).not.toMatch(/primitive|savage/i);
  });

  it('describe the Maya, Aztec and Inca with respect: reached, never discovered, and sacrifice in one calm line only (history 9-11 chapter 11)', () => {
    const c = chapter('hi-911-c11');
    for (const s of strings(c)) if (/discover/i.test(s)) expect(s).toMatch(/'discovered'|not discovered|never discovered/);
    expect(has('hi-911-c11', /Nahuatl/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c11', /Quechua/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c11', /1325/)).toBeGreaterThanOrEqual(2);
    expect(has('hi-911-c11', /sacrific|offerings?\b.*people/i)).toBeLessThanOrEqual(1);
    const asked = [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])];
    for (const q of asked) expect(JSON.stringify(q)).not.toMatch(/sacrific|offering/i);
    for (const l of c.lessons!) expect([...l.remember, ...l.pages.flatMap((p) => p.board ?? [])].join(' '), l.id).not.toMatch(/sacrific|offering/i);
  });

  it('date the revolutions, keep the Terror to a calm line and link Haiti to chapter 10 (history 12-14 chapter 11)', () => {
    expect(has('hi-1214-c11', /4 July 1776/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c11', /14 July 1789/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c11', /1791/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-1214-c11', /loyalist/i)).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(chapter('hi-1214-c11'))).not.toMatch(/guillotin|beheaded|massacre/i);
    expect(has('hi-1214-c11', /Evelyn Beatrice Hall/)).toBeGreaterThanOrEqual(1);
  });

  it('teach civil rights calmly and dated, with no slogans and a stop to talk first in every lesson (history 15-17 chapter 11)', () => {
    const c = chapter('hi-1517-c11');
    for (const l of c.lessons!) expect(l.tutor.steps[0], l.id).toMatch(/either of you can stop at any time to talk/);
    for (const re of [/1955/, /1964/, /26 January 1950/, /Article 17/, /1994/, /10 December 1948/]) expect(has('hi-1517-c11', re), String(re)).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(c)).not.toMatch(/Black Power|Jim Crow|We shall overcome|Amandla|Jai Bhim/i);
    expect(JSON.stringify(c)).not.toMatch(/Free Mandela/);
    expect(JSON.stringify(c)).not.toMatch(/I have a dream that/i);
    expect(has('hi-1517-c11', /Truth and Reconciliation Commission/)).toBeGreaterThanOrEqual(1);
  });

  it('compare two places without judging either place, family or home (geography 6-8 chapter 11)', () => {
    const c = chapter('ge-68-c11');
    const wrong = wrongOptions(c);
    for (const s of strings(c)) if (/\b(rich|poor|backward|primitive|better place|worse place)\b/i.test(s) && !wrong.has(s)) expect(s).toMatch(/\bnot\b|never|judge|unfair|careful/i);
    for (const l of c.lessons!) if (l.activity && /outside|outdoors|walk/i.test(l.activity.steps.join(' '))) expect(l.activity.safety, l.id).toMatch(/grown-up|adult/i);
  });

  it('go to the coast only with the grown-up, never swimming or paddling, away from cliff edges and the tide (geography 9-11 chapter 11)', () => {
    for (const l of chapter('ge-911-c11').lessons!) {
      if (!l.activity) continue;
      const s = l.activity.safety ?? '';
      expect(s, l.id).toMatch(/grown-up/);
      expect(s, l.id).toMatch(/swim/);
      expect(s, l.id).toMatch(/paddl/);
      expect(s, l.id).toMatch(/cliff/);
      expect(s, l.id).toMatch(/tide/);
    }
    expect(has('ge-911-c11', /71%/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-911-c11', /NOAA/)).toBeGreaterThanOrEqual(2);
  });

  it('give city, economy and tourism facts with their sources and judge no city or family (geography 12-17 chapter 11)', () => {
    expect(has('ge-1214-c11', /World Urbanization Prospects/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1214-c11', /UN-Habitat/)).toBeGreaterThanOrEqual(2);
    for (const s of strings(chapter('ge-1214-c11'))) if (/\bslums?\b/i.test(s)) expect(s).toMatch(/UN-Habitat|technical term|UN's use/);
    expect(has('ge-1214-c11', /well back/i)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1517-c11', /UN Tourism|UNWTO/)).toBeGreaterThanOrEqual(3);
    const judging = /\b(is|are) (a |the )?(worse|better) (place|country|city)\b|\bslum dwellers\b|backward country|third world/i;
    for (const id of ['ge-1214-c11', 'ge-1517-c11']) {
      const c = chapter(id);
      const wrong = wrongOptions(c);
      for (const s of strings(c)) if (judging.test(s) && !wrong.has(s)) expect(s, id).toMatch(/\bnot\b|never|fairer|only one fact/i);
    }
  });

  it('teach straight lines and simultaneous equations three ways (maths 12-14 chapter 10)', () => {
    expect(has('ma-1214-c10', /y = mx \+ c/)).toBeGreaterThanOrEqual(5);
    expect(has('ma-1214-c10', /substitut/i)).toBeGreaterThanOrEqual(3);
    expect(has('ma-1214-c10', /eliminat/i)).toBeGreaterThanOrEqual(3);
  });

  it('use many calculators in degree mode, never climbing and never looking at the Sun (maths 15-17 chapter 10)', () => {
    expect(has('ma-1517-c10', /many calculators/i)).toBeGreaterThanOrEqual(1);
    expect(has('ma-1517-c10', /DEG/)).toBeGreaterThanOrEqual(1);
    expect(has('ma-1517-c10', /SOH CAH TOA/)).toBeGreaterThanOrEqual(1);
    for (const l of chapter('ma-1517-c10').lessons!)
      if (l.activity && /elevation|clinometer|angle up/i.test(l.activity.steps.join(' '))) {
        expect(l.activity.safety, l.id).toMatch(/never climb/i);
        expect(l.activity.safety, l.id).toMatch(/never look at the Sun/i);
      }
  });

  it('never taste, mix only bicarbonate and vinegar in an open cup, and keep every other reaction a demonstration (science 12-17 chapter 10)', () => {
    for (const id of ['sc-1214-c10', 'sc-1517-c10']) {
      expect(has(id, /demonstration/i), id).toBeGreaterThanOrEqual(3);
      for (const l of chapter(id).lessons!) {
        const a = l.activity;
        if (!a) continue;
        expect(a.safety, l.id).toMatch(/^In science we never taste anything/);
        for (const s of a.steps.filter((t) => !/^(Think of|Talk (about|with))/.test(t)))
          expect(s, l.id).not.toMatch(/flame|candle|stove|kettle|burner|battery|bleach|hydrochloric|sulfuric|nitric|balloon|\bheat|\blight\b/i);
        for (const m of a.materials) expect(m, l.id).not.toMatch(/candle|match|stove|burner|battery|bleach|hydrochloric|sulfuric|nitric|balloon/i);
      }
    }
    expect(has('sc-1517-c10', /made by the adult/i)).toBeGreaterThanOrEqual(1);
  });
});

describe('round 33: English slips fixed with chapter 10 (D-216)', () => {
  it('ask which container of salty water dries first, place Dhauli in old Kalinga, let the tutor cook the egg and drop about before more than one in six', () => {
    expect(has('sc-911-c10', /Which (dish|saucer) of salty water/)).toBe(0);
    expect(has('sc-911-c10', /Which container of salty water/)).toBe(2);
    expect(has('hi-911-c10', /near Kalinga/)).toBe(0);
    expect(has('hi-911-c10', /Dhauli in Odisha, in the old land of Kalinga/)).toBe(1);
    expect(has('ge-911-c10', /that your grown-up has cooked/)).toBe(0);
    expect(has('ge-911-c10', /that you have cooked and cooled/)).toBe(1);
    expect(has('sc-1517-c10', /every other acid reaction/i)).toBeGreaterThanOrEqual(1);
    expect(has('ge-1517-c10', /about more than one person/)).toBe(0);
    expect(has('hi-1214-c10', /Which country received the largest number/)).toBe(0);
    expect(has('hi-1214-c10', /Where were the largest number of enslaved Africans taken/)).toBe(1);
    expect(has('ge-1517-c10', /more than one person in every six/)).toBe(2);
  });
});

describe('round 33: words settled with chapter 10 (D-216)', () => {
  it('ask about magnitude and the rhombus with the English word, glossed once on the page (D-206)', () => {
    for (const lang of ['hi', 'gu'] as const) {
      const ge = lessons(lang, 'geography-9-11', 'ge-911-c10');
      expect(ge[3].practice.some((q) => /magnitude/.test(q.question)), `${lang} magnitude`).toBe(true);
      expect(ge[3].pages.some((p) => /magnitude\)/.test(p.text)), `${lang} magnitude gloss`).toBe(true);
      const ma = lessons(lang, 'mathematics-9-11', 'ma-911-c10');
      expect(ma[4].together[0].options[0], `${lang} rhombus`).toMatch(/^rhombus \(/);
    }
  });

  it('write the Hindi bar magnet and the house forms without a nukta, and the glossary refuses नक़लों', () => {
    const g = read<{ hi: { spellings: Record<string, string> } }>('content/house-glossary.json');
    expect(g.hi.spellings['नक़लों']).toBe('नकलों');
    expect(courseText('hi-history-9-11.json')).not.toMatch(/नक़लों/);
    expect(courseText('gu-science-6-8.json')).not.toMatch(/પટ્ટી ચુંબક/);
    expect(courseText('gu-science-6-8.json')).toMatch(/ગજિયું ચુંબક/);
  });
});

describe('round 33: chapter 10 of twelve books in Hindi and Gujarati (D-215)', () => {
  it('reads in full in both languages: history and geography 6-17, maths and science 6-11', () => {
    const R33_C10 = [
      'hi-68-c10', 'hi-911-c10', 'hi-1214-c10', 'hi-1517-c10',
      'ge-68-c10', 'ge-911-c10', 'ge-1214-c10', 'ge-1517-c10',
      'ma-68-c10', 'ma-911-c10', 'sc-68-c10', 'sc-911-c10',
    ];
    for (const lang of ['hi', 'gu'] as const) for (const id of R33_C10) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });
});
