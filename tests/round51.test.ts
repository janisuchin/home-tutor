/**
 * Round 51: the Gujarati app speaks to everybody in the form of respect, તમે (D-286), and the safety lines of the activities
 * outside the core subjects were read beside their steps (D-287).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readSources } from '../scripts/content-source';

const root = join(__dirname, '..');
const guFiles = (readdirSync(join(root, 'content/i18n'), { recursive: true }) as string[])
  .filter((f) => /(^|[\\/])gu[^\\/]*\.json$/.test(f))
  .map((f) => join('content/i18n', f));
guFiles.push('src/i18n/locales/gu.json');

function* strings(v: unknown, path = ''): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v];
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* strings(x, path ? `${path}.${k}` : k);
}

const G = '\\u0A80-\\u0AFF';
/** તું and its forms. તારા and તારો are also the star, so only the forms that can mean nothing else stand here. */
const YOU = new RegExp(`(?<![${G}])(તું|તારી|તારું|તને|તેં|તારામાં|લખજે|કરજે|જોજે|રાખજે)(?![${G}])`);
/** Commands in the old form. Words that are also nouns (માપ, શોધ, કર, ગણ, બનાવ) are left to the reader. */
const DO = new RegExp(`(?<![${G}])(લખ|દોર|વાંચ|સમજાવ|ઉમેર|ચકાસ|બતાવ|ગોઠવ|પૂછ|સાંભળ|વાપર|ખોલ|ચોંટાડ|સરખાવ|કલ્પના કર|નક્કી કર|પસંદ કર|શરૂ કર)(?=\\s*([.!,:;(]|$)| (અને|કે|જે|પછી) )|(?<![${G}])જો(?=!|\\.(?!\\.)|$)`);
/** Somebody in a story or a saying speaks to a friend, a child or a wolf's dinner: natural there, so it stays. */
const SPEECH = /re-kite-festival-rivals|re-novel-turning-points|re-grandma-letter-clues|re-then-and-now-texts|wr-letter-to-council\.check|wr-flash-fiction|wr-kite-festival-dialogue|wr-story-mountain-dialogue|wf-l-story-dialogue\.learn\.young\.see|wf-l-letters-cards|wf-l-analytical-essay.*options|wf-l-creative-forms\.learn\.older\.write|mf-l-division-sharing|ma-35-c03\.lessons\.3|sc-911-c01\.lessons\.3\.hook/;

describe('Gujarati speaks in one form, તમે (D-286)', () => {
  it('no line speaks to the reader with તું or an old command', () => {
    const bad: string[] = [];
    let seen = 0;
    for (const f of guFiles) {
      for (const [p, s] of strings(JSON.parse(readFileSync(join(root, f), 'utf8')))) {
        seen++;
        if ((YOU.test(s) || DO.test(s)) && !SPEECH.test(p)) bad.push(`${f} ${p}: ${s.slice(0, 160)}`);
      }
    }
    expect(seen).toBeGreaterThan(50_000);
    expect(bad).toEqual([]);
  });
  it('the check finds the old form, and lets nouns and stars pass', () => {
    for (const s of ['ચિત્ર દોર.', 'તું શું જુએ છે?', 'લખ કે શું થયું', 'નકશો જો.']) expect(YOU.test(s) || DO.test(s), s).toBe(true);
    for (const s of ['ચિત્ર દોરો.', 'તારો ચમકે છે', 'માપ અને આકાર', 'જો... તો...', 'વરસાદ પડે જો']) expect(YOU.test(s), s).toBe(false);
  });
});

describe('the safety lines of the activities outside the core subjects (D-287)', () => {
  const items = readSources(root).packs.flatMap((p) => p.items);
  const notes = (id: string) => items.find((i) => i.id === id)!.safety!.notes;
  const other = (lang: string, area: string, id: string) =>
    JSON.parse(readFileSync(join(root, `content/i18n/activities/${lang}-activity-${area}.json`), 'utf8')).items[id].safety.notes as string;
  it('dry beans with the youngest: an adult beside them, one at a time, counted back', () => {
    for (const [area, id] of [['projects', 'prj-bean-in-a-jar'], ['special-interests', 'spi-sprout-a-seed']]) {
      expect(notes(id)).toMatch(/one bean at a time.*never go in mouths, noses or ears/s);
      expect(other('hi', area, id)).toContain('मुँह, नाक या कान');
      expect(other('gu', area, id)).toContain('મોં, નાક કે કાન');
    }
  });
  it('every country project that cooks asks about food allergies, in three languages', () => {
    const world = items.filter((i) => i.id.startsWith('prj-world-'));
    expect(world.length).toBe(6);
    for (const i of world) {
      expect(i.safety!.notes, i.id).toMatch(/allergies/);
      expect(other('hi', 'projects', i.id), i.id).toContain('एलर्जी');
      expect(other('gu', 'projects', i.id), i.id).toContain('ઍલર્જી');
    }
  });
  it('binoculars never point at the Sun, and gas is for the emergency number', () => {
    for (const i of items.filter((x) => Object.values(x.versions ?? {}).some((v) => v.materials.some((m) => /binoculars/i.test(m))) && x.safety && x.area === 'nature-animals' && /bird/.test(x.id))) expect(i.safety!.notes, i.id).toMatch(/Never look at the Sun/);
    expect(notes('life-home-maintenance-check')).toMatch(/smell gas.*goes outside/);
  });
});
