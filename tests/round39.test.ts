/**
 * Round 39: the round 38 leftovers (D-242), twelve English chapters (chapter 16 of maths and science 9-17 and
 * chapter 15 of history and geography 9-17) with their contents in Hindi and Gujarati, and chapter 15 of maths
 * and science 9-17 and chapter 14 of history and geography 9-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const bookKeys = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus')).map((f) => f.replace(/\.json$/, ''));
const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
const trChapter = (lang: string, id: string) => read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id];
/** Pairs of [English, translation] strings at the same place, per translated chapter of every book. */
const pairsByChapter = (lang: string) => {
  const out: Record<string, [string, string][]> = {};
  for (const k of bookKeys()) {
    const en = read<CourseBook>(`content/course/${k}.json`);
    const tr = read<Tr>(`content/i18n/course/${lang}-${k}.json`).chapters;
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
  }
  return out;
};

describe('round 39: the round 38 leftovers (D-242)', () => {
  it('write a ramp one way in each chapter (Hindi रैंप or ढलान, Gujarati રૅમ્પ or ઢાળ / ઢોળાવ)', () => {
    const forms: Record<string, [RegExp, RegExp]> = { hi: [/रैंप/, /ढलान/], gu: [/રૅમ્પ|રેમ્પ/, /ઢાળ|ઢોળાવ/] };
    for (const [lang, [loan, native]] of Object.entries(forms))
      for (const [id, pairs] of Object.entries(pairsByChapter(lang))) {
        const ramp = pairs.filter(([e]) => /\bramps?\b/i.test(e)).map(([, t]) => t);
        const withLoan = ramp.filter((t) => loan.test(t)).length;
        const nativeOnly = ramp.filter((t) => native.test(t) && !loan.test(t)).length;
        expect(withLoan > 0 && nativeOnly > 0, `${lang} ${id}`).toBe(false);
      }
  });
  it('write the unit options of science 15-17 chapter 14 with the full name and the symbol in Hindi too', () => {
    const c = trChapter('hi', 'sc-1517-c14') as { lessons: { practice: { options: string[] }[] }[] };
    expect(c.lessons[1].practice[0].options).toEqual(['मीटर प्रति सेकंड वर्ग (मी/से²)', 'मीटर प्रति सेकंड (मी/से)', 'न्यूटन प्रति किलोग्राम वर्ग (N/kg²)']);
    expect(c.lessons[4].practice[1].options).toEqual(['न्यूटन प्रति मीटर (N/m)', 'न्यूटन मीटर (N m)', 'जूल प्रति किलोग्राम (J/kg)']);
  });
  it('write the Hindi kJ after a number as kJ wherever the English writes kJ', () => {
    for (const pairs of Object.values(pairsByChapter('hi')))
      for (const [e, t] of pairs) if (/\d kJ\b/.test(e) && !/kilojoule/i.test(e)) expect(t, e).not.toMatch(/\d\s*किलोजूल/);
  });
  it('keep the Gujarati pillar key word apart from a table column in geography 15-17 chapter 13', () => {
    for (const [e, t] of pairsByChapter('gu')['ge-1517-c13']) if (/\bcolumns?\b/i.test(e)) expect(t, e).not.toMatch(/સ્તંભ/);
  });
  it('write Ade अदे in Hindi, the HDR in full for ages 12-14, and no ओझा for a spirit medium', () => {
    for (const pairs of Object.values(pairsByChapter('hi')))
      for (const [e, t] of pairs) {
        if (/\bAde\b/.test(e)) expect(t, e).not.toMatch(/अडे/);
        if (/spirit medium/i.test(e)) expect(t, e).not.toMatch(/ओझा/);
      }
    for (const [e, t] of pairsByChapter('hi')['ge-1214-c13']) if (/\bHDR\b/.test(e)) expect(t, e).not.toMatch(/HDR/);
  });
  it('write the Gujarati plotting compass પ્લોટિંગ હોકાયંત્ર in every science book', () => {
    for (const k of ['science-12-14', 'science-15-17'])
      expect(JSON.stringify(read<Tr>(`content/i18n/course/gu-${k}.json`).chapters)).not.toMatch(/પ્લોટિંગ કંપાસ/);
  });
});

/** The chapters written in English in round 39: chapter 16 of maths and science 9-17, chapter 15 of history and geography 9-17. */
const R39_ENGLISH = [
  'ma-911-c16', 'ma-1214-c16', 'ma-1517-c16',
  'sc-911-c16', 'sc-1214-c16', 'sc-1517-c16',
  'hi-911-c15', 'hi-1214-c15', 'hi-1517-c15',
  'ge-911-c15', 'ge-1214-c15', 'ge-1517-c15',
];
const strs = (o: unknown, p = '', out: [string, string][] = []): [string, string][] => {
  if (typeof o === 'string') out.push([p, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => strs(v, `${p}/${i}`, out));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) strs(v, `${p}/${k}`, out);
  return out;
};
const all = (o: unknown) => strs(o).map(([, s]) => s);
const has = (id: string, re: RegExp) => all(chapter(id)).filter((s) => re.test(s)).length;
type Act = { steps: string[]; materials: string[]; safety: string };
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...(l.activity as Act) }] : []));
const stepsAndMaterials = (a: { steps: string[]; materials: string[] }) => [...a.steps, ...a.materials].join(' ');
const SUN_LINE = /[Nn]ever look at the Sun, not even through dark glasses, sunglasses, binoculars, a telescope, a camera or a phone, and never through a lens or in a mirror/;

describe('round 39: twelve English chapters (D-243)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    for (const id of R39_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R39_ENGLISH) {
        const c = chapter(id);
        const t = trChapter(lang, id) as { plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no illness, disease, diet, medicine or cancer (named only to say it is not asked about)', () => {
    for (const id of R39_ENGLISH)
      for (const s of all(chapter(id)))
        if (!/\b(Do not|do not|Avoid|avoid|never|Never)\b/.test(s))
          expect(s.replace(/Tropic of Cancer/gi, ''), id).not.toMatch(/symptom|vaccin|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|cancer|medicine|body temperature|fever|poisoning|influenza|pandemic/i);
  });

  it('play chance with coins, dice, spinners, cards and counters, never money, prizes or betting (maths 9-14 chapter 16)', () => {
    for (const id of ['ma-911-c16', 'ma-1214-c16']) {
      expect(all(chapter(id)).join(' '), id).not.toMatch(/\bbet(s|ting)?\b|gambl|lotter|casino|\bprizes?\b|\{cur\}/i);
      expect(has(id, /dice|spinner|coin|counters?/i), id).toBeGreaterThanOrEqual(5);
    }
  });

  it('use made-up or class data, never a family’s money, weight or private life (maths 9-11 chapter 16, geography 15-17 chapter 15)', () => {
    for (const id of ['ma-911-c16', 'ge-1517-c15'])
      for (const s of all(chapter(id))) expect(s, id).not.toMatch(/your (family'?s? )?(income|salary|savings|weight)|how much (you|your family) (earn|weigh)/i);
    expect(has('ge-1517-c15', /World Bank|UN\b|United Nations|statistics office|weather service/)).toBeGreaterThanOrEqual(2);
  });

  it('trace algorithms by hand, with no account, download or code run on a website (maths 15-17 chapter 16)', () => {
    expect(has('ma-1517-c16', /trace table/i)).toBeGreaterThanOrEqual(3);
    for (const a of activities('ma-1517-c16')) expect(stepsAndMaterials(a), a.id).not.toMatch(/\baccount\b|download|sign up|log in/i);
  });

  it('heat nothing, use no acid or vinegar on rocks and build no fizzing volcano (science 9-11 chapter 16)', () => {
    for (const a of activities('sc-911-c16')) expect(stepsAndMaterials(a), a.id).not.toMatch(/vinegar|\bacid\b|bicarbonate|baking soda|hammer|\bheat\b|candle|flame|stove/i);
    expect(has('sc-911-c16', /drop, cover and hold on/i)).toBeGreaterThanOrEqual(1);
  });

  it('give the whole Sun line in every activity that uses the Sun, a lens, a telescope or a mirror (science 12-17 chapter 16)', () => {
    for (const id of ['sc-1214-c16', 'sc-1517-c16'])
      for (const a of activities(id))
        if (/\bSun\b|lens|telescope|binocular|mirror|eclipse/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(SUN_LINE);
    expect(has('sc-1214-c16', SUN_LINE)).toBeGreaterThanOrEqual(1);
  });

  it('go out at night only with the grown-up (science 12-14 chapter 16)', () => {
    expect(has('sc-1214-c16', /grown-up/i)).toBeGreaterThanOrEqual(3);
  });

  it('use no radioactive source and never open a smoke alarm (science 15-17 chapter 16)', () => {
    for (const a of activities('sc-1517-c16')) expect(stepsAndMaterials(a), a.id).not.toMatch(/radioactive (source|mineral|watch|kit)|Geiger counter|smoke alarm/i);
    expect(has('sc-1517-c16', /smoke alarm/i)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1517-c16', /1909|1911|1932/)).toBeGreaterThanOrEqual(2);
  });

  it('work for any country and rank none (history 9-11 and geography 12-14 chapter 15, the Your country chapters)', () => {
    for (const id of ['hi-911-c15', 'ge-1214-c15']) {
      expect((chapter(id) as { country?: boolean }).country, id).toBe(true);
      for (const [p, s] of strs(chapter(id))) if (!p.includes('/options/')) expect(s, `${id} ${p}`).not.toMatch(/\b(is|are) (a )?backward\b|third world|(best|greatest|worst) (country|nation|people) in the world/i);
    }
    expect(has('hi-911-c15', /1947/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-911-c15', /1971/)).toBeGreaterThanOrEqual(1);
  });

  it('ask older people only with the grown-up and their permission, sharing no private details (history 12-17 chapter 15)', () => {
    for (const id of ['hi-1214-c15', 'hi-1517-c15']) {
      expect(has(id, /permission/i), id).toBeGreaterThanOrEqual(2);
      expect(has(id, /grown-up/i), id).toBeGreaterThanOrEqual(3);
    }
  });

  it('keep hazards calm: official warnings, a family plan, never in flood water (geography 9-11 chapter 15)', () => {
    expect(has('ge-911-c15', /drop, cover and hold on/i)).toBeGreaterThanOrEqual(1);
    expect(has('ge-911-c15', /flood ?water/i)).toBeGreaterThanOrEqual(1);
    expect(has('ge-911-c15', /grab bag/i)).toBeGreaterThanOrEqual(1);
    expect(all(chapter('ge-911-c15')).join(' ')).not.toMatch(/\b(doom|terrifying|horrific)\b/i);
  });
});
