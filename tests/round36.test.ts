/**
 * Round 36: the round 35 follow-ups (D-229, D-230), twelve English chapters (chapter 13 of maths and science
 * 6-17 and of history and geography 6-11) with their contents in Hindi and Gujarati, and chapter 12 of maths
 * and science 6-17 and of history and geography 12-17 in Hindi and Gujarati.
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

describe('round 36: follow-ups of round 35 (D-229, D-230)', () => {
  it('give each Gujarati settlement word one form: પુલ-સ્થળ, સૂકું સ્થળ, નેસડો (D-229)', () => {
    let seen = 0;
    for (const [p, s] of courseStrings('gu', 'geography')) {
      expect(s, p).not.toMatch(/પુલ-બિંદુ|સૂકું બિંદુ|સૂકા બિંદુ|નાનો વાસ|નાના વાસ/u);
      if (/પુલ-સ્થળ|સૂકું સ્થળ|સૂકા સ્થળ|નેસડ/u.test(s)) seen++;
    }
    expect(seen).toBeGreaterThan(40);
  });

  it('call a face of a solid સપાટી in the Gujarati maths books, as the key word does; surface area stays પૃષ્ઠફળ (D-229)', () => {
    let area = 0;
    for (const [p, s] of courseStrings('gu', 'mathematics')) {
      expect(s, p).not.toMatch(/પૃષ્ઠ(?!ફળ)/u);
      if (s.includes('પૃષ્ઠફળ')) area++;
    }
    expect(area).toBeGreaterThan(4);
  });

  it('name the Hindi percussion group ताल वाले, never थाप वाले (D-229)', () => {
    let seen = 0;
    for (const [p, s] of courseStrings('hi', 'science')) {
      expect(s, p).not.toMatch(/थाप वाल/u);
      if (/ताल वाल/u.test(s)) seen++;
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('quote UDHR Article 2 in Gujarati from the official translation, no longer a marked translation (D-230)', () => {
    const all = courseStrings('gu', 'history-15-17').map(([, s]) => s);
    const line = all.find((s) => s.includes('કલમ 2 કહે છે'));
    expect(line).toBeDefined();
    expect(line).toContain('સત્તાવાર ગુજરાતી અનુવાદના શબ્દોમાં');
    expect(line).toContain('રાષ્ટ્રીય અથવા સામાજિક ઉદ્ભવસ્થાન, મિલકત, જન્મ અથવા મોભા જેવા કોઇપણ જાતના ભેદભાવ વગર');
    expect(all.some((s) => s.includes('ગુજરાતી અનુવાદમાં: \'કોઈ પણ પ્રકારના ભેદ વિના'))).toBe(false);
  });
});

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

/** The chapters written in English in round 36: chapter 13 of maths and science 6-17, of history and geography 6-11. */
const R36_ENGLISH = [
  'ma-68-c13', 'ma-911-c13', 'ma-1214-c13', 'ma-1517-c13',
  'sc-68-c13', 'sc-911-c13', 'sc-1214-c13', 'sc-1517-c13',
  'hi-68-c13', 'hi-911-c13', 'ge-68-c13', 'ge-911-c13',
];

describe('round 36: twelve English chapters (D-231, D-232)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    for (const id of R36_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('complete the history and geography books for ages 6 to 8', () => {
    for (const key of ['history-6-8', 'geography-6-8'])
      for (const c of read<CourseBook>(`content/course/${key}.json`).chapters) expect(c.lessons?.length, c.id).toBeGreaterThan(0);
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R36_ENGLISH) {
        const c = chapter(id);
        const t = read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id] as { plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no illness, disease, medicine, diet, sunburn or body temperature', () => {
    for (const id of R36_ENGLISH)
      expect(JSON.stringify(chapter(id)), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|sunburn|sunscreen|body temperature|fever|poisoning|COVID/i);
  });

  it('send no child out alone and let nobody climb (maths 6-8 and 12-14 chapter 13)', () => {
    for (const a of activities('ma-68-c13')) if (/outdoor|outside|garden|park|street/i.test(all(a).join(' '))) expect(a.safety, a.id).toMatch(/grown-up|adult/i);
    expect(has('ma-1214-c13', /nobody climbs|no one climbs|never climb/i)).toBeGreaterThanOrEqual(2);
    for (const a of activities('ma-1214-c13')) if (/floor|ladder|wall/i.test([...a.steps, ...a.materials].join(' '))) expect(a.safety, a.id).toMatch(/climb|stand/i);
  });

  it('use made-up prices with the currency token and never a family’s own money (maths 9-11 chapter 13)', () => {
    expect(has('ma-911-c13', /\{cur\}/)).toBeGreaterThan(10);
    for (const s of all(chapter('ma-911-c13'))) expect(s).not.toMatch(/[$£€₹]\s?\d|your family('s)? (income|earn|salary|savings)/i);
  });

  it('never look at the Sun, through anything, in any activity or lesson (science 6-8 chapter 13)', () => {
    for (const a of activities('sc-68-c13')) expect(a.safety, a.id).toMatch(/never look at the (real )?Sun/i);
    for (const l of chapter('sc-68-c13').lessons!) expect(l.tutor.steps.join(' '), l.id).toMatch(/never look at (it|the (real )?Sun)/i);
  });

  it('use plastic mirrors and no laser, and never look into a lamp (science 9-11 chapter 13)', () => {
    for (const a of activities('sc-911-c13')) {
      expect(a.safety, a.id).toMatch(/Sun/i);
      if (/mirror/i.test([...a.steps, ...a.materials].join(' '))) expect(a.materials.join(' ') + ' ' + (a.safety ?? ''), a.id).toMatch(/plastic|acrylic/i);
    }
    const c = chapter('sc-911-c13');
    const qs = [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])];
    for (const q of qs) if (/laser/i.test(all(q).join(' '))) expect(q.explain, q.question).toMatch(/never|not|no /i);
    for (const l of c.lessons!) for (const p of l.pages) if (/laser/i.test(p.text)) expect(p.text, l.id).toMatch(/never|not|no /i);
    for (const a of activities('sc-911-c13')) expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/laser/i);
  });

  it('heat nothing in a child step: heating is the adult’s demonstration or a video (science 12-14 chapter 13)', () => {
    for (const a of activities('sc-1214-c13')) {
      expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/kettle|stove|candle|flame|boiling|burner|heat the/i);
      expect(a.safety, a.id).toMatch(/heat|hot/i);
    }
    expect(has('sc-1214-c13', /demonstration|video/i)).toBeGreaterThanOrEqual(2);
  });

  it('use only cells of 1.5 to 9 volts, never the mains, and keep magnets from young children and phones (science 15-17 chapter 13)', () => {
    for (const a of activities('sc-1517-c13')) {
      expect(a.safety, a.id).toMatch(/mains/i);
      expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/socket|plug in|charger|mains (lead|power)/i);
    }
    expect(has('sc-1517-c13', /phones?/i)).toBeGreaterThanOrEqual(1);
  });

  it('work for any country and rank no flag or people (history 6-8 chapter 13)', () => {
    const c = chapter('hi-68-c13') as { country?: boolean };
    expect(c.country).toBe(true);
    for (const s of all(chapter('hi-68-c13'))) expect(s).not.toMatch(/(best|worst|ugliest|nicest) (flag|country|people)/i);
    expect(has('hi-68-c13', /never (better|call another country|to make fun)/i)).toBeGreaterThanOrEqual(1);
  });

  it('show no picture of the Prophet and give each faith in its followers’ terms (history 9-11 chapter 13)', () => {
    expect(has('hi-911-c13', /Muslims believe/i)).toBeGreaterThanOrEqual(1);
    for (const a of activities('hi-911-c13')) expect(all(a).join(' '), a.id).not.toMatch(/draw (the )?Prophet|picture of the Prophet/i);
    for (const y of ['622', '762']) expect(has('hi-911-c13', new RegExp(y)), y).toBeGreaterThanOrEqual(1);
  });

  it('let no child touch litter and judge no family (geography 6-8 chapter 13)', () => {
    expect(has('ge-68-c13', /gloves|litter picker/i)).toBeGreaterThanOrEqual(1);
    for (const s of all(chapter('ge-68-c13'))) expect(s).not.toMatch(/messy family|lazy|dirty family/i);
    for (const s of tutorSteps('ge-68-c13')) expect(s).not.toMatch(/pick up (the )?litter with (your|bare) hands/i);
  });

  it('use no mains in any activity and date the energy mix (geography 9-11 chapter 13)', () => {
    for (const a of activities('ge-911-c13')) expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/socket|plug|charger|mains (lead|power)/i);
    expect(has('ge-911-c13', /Ember|IEA/)).toBeGreaterThanOrEqual(1);
  });
});

describe('round 36: an English slip found by a translator (D-233)', () => {
  it('name the right slip for 30,000 J in the kinetic energy test of science 15-17 chapter 12', () => {
    const s = readFileSync(join(root, 'content/course/science-15-17.json'), 'utf8');
    expect(s).not.toContain('forgetting to square the speed gives 30,000 J');
    expect(s).toContain('forgetting both the half and the square gives 30,000 J');
  });
});

describe('round 36: lesson 3 of history 15-17 chapter 12 teaches multilateral before lesson 4 asks it (D-233)', () => {
  it('define the word on the last page of lesson 3', () => {
    const s = readFileSync(join(root, 'content/course/history-15-17.json'), 'utf8');
    expect(s).toContain('Bodies in which many countries decide together, such as the UN and the WTO, are called multilateral.');
  });
});

describe('round 36: one Gujarati word for renewable (D-234)', () => {
  it('write renewable પુનઃપ્રાપ્ય, never નવીનીકરણીય, in every Gujarati file of the class book', () => {
    let seen = 0;
    for (const [p, s] of courseStrings('gu')) {
      expect(s, p).not.toMatch(/નવીનીકરણીય/u);
      if (/પુનઃપ્રાપ્ય/u.test(s)) seen++;
    }
    expect(seen).toBeGreaterThan(50);
  });
});
