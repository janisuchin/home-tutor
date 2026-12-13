/**
 * Round 22: one spelling per term across the Hindi and Gujarati text (D-162). The house glossary in
 * content/house-glossary.json names the house form of each term; the validator refuses the forms it
 * avoids, and `npx tsx scripts/house-glossary.ts --fix` writes the house form everywhere.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { root } from './helpers';
import {
  CASE_ENDINGS,
  GLOSSARY_FILE,
  checkHouseGlossary,
  findSlips,
  fixHouseGlossary,
  fixText,
  glossaryProblems,
  houseFiles,
  houseRules,
  loadGlossary,
  type HouseGlossary,
} from '../scripts/house-glossary';
import { validateAll } from '../scripts/validate-content';

const glossary = loadGlossary(root);
const hi = houseRules(glossary, 'hi');
const gu = houseRules(glossary, 'gu');

describe('house glossary file', () => {
  it('has no problems of its own and covers both languages', () => {
    expect(glossaryProblems(glossary)).toEqual([]);
    expect(glossary.hi.terms.length).toBeGreaterThanOrEqual(5);
    expect(glossary.gu.terms.length).toBeGreaterThanOrEqual(4);
    expect(Object.keys(glossary.hi.spellings).length).toBeGreaterThanOrEqual(100);
    expect(Object.keys(glossary.gu.spellings).length).toBeGreaterThanOrEqual(200);
  });
  it('gives every term a reason, and keeps the house forms in the right script', () => {
    for (const lang of ['hi', 'gu'] as const) {
      const script = lang === 'hi' ? /[ऀ-ॿ]/ : /[઀-૿]/;
      for (const t of glossary[lang].terms) {
        expect(t.why.length, t.use).toBeGreaterThan(10);
        expect(script.test(t.use), t.use).toBe(true);
      }
      for (const [a, u] of Object.entries(glossary[lang].spellings)) {
        expect(script.test(a) && script.test(u), `${a} ${u}`).toBe(true);
        expect(a).not.toBe(u);
      }
    }
  });
  it('picks the forms the round 20 and 21 checklists asked for', () => {
    const use = (lang: 'hi' | 'gu', avoid: string) => houseRules(glossary, lang).find((r) => r.avoid === avoid)?.use;
    expect(use('hi', 'यूके')).toBe('ब्रिटेन');
    expect(use('hi', 'अलवणीकरण')).toBe('विलवणीकरण');
    expect(use('hi', 'ग्लेशियर')).toBe('हिमनद');
    expect(use('hi', 'सतत विकास')).toBe('टिकाऊ विकास');
    expect(use('hi', 'चार देश')).toBe('चार राष्ट्र');
    expect(use('gu', 'UK')).toBe('યુકે');
    expect(use('gu', 'UAE')).toBe('યુએઈ');
    expect(use('gu', 'ક્ષારમુક્તિ')).toBe('ડિસેલિનેશન');
  });
});

describe('finding a form to avoid', () => {
  it('catches a planted form and names the house form', () => {
    expect(findSlips('यूके में बारिश', hi)).toEqual([{ avoid: 'यूके', use: 'ब्रिटेन', index: 0 }]);
    expect(fixText('यूके में बारिश', hi)).toBe('ब्रिटेन में बारिश');
    expect(fixText('ग्लेशियर पिघलते हैं', hi)).toBe('हिमनद पिघलते हैं');
  });
  it('matches whole words only', () => {
    expect(findSlips('ल्यूकेमिया एक बीमारी है', hi)).toEqual([]);
    expect(findSlips('UKG class', hi)).toEqual([]);
    expect(findSlips('हिमनदों और ग्लेशियरों', hi).map((s) => s.use)).toEqual(['हिमनदों']);
  });
  it('allows a gloss in brackets after the house form', () => {
    expect(findSlips('हिमनद (ग्लेशियर) पिघलते हैं', hi)).toEqual([]);
    expect(findSlips('टिकाऊ विकास लक्ष्य (सतत विकास लक्ष्य)', hi)).toEqual([]);
    expect(findSlips('ग्लेशियर (हिमनद)', hi)).toHaveLength(1);
  });
  it('allows a form inside a named exception', () => {
    expect(findSlips('UK Age Appropriate Design Code के नियम', hi)).toEqual([]);
    expect(findSlips('UK Age Appropriate Design Code અને UK', gu)).toHaveLength(1);
  });
  it('applies a scoped term only where it belongs', () => {
    const nations = hi.filter((r) => r.avoid === 'चार देश');
    expect(findSlips('चार देश मिलकर', nations, 'content/i18n/x.json/items/ge-gb-nations/summary')).toHaveLength(1);
    expect(findSlips('चार देश मिलकर', nations, 'content/i18n/x.json/items/ge-in-states/summary')).toEqual([]);
  });
  it('joins a Gujarati case ending to the house form, also after a Latin form', () => {
    expect(fixText('UAE માં પાણી', gu)).toBe('યુએઈમાં પાણી');
    expect(fixText('UAEમાં પાણી', gu)).toBe('યુએઈમાં પાણી');
    expect(fixText('UK નાં શહેરો', gu)).toBe('યુકેનાં શહેરો');
    expect(fixText('યુકે ના ચાર રાષ્ટ્રો', gu)).toBe('યુકેના ચાર રાષ્ટ્રો');
    expect(CASE_ENDINGS).toContain('માંથી');
  });
  it('replaces spellings to one form without touching other words', () => {
    expect(fixText('काग़ज़ और कागज़', hi)).toBe('काग़ज़ और काग़ज़');
    expect(fixText('મારી બૉટલ અને બોટલ', gu)).toBe('મારી બોટલ અને બોટલ');
    // Distinct words that look alike are not in the glossary: secret and rule, or the Venn diagram and a van.
    expect(fixText('राज़ और राज', hi)).toBe('राज़ और राज');
    expect(fixText('વેન આકૃતિ', gu)).toBe('વેન આકૃતિ');
  });
});

describe('the repository', () => {
  it('uses the house form of every term in every Hindi and Gujarati file', () => {
    expect(checkHouseGlossary(root)).toEqual([]);
  });
  it('checks the lesson chunks, the app strings, the language words and the games', () => {
    for (const lang of ['hi', 'gu'] as const) {
      const files = houseFiles(root, lang);
      expect(files).toContain(`content/i18n/${lang}.json`);
      expect(files).toContain(`src/i18n/locales/${lang}.json`);
      expect(files).toContain(`content/languages/${lang}.json`);
      expect(files.some((f) => f.startsWith(`content/i18n/catalog-lessons/${lang}-`))).toBe(true);
      expect(files.some((f) => f.startsWith('src/games/'))).toBe(true);
      expect(files.every((f) => !f.includes('\\'))).toBe(true);
      const other = lang === 'hi' ? 'gu' : 'hi';
      expect(files.some((f) => new RegExp(`(^|/)${other}(-[^/]*)?\\.json$`).test(f))).toBe(false);
    }
  });
  it('is part of the content validator', () => {
    const r = validateAll(root);
    expect(r.errors.filter((e) => e.includes('house glossary'))).toEqual([]);
    expect(r.stats['houseForms:hi']).toBe(hi.length);
    expect(r.stats['houseForms:gu']).toBe(gu.length);
  });
  it('keeps the Hindi language name in the house spelling', () => {
    const words = JSON.parse(readFileSync(join(root, 'content', 'languages', 'hi.json'), 'utf8'));
    expect(JSON.stringify(words)).not.toContain('हिन्दी');
  });
});

describe('fixing a copy of the files', () => {
  let dir = '';
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = '';
  });
  // A game file holds each language on its own line; the English line keeps UAE.
  it('writes the house forms, keeps CRLF line ends, numbers and tokens, and then passes the check', () => {
    dir = mkdtempSync(join(tmpdir(), 'house-'));
    const g: HouseGlossary = {
      hi: { terms: [{ use: 'हिमनद', avoid: ['ग्लेशियर'], why: 'used most in the lessons' }], spellings: { कागज़: 'काग़ज़' } },
      gu: { terms: [{ use: 'યુએઈ', avoid: ['UAE'], why: 'used most in the lessons', join: true }], spellings: {} },
    };
    mkdirSync(join(dir, 'content', 'i18n', 'lessons'), { recursive: true });
    mkdirSync(join(dir, 'src', 'games'), { recursive: true });
    writeFileSync(join(dir, GLOSSARY_FILE), JSON.stringify(g, null, 2) + '\n');
    const hiText = { language: 'hi', items: { a: { summary: '{n} ग्लेशियर, 1850 का कागज़' } } };
    writeFileSync(join(dir, 'content', 'i18n', 'lessons', 'hi-x.json'), (JSON.stringify(hiText, null, 2) + '\n').replace(/\n/g, '\r\n'));
    writeFileSync(join(dir, 'content', 'i18n', 'gu.json'), JSON.stringify({ language: 'gu', items: { b: { title: 'UAE માં 3 શહેર' } } }, null, 2) + '\n');
    writeFileSync(join(dir, 'src', 'games', 'G.tsx'), "const t = { gu: 'UAE નો નકશો' };\r\nconst en = { map: 'UAE map' };\r\n");
    expect(checkHouseGlossary(dir)).toHaveLength(4);
    const changed = fixHouseGlossary(dir);
    expect([...changed.values()].reduce((a, b) => a + b, 0)).toBe(3);
    const hiRaw = readFileSync(join(dir, 'content', 'i18n', 'lessons', 'hi-x.json'), 'utf8');
    expect(hiRaw.includes('\r\n')).toBe(true);
    expect(JSON.parse(hiRaw).items.a.summary).toBe('{n} हिमनद, 1850 का काग़ज़');
    expect(JSON.parse(readFileSync(join(dir, 'content', 'i18n', 'gu.json'), 'utf8')).items.b.title).toBe('યુએઈમાં 3 શહેર');
    expect(readFileSync(join(dir, 'src', 'games', 'G.tsx'), 'utf8')).toBe("const t = { gu: 'યુએઈનો નકશો' };\r\nconst en = { map: 'UAE map' };\r\n");
    expect(checkHouseGlossary(dir)).toEqual([]);
  });
  it('reports a missing glossary instead of passing', () => {
    dir = mkdtempSync(join(tmpdir(), 'house-'));
    expect(checkHouseGlossary(dir)).toEqual([`${GLOSSARY_FILE} missing`]);
  });
});
