/** Round 58: the tutor guides read beside the English, in Hindi and Gujarati (D-297). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const read = (p: string) => JSON.parse(readFileSync(join(root, p), 'utf8'));
type Lesson = { id: string };
const books = readdirSync(join(root, 'content/course')).filter((f) => f.endsWith('.json'));

/** Every text of a lesson with the path to it, so that the same line can be found in a translation. */
function lines(v: unknown, path: string[] = []): [string, string][] {
  if (typeof v === 'string') return [[path.join('.'), v]];
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => lines(x, [...path, k]));
  return [];
}

type Row = { at: string; path: string; en: string; hi: string; gu: string };
const rows: Row[] = books.flatMap((f) => {
  const chapters = read(`content/course/${f}`).chapters as { id: string; lessons: Lesson[] }[];
  const tr = { hi: read(`content/i18n/course/hi-${f}`).chapters, gu: read(`content/i18n/course/gu-${f}`).chapters };
  return chapters.flatMap((c) => c.lessons.flatMap((l, i) => {
    const hi = new Map(lines(tr.hi[c.id].lessons[i])), gu = new Map(lines(tr.gu[c.id].lessons[i]));
    return lines(l).filter(([p]) => hi.has(p)).map(([path, en]) => ({ at: `${l.id} ${path}`, path, en, hi: hi.get(path) as string, gu: gu.get(path) as string }));
  }));
});

describe('the class book says the same in three languages (D-297)', () => {
  it('a note for the adult never carries the label Ask or Say', () => {
    const en = /\b(Ask|Say): (let the child|remind the child|(if|while|before)\b[^?.]*\b(ask|remind) the child|if your child)/;
    const hi = /(पूछें|कहें): [^।?]*(बच्चे को याद दिला|बच्चे से [^।?]*को कहें|अगर आपका बच्चा)/;
    const gu = /(પૂછો|કહો|બોલો): [^.?]*(બાળકને યાદ અપાવો|તમારું બાળક કહે)/;
    const bad = rows.filter((r) => r.path.startsWith('tutor') && (en.test(r.en) || hi.test(r.hi) || gu.test(r.gu))).map((r) => r.at);
    expect(bad).toEqual([]);
  });

  it('water to handle that is warm in English is warm, not hot, in Hindi and Gujarati', () => {
    const own = /^(activity|tutor\.(prepare|steps))/;
    const warm = rows.filter((r) => own.test(r.path) && /\b(luke)?warm( tap)? water\b/.test(r.en) && !/\bsea\b/.test(r.en));
    expect(warm.length).toBeGreaterThan(40);
    expect(warm.filter((r) => !/गुनगुन|कुनकुन|हल्[केका]+ गर्म/.test(r.hi)).map((r) => r.at)).toEqual([]);
    expect(warm.filter((r) => !/હૂંફાળ|નવશેક/.test(r.gu)).map((r) => r.at)).toEqual([]);
  });

  const same: [string, RegExp, RegExp, RegExp][] = [
    ['Monday', /\bMondays?\b/, /सोमवार/, /સોમવાર/], ['Tuesday', /\bTuesdays?\b/, /मंगलवार/, /મંગળવાર/], ['Wednesday', /\bWednesdays?\b/, /बुधवार/, /બુધવાર/],
    ['Thursday', /\bThursdays?\b/, /गुरुवार/, /ગુરુવાર/], ['Friday', /\bFridays?\b/, /शुक्रवार/, /શુક્રવાર/], ['Saturday', /\bSaturdays?\b/, /शनिवार/, /શનિવાર/], ['Sunday', /\bSundays?\b/, /रविवार/, /રવિવાર/],
    ['south', /\bsouth\b/, /दक्षिण/, /દક્ષિણ|અગ્નિ|નૈઋત્ય/], ['west', /\bwest\b/, /पश्चिम/, /પશ્ચિમ|વાયવ્ય|નૈઋત્ય/], ['east', /\beast\b/, /पूर्व|पूरब/, /પૂર્વ|ઈશાન|અગ્નિ/],
    ['blue', /\bblue\b/, /नील|आसमानी|ब्लू/, /વાદળી|ભૂર|નીલ|બ્લૂ|આસમાની/], ['yellow', /\byellow\b/, /पील|येलो/, /પીળ|યલો/],
  ];
  it('weekdays, directions and colours are the same word in every line', () => {
    const bad: string[] = [];
    for (const r of rows) for (const [name, en, hi, gu] of same) if (en.test(r.en)) {
      if (!hi.test(r.hi)) bad.push(`hi ${name} ${r.at}`);
      if (!gu.test(r.gu)) bad.push(`gu ${name} ${r.at}`);
    }
    expect(bad).toEqual([]);
  });

  it('in the Moon demonstration the child stands away from the torch, so that the phases show', () => {
    const r = rows.find((x) => x.at === 'sc-68-c13-l3 tutor.ifStuck') as Row;
    expect(r.en).toContain('a few steps away from the torch');
    expect(r.hi).toContain('टॉर्च से कुछ कदम दूर');
    expect(r.gu).toContain('ટૉર્ચથી થોડાં ડગલાં દૂર');
  });
});
