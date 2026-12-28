/**
 * Round 38: the round 37 leftovers (D-238), twelve English chapters (chapter 15 of maths and science 9-17 and
 * chapter 14 of history and geography 9-17) with their contents in Hindi and Gujarati, and chapter 14 of maths
 * and science 6-17 and chapter 13 of history and geography 12-17 in Hindi and Gujarati.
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
const books = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json')).map((f) => read<CourseBook>(`content/course/${f}`));

const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
const trChapter = (lang: string, id: string) => read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id];

describe('round 38: the round 37 leftovers (D-238)', () => {
  it('write the Berbers as Amazigh (Berbers) in Hindi and Gujarati, never bare बर्बर / બર્બર', () => {
    for (const [p, s] of courseStrings('hi')) expect(s.replace(/अमाज़ीग़ \(बर्बर\)/g, ''), p).not.toMatch(/बर्बर/);
    for (const [p, s] of courseStrings('gu')) expect(s.replace(/અમાઝીગ \(બર્બર\)/g, ''), p).not.toMatch(/બર્બર/);
  });
  it('never put Ling and Lena in one lesson (both are लीना in Hindi)', () => {
    for (const b of books())
      for (const c of b.chapters)
        for (const l of c.lessons ?? []) {
          const s = JSON.stringify(l);
          expect(/\bLing\b/.test(s) && /\bLena\b/.test(s), l.id).toBe(false);
        }
  });
  it('write उलटा in Hindi science 15-17 chapter 13, one spelling', () => {
    expect(JSON.stringify(trChapter('hi', 'sc-1517-c13'))).not.toMatch(/उल्ट/);
  });
  it('gloss the Hindi conserve key word of geography 6-8 chapter 13', () => {
    const w = (trChapter('hi', 'ge-68-c13') as { words: { word: string }[] }).words.map((x) => x.word);
    expect(w).toContain('बचाकर रखना (conserve)');
  });
  it('let the flag option say what the explanation shows (history 6-8 chapter 13)', () => {
    const q = chapter('hi-68-c13').test![11];
    expect(q.options[q.answer]).toBe('Green does not mean exactly the same thing on each flag');
  });
});

/** The chapters written in English in round 38: chapter 15 of maths and science 9-17, chapter 14 of history and geography 9-17. */
const R38_ENGLISH = [
  'ma-911-c15', 'ma-1214-c15', 'ma-1517-c15',
  'sc-911-c15', 'sc-1214-c15', 'sc-1517-c15',
  'hi-911-c14', 'hi-1214-c14', 'hi-1517-c14',
  'ge-911-c14', 'ge-1214-c14', 'ge-1517-c14',
];
const all = (o: unknown) => strings(o).map(([, s]) => s);
const has = (id: string, re: RegExp) => all(chapter(id)).filter((s) => re.test(s)).length;
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...l.activity }] : []));
const tutorSteps = (id: string) => chapter(id).lessons!.flatMap((l) => l.tutor.steps);
const stepsAndMaterials = (a: { steps: string[]; materials: string[] }) => [...a.steps, ...a.materials].join(' ');
const SUN_LINE = /Never look at the Sun, not even through dark glasses, sunglasses, binoculars, a telescope, a camera or a phone, and never through a lens or in a mirror/;

describe('round 38: twelve English chapters (D-239)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    for (const id of R38_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R38_ENGLISH) {
        const c = chapter(id);
        const t = trChapter(lang, id) as { plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no illness, disease, diet or the 1918 influenza (sunburn named only in science 15-17 chapter 15)', () => {
    for (const id of R38_ENGLISH) {
      const health = id === 'sc-1517-c15' ? /symptom|vaccin|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|body temperature|fever|poisoning|influenza|pandemic|healthy food|unhealthy/i : /symptom|vaccin|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|sunburn|body temperature|fever|poisoning|influenza|pandemic|healthy food|unhealthy/i;
      expect(all(chapter(id)).join(' '), id).not.toMatch(health);
    }
  });

  it('play for points with coins, dice, cards and counters, never money or betting (maths 15-17 chapter 15)', () => {
    expect(all(chapter('ma-1517-c15')).join(' ')).not.toMatch(/\bbet(s|ting)?\b|gambl|lottery|casino|\{cur\}/i);
    expect(has('ma-1517-c15', /points/i)).toBeGreaterThanOrEqual(5);
  });

  it('label made-up data and misleading graphs as made up (maths 12-14 chapter 15)', () => {
    expect(has('ma-1214-c15', /made-up|made up|example data/i)).toBeGreaterThanOrEqual(5);
    for (const s of all(chapter('ma-1214-c15'))) expect(s).not.toMatch(/your (family'?s? )?(income|salary|savings|weight)|how much (you|your family) (earn|weigh)/i);
  });

  it('give the whole Sun line in every activity that uses the Sun, a lens, a telescope or a mirror (science and geography)', () => {
    for (const id of ['sc-911-c15', 'sc-1214-c15', 'sc-1517-c15', 'ge-1214-c14'])
      for (const a of activities(id))
        if (/\bSun\b|lens|telescope|binocular|mirror/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(SUN_LINE);
    for (const a of activities('sc-911-c15')) expect(a.safety, a.id).toMatch(SUN_LINE);
  });

  it('keep sounds low and nothing near the ear, plastic mirrors and no laser (science 12-14 chapter 15)', () => {
    for (const a of activities('sc-1214-c15')) {
      expect(stepsAndMaterials(a), a.id).not.toMatch(/laser(?! pointer is never)/i);
      if (/sound|noise|drum|music|tuning|speaker/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/low|quiet/i);
      if (/mirror/i.test(stepsAndMaterials(a))) expect(a.safety, a.id).toMatch(/plastic/i);
    }
    expect(has('sc-1214-c15', /ears?\b/i)).toBeGreaterThanOrEqual(2);
  });

  it('name the dangers of waves calmly and never say a phone or Wi-Fi makes people ill (science 15-17 chapter 15)', () => {
    for (const a of activities('sc-1517-c15')) expect(stepsAndMaterials(a), a.id).not.toMatch(/ultraviolet lamp|UV lamp|X-ray machine|microwave oven|laser/i);
    expect(has('sc-1517-c15', /ICNIRP/)).toBeGreaterThanOrEqual(1);
    expect(has('sc-1517-c15', /non-ionising|not ionising/i)).toBeGreaterThanOrEqual(1);
  });

  it('go out at night only with the grown-up (science 9-11 chapter 15)', () => {
    expect(has('sc-911-c15', /grown-up/i)).toBeGreaterThanOrEqual(5);
    expect(has('sc-911-c15', /1957|1969/)).toBeGreaterThanOrEqual(2);
  });

  it('give war deaths as named estimates with a stop to talk first, and no 1918 influenza (history 12-14 chapter 14)', () => {
    expect(tutorSteps('hi-1214-c14').filter((s) => /either of you can stop at any time to talk/i.test(s)).length).toBeGreaterThanOrEqual(5);
    expect(has('hi-1214-c14', /Overmans/)).toBeGreaterThanOrEqual(1);
    for (const y of ['1914', '1918']) expect(has('hi-1214-c14', new RegExp(y)), y).toBeGreaterThanOrEqual(3);
  });

  it('call no people barbarians except as their enemies’ word (history 9-11 chapter 14)', () => {
    for (const [p, s] of strings(chapter('hi-911-c14'))) {
      const bare = s.replace(/'barbarians?'|barbaroi/gi, '');
      if (/barbarian/i.test(bare)) expect(bare, p).toMatch(/enem|Greek|word/i);
    }
  });

  it('work for any country, rank none and date their figures (geography 9-17 chapter 14)', () => {
    expect((chapter('ge-1517-c14') as { country?: boolean }).country).toBe(true);
    for (const id of ['ge-911-c14', 'ge-1214-c14', 'ge-1517-c14'])
      for (const [p, s] of strings(chapter(id))) if (!p.includes('/options/')) expect(s, `${id} ${p}`).not.toMatch(/\b(is|are) (a )?backward\b|third world|(best|greatest|worst) (country|nation|people) in the world/i);
    expect(has('ge-1214-c14', /IPCC|NOAA|NASA|WMO/)).toBeGreaterThanOrEqual(3);
    expect(has('ge-1214-c14', /Paris Agreement/)).toBeGreaterThanOrEqual(1);
  });
});

describe('round 38: chapter 14 Sun lines whole (D-239)', () => {
  it('the light activities of science 6-8 and 9-11 chapter 14 give the whole Sun line, in English and Hindi', () => {
    for (const [id, li] of [['sc-68-c14', 0], ['sc-911-c14', 1], ['sc-911-c14', 3]] as const) {
      expect(chapter(id).lessons![li].activity!.safety, `${id} ${li}`).toMatch(/[Nn]ever look at the Sun, not even through dark glasses, sunglasses, binoculars, a telescope, a camera or a phone, and never through a lens or in a mirror/);
      const hi = trChapter('hi', id) as { lessons: { activity?: { safety: string } }[] };
      expect(hi.lessons[li].activity!.safety, `hi ${id} ${li}`).toMatch(/दूरबीन, टेलीस्कोप, कैमरे या फ़ोन से होकर भी नहीं/);
    }
  });
});
