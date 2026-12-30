/**
 * Round 42: the round 41 leftovers that a test can settle (D-252: one Gujarati word for about per book, one style of
 * Hindi units per book) and the errors-only recheck of the Hindi and Gujarati class book (D-253).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CourseBook } from '../src/core/content-types';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
const bookKeys = () => readdirSync(join(root, 'content', 'course')).filter((f) => f.endsWith('.json') && !f.startsWith('syllabus')).map((f) => f.replace(/\.json$/, ''));
/** Pairs of [chapter id, English, translation] strings at the same place in one translated book. */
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

/** The one Gujarati word for about (approximately) in each book: the form most of its lines already used (D-252). */
const GU_ABOUT: Record<string, 'આશરે' | 'લગભગ'> = {
  'history-9-11': 'લગભગ',
  'mathematics-9-11': 'લગભગ',
  'science-3-5': 'લગભગ',
};
const guAbout = (k: string) => GU_ABOUT[k] ?? 'આશરે';
/** An English line whose about is an approximation of an amount and which has no almost, nearly or similar word. */
const APPROX = /\b(?:about|approximately|roughly|around|c\.|circa)\s+(?:the\s+)?(?:[\d½¼¾£$€]|a\s|an\s|one\b|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|a third|a quarter|as\b|the same|equal|twice|once|double|three times|how\s+(?:many|much|long|far|old|big|tall|high|wide|deep)\b)/gi;
const OTHER = /\b(almost|nearly|much like|similar|close to|just|practically|virtually|more or less|near|approximate|estimate|rough)\b/i;

describe('round 42: one Gujarati word for about per book (D-252)', () => {
  it('every book has a form, and the two forms are the only ones listed', () => {
    for (const k of Object.keys(GU_ABOUT)) expect(bookKeys()).toContain(k);
    expect(new Set(bookKeys().map(guAbout))).toEqual(new Set(['આશરે', 'લગભગ']));
  });
  it('writes an approximate about with the book’s own word in every Gujarati book', () => {
    for (const k of bookKeys()) {
      const other = guAbout(k) === 'આશરે' ? 'લગભગ' : 'આશરે';
      for (const [id, e, t] of pairs('gu', k)) {
        const n = (e.match(APPROX) ?? []).length;
        const forms = t.split('આશરે').length + t.split('લગભગ').length - 2;
        if (!n || OTHER.test(e) || forms > n) continue;
        expect(t.includes(other), `${k} ${id}: ${e}\n${t}`).toBe(false);
      }
    }
  });
  it('the history 12-14 book no longer splits about between chapters 1-12 and 13-16', () => {
    const late = pairs('gu', 'history-12-14').filter(([id, e]) => /c1[3-6]$/.test(id) && /\babout\s+(?:\d|how (?:many|much|long|far|old)\b)/i.test(e));
    expect(late.length).toBeGreaterThan(50);
    for (const [id, e, t] of late) expect(t, `${id}: ${e}`).toContain('આશરે');
  });
});

/** Hindi units after a digit: [unit, short form, word, English test]. */
const HI_UNITS: [string, string, string, RegExp][] = [
  ['m', 'मी', 'मीटर', /\d\s?m\b(?![/²³])|\bmetres?\b/i],
  ['km', 'किमी', 'किलोमीटर', /\d\s?km\b|kilometres?/i],
  ['cm', 'सेमी', 'सेंटीमीटर', /\d\s?cm\b|centimetres?/i],
  ['mm', 'मिमी', 'मिलीमीटर', /\d\s?mm\b|millimetres?/i],
  ['kg', 'किग्रा', 'किलोग्राम', /\d\s?kg\b|kilograms?/i],
  ['g', 'ग्रा', 'ग्राम', /\d\s?g\b|\bgrams?\b/i],
  ['mL', 'मिली', 'मिलीलीटर', /\d\s?ml\b|millilitres?/i],
  ['L', 'ली', 'लीटर', /\d\s?l\b|\blitres?\b/i],
];
const DEV = '\\u0900-\\u097F';
const shortRe = (a: string) => new RegExp(`\\d\\s?${a}(?![${DEV}/²³])`, 'g');
const wordRe = (w: string) => new RegExp(`\\d\\s?${w}(?![${DEV}/])`, 'g');

describe('round 42: one style of Hindi units per book (D-252)', () => {
  it('writes each unit after a number in one style (short or in words) all through a Hindi book', () => {
    for (const k of bookKeys()) {
      const ps = pairs('hi', k);
      for (const [u, a, w, er] of HI_UNITS) {
        let short = 0;
        let word = 0;
        for (const [, e, t] of ps) {
          if (!er.test(e)) continue;
          short += (t.match(shortRe(a)) ?? []).length;
          word += (t.match(wordRe(w)) ?? []).length;
        }
        expect(Math.min(short, word), `${k} ${u}: ${short} short, ${word} in words`).toBe(0);
      }
    }
  });
  it('spells out the metre in geography 15-17, as chapter 6 does, in the fieldwork chapter too', () => {
    const c16 = pairs('hi', 'geography-15-17').filter(([id, e]) => id === 'ge-1517-c16' && /\d\s?m\b(?![/²³])/.test(e));
    expect(c16.length).toBeGreaterThan(10);
    for (const [, e, t] of c16) expect(t, e).not.toMatch(shortRe('मी'));
  });
});

describe('round 42: errors-only recheck of the class book (D-253)', () => {
  it('never writes the Gujarati real as સાચું (which reads correct) where the English line only says real', () => {
    const SAFE = (e: string) =>
      /\breal\b/i.test(e) && !/\b(correct|right|true|truth|truly|accurate|honest|really|actual|actually|genuine|exact|proper|fair|valid|sure)\b/i.test(e);
    for (const k of bookKeys())
      for (const [id, e, t] of pairs('gu', k)) {
        if (!SAFE(e) || !/સાચ(?:ું|ા|ો|ી|ાં)(?![\u0A80-\u0AFF])/.test(t)) continue;
        // a સાચું beside the real words may render another phrase (makes it true): every real needs its own real word
        const real = (e.match(/\breal\b/gi) ?? []).length;
        const words = (t.match(/વાસ્તવિક|ખરેખર|ખર[ોીુંાે]/g) ?? []).length;
        expect(words, `${k} ${id}: ${e}\n${t}`).toBeGreaterThanOrEqual(real);
      }
  });
  it('gives the adult of a Hindi safety line as कोई बड़ा, never a bare बड़ा at the start of a sentence (D-211)', () => {
    for (const k of bookKeys()) {
      const en = read<CourseBook>(`content/course/${k}.json`);
      const tr = read<{ chapters: Record<string, { lessons?: { activity?: { safety?: string } }[] }> }>(`content/i18n/course/hi-${k}.json`).chapters;
      for (const c of en.chapters)
        (c.lessons ?? []).forEach((l, i) => {
          const t = tr[c.id]?.lessons?.[i]?.activity?.safety;
          if (!l.activity?.safety || !t || !/\b(adult|grown-up)\b/i.test(l.activity.safety)) return;
          expect(t, `${k} ${c.id} lesson ${i + 1}: ${l.activity.safety}`).not.toMatch(/(?:^|[।.;:] )बड़ा (?!मुलायम|ख़ाली|खाली|व्यक्ति)/);
          // only an adult does it: कोई बड़ा ही (the adult with you, तुम्हारे साथ वाला बड़ा, is already one person)
          expect(t.replace(/साथ वाला बड़ा ही/g, ''), `${k} ${c.id} lesson ${i + 1}`).not.toMatch(/(?<!कोई )बड़ा ही/);
        });
    }
  });
  it('asks the barometer with the English word, so the Hindi name does not give the answer away (D-206)', () => {
    const q = pairs('hi', 'geography-12-14').find(([id, e]) => id === 'ge-1214-c06' && e === 'What does a barometer measure?');
    expect(q?.[2]).toContain('barometer');
    expect(q?.[2]).not.toContain('वायुदाब');
  });
  it('asks the Gujarati kitten, joey, anthem and frogspawn and the Hindi wind, meteorologist, democracy, ostracism, cuneiform and decipher with the English word (D-206)', () => {
    const has = (lang: string, k: string, en: string, word: string) =>
      expect(pairs(lang, k).filter(([, e]) => e === en).every(([, , t]) => t.includes(word)), `${lang} ${k}: ${en}`).toBe(true);
    has('gu', 'science-3-5', 'What is a baby kangaroo called?', 'joey');
    has('hi', 'science-3-5', 'What is wind?', 'wind');
    has('gu', 'science-6-8', 'What is frogspawn?', 'frogspawn');
    has('hi', 'geography-9-11', 'What does a meteorologist study?', 'meteorologist');
    has('hi', 'history-9-11', 'What does the word democracy mean?', 'democracy');
    has('hi', 'history-9-11', 'What was ostracism?', 'ऑस्ट्रासिज़्म');
    has('hi', 'history-9-11', "What does 'cuneiform' mean?", 'cuneiform');
    has('hi', 'history-9-11', "What does 'decipher' mean?", 'decipher');
  });
  it('asks the chick down question without a word that only the right option repeats (D-253)', () => {
    const q = (lang: string) => pairs(lang, 'science-6-8').filter(([, e]) => e === 'What is the soft, fluffy covering of a new chick called?').map(([, , t]) => t);
    expect(q('hi').length).toBeGreaterThan(0);
    expect(q('gu').length).toBeGreaterThan(0);
    for (const t of q('hi')) expect(t).not.toContain('रोएँ');
    for (const t of q('gu')) expect(t).not.toContain('નરમ');
  });

  it('keeps a Hindi bar model that is boxes longer as longer than the other bar (से), never just so many boxes long (D-253)', () => {
    const lines = pairs('hi', 'mathematics-9-11').filter(([, e]) => /\d+ boxes longer/.test(e));
    expect(lines.length).toBeGreaterThan(2);
    for (const [id, e, t] of lines) expect(/पट्टी(?![^।,]*से)[^।,]*\d+ ख़ाने लंबी/.test(t), id + ': ' + t).toBe(false);
  });

  it('calls the Hindi dark soil of the mice गहरे रंग की मिट्टी, never गहरी मिट्टी, which reads as deep soil (D-253)', () => {
    const lines = pairs('hi', 'science-9-11').filter(([, e]) => /dark soil/.test(e));
    expect(lines.length).toBeGreaterThan(1);
    for (const [id, , t] of lines) expect(t, id).toContain('गहरे रंग की मिट्टी');
  });

  it('puts the BCE to CE mark of the 3000 BCE to 1000 CE timeline three quarters of the way along, in all three languages (D-253)', () => {
    const en = read<CourseBook>('content/course/history-9-11.json');
    expect(JSON.stringify(en)).toContain('near the BCE to CE mark, three quarters of the way along');
    expect(JSON.stringify(en)).not.toContain('Pompeii close together near the middle');
    expect(JSON.stringify(en)).toContain('Write three cards for 26 January 1788');
    const ans = (lang: string) => pairs(lang, 'history-9-11').filter(([, e]) => e.includes('three quarters of the way along')).map(([, , t]) => t);
    for (const t of ans('hi')) expect(t).toContain('तीन-चौथाई');
    for (const t of ans('gu')) expect(t).toContain('ત્રણ-ચતુર્થાંશ');
    expect(ans('hi').length + ans('gu').length).toBe(2);
  });

  it('calls Hindi mittens gloves without separate fingers, never fingerless gloves (D-253)', () => {
    const bad = pairs('hi', 'geography-6-8').filter(([, e, t]) => /mitten/i.test(e) && t.includes('बिना उँगलियों'));
    expect(bad).toEqual([]);
    expect(pairs('hi', 'geography-6-8').some(([, e, t]) => /mitten/i.test(e) && t.includes('बिना अलग उँगलियों'))).toBe(true);
  });
});

describe('round 42: decade and season words found by the recheck (D-253)', () => {
  it('writes the 2000s on their own as 2000 वाले दशक / 2000વાળા દાયકા, never as a plain decade (D-207, D-212)', () => {
    for (const lang of ['hi', 'gu'])
      for (const k of bookKeys())
        for (const [id, e, t] of pairs(lang, k)) {
          if (!/\b2000s\b/.test(e) || /\b1\d{3}s\b/.test(e)) continue;
          expect(t, `${lang} ${k} ${id}: ${e}`).not.toMatch(lang === 'hi' ? /2000 (?:के|का) दशक/ : /2000(?:ના|નો|ની) દાયક/);
        }
  });
  it('keeps the वाले / વાળા decade form for decades that end in 00 only, in every book (D-207, D-212)', () => {
    const bad: string[] = [];
    for (const k of bookKeys()) for (const lang of ['hi', 'gu']) for (const [id, , t] of pairs(lang, k)) {
      for (const m of t.matchAll(/(\d+) ?(?:वाले दशक|वाला दशक|વાળ[ાોી] દાય)/g)) if (!m[1].endsWith('00')) bad.push(lang + ' ' + k + ' ' + id + ': ' + m[0]);
    }
    expect(bad).toEqual([]);
  });

  it('writes the Hindi dry season सूखी ऋतु, never with the weather word मौसम (D-203)', () => {
    for (const k of bookKeys())
      for (const [id, e, t] of pairs('hi', k))
        if (/\bdry seasons?\b/i.test(e)) expect(t, `${k} ${id}: ${e}`).not.toMatch(/सूख[ाेी] मौसम/);
  });
});
