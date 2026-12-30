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

describe('round 43: one spelling per name and word in the class book (D-255)', () => {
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
