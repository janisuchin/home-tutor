/**
 * Round 22: one spelling per term across the Hindi and Gujarati text (D-162). The house glossary in
 * content/house-glossary.json names the house form of each term; the validator refuses the forms it
 * avoids, and `npx tsx scripts/house-glossary.ts --fix` writes the house form everywhere.
 * The polish item (D-163): search folds the spellings a family may type differently (nuqta,
 * chandrabindu, long or short i and u, a half nasal, the Gujarati open e and o), so a word typed on a
 * phone keyboard still finds the house spelling.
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
import { readSources } from '../scripts/content-source';
import { buildSearchIndex } from '../scripts/search-index';
import { foldSpelling, matchForm, normalise, searchActivities, type SearchTexts } from '../src/core/search';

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
  it('keeps the look-alikes the checker found apart: the name Kofi, the sound of stap, a cave', () => {
    const w = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'lessons', 'gu-writing.json'), 'utf8')).items;
    expect(w['wf-l-my-name'].learn.older.together.options[2]).toBe('Kofi Mensah (કોફી મેન્સા)');
    expect(w['wf-l-segment-spell'].learn.older.alone[0].options[1]).toBe('stap (સ્ટૅપ)');
    expect(glossary.gu.spellings['કોફી']).toBeUndefined();
    expect(glossary.gu.spellings['સ્ટૅપ']).toBeUndefined();
    expect(glossary.hi.spellings['गुफ़ा']).toBe('गुफा');
    expect(glossary.hi.spellings['कम्पास']).toBe('कंपास');
  });
  it('writes a century such as the 1800s as a century, never a decade', () => {
    const decade = /[0-9]{2}00 ?(के दशक|ના દાયકા)/u;
    const flat = (v: unknown, p: string, out: [string, string][]): [string, string][] => {
      if (typeof v === 'string') out.push([p, v]);
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) flat(x, `${p}/${k}`, out);
      return out;
    };
    const found: string[] = [];
    for (const lang of ['hi', 'gu'] as const)
      for (const f of houseFiles(root, lang).filter((x) => x.endsWith('.json')))
        for (const [p, t] of flat(JSON.parse(readFileSync(join(root, f), 'utf8')), '', []))
          // The railways spread from the 1830s to the 1900s: two decades, as the English means.
          // The decades lesson of history 6-8 chapter 5 counts 2003 into the 2000s, the decade 2000-2009, and the 2000s
          // right after the 1990s are a decade too (round 28).
          if (decade.test(t.replace(/1990(-| और | અને )2000/gu, '')) && !p.includes('hf-l-consequences') && !/hi-68-c05\/lessons\/(1\/examples|2\/tutor\/stretch)/.test(p))
            found.push(`${f}${p}`);
    expect(found).toEqual([]);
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

describe('search finds the house spelling from a keyboard spelling (D-163)', () => {
  it('folds the common spelling differences to one form', () => {
    const same = (a: string, b: string) => expect(foldSpelling(normalise(a)), `${a} ${b}`).toBe(foldSpelling(normalise(b)));
    same('ख़ाली', 'खाली');
    same('काग़ज़', 'कागज');
    same('उँगली', 'उंगली');
    same('हिन्दी', 'हिंदी');
    same('कम्पास', 'कंपास');
    same('पहिये', 'पहिए');
    same('रसोइये', 'रसोइए');
    same('कॉफ़ी', 'कोफी');
    same('બૉટલ', 'બોટલ');
    same('ઇંગ્લૅન્ડ', 'ઇંગ્લેંડ');
    same('કમ્પ્યૂટર', 'કંપ્યુટર');
    same('ઑનલાઇન', 'ઓનલાઈન');
  });
  it('leaves English, digits and spaces alone and keeps the shown text', () => {
    expect(matchForm('Rivers, LAKES 2 the sea!')).toBe('rivers lakes 2 the sea');
    expect(normalise('नदी।')).toBe('नदी');
    expect(matchForm('नदी।')).toBe('नदि');
    expect(matchForm('ये किताबें').startsWith('ये ')).toBe(true);
  });
  it('folds every avoided spelling of the house glossary to its house form', () => {
    for (const lang of ['hi', 'gu'] as const)
      for (const [avoid, use] of Object.entries(glossary[lang].spellings)) expect(matchForm(avoid), `${lang} ${avoid}`).toBe(matchForm(use));
  });
  it('finds an activity by a word typed without the nuqta or with the other e and o', () => {
    const items = [
      { id: 'a', title: 'Paper boats' },
      { id: 'b', title: 'Bottle garden' },
    ];
    const local: SearchTexts = { a: ['काग़ज़ की नाव', 'ख़ाली डिब्बे से'], b: ['બૉટલમાં બગીચો', 'જૂની બૉટલ'] };
    expect(searchActivities(items, 'कागज', { local }).map((h) => h.id)).toEqual(['a']);
    expect(searchActivities(items, 'खाली', { local }).map((h) => h.id)).toEqual(['a']);
    expect(searchActivities(items, 'બોટલ', { local }).map((h) => h.id)).toEqual(['b']);
    // The hit still shows the lesson's own spelling.
    expect(searchActivities(items, 'कागज', { local })[0].title).toBe('काग़ज़ की नाव');
    expect(searchActivities(items, 'काग़ज़ की नाव', { local })[0].score).toBeGreaterThan(10);
  });
  it('finds real Hindi and Gujarati activities when the nuqta and the open o are left out', () => {
    const src = readSources(root);
    const index = buildSearchIndex(root, src);
    const list = src.packs.flatMap((p) => p.items).map((i) => ({ id: i.id, title: i.title, area: i.area }));
    // Hindi without the nuqta; Gujarati with the plain o for the open o.
    const ways = { hi: { sign: /\u093C/, plain: (w: string) => w.replace(/\u093C/g, '') }, gu: { sign: /\u0AC9/, plain: (w: string) => w.replace(/\u0AC9/g, '\u0ACB') } };
    for (const lang of ['hi', 'gu'] as const) {
      const { sign, plain } = ways[lang];
      const local = Object.assign({}, ...index.filter((f) => f.language === lang).map((f) => f.items)) as SearchTexts;
      const withSign = Object.entries(local).filter(([, e]) => sign.test(e[0].normalize('NFC')));
      expect(withSign.length, lang).toBeGreaterThan(5);
      for (const [id, e] of withSign.slice(0, 40)) {
        const word = e[0].normalize('NFC').split(/\s+/).find((w) => sign.test(w))!;
        const hits = searchActivities(list, plain(word), { local }).map((h) => h.id);
        expect(hits, `${lang} ${id} ${word}`).toContain(id);
      }
    }
  });
});
