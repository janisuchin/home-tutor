/** Round 55: facts corrected (D-293) and the tutor guides read beside the English (D-294). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const text = (f: string) => readFileSync(join(root, f), 'utf8');
const parsed = new Map<string, unknown>();
/** Each file is parsed once. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (f: string): any => parsed.get(f) ?? (parsed.set(f, JSON.parse(text(f))), parsed.get(f));
const inDir = (d: string, re: RegExp) => readdirSync(join(root, d)).filter((f) => re.test(f)).map((f) => `${d}/${f}`);

function* strings(v: unknown, path = ''): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v];
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'sources') yield* strings(x, path ? `${path}.${k}` : k);
}
const item = (f: string, id: string) => {
  const items = json(f).items;
  return Array.isArray(items) ? items.find((x: { id: string }) => x.id === id) : items[id];
};

describe('facts (D-293)', () => {
  it('in the lemon battery the zinc reacts and the copper is not used up', () => {
    expect(item('content/curriculum/science.json', 'sc-1214-lemon-battery').check[2].explain).toMatch(/zinc .* gives up electrons.*copper is not used up/i);
    expect(item('content/i18n/practice/hi-science-1214.json', 'sc-1214-lemon-battery').check[2].explain).toMatch(/जस्ता.*इलेक्ट्रॉन.*ताँबा ख़र्च नहीं होता/);
    expect(item('content/i18n/practice/gu-science-1214.json', 'sc-1214-lemon-battery').check[2].explain).toMatch(/જસત.*ઇલેક્ટ્રૉન.*તાંબું વપરાઈ જતું નથી/);
  });
  it('the UK has about 69.5 million people (ONS, mid-2025: 69,483,900) and the four nations add up to it', () => {
    const files = ['content/curriculum/geography-gb.json', 'content/i18n/catalog-lessons/hi-geography-gb.json', 'content/i18n/catalog-lessons/gu-geography-gb.json'];
    for (const f of files) {
      const it_ = item(f, 'ge-gb-population-census');
      expect(it_.check[0].options[0], f).toContain('69.5');
      expect(it_.check[0].explain, f).toContain('69.5');
      const nations = (it_.steps[0].match(/\d+(\.\d+)?/g) as string[]).map(Number);
      expect(nations, f).toEqual([59, 5.5, 3, 2]);
      expect(nations.reduce((a, b) => a + b, 0), f).toBe(69.5);
    }
    for (const l of ['hi', 'gu']) expect(JSON.stringify(json(`content/i18n/catalog/${l}-catalog-geography.json`).items['ge-gb-population-census'])).toContain('69.5');
  });
  it('a glossary is never called a dictionary in Gujarati', () => {
    for (const d of ['lessons', 'practice', 'catalog-lessons', 'activities']) for (const f of inDir(`content/i18n/${d}`, /^gu-/)) expect(text(f), f).not.toMatch(/glossary \(શબ્દકોશ|શબ્દકોશ \(glossary/i);
  });
  it('the worldviews lesson words what the followers of every religion believe alike', () => {
    const many: [string, RegExp][] = [
      ['content/areas/philosophy-worldviews.json', /\bmany (Buddhists|Christians|Hindus|Muslims|Jews|Sikhs|humanists)\b/],
      ['content/i18n/activities/hi-activity-philosophy-worldviews.json', /कई (बौद्ध|ईसाई|हिंदू|मुस्लिम|यहूदी|सिख|मानवतावादी)/],
      ['content/i18n/activities/gu-activity-philosophy-worldviews.json', /ઘણા (બૌદ્ધો|ખ્રિસ્તીઓ|હિંદુઓ|મુસ્લિમો|યહૂદીઓ|શીખો|માનવતાવાદીઓ)/],
    ];
    for (const [f, re] of many) for (const s of item(f, 'phil-major-worldviews').steps.slice(0, 7)) expect(s, f).toMatch(re);
  });
  it('no activity uses a dash as punctuation (sums keep their minus, first aid its letters)', () => {
    const files = [...inDir('content/areas', /\.json$/).filter((f) => !/first-aid|core-academics/.test(f)), ...inDir('content/i18n/activities', /\.json$/)];
    const bad: string[] = [];
    for (const f of files) for (const [p, s] of strings(json(f))) if (/[—–]|[\p{L}\p{M}"”.!?)] - \p{L}/u.test(s) && !/[=/]/.test(s)) bad.push(`${f} ${p}: ${s.slice(0, 120)}`);
    expect(bad).toEqual([]);
  });
});

describe('the tutor guide and the lesson screen say the same (D-294)', () => {
  const books = inDir('content/course', /\.json$/);
  const guides = (f: string): [string, string, number][] => {
    const en = json(f).chapters as { id: string; lessons: { id: string; tutor: unknown; pages: unknown[] }[] }[];
    return en.flatMap((c) => c.lessons.flatMap((l) => [...strings(l.tutor)].map(([p, s]): [string, string, number] => [`${l.id} ${p}`, s, l.pages.length])));
  };
  it('every page a guide names is a teaching page of its lesson', () => {
    let seen = 0;
    const bad: string[] = [];
    for (const f of books)
      for (const [where, s, pages] of guides(f))
        for (const m of s.match(/\b[Pp]ages? \d+(?:(?:, | and | to |-)\d+)*/g) ?? [])
          for (const n of m.match(/\d+/g)!.map(Number)) {
            seen++;
            if (n < 1 || n > pages) bad.push(`${where}: ${m} of ${pages}`);
          }
    expect(seen).toBeGreaterThan(4_000);
    expect(bad).toEqual([]);
  });
  it('the screen numbers the teaching pages only', () => {
    const src = text('src/app/learn/[childId]/lesson/[lessonId].tsx');
    expect(src).toContain('title: p.heading, page: i + 1');
    expect(src).toContain("t('course.pageOf', { a: slide.page, b: lesson.pages.length })");
  });
  it('a guide names the part Why it matters as the screen does, never the hook', () => {
    const label = { en: 'Why it matters', hi: 'यह क्यों ज़रूरी है', gu: 'આ કેમ મહત્ત્વનું છે' };
    for (const [l, s] of Object.entries(label)) expect(json(`src/i18n/locales/${l}.json`)['course.whyMatters']).toBe(s);
    const bad: string[] = [];
    for (const f of books) {
      for (const [where, s] of guides(f)) if (/\b(read|do|tell|show:?|from|in) the (\S+ )?hook\b/i.test(s)) bad.push(`${where}: ${s.slice(0, 120)}`);
      const b = f.slice('content/course/'.length);
      if (/हुक (पढ़ें|और पन्ना)/.test(text(`content/i18n/course/hi-${b}`))) bad.push(`hi ${b}`);
      if (/હૂક (વાંચો|અને પાનું)/.test(text(`content/i18n/course/gu-${b}`))) bad.push(`gu ${b}`);
    }
    expect(bad).toEqual([]);
  });
  it('the guides ask for enough cubes, cups and counters, and the grid is white at 1 x 1 only', () => {
    const maths = json('content/course/mathematics-9-11.json').chapters.flatMap((c: { lessons: unknown[] }) => c.lessons) as { id: string; activity: { steps: string[] }; tutor: { prepare: string; steps: string[]; ifStuck: string } }[];
    const l = (id: string) => maths.find((x) => x.id === id)!;
    expect(l('ma-911-c11-l5').tutor.ifStuck).toContain('6, 12, 18');
    expect(l('ma-911-c15-l4').tutor.prepare).toMatch(/four paper cups and about 40 counters/);
    expect(l('ma-911-c02-l3').tutor.steps[4]).toContain('only 1 × 1');
    expect(l('ma-911-c02-l3').activity.steps[1]).toMatch(/^Only 1 × 1 is still white/);
    expect(JSON.stringify(json('content/course/science-9-11.json').chapters.flatMap((c: { lessons: { id: string; activity?: { materials: string[] } }[] }) => c.lessons).find((x: { id: string }) => x.id === 'sc-911-c12-l4').activity.materials)).toContain('a holder for one cell');
  });
});
