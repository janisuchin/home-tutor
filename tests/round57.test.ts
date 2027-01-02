/** Round 57: the Hindi and Gujarati tutor guides name the parts of a lesson as the screen does (D-296). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const read = (p: string) => JSON.parse(readFileSync(join(root, p), 'utf8'));
type Lesson = { id: string; warmUp?: unknown; pages: unknown[]; examples: unknown[]; tutor: Record<string, unknown> };
const books = readdirSync(join(root, 'content/course')).filter((f) => f.endsWith('.json'));

/** Every text of the guide with the path to it, so that the same line can be found in a translation. */
function lines(v: unknown, path: string[] = []): [string, string][] {
  if (typeof v === 'string') return [[path.join('.'), v]];
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => lines(x, [...path, k]));
  return [];
}

const guides = books.flatMap((f) => {
  const chapters = read(`content/course/${f}`).chapters as { id: string; lessons: Lesson[] }[];
  const tr = { hi: read(`content/i18n/course/hi-${f}`).chapters, gu: read(`content/i18n/course/gu-${f}`).chapters };
  return chapters.flatMap((c) => c.lessons.map((l, i) => ({ l, en: lines(l.tutor), hi: new Map(lines(tr.hi[c.id].lessons[i].tutor)), gu: new Map(lines(tr.gu[c.id].lessons[i].tutor)) })));
});

describe('the guide and the screen use the same names (D-296)', () => {
  for (const lang of ['hi', 'gu'] as const) {
    it(`${lang}: Why it matters has the name on the screen`, () => {
      const label = read(`src/i18n/locales/${lang}.json`)['course.whyMatters'] as string;
      let n = 0;
      const bad: string[] = [];
      for (const g of guides) for (const [p, s] of g.en) if (s.includes('Why it matters')) {
        n += 1;
        if (!g[lang].get(p)?.includes(label)) bad.push(`${g.l.id} ${p}: ${g[lang].get(p)}`);
      }
      expect(n).toBeGreaterThan(600);
      expect(bad).toEqual([]);
    });
    it(`${lang}: the warm-up question has one name, built on the word on the screen`, () => {
      const word = (read(`src/i18n/locales/${lang}.json`)['course.warmUp'] as string).split(':')[0];
      const name = lang === 'hi' ? /शुरुआत वाल[ाे] सवाल/ : /શરૂઆતન[ાો] પ્રશ્ન/;
      const bad: string[] = [];
      for (const g of guides) for (const [p, s] of g.en) if (s.includes('warm-up question') && !name.test(g[lang].get(p) ?? '')) bad.push(`${g.l.id} ${p}: ${g[lang].get(p)}`);
      expect(name.source.startsWith(word)).toBe(true);
      expect(bad).toEqual([]);
    });
  }
  it('a guide never sends the adult to a page, an example or a warm-up the lesson does not have', () => {
    const bad: string[] = [];
    for (const { l, en } of guides) for (const [p, s] of en) {
      if (s.includes('warm-up question') && !l.warmUp) bad.push(`${l.id} ${p}: no warm-up`);
      for (const m of s.matchAll(/\bpages? (\d+)(?:(?: and | to )(\d+))?/gi)) for (const d of [m[1], m[2]]) if (d && Number(d) > l.pages.length) bad.push(`${l.id} ${p}: page ${d} of ${l.pages.length}`);
      for (const m of s.matchAll(/(?<!for |counter-)\bexamples? (\d+)\b(?!%)(?:(?: and | to )(\d+))?/gi)) for (const d of [m[1], m[2]]) if (d && Number(d) > l.examples.length) bad.push(`${l.id} ${p}: example ${d} of ${l.examples.length}`);
    }
    expect(bad).toEqual([]);
  });
});
