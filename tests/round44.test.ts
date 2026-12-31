/**
 * Round 44: the older Hindi and Gujarati lesson text (LEARN IT lessons and their steps, practice, country history and
 * geography) after the errors-only recheck: one copy per lesson and nothing left out (D-257, D-258), the settled words of
 * the class book (D-259), and each kind of fault the recheck found (D-260).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkLessonTranslation, LESSON_SCRIPTS } from '../scripts/lesson-i18n';
import { readSources } from '../scripts/content-source';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tree = Record<string, unknown>;
type Doc = { items?: Record<string, Tree>; steps?: Record<string, Tree> };
const LANGS = ['hi', 'gu'] as const;

/** Every file of translated lesson text of a language. */
const files = (lang: string): string[] => [
  `content/i18n/${lang}-lessons.json`,
  ...['lessons', 'practice', 'catalog-lessons', 'steps'].flatMap((d) =>
    readdirSync(join(root, 'content/i18n', d))
      .filter((f) => f.startsWith(`${lang}-`))
      .map((f) => `content/i18n/${d}/${f}`),
  ),
];
const docs = Object.fromEntries(LANGS.map((l) => [l, files(l).map((f) => [f, read<Doc>(f)] as const)]));
const walk = (o: unknown, path: string, out: [string, string][]): [string, string][] => {
  if (typeof o === 'string') out.push([path, o]);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, path ? `${path}.${k}` : k, out);
  return out;
};
/** Every translated text: [file, item or step id, path, text]. */
const texts = (lang: 'hi' | 'gu') =>
  docs[lang].flatMap(([f, d]) =>
    Object.entries({ ...d.items, ...d.steps }).flatMap(([id, tr]) => walk(tr, '', []).map(([p, s]) => [f, id, p, s] as const)),
  );
const T = { hi: texts('hi'), gu: texts('gu') };
/** One item in one language: the English from its source file, a translation from its i18n file. */
const EN = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i as unknown as Tree]));
const item = (lang: string, id: string): Tree => {
  if (lang === 'en') return EN.get(id)!;
  return Object.assign({}, ...docs[lang as 'hi'].filter(([, d]) => d.items?.[id]).map(([, d]) => d.items![id])) as Tree;
};
const at = (lang: string, id: string, path: string): string => {
  const v = path.split('.').reduce<unknown>((o, k) => (o as Tree | undefined)?.[k], item(lang, id));
  if (typeof v !== 'string') throw new Error(`${lang} ${id} ${path} is not a text`);
  return v;
};
const DEV = '\\u0900-\\u0963\\u0966-\\u097F'; // Devanagari letters and signs, not the danda
const GUJ = '\\u0A80-\\u0AFF';
const word = (w: string, script: string) => new RegExp(`(?<![${script}])(?:${w})(?![${script}])`);

describe('round 44: one copy of every translated lesson, and nothing left out (D-257, D-258)', () => {
  it.each(LANGS)('%s: no lesson or practice item is translated in two files', (lang) => {
    const seen = new Map<string, string>();
    for (const [f, d] of docs[lang])
      for (const id of Object.keys(d.items ?? {})) {
        expect(seen.get(id), `${id} is in ${f} too`).toBeUndefined();
        seen.set(id, f);
      }
    expect(seen.size).toBeGreaterThan(900);
  });
  it('the content check reports a text that a translation leaves out, however deep', () => {
    const en = { learn: { young: { example: { problem: 'Two and two', answer: 'four apples' } } } };
    const errors: string[] = [];
    checkLessonTranslation(en, { learn: { young: { example: { problem: 'दो और दो' } } } }, 'x', LESSON_SCRIPTS.hi, errors);
    expect(errors).toEqual(['x.learn.young.example.answer: missing, so the English would show']);
  });
});

describe('round 44: the settled words of the class book in the older lessons too (D-259)', () => {
  const none = (lang: 'hi' | 'gu', re: RegExp, ok: (id: string, path: string, s: string) => boolean = () => false) =>
    expect(T[lang].filter(([, id, p, s]) => re.test(s) && !ok(id, p, s)).map(([f, id, p]) => `${f} ${id} ${p}`)).toEqual([]);
  it('Hindi: base, seaweed, ampere and the refused forms', () => {
    none('hi', /घुलनशील क्षार|समुद्री घास|ऐम्पियर|एम्पीयर|नवीनीकरणीय|महानगर|जनित्र|बड़ा व्यक्ति|बड़े व्यक्ति/);
    none('hi', word('गरम|शरद', DEV));
  });
  it('Hindi: the leaf is पत्ती; पत्ता is a playing card, a lily pad or a leaf of lettuce or cabbage', () => {
    none('hi', word('पत्ता|पत्ते|पत्तों', DEV), (_id, _p, s) => /ताश|गड्डी|पत्ते निकाल|पत्ता (?:निकाल|वापस|न)|पत्तों वाले|कमल|सलाद|P\(|बादशाह|52|तस्वीर वाले|स्पिनर/.test(s));
  });
  it('Hindi: a million is दसियों लाख, and लाखों stays for the exaggeration', () => {
    none('hi', word('लाखों', DEV), (id) => id === 'rf-l-language-devices');
  });
  it('Gujarati: column, sieve, current, reef, galaxy and the refused forms', () => {
    none('gu', /નવીનીકરણીય|ચાળણી|મહાનગર|નવપલ્લિત|બિલિયન|\d\d00ના દાયકા/);
    none('gu', /કૉલમ|કોલમ/, (id) => id === 'rf-l-author-purpose' || id === 'ge-1517-three-pillar-decision');
    none('gu', word('લાખો', GUJ));
    none('gu', /(?:વીજ|ઇલેક્ટ્રિક )દીવ|દીવો (?:ચાલુ|બંધ)/);
  });
});

describe('round 44: a key word that explains itself is asked with the English word, glossed once (D-206, D-260)', () => {
  /** [languages, item, question, English word, how the item glosses it when not with the word itself ('' = in the question)] */
  const ASKED: [string, string, string, string, string?][] = [
// ASKED start
  ['hi gu', 'ge-1517-made-in-map', 'check.1', 'Interdependence'],
  ['hi gu', 'ge-rivers-mountains-coasts', 'check.1', 'Tributary', 'tributar'],
  ['hi gu', 'ge-water-supply', 'check.0', 'Water scarcity'],
  ['hi gu', 'gf-l-fieldwork-present', 'learn.older.alone.0', 'Anomaly'],
  ['hi gu', 'gf-l-floods-storms', 'learn.older.check.0', 'Flash flood'],
  ['hi gu', 'gf-l-gis', 'learn.older.check.0', 'Remote sensing'],
  ['gu', 'gf-l-gis', 'learn.older.check.3', 'Attribute data'],
  ['hi', 'gf-l-globalisation', 'learn.older.check.0', 'Interdependence'],
  ['gu', 'gf-l-land-and-water', 'learn.older.check.0', 'Coast'],
  ['gu', 'gf-l-landforms', 'learn.young.check.2', 'Coast'],
  ['hi', 'gf-l-lat-long', 'learn.young.together', 'Equator'],
  ['gu', 'gf-l-mountains-coasts', 'learn.young.check.2', 'Coast'],
  ['hi gu', 'gf-l-population', 'learn.young.check.2', 'Census'],
  ['hi gu', 'gf-l-quakes-volcanoes', 'learn.older.check.0', 'Seismometer'],
  ['hi gu', 'gf-l-sustainability', 'learn.young.check.1', 'Sustainable'],
  ['hi gu', 'gf-l-urban', 'learn.young.check.0', 'Urbanisation'],
  ['hi gu', 'gf-l-water-supply', 'learn.older.check.2', 'Rainwater harvesting'],
  ['hi', 'hf-l-ancient-daily-life', 'learn.older.alone.1', 'Scribe'],
  ['hi', 'hf-l-evidence-and-inference', 'learn.older.check.0', 'Inference'],
  ['hi gu', 'hf-l-global-links', 'learn.older.alone.0', 'Decolonisation'],
  ['hi gu', 'hf-l-global-links', 'learn.older.check.3', 'Interconnected'],
  ['hi gu', 'hf-l-history-project', 'learn.older.alone.1', 'Bibliography'],
  ['hi gu', 'hf-l-interpretations', 'learn.older.alone.0', 'Historiography'],
  ['hi', 'hf-l-interpretations', 'learn.older.check.0', 'Interpretation'],
  ['hi gu', 'hf-l-judging-interpretations', 'learn.older.check.2', 'Consensus'],
  ['hi gu', 'hf-l-local-history', 'learn.older.alone.0', 'Census'],
  ['hi', 'hf-l-national-symbols', 'learn.older.alone.1', 'motto'],
  ['hi gu', 'hf-l-national-symbols', 'learn.older.check.2', 'National anthem'],
  ['hi', 'hf-l-order-of-events', 'learn.older.check.2', 'Before'],
  ['hi', 'hf-l-pace-of-change', 'learn.older.alone.0', 'Gradual'],
  ['hi gu', 'hf-l-reliability-provenance', 'learn.older.check.0', 'Provenance'],
  ['hi gu', 'hf-l-trade-and-exchange', 'learn.older.check.3', 'Diffusion'],
  ['hi', 'hi-911-flag-code-breaker', 'check.2', 'Motto'],
  ['hi gu', 'hi-biography-research', 'check.1', 'Biography'],
  ['hi gu', 'hi-gb-union-and-devolution', 'check.1', 'devolution', 'डिवॉल्यूशन|ડિવોલ્યુશન'],
  ['hi gu', 'hi-pk-biography-choice', 'check.0', 'biography', 'बायोग्राफ़ी|બાયોગ્રાફી'],
  ['gu', 'hi-us-founding-documents', 'check.1', 'amendment', 'અમેન્ડમેન્ટ'],
  ['hi gu', 'mf-l-loans-inflation', 'learn.young.check.2', 'Inflation'],
  ['hi gu', 're-book-explorer-race', 'check.1', 'Glossary'],
  ['hi gu', 're-camel-fact-file', 'check.2', 'Glossary'],
  ['hi gu', 're-flash-fiction-lens', 'check.1', 'ambiguous'],
  ['gu', 're-lighthouse-reading-relay', 'check.0', 'Fluently', 'fluent'],
  ['hi', 'rf-l-evidence-quotation', 'learn.older.check.0', 'Connotations'],
  ['hi gu', 'rf-l-language-devices', 'learn.older.check.3', 'device spotting', ''],
  ['gu', 'rf-l-misinformation', 'learn.older.alone.0', 'Disinformation'],
  ['hi gu', 'rf-l-rhetoric', 'learn.older.check.0', 'Anaphora'],
  ['hi gu', 'rf-l-rhetoric', 'learn.older.together', 'Antithesis'],
  ['hi', 'rf-l-text-features', 'learn.young.check.0', 'Glossary'],
  ['gu', 'rf-l-whole-novel', 'learn.older.check.0', 'Exposition'],
  ['gu', 'rf-l-wide-reading', 'learn.older.check.2', 'Canon'],
  ['gu', 'rf-l-wide-reading', 'learn.young.together', 'Genre'],
  ['gu', 'sc-68-food-chain-builder', 'check.2', 'Habitat'],
  ['hi gu', 'sc-911-bean-life-cycle', 'check.1', 'Photosynthesis'],
  ['gu', 'sf-l-life-cycles', 'learn.older.check.0', 'Chlorophyll'],
  ['hi gu', 'sf-l-solar-system', 'learn.older.check.1', 'Waxing'],
  ['hi', 'wf-l-news-article', 'learn.young.check.2', 'headline', 'हेडलाइन'],
  ['hi', 'wf-l-pencil-grip', 'learn.young.check.0', 'tripod grip'],
  ['gu', 'wf-l-persuasive-letter', 'learn.older.together', 'rhetorical question'],
  ['hi gu', 'wf-l-report-headings', 'learn.older.check.0', 'Non-chronological'],
  ['hi gu', 'wf-l-report-headings', 'learn.older.check.2', 'Topic word'],
  ['hi gu', 'wf-l-research-paper', 'learn.older.check.1', 'Plagiarism'],
  ['hi gu', 'wr-captain-election-speech', 'check.2', 'Anecdote'],
  ['hi gu', 'wr-film-opening-essay', 'check.2', 'Foreshadowing'],
  ['hi', 'wr-new-timetable-news', 'check.0', 'attribute'],
  ['hi gu', 'wr-teen-sleep-paper', 'check.0', 'Abstract'],
// ASKED end
  ];
  it('asks with the English word and glosses it in the item', () => {
    expect(ASKED.length).toBeGreaterThan(60);
    for (const [langs, id, q, w, gloss] of ASKED)
      for (const lang of langs.split(' ')) {
        expect(at(lang, id, `${q}.question`).toLowerCase(), `${lang} ${id} ${q}`).toContain(w.toLowerCase());
        if (gloss === '') continue;
        const rest = walk(item(lang, id), '', []).filter(([p]) => !/\.(?:question|options\.\d+)$/.test(p));
        const re = new RegExp(gloss ?? w, 'i');
        expect(rest.some(([, s]) => re.test(s)), `${lang} ${id}: ${w} is not glossed`).toBe(true);
      }
  });
  it('no option carries a gloss that says it is right, wrong or incomplete', () => {
    const re = /\((?:ग़लत|सही|अधूरा|बेतरतीब|ખોટ[ાીોું]|સાચ[ાીોું]|અધૂર[ાીોું]|અઘરા)(?:\)| )/;
    for (const lang of LANGS)
      expect(T[lang].filter(([, , p, s]) => /options\.\d+$/.test(p) && re.test(s)).map(([, id, p, s]) => `${lang} ${id} ${p} ${s}`)).toEqual([]);
  });
});

describe('round 44: facts and safety lines corrected in all three languages (D-260)', () => {
  /** [item, path, what the English says now, what it no longer says] */
  const FACTS: [string, string, RegExp, RegExp][] = [
    ['gf-l-climate-change', 'learn.older.check.1.question', /agreed/, /signed/],
    ['gf-l-fieldwork-plan', 'learn.young.write', /= 4, and one line across them = 5/, /\|\|\|\| = 5/],
    ['sf-l-genetics', 'learn.young.check.1.question', /greener and stronger/, /taller/],
    ['sc-1517-crop-limits', 'steps.4', /Rising CO₂ can help crops grow/, /change raises CO₂/],
    ['re-misleading-chart-post', 'steps.0', /two and a half times/, /almost twice/],
    ['re-dickens-fog-devices', 'hook.text', /began a paragraph of a huge novel/, /began a huge novel/],
    ['re-pink-lake-claim', 'steps.3', /heavy floods can wash it out/, /as long as records exist/],
    ['sc-1214-ice-wrap-investigation', 'hook.text', /3 wrappings/, /4 wrappings/],
    ['wf-l-big-marks', 'learn.older.example.problem', /five-minute/, /ten-minute/],
    ['wf-l-segment-spell', 'learn.older.check.0.question', /'brush'/, /Which word is spelled/],
    ['rf-l-similes-metaphors', 'learn.older.see', /just a few words/, /five words/],
    ['wf-l-news-article', 'learn.older.example.problem', /a village in Kenya/, /a town/],
    ['ge-in-cyclone-ready', 'hook.text', /also very strong/, /just as strong/],
    ['hi-gb-victorian-children', 'hook.text', /You are eight/, /seven/],
    ['hi-ae-gulf-trade-routes', 'hook.text', /cloth from India, timber from Africa/, /cloth from Africa/],
    ['hi-gb-normans-tapestry', 'adultNote', /belongs to Bayeux/, /is in Bayeux/],
  ];
  it.each(FACTS)('%s %s', (id, path, now, before) => {
    expect(at('en', id, path)).toMatch(now);
    expect(at('en', id, path)).not.toMatch(before);
    for (const lang of LANGS) expect(at(lang, id, path), lang).toMatch(LESSON_SCRIPTS[lang]);
  });
  it('Australia lies south of the equator in every language', () => {
    const q = (item('en', 'gf-l-lat-long') as { learn: { young: { check: { answer: number; options: string[] }[] } } }).learn.young.check[1];
    expect(q.options[q.answer]).toBe('south');
    expect(at('hi', 'gf-l-lat-long', `learn.young.check.1.options.${q.answer}`)).toBe('दक्षिण');
    expect(at('gu', 'gf-l-lat-long', `learn.young.check.1.options.${q.answer}`)).toBe('દક્ષિણે');
  });
  it('Gujarati warm water is હૂંફાળું where a child puts a hand in it, and an adult cuts the food', () => {
    for (const [id, p] of [['sf-l-reversible-changes', 'learn.young.see'], ['sc-911-melt-or-change', 'steps.0'], ['sc-911-salt-rescue', 'steps.0'], ['sc-1517-fizz-rate', 'steps.0']])
      expect(at('gu', id, p), id).toContain('હૂંફાળ');
    expect(JSON.stringify(item('en', 'mf-l-zero'))).toMatch(/lengthways/);
  });
});
