/**
 * Round 37: twelve English chapters (chapter 14 of maths and science 6-17 and chapter 13 of history and geography
 * 12-17) with their contents in Hindi and Gujarati, and chapter 13 of maths and science 6-17 and of history and
 * geography 6-11 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
/** Every string of a value, with its JSON path. */
const strings = (o: unknown, p = '', out: [string, string][] = []): [string, string][] => {
  if (typeof o === 'string') out.push([p, o]);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) strings(v, `${p}/${k}`, out);
  return out;
};
const courseFiles = (lang: string, prefix = '') =>
  readdirSync(join(root, 'content', 'i18n', 'course')).filter((f) => f.startsWith(`${lang}-${prefix}`) && f.endsWith('.json'));
const courseStrings = (lang: string, prefix = '') =>
  courseFiles(lang, prefix).flatMap((f) => strings(read<Tr>(`content/i18n/course/${f}`).chapters, f));

const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
const all = (o: unknown) => strings(o).map(([, s]) => s);
const has = (id: string, re: RegExp) => all(chapter(id)).filter((s) => re.test(s)).length;
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...l.activity }] : []));
const tutorSteps = (id: string) => chapter(id).lessons!.flatMap((l) => l.tutor.steps);

/** The chapters written in English in round 37: chapter 14 of maths and science 6-17, chapter 13 of history and geography 12-17. */
const R37_ENGLISH = [
  'ma-68-c14', 'ma-911-c14', 'ma-1214-c14', 'ma-1517-c14',
  'sc-68-c14', 'sc-911-c14', 'sc-1214-c14', 'sc-1517-c14',
  'hi-1214-c13', 'hi-1517-c13', 'ge-1214-c13', 'ge-1517-c13',
];
const stepsAndMaterials = (a: { steps: string[]; materials: string[] }) => [...a.steps, ...a.materials].join(' ');

describe('round 37: twelve English chapters (D-235, D-236)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    for (const id of R37_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('complete the maths and science books for ages 6 to 8', () => {
    for (const key of ['mathematics-6-8', 'science-6-8'])
      for (const c of read<CourseBook>(`content/course/${key}.json`).chapters) expect(c.lessons?.length, c.id).toBeGreaterThan(0);
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R37_ENGLISH) {
        const c = chapter(id);
        const t = read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id] as { plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no illness, disease, medicine, diet or body temperature', () => {
    for (const id of R37_ENGLISH)
      expect(all(chapter(id)).filter((t) => !/does not discuss illness/.test(t)).join(' '), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|sunburn|body temperature|fever|poisoning|infant mortality|calories? (burn|you need)|healthy food|unhealthy/i);
  });

  it('ask class or made-up questions, never a family’s money, weight or private life (maths chapter 14)', () => {
    for (const id of ['ma-68-c14', 'ma-1517-c14'])
      for (const s of all(chapter(id))) expect(s, id).not.toMatch(/your (family'?s? )?(income|salary|savings|weight)|how much (you|your family) (earn|weigh)|boys (and|than|versus) girls|girls (and|than|versus) boys/i);
    expect(has('ma-1517-c14', /made-up|example data/i)).toBeGreaterThanOrEqual(3);
  });

  it('use plastic mirrors, child scissors and let only the adult use a blade (maths 9-11 chapter 14)', () => {
    for (const a of activities('ma-911-c14')) {
      if (/mirror/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/plastic/i);
      if (/cut|scissors/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/only the grown-up|only the adult/i);
    }
  });

  it('measure round things on the table, no glass and no tin opened with a blade (maths 12-14 chapter 14)', () => {
    for (const a of activities('ma-1214-c14')) {
      expect(stepsAndMaterials(a), a.id).not.toMatch(/(?<!not |never use )glass|tin opener|knife/i);
      if (/\b(tins?|jars?)\b/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/glass|on paper only/i);
    }
    expect(has('ma-1214-c14', /π button/)).toBeGreaterThanOrEqual(10);
  });

  it('let nobody taste soil or break a rock, and only the grown-up digs (science 6-8 chapter 14)', () => {
    for (const a of activities('sc-68-c14')) {
      expect(stepsAndMaterials(a), a.id).not.toMatch(/hammer|chisel/i);
      if (/soil|sand|rock/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/never lick, taste or eat/i);
      if (/dig/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/only the grown-up digs/i);
    }
    expect(has('sc-68-c14', /Mary Anning/)).toBeGreaterThanOrEqual(2);
  });

  it('heat nothing and treat food only as a chemical energy store (science 9-11 chapter 14)', () => {
    for (const a of activities('sc-911-c14')) expect(stepsAndMaterials(a), a.id).not.toMatch(/kettle|stove|candle|matches|flame|lighter/i);
    expect(has('sc-911-c14', /heat nothing/i)).toBeGreaterThanOrEqual(3);
    expect(has('sc-911-c14', /Ember|IEA/)).toBeGreaterThanOrEqual(1);
  });

  it('use only cells, never the mains, and keep magnets from young children and phones (science 12-14 chapter 14)', () => {
    for (const a of activities('sc-1214-c14')) {
      expect(stepsAndMaterials(a), a.id).not.toMatch(/wall socket|mains socket|plug (it )?in|charger|mains (lead|power)/i);
      if (/cell|battery|wire/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/never the mains/i);
    }
    expect(has('sc-1214-c14', /phones?/i)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1214-c14', /young children/i)).toBeGreaterThanOrEqual(1);
  });

  it('test no stopping on a road and keep eyes away from springs (science 15-17 chapter 14)', () => {
    for (const a of activities('sc-1517-c14')) expect(stepsAndMaterials(a), a.id).not.toMatch(/on the road|ride a bicycle|in a car/i);
    expect(has('sc-1517-c14', /Highway Code/)).toBeGreaterThanOrEqual(2);
    const spring = activities('sc-1517-c14').filter((a) => /spring|band/i.test(stepsAndMaterials(a)));
    expect(spring.length).toBeGreaterThanOrEqual(1);
    for (const a of spring) expect(a.safety, a.id).toMatch(/eyes|face/i);
  });

  it('give estimates as ranges with a stop to talk first and rank no people (history 12-14 chapter 13)', () => {
    expect(tutorSteps('hi-1214-c13').filter((s) => /either of you can stop at any time to talk/i.test(s)).length).toBeGreaterThanOrEqual(1);
    for (const y of ['1857', '1884', '1896']) expect(has('hi-1214-c13', new RegExp(y)), y).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(chapter('hi-1214-c13'))).not.toMatch(/primitive|savage|dark continent|uncivili[sz]ed peoples? (were|are)/i);
  });

  it('work for any country and rank no flag or people (history 15-17 chapter 13)', () => {
    const c = chapter('hi-1517-c13') as { country?: boolean };
    expect(c.country).toBe(true);
    for (const [p, s] of strings(chapter('hi-1517-c13'))) if (!p.includes('/options/')) expect(s, p).not.toMatch(/(best|greatest|worst) (country|nation|people) in the world/i);
  });

  it('date their figures with the source and judge no country (geography 12-17 chapter 13)', () => {
    expect(has('ge-1214-c13', /UNDP|Human Development Report/)).toBeGreaterThanOrEqual(2);
    expect(has('ge-1214-c13', /World Bank/)).toBeGreaterThanOrEqual(1);
    for (const id of ['ge-1214-c13', 'ge-1517-c13']) for (const [p, s] of strings(chapter(id))) if (!p.includes('/options/') && !/made-up/.test(s)) expect(s, `${id} ${p}`).not.toMatch(/\b(is|are) (a )?backward\b|third world/i);
    expect(has('ge-1517-c13', /1987/)).toBeGreaterThanOrEqual(1);
    expect(has('ge-1517-c13', /2030/)).toBeGreaterThanOrEqual(1);
  });
});

describe('round 37: chapter 13 Sun lines whole (D-236)', () => {
  it('every light activity of science 9-11 chapter 13 gives the whole Sun line, in English and Hindi', () => {
    for (const a of activities('sc-911-c13')) {
      expect(a.safety, a.id).toMatch(/Never look at the Sun, not even through/);
      expect(a.safety, a.id).toMatch(/binoculars, a telescope, a camera or a phone/);
      expect(a.safety, a.id).toMatch(/never through a lens/);
    }
    const hi = read<Tr>('content/i18n/course/hi-science-9-11.json').chapters['sc-911-c13'] as { lessons: { activity?: { safety: string } }[] };
    for (const l of hi.lessons) if (l.activity) expect(l.activity.safety).toMatch(/दूरबीन, टेलीस्कोप, कैमरे या फ़ोन से होकर भी नहीं/);
  });
  it('the noon question of science 6-8 chapter 13 asks when, as its options are times', () => {
    expect(chapter('sc-68-c13').lessons![1].together[0].question).toBe('When is the Sun at its highest in the sky?');
  });
});
