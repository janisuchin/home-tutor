/** Round 60: the tutor guides for ages 15 to 17 read beside the English, and demonstrations that work (D-299). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8');
const files = (book: string) => [`content/course/${book}.json`, `content/i18n/course/hi-${book}.json`, `content/i18n/course/gu-${book}.json`];
type Guide = { tutor: { steps: string[]; ifStuck: string; prepare: string } };
const lesson = (lang: 'en' | 'hi' | 'gu', book: string, id: string): Guide => {
  const [, chapter, n] = /^(.*)-l(\d+)$/.exec(id) as RegExpExecArray;
  const chapters = JSON.parse(text(files(book)[['en', 'hi', 'gu'].indexOf(lang)])).chapters;
  return (lang === 'en' ? chapters.find((c: { id: string }) => c.id === chapter) : chapters[chapter]).lessons[Number(n) - 1];
};
const lines = (v: unknown, path = ''): [string, string][] => (typeof v === 'string' ? [[path, v]] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => lines(x, `${path}.${k}`)) : []);
const median = (v: number[]) => v[(v.length - 1) / 2];

describe('the guides for ages 15 to 17 (D-299)', () => {
  it('nobody is told not to test a smoke alarm: an adult tests it with its button', () => {
    const [en, hi, gu] = files('science-15-17').map(text);
    expect(en).not.toMatch(/(take|takes) apart(,)? or tests? a smoke alarm/);
    expect(en.match(/test button/g)?.length).toBeGreaterThanOrEqual(5);
    expect(hi.match(/टेस्ट बटन/g)?.length).toBeGreaterThanOrEqual(5);
    expect(gu.match(/ટેસ્ટ બટન/g)?.length).toBeGreaterThanOrEqual(5);
  });
  it('the bus journeys: the change the guide asks for moves the range and leaves the IQR', () => {
    const iqr = (v: number[]) => median(v.slice(6)) - median(v.slice(0, 5));
    const range = (v: number[]) => v[v.length - 1] - v[0];
    const before = [18, 22, 25, 25, 27, 30, 31, 33, 36, 40, 52];
    const after = [...before.slice(0, 10), 41];
    expect([iqr(before), iqr(after)]).toEqual([11, 11]);
    expect([range(before), range(after)]).toEqual([34, 23]);
    for (const lang of ['en', 'hi', 'gu'] as const) expect(lesson(lang, 'mathematics-15-17', 'ma-1517-c14-l3').tutor.steps[3]).toMatch(/52[^]*41/);
  });
  it('the table for Mr has the column that is added up', () => {
    expect(lesson('en', 'science-15-17', 'sc-1517-c09-l2').tutor.ifStuck).toContain('Ar × number');
    expect(lesson('hi', 'science-15-17', 'sc-1517-c09-l2').tutor.ifStuck).toContain('Ar × संख्या');
    expect(lesson('gu', 'science-15-17', 'sc-1517-c09-l2').tutor.ifStuck).toContain('Ar × સંખ્યા');
  });
  it('an animal that lives in the wild is in nature in Hindi, not in the jungle: the oryx lives in the desert', () => {
    const books = readdirSync(join(root, 'content/course')).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
    const bad: string[] = [];
    let n = 0;
    for (const b of books) {
      const tr = JSON.parse(text(files(b)[1])).chapters;
      for (const c of JSON.parse(text(files(b)[0])).chapters as { id: string; lessons: unknown[] }[]) c.lessons.forEach((l, i) => {
        const hi = new Map(lines(tr[c.id].lessons[i]));
        for (const [p, s] of lines(l)) if (/\b(in|into|to|from) the wild\b/.test(s) && hi.has(p)) {
          n += 1;
          if (/जंगल (में|से) (विलुप्त|एक भी|लौटा|छोड़|रह|कभी|ख़त्म|खुले|वे )/.test(hi.get(p) as string)) bad.push(`${c.id} ${i + 1} ${p}`);
        }
      });
    }
    expect(n).toBeGreaterThan(15);
    expect(bad).toEqual([]);
  });
});
