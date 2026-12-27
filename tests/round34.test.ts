/**
 * Round 34: the round 33 follow-ups (D-217), twelve English chapters and their contents in Hindi and Gujarati,
 * and chapter 11 of history and geography 6-17 and chapter 10 of maths and science 12-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';
import { translateBook, type CourseBookText } from '../src/i18n/course-text';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
const SUBJ: Record<string, string> = { ma: 'mathematics', sc: 'science', hi: 'history', ge: 'geography' };
const BAND: Record<string, string> = { '35': '3-5', '68': '6-8', '911': '9-11', '1214': '12-14', '1517': '15-17' };
const keyOf = (id: string) => {
  const [s, b] = id.split('-');
  return `${SUBJ[s]}-${BAND[b]}`;
};
const books = new Map(
  readdirSync(join(root, 'content', 'course'))
    .filter((f) => f.endsWith('.json') && !f.startsWith('syllabus'))
    .map((f) => [f.replace(/\.json$/, ''), read<CourseBook>(`content/course/${f}`)]),
);
type Tr = { chapters: Record<string, unknown> };
const text = (lang: string, key: string) => read<Tr>(`content/i18n/course/${lang}-${key}.json`);
/** English and translated strings at the same place of two objects of the same shape. */
const pairs = (en: unknown, tr: unknown, out: [string, string][] = []): [string, string][] => {
  if (typeof en === 'string' && typeof tr === 'string') out.push([en, tr]);
  else if (en && tr && typeof en === 'object' && typeof tr === 'object')
    for (const k of Object.keys(tr as object)) pairs((en as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], out);
  return out;
};
/** Every English/translated pair of the class book in one language. */
const allPairs = (lang: 'hi' | 'gu') => {
  const out: { id: string; en: string; tr: string }[] = [];
  for (const [key, book] of books) {
    const tr = text(lang, key).chapters;
    for (const c of book.chapters) if (tr[c.id]) for (const [en, t] of pairs(c, tr[c.id])) out.push({ id: c.id, en, tr: t });
  }
  return out;
};
type Q = { question: string; explain: string };
type L = { pages: { text: string }[]; tutor: { prepare: string } };
const chapterText = (lang: string, id: string) =>
  text(lang, keyOf(id)).chapters[id] as { lessons: L[]; test: Q[] };

describe('round 34: follow-ups of round 33 (D-217)', () => {
  it('write a million without a digit as एक मिलियन / એક મિલિયન, never दस लाख / દસ લાખ (the lakh lesson of maths 9-11 aside)', () => {
    let seen = 0;
    for (const lang of ['hi', 'gu'] as const)
      for (const { id, en, tr } of allPairs(lang)) {
        if (!/\bmillion\b/i.test(en) || /lakh|crore/i.test(en)) continue;
        seen++;
        expect(tr, `${lang} ${id}: ${en}`).not.toMatch(/दस लाख|દસ લાખ/u);
      }
    expect(seen).toBeGreaterThan(100);
    expect(JSON.stringify(text('hi', 'history-12-14').chapters['hi-1214-c04'])).toMatch(/एक मिलियन से भी कम मंगोल/);
  });

  it('write Juma as जुमा in Hindi, and keep जोमो for Jomo Kenyatta', () => {
    let juma = 0;
    for (const { id, en, tr } of allPairs('hi')) {
      if (/\bJuma\b/.test(en)) {
        juma++;
        expect(tr, `${id}: ${en}`).toMatch(/जुमा/);
        expect(tr, `${id}: ${en}`).not.toMatch(/जोमो/);
      }
      if (/\bJomo\b/.test(en)) expect(tr, `${id}: ${en}`).toMatch(/जोमो/);
    }
    expect(juma).toBeGreaterThanOrEqual(8);
  });

  it('ask what an asylum seeker is with the English word in geography 15-17 chapter 8, glossed once on the page (D-206)', () => {
    for (const lang of ['hi', 'gu']) {
      const c = chapterText(lang, 'ge-1517-c08');
      expect(c.test[9].question, lang).toMatch(/asylum seeker/);
      expect(c.test[9].question, lang).not.toMatch(/शरण चाहने वाला कौन|આશ્રય માગનાર કોણ/u);
      expect(c.lessons[4].pages[1].text, lang).toMatch(/\((अंग्रेज़ी में|અંગ્રેજીમાં) asylum seeker\)/u);
    }
  });

  it('let either of you stop at any time to talk in the geography 15-17 chapter 10 tutor note, in all three languages', () => {
    const en = books.get('geography-15-17')!.chapters.find((c) => c.id === 'ge-1517-c10')!.lessons![1].tutor.prepare;
    expect(en).toMatch(/either of you can stop at any time to talk about it/);
    expect(en).not.toMatch(/if the student wants to talk about it/);
    expect(chapterText('hi', 'ge-1517-c10').lessons[1].tutor.prepare).toMatch(/किसी भी समय रुककर इस बारे में बात कर सकता है/);
    expect(chapterText('gu', 'ge-1517-c10').lessons[1].tutor.prepare).toMatch(/ગમે ત્યારે અટકીને તે વિશે વાત કરી શકે/);
  });

  it('call the adult कोई बड़ा in the Hindi science books, never बड़ा व्यक्ति (D-211)', () => {
    for (const key of books.keys())
      if (key.startsWith('science-')) expect(JSON.stringify(text('hi', key)), key).not.toMatch(/बड़ा व्यक्ति|बड़े व्यक्ति/);
  });
});

const chapter = (id: string) => books.get(keyOf(id))!.chapters.find((c) => c.id === id)!;
const strings = (o: unknown, out: string[] = []): string[] => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out);
  return out;
};
const has = (id: string, re: RegExp) => strings(chapter(id)).filter((s) => re.test(s)).length;
const activities = (id: string) => chapter(id).lessons!.flatMap((l) => (l.activity ? [{ id: l.id, ...l.activity }] : []));
/** Every option that is not the right one, in every question of a chapter. */
const wrongOptions = (id: string) => {
  const c = chapter(id);
  const out = new Set<string>();
  for (const q of [...c.test!, ...c.lessons!.flatMap((l) => [...l.practice, ...l.together, ...(l.warmUp ? [l.warmUp] : []), ...l.pages.flatMap((p) => (p.check ? [p.check] : []))])])
    q.options.forEach((o, i) => i !== q.answer && out.add(o));
  return out;
};

/** The chapters written in English in round 34: chapter 11 of maths and science 6-17, chapter 12 of history and geography 6-11. */
const R34_ENGLISH = [
  'ma-68-c11', 'ma-911-c11', 'ma-1214-c11', 'ma-1517-c11',
  'sc-68-c11', 'sc-911-c11', 'sc-1214-c11', 'sc-1517-c11',
  'hi-68-c12', 'hi-911-c12', 'ge-68-c12', 'ge-911-c12',
];

describe('round 34: twelve English chapters (D-218, D-219)', () => {
  it('are written, their plan is their lesson titles, and each has a chapter test', () => {
    expect(R34_ENGLISH).toHaveLength(12);
    for (const id of R34_ENGLISH) {
      const c = chapter(id);
      expect(c.lessons?.length, id).toBeGreaterThanOrEqual(4);
      expect(c.lessons!.map((l) => l.title), id).toEqual(c.plan);
      expect(c.test!.length, id).toBeGreaterThanOrEqual(8);
      for (const w of c.words) expect(w.meaning.trim(), `${id} ${w.word}`).not.toBe('');
    }
  });

  it('have their contents in Hindi and Gujarati, every key word with its meaning', () => {
    for (const lang of ['hi', 'gu'])
      for (const id of R34_ENGLISH) {
        const c = chapter(id);
        const t = text(lang, keyOf(id)).chapters[id] as { title?: string; plan?: string[]; learn?: string[]; words?: { word: string; meaning: string }[] };
        expect(t?.title, `${lang} ${id}`).toBeTruthy();
        expect(t.plan?.length, `${lang} ${id}`).toBe(c.plan!.length);
        expect(t.learn?.length, `${lang} ${id}`).toBe(c.learn.length);
        expect(t.words?.length, `${lang} ${id}`).toBe(c.words.length);
        for (const w of t.words!) expect(w.meaning?.trim(), `${lang} ${id} ${w.word}`).toBeTruthy();
      }
  });

  it('keep health out: no hearing loss, body temperature, symptom, medicine, diet or illness in any new chapter', () => {
    for (const id of R34_ENGLISH)
      expect(JSON.stringify(chapter(id)), id).not.toMatch(/symptom|vaccin|medicine|\bcure\b|antacid|indigestion|nutrition|puberty|\bdiet\b|illness|hearing loss|deaf|body temperature|fever|poisoning/i);
  });

  it('never garble a text through a wrong encoding (round 34: one draft had Ã‡atalhÃ¶yÃ¼k)', () => {
    for (const f of readdirSync(join(root, 'content', 'course')).filter((x) => x.endsWith('.json')))
      expect(readFileSync(join(root, 'content', 'course', f), 'utf8'), f).not.toMatch(/Ã|Â|â€/);
    for (const f of readdirSync(join(root, 'content', 'i18n', 'course')).filter((x) => x.endsWith('.json')))
      expect(readFileSync(join(root, 'content', 'i18n', 'course', f), 'utf8'), f).not.toMatch(/Ã|Â|â€|à¤|àª/);
  });

  it('measure with a digital or spirit thermometer, never mercury, and no hot water for the child (maths 6-8 chapter 11)', () => {
    for (const s of strings(chapter('ma-68-c11'))) if (/mercury/i.test(s)) expect(s).toMatch(/never|not|no /i);
    expect(has('ma-68-c11', /digital/i)).toBeGreaterThanOrEqual(3);
    for (const a of activities('ma-68-c11')) if (/thermometer|water/i.test([...a.steps, ...a.materials].join(' '))) expect(a.safety, a.id).toMatch(/cold|no hot water|never hot/i);
  });

  it('let only the adult, or the student with the adult watching, use the compass point (maths 12-14 chapter 11)', () => {
    for (const a of activities('ma-1214-c11'))
      if (/compass/i.test([...a.steps, ...a.materials].join(' '))) {
        expect(a.safety, a.id).toMatch(/only the adult uses it, or the student uses it with the adult watching/);
        expect(a.safety, a.id).toMatch(/puts? them away|put away|away after/i);
      }
    expect(has('ma-1214-c11', /English letter/i)).toBeGreaterThanOrEqual(1);
  });

  it('use many calculators in degree mode for the sine and cosine rules, and never climb or look at the Sun (maths 15-17 chapter 11)', () => {
    expect(has('ma-1517-c11', /many calculators/i)).toBeGreaterThanOrEqual(1);
    expect(has('ma-1517-c11', /DEG/)).toBeGreaterThanOrEqual(1);
    expect(has('ma-1517-c11', /sine rule/i)).toBeGreaterThanOrEqual(10);
    expect(has('ma-1517-c11', /cosine rule/i)).toBeGreaterThanOrEqual(10);
    for (const a of activities('ma-1517-c11')) expect([...a.steps, ...a.materials].join(' '), a.id).not.toMatch(/climb|\bSun\b|outdoors/i);
  });

  it('put nothing in or near an ear and keep every sound at a comfortable volume (science 6-8 chapter 11)', () => {
    for (const a of activities('sc-68-c11')) {
      expect(a.safety, a.id).toBeTruthy();
      if (/ear|sound|tap|pluck|cup/i.test(a.steps.join(' '))) expect(a.safety, a.id).toMatch(/ear|volume|gently|face/i);
    }
    expect(has('sc-68-c11', /comfortable/i)).toBeGreaterThanOrEqual(3);
    for (const s of strings(chapter('sc-68-c11'))) expect(s).not.toMatch(/earbud|cotton bud|put (it|the \w+) in(to)? (your|the) ear/i);
  });

  it('work at table height with the adult, never climbing or lifting anything heavy (science 9-11 chapter 11)', () => {
    for (const a of activities('sc-911-c11')) {
      expect(a.safety, a.id).toMatch(/table height with the adult/);
      expect(a.safety, a.id).toMatch(/never climb/);
      expect(a.safety, a.id).toMatch(/never lift anything heavy/);
    }
    for (const s of strings(chapter('sc-911-c11'))) expect(s).not.toMatch(/swimming pool|\bpool\b/i);
  });

  it('never taste, let the adult make the red cabbage indicator, and never test strong cleaners (science 12-14 chapter 11)', () => {
    for (const a of activities('sc-1214-c11')) {
      expect(a.safety, a.id).toMatch(/^In science we never taste anything/);
      for (const m of a.materials) expect(m, a.id).not.toMatch(/bleach|oven cleaner|drain cleaner|toilet cleaner|hydrochloric|sulfuric|sodium hydroxide/i);
      if (/chop|hot water/i.test([...a.steps, ...a.materials].join(' '))) expect(a.safety, a.id).toMatch(/Only the adult chops the cabbage/);
    }
    expect(JSON.stringify(chapter('sc-1214-c11'))).not.toMatch(/bleach|oven cleaner|drain cleaner|toilet cleaner/i);
    expect(has('sc-1214-c11', /demonstration/i)).toBeGreaterThanOrEqual(3);
  });

  it('light no flame and heat nothing, with dated and sourced climate figures (science 15-17 chapter 11)', () => {
    for (const a of activities('sc-1517-c11')) {
      expect(a.safety, a.id).toMatch(/In science we never taste anything/);
      for (const s of [...a.steps, ...a.materials]) expect(s, a.id).not.toMatch(/candle|\bmatch(es)?\b|stove|burner|lighter|kettle|\bheat (it|the)/i);
    }
    for (const src of [/NOAA/, /IPCC/, /WMO/]) expect(has('sc-1517-c11', src), String(src)).toBeGreaterThanOrEqual(2);
    expect(has('sc-1517-c11', /demonstration|video/i)).toBeGreaterThanOrEqual(5);
  });

  it('date the first villages as estimates and use no blade, sharp stone or sickle (history 6-8 chapter 12)', () => {
    expect(has('hi-68-c12', /radiocarbon/i)).toBeGreaterThanOrEqual(3);
    expect(has('hi-68-c12', /\babout [0-9,.]+ years/i)).toBeGreaterThanOrEqual(20);
    expect(JSON.stringify(chapter('hi-68-c12'))).not.toMatch(/primitive|savage/i);
    for (const a of activities('hi-68-c12')) for (const m of a.materials) expect(m, a.id).not.toMatch(/sickle|flint|blade|knife|sharp stone/i);
  });

  it('describe the kingdoms of Africa with respect, dated as about, and the Benin Bronzes plainly (history 9-11 chapter 12)', () => {
    expect(JSON.stringify(chapter('hi-911-c12'))).not.toMatch(/primitive|savage|\btribes?\b|dark continent/i);
    for (const k of [/Kush/, /Aksum/, /Mali/, /Great Zimbabwe/, /Benin/]) expect(has('hi-911-c12', k), String(k)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c12', /1897/)).toBeGreaterThanOrEqual(3);
    expect(has('hi-911-c12', /British Museum/)).toBeGreaterThanOrEqual(2);
    expect(has('hi-911-c12', /202[12]/)).toBeGreaterThanOrEqual(3);
  });

  it('judge no home, job, family or place, and go out only with the grown-up holding hands near roads (geography 6-11 chapter 12)', () => {
    for (const id of ['ge-68-c12', 'ge-911-c12']) {
      const wrong = wrongOptions(id);
      for (const s of strings(chapter(id)))
        if (/\b(better|worse|poor|backward|primitive|slum)\b/i.test(s) && !wrong.has(s) && !/rich farmland|better kept/i.test(s))
          expect(s, id).toMatch(/\bnot\b|never|neither|judge|fairly|says:|different|: say /i);
      for (const a of activities(id)) if (/outside|shop|market|walk to/i.test([...a.steps, a.safety ?? ''].join(' '))) expect(a.safety, a.id).toMatch(/only with your grown-up, holding hands near roads/);
    }
  });
});

describe('round 34: chapter 11 of history and geography 6-17 and chapter 10 of maths and science 12-17 in Hindi and Gujarati (D-220, D-221)', () => {
  const R34_TR = [
    'hi-68-c11', 'hi-911-c11', 'hi-1214-c11', 'hi-1517-c11',
    'ge-68-c11', 'ge-911-c11', 'ge-1214-c11', 'ge-1517-c11',
    'ma-1214-c10', 'ma-1517-c10', 'sc-1214-c10', 'sc-1517-c10',
  ];
  const fullIn = (lang: string, id: string) =>
    translateBook(books.get(keyOf(id))!, read<CourseBookText>(`content/i18n/course/${lang}-${keyOf(id)}.json`)).full.has(id);
  it('reads in full in both languages', () => {
    for (const lang of ['hi', 'gu'] as const) for (const id of R34_TR) expect(fullIn(lang, id), `${lang} ${id}`).toBe(true);
  });
  it('writes titration and solution the way each science book already does', () => {
    const c1517 = JSON.stringify(text('hi', 'science-15-17').chapters['sc-1517-c10']);
    expect(c1517).toMatch(/अनुमापन/);
    expect(c1517).not.toMatch(/घोल(?![\u093e-\u094c])/u); // the noun; घोला, घोलो are the verb dissolve
    expect(JSON.stringify(text('hi', 'science-12-14').chapters['sc-1214-c10'])).not.toMatch(/विलयन/);
  });
});
