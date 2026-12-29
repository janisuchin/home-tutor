/**
 * Round 40: the round 39 leftovers (D-246), the last five English chapters (chapter 16 of history 9-11 and 12-14 and
 * of geography 9-17) with their contents in Hindi and Gujarati, and chapter 16 of maths and science 9-17 and
 * chapter 15 of history and geography 9-17 in Hindi and Gujarati.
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
const trChapter = (lang: string, id: string) => read<Tr>(`content/i18n/course/${lang}-${keyOf(id)}.json`).chapters[id];
const texts = (o: unknown): string[] => {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v as object)) walk(x);
  };
  walk(o);
  return out;
};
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

describe('round 40: the round 39 leftovers (D-246)', () => {
  it('write the Gujarati table column સ્તંભ (house glossary) in the data chapters of maths 9-11 and 12-14 (chapters 15 and 16)', () => {
    const gu = pairsByChapter('gu');
    for (const id of ['ma-911-c15', 'ma-1214-c15', 'ma-911-c16', 'ma-1214-c16'])
      for (const [e, t] of gu[id] ?? []) if (/\bcolumns?\b/i.test(e)) expect(t, `${id}: ${e}`).not.toMatch(/કૉલમ|કોલમ/);
  });
  it('gloss a Hindi dominion one way and give Mustafa Kemal one verb form', () => {
    for (const k of ['history-12-14', 'history-15-17'])
      expect(JSON.stringify(read<Tr>(`content/i18n/course/hi-${k}.json`).chapters)).not.toMatch(/डोमिनियन \(स्वशासित/);
    for (const t of texts(trChapter('hi', 'hi-1214-c14'))) expect(t).not.toMatch(/मुस्तफ़ा कमाल[^।]*(?:था|जिसने)[,। ]/);
  });
  it('write overlap ओवरलैप all through the Hindi maths 12-14 chapter 15', () => {
    for (const t of texts(trChapter('hi', 'ma-1214-c15'))) expect(t).not.toMatch(/एक-दूसरे पर चढ़/);
  });
  it('write Gujarati Ulugh Beg ઉલૂગ બેગ and the galaxy key word તારાવિશ્વ (the Milky Way stays આકાશગંગા)', () => {
    for (const k of bookKeys()) expect(readFileSync(join(root, `content/i18n/course/gu-${k}.json`), 'utf8')).not.toMatch(/ઉલુગ/);
    for (const f of ['content/i18n/lessons/gu-science-1517.json', 'content/i18n/practice/gu-science-1517.json', 'content/i18n/careers/gu-careers.json'])
      expect(readFileSync(join(root, f), 'utf8'), f).not.toMatch(/આકાશગંગાઓ|દૂરની આકાશગંગા/);
  });
  it('write the institutions of the Gujarati history 12-14 chapter 14 by their names, as the Hindi does', () => {
    const s = JSON.stringify(trChapter('gu', 'hi-1214-c14'));
    expect(s).not.toMatch(/શાહી યુદ્ધ સંગ્રહાલય|કબર પંચ|ટપાલ સંગ્રહાલય|લશ્કરી સંગ્રહાલય/);
    expect(s).toMatch(/ઇમ્પીરિયલ વૉર મ્યુઝિયમ્સ/);
  });
  it('ask what census, urbanisation, counter-urbanisation and relief mean with the English word (D-206)', () => {
    const asks = /^What (?:is|does) (?:an? )?(census|counter-urbanisation|urbanisation|relief)\b(?: mean)?/i;
    for (const lang of ['hi', 'gu'])
      for (const [id, pairs] of Object.entries(pairsByChapter(lang)))
        for (const [e, t] of pairs) {
          const m = e.match(asks);
          if (m && /\?$/.test(e)) expect(t, `${lang} ${id}: ${e}`).toContain(m[1].toLowerCase());
        }
  });
});

const chapter = (id: string) => read<CourseBook>(`content/course/${keyOf(id)}.json`).chapters.find((c) => c.id === id)!;
/** The last five chapters written in English, in round 40: chapter 16 of history 9-14 and of geography 9-17. */
const R40_ENGLISH = ['hi-911-c16', 'hi-1214-c16', 'ge-911-c16', 'ge-1214-c16', 'ge-1517-c16'];
const has = (id: string, re: RegExp) => texts(chapter(id)).filter((s) => re.test(s)).length;
type Act = { steps: string[]; materials: string[]; safety: string };
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...(l.activity as Act) }] : []));
const SUN_LINE = /[Nn]ever look at the Sun, not even through dark glasses, sunglasses, binoculars, a telescope, a camera or a phone, and never through a lens or in a mirror/;

describe('round 40: the last five English chapters (D-248)', () => {
  it('complete the English class book: every chapter of all 20 books is written', () => {
    let n = 0;
    for (const k of bookKeys())
      for (const c of read<CourseBook>(`content/course/${k}.json`).chapters) {
        n++;
        expect(c.lessons?.length, c.id).toBeGreaterThan(0);
      }
    expect(n).toBe(280);
  });
  it('are written, their plan is their lesson titles, each has a chapter test and every key word a meaning', () => {
    for (const id of R40_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons!.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });
  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R40_ENGLISH) {
        const c = chapter(id);
        const t = trChapter(lang, id) as { plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
    expect(JSON.stringify(trChapter('hi', 'hi-1214-c16'))).not.toMatch(/पहले लोगों/);
  });
  it('keep health out', () => {
    for (const id of R40_ENGLISH)
      for (const s of texts(chapter(id)))
        if (!/\b(Do not|do not|Avoid|avoid|never|Never|no)\b/.test(s))
          expect(s, id).not.toMatch(/symptom|vaccin|\bcure\b|nutrition|puberty|\bdiet\b|illness|disease|cancer|medicine|body temperature|fever|pandemic/i);
  });
  it('work for any country, rank no one and name no living ruler (history 9-14 chapter 16, the Your country chapters)', () => {
    for (const id of ['hi-911-c16', 'hi-1214-c16']) {
      expect((chapter(id) as { country?: boolean }).country, id).toBe(true);
      expect(has(id, /stop at any time|can stop/i), id).toBeGreaterThanOrEqual(1);
      expect(has(id, /Qasimi|Ruler of Sharjah/), id).toBe(0);
      expect(has(id, /\b(is|are) (a )?backward\b|third world|(best|greatest|worst) (country|nation|people) in the world/i), id).toBe(0);
    }
    // the greatest appears only to be mended, never as the book's own claim
    expect(has('hi-911-c16', /never rank people/i)).toBeGreaterThanOrEqual(1);
    expect(has('hi-911-c16', /1869/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-1214-c16', /1600/)).toBeGreaterThanOrEqual(1);
    expect(has('hi-1214-c16', /1971/)).toBeGreaterThanOrEqual(1);
  });
  it('keep fieldwork near home with the grown-up, never near water, roads, rail or edges, asking people only with permission (geography 9-17 chapter 16)', () => {
    for (const id of ['ge-911-c16', 'ge-1214-c16', 'ge-1517-c16']) {
      expect(has(id, /grown-up/i), id).toBeGreaterThanOrEqual(10);
      expect(has(id, /permission|consent/i), id).toBeGreaterThanOrEqual(2);
      for (const a of activities(id)) {
        expect(a.safety.trim(), a.id).not.toBe('');
        expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/\b(wade|paddle|stand in|step into|walk into) (the |a )?(river|stream|water|sea)\b|\bon the road\b|railway line|cliff edge/i);
      }
    }
    expect(has('ge-1517-c16', /no river or other water is ever visited/i)).toBeGreaterThanOrEqual(1);
    expect(has('ge-911-c16', /photos? of places/i)).toBeGreaterThanOrEqual(1);
  });
  it('give the whole Sun line on the outdoor walk, the window sky-watch and the clinometer slope (geography 9-11 and 15-17 chapter 16)', () => {
    for (const lid of ['ge-911-c16-l2', 'ge-911-c16-l3', 'ge-1517-c16-l2']) {
      const a = activities(lid.slice(0, -3)).find((x) => x.id === lid)!;
      expect(a.safety, lid).toMatch(SUN_LINE);
    }
  });
  it('work Spearman’s rank with made-up data and keep the published critical values (geography 15-17 chapter 16)', () => {
    expect(has('ge-1517-c16', /Spearman/)).toBeGreaterThanOrEqual(5);
    expect(has('ge-1517-c16', /0\.83|0\.89/)).toBeGreaterThanOrEqual(1);
    expect(has('ge-1517-c16', /made-up/i)).toBeGreaterThanOrEqual(3);
  });
});
