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
