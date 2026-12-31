/**
 * Round 45: the rest of the translated text (activities with their safety lines, careers, book notes, catalogue titles,
 * skill-tree names, screen texts and the small games) after the errors-only recheck (D-261): the settled words of the class
 * book hold there too (D-262), and each kind of fault the recheck found stays fixed.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activitySkeleton } from '../scripts/activity-i18n';
import { readSources } from '../scripts/content-source';

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8');
const read = <T>(p: string): T => JSON.parse(text(p)) as T;
type Tree = Record<string, unknown>;
const LANGS = ['hi', 'gu'] as const;
type Lang = (typeof LANGS)[number];
const DEV = '\\u0900-\\u0963\\u0966-\\u097F'; // Devanagari letters and signs, not the danda
const GUJ = '\\u0A80-\\u0AFF';
const word = (w: string, script: string) => new RegExp(`(?<![${script}])(?:${w})(?![${script}])`);

const walk = (o: unknown, path: string, out: [string, string][]): [string, string][] => {
  if (typeof o === 'string') out.push([path, o]);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, path ? `${path}.${k}` : k, out);
  return out;
};

const ITEMS = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));
type Entry = { ref: string; en?: string; tr: string };
/** Every text of this round in one language, with its English beside it where there is one. */
function entries(lang: Lang): Entry[] {
  const out: Entry[] = [];
  const add = (id: string, en: unknown, tr: unknown) => {
    const e = new Map(walk(en, '', []));
    for (const [p, s] of walk(tr, '', [])) out.push({ ref: `${id}|${p}`, en: e.get(p), tr: s });
  };
  const files = (d: string, re: RegExp) => readdirSync(join(root, 'content/i18n', d)).filter((f) => re.test(f)).map((f) => `content/i18n/${d}/${f}`);
  for (const f of files('activities', new RegExp(`^${lang}-`)))
    for (const [id, tr] of Object.entries(read<{ items: Tree }>(f).items)) add(id, activitySkeleton(ITEMS.get(id)!), tr);
  for (const f of [`content/i18n/${lang}.json`, ...files('catalog', new RegExp(`^${lang}-`)), ...files('areas', new RegExp(`^${lang}-area-`))])
    for (const [id, tr] of Object.entries(read<{ items: Tree }>(f).items)) {
      const i = ITEMS.get(id);
      add(id, i && { title: i.title, summary: i.summary }, tr);
    }
  const byId = (p: string) => new Map(read<Tree[]>(p).map((x) => [x.id as string, x]));
  const books = byId('content/books.json');
  for (const [id, tr] of Object.entries(read<{ books: Tree }>(`content/i18n/books/${lang}-books.json`).books)) add(id, books.get(id), tr);
  const careers = byId('content/careers.json');
  for (const [id, tr] of Object.entries(read<{ careers: Tree }>(`content/i18n/careers/${lang}-careers.json`).careers)) add(id, careers.get(id), tr);
  add('ui', read('src/i18n/locales/en.json'), read(`src/i18n/locales/${lang}.json`));
  return out;
}
const T: Record<Lang, Entry[]> = { hi: entries('hi'), gu: entries('gu') };
const at = (lang: Lang, ref: string) => {
  const e = T[lang].find((x) => x.ref === ref);
  if (!e) throw new Error(`${lang} has no ${ref}`);
  return e;
};
/** The lines of a small game's source in one language. */
const GAMES = readdirSync(join(root, 'src/games')).filter((f) => f.endsWith('.tsx'));
const game = (name: string, lang: Lang) => text(`src/games/${name}.tsx`).split('\n').filter((l) => new RegExp(`\\b${lang}: ?[{'"]`).test(l)).join('\n');

const none = (lang: Lang, re: RegExp, ok: (e: Entry) => boolean = () => false) =>
  expect(T[lang].filter((e) => re.test(e.tr) && !ok(e)).map((e) => `${e.ref}: ${e.tr}`)).toEqual([]);

describe('round 45: the settled words hold in the rest of the app (D-262)', () => {
  it('reads every text of both languages', () => {
    for (const l of LANGS) expect(T[l].length).toBeGreaterThan(9000);
    expect(GAMES.length).toBeGreaterThan(15);
  });
  it('Hindi: the leaf is पत्ती; only a lettuce leaf and a leaf cup are पत्ता', () => {
    none('hi', word('पत्ता|पत्ते|पत्तों', DEV), (e) => /सलाद|दोना/.test(e.tr));
    for (const g of ['FoodChain', 'PlantGrow']) expect(game(g, 'hi').replace(/सलाद पत्ता/g, '')).not.toMatch(word('पत्ता|पत्ते|पत्तों', DEV));
  });
  it('Hindi: the refused forms', () => {
    none('hi', /समुद्री घास|नवीनीकरणीय|महानगर|घुलनशील क्षार|कई मिलियन/);
    none('hi', word('गरम|शरद|लाखों|द्रव', DEV));
    for (const g of GAMES) expect(game(g.replace('.tsx', ''), 'hi'), g).not.toMatch(word('गरम|द्रव|समुद्री घास', DEV));
  });
  it('Gujarati: real is વાસ્તવિક or ખરેખરું, never સાચું (correct)', () => {
    const TRUE_OR_RIGHT = new Set([
      'fin-spot-a-scam|simulation.steps.2.options.1.feedback', // a real friend
      'phil-festivals-of-light|adultNote', // which one is true
      'tech-phishing-sim|simulation.steps.2.options.0.feedback', // Right.
      'spi-choose-specialisation|summary', // truly knows
      'hl-my-body-parts|summary', // the right name
      'one-hen|why', // true stories
    ]);
    none('gu', /સાચ[ાીુોાં]/, (e) => !/\breal\b/i.test(e.en ?? '') || TRUE_OR_RIGHT.has(e.ref));
    for (const r of TRUE_OR_RIGHT) expect(at('gu', r).en).toMatch(/\breal\b/i);
  });
  it('Gujarati: sieve, billion, galaxy, column and the refused forms', () => {
    none('gu', /ચાળણી|બિલિયન|નવીનીકરણીય|મહાનગર|કૉલમ/);
    for (const g of GAMES) expect(game(g.replace('.tsx', ''), 'gu'), g).not.toMatch(/કૉલમ|ચાળણી/);
  });
  it('Hindi: the adult of a safety line is कोई बड़ा, not a bare बड़ा or बड़े ही (D-254)', () => {
    none('hi', /(?:^|[।:;,(] ?|और |जब |काम |इंतज़ाम |लकड़ी )बड़ा (?:ही|एलर्जी|करे|काटे|लगाए|चलाए|चुने|पूछता)/);
    none('hi', /(?<!तुम्हारे |अपने |आपके )बड़े ही /);
  });
});

describe('round 45: the small games (D-261)', () => {
  it('"Not quite" is not लगभग / લગભગ, which reads as approximately', () => {
    for (const g of GAMES)
      for (const l of LANGS) expect(game(g.replace('.tsx', ''), l), `${g} ${l}`).not.toMatch(/['"`](?:लगभग|લગભગ)[:।.]/);
  });
  it('names the animals and the closed switch as the lessons do', () => {
    expect(game('FoodChain', 'hi')).toMatch(/hedgehog: 'झाऊ चूहा'/);
    expect(game('FoodChain', 'gu')).toMatch(/hedgehog: 'શેળો'/);
    expect(game('FoodChain', 'hi')).toMatch(/eagle: 'उकाब'/);
    expect(game('CircuitBuilder', 'hi')).toMatch(/closed: 'बंद \(ऑन\)'/);
    expect(game('CircuitBuilder', 'gu')).toMatch(/closed: 'બંધ \(જોડાયેલી\)'/);
  });
});

describe('round 45: facts and safety lines corrected in all three languages (D-261)', () => {
  /** [ref, English, Hindi, Gujarati]: what each says now */
  const FACTS: [string, RegExp, RegExp, RegExp][] = [
    ['life-seed-in-a-pot|steps.0', /An adult makes small holes/, /कोई बड़ा उसकी तली में/, /મોટી વ્યક્તિ તેના તળિયે/],
    ['fin-play-shop|substitutions.0.use', /only for children over five/, /सिर्फ़ पाँच साल से बड़े/, /ફક્ત પાંચ વર્ષથી મોટાં/],
    ['spi-make-a-fossil|steps.1', /imprint fossil/, /./, /./],
    ['nat-pond-dipping|steps.0', /Kneel, do not stand/, /./, /ઊભા ન રહો અને/],
    ['prj-world-japan|safety.notes', /within an hour, or chill them and eat them within a day/, /एक घंटे के अंदर.*एक दिन के अंदर/, /એક કલાકની અંદર.*એક દિવસની અંદર/],
    ['pe-floating-starfish|safety.notes', /qualified swimming teacher, in a lifeguarded pool/, /लाइफ़गार्ड वाले पूल/, /લાઇફગાર્ડવાળા પૂલ/],
    ['env-nature-survey|safety.notes', /Tell an adult where you are/, /किसी बड़े को बताएँ/, /મોટી વ્યક્તિને જણાવો/],
    ['fa-drowning-response|title', /reach or throw/, /बढ़ाओ या फेंको/, /લંબાવો કે ફેંકો/],
    ['pe-reach-or-throw|title', /Reach or throw/, /बढ़ाओ या फेंको/, /લંબાવો કે ફેંકો/],
    ['grace-for-president|why', /for president in a school mock election/, /नकली चुनाव/, /નકલી ચૂંટણી/],
    ['malala-and-iqbal|contentNotes', /Iqbal was killed/, /इक़बाल की मौत/, /ઇકબાલનું મૃત્યુ/],
    ['silly-chicken|contentNotes', /lost to a dog/, /कुत्त/, /કૂતર/],
    ['rabbit-proof-fence|why', /set out to walk/, /लौटने निकलती/, /ફરવા નીકળે/],
    ['without-a-silver-spoon|why', /^Ure,/, /उरे/, /ઉરે/],
    ['aumas-long-run|contentNotes', /both parents/, /दोनों/, /બંને/],
    ['the-mzungu-boy|contentNotes', /brother is killed/, /भाई मारा/, /ભાઈ માર્યો/],
    ['shabanu|contentNotes', /a murder/, /एक हत्या/, /એક હત્યા/],
    ['eze-goes-to-school|contentNotes', /father dies/, /पिता की मौत/, /પિતાનું મૃત્યુ/],
    ['how-machines-work|why', /sengi/, /सेंगी/, /સેંગી/],
    ['the-mats|contentNotes', /three children/, /तीन बच्चों/, /ત્રણ બાળકો/],
    ['snoring-shanmugam|why', /king of the jungle/, /जंगल का राजा/, /જંગલનો રાજા/],
    ['im-so-sleepy|why', /forgotten how to sleep/, /सोना ही भूल/, /ભૂલી ગયો/],
    ['lon-po-po|why', /grandmother/, /./, /નાની/],
    ['ui|tutors.intro', /except their own session notes/, /अपने सेशन नोट के सिवाय/, /પોતાની સેશન નોંધ સિવાય/],
    ['ui|about.credits.body', /openly licensed or public domain photos/, /फ़ोटो/, /ફોટા/],
  ];
  it.each(FACTS)('%s', (ref, en, hi, gu) => {
    expect(at('hi', ref).en).toMatch(en);
    expect(at('hi', ref).tr).toMatch(hi);
    expect(at('gu', ref).tr).toMatch(gu);
  });
  it('no Ali Baba in the book of Andrew Lang, and the corrected years', () => {
    for (const l of LANGS) expect(at(l, 'arabian-nights-lang|why').tr).not.toMatch(/अली ?बाबा|અલી ?બાબા/);
    const year = new Map(read<{ id: string; year: number }[]>('content/books.json').map((b) => [b.id, b.year]));
    expect(['from-head-to-toe', 'the-name-jar', 'moonshot', 'tiny-creatures'].map((i) => year.get(i))).toEqual([1997, 2001, 2009, 2014]);
  });
  it('the Hindi privacy notice asks for a nickname, never a surname (उपनाम)', () => {
    none('hi', word('उपनाम', DEV), (e) => e.ref === 'ui|child.edit.nameHint'); // no surname is needed
  });
});
