/** Round 4: subjects, the curriculum spine, country-native learning, books by place and the look ladder. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { catalog, child, family, loadPacks, NOW, root } from './helpers';
import { CORE_SUBJECTS, AGE_BANDS, type ContentItem } from '../src/core/content-types';
import { coreSubjectOf, subjectProgress } from '../src/core/subjects';
import { currencyFor, learnerCountries, localise, regionsOf, sameRegion } from '../src/core/places';
import { visibilityFor } from '../src/core/engine/gating';
import { nativeMilestonesFor, recommend } from '../src/core/engine/recommend';
import { bookPlace } from '../src/core/engine/books';
import { validateCurriculum } from '../scripts/validate-curriculum';
import { readSources } from '../scripts/content-source';
import { curriculumDoc } from '../scripts/curriculum-doc';
import { LOOKS, activeTheme, childThemes, contrast, contrastPairs, parentThemes, reachedStage, schoolThemesOpen, stageForAge, themeForChild } from '../src/ui/looks';

const now = new Date(NOW);

describe('core subjects and the spine', () => {
  const cat = catalog();
  it('has six subjects, each with items in every band', () => {
    for (const s of CORE_SUBJECTS)
      for (const b of AGE_BANDS) {
        const n = cat.items.filter((i) => coreSubjectOf(i) === s && i.ageBands.includes(b) && !i.countries?.length).length;
        expect(n, `${s} ${b}`).toBeGreaterThan(0);
      }
  });
  it('maps physics, chemistry and biology to science; other areas have no core subject', () => {
    expect(coreSubjectOf({ area: 'core-academics', subject: 'physics' })).toBe('science');
    expect(coreSubjectOf({ area: 'core-academics', subject: 'history' })).toBe('history');
    expect(coreSubjectOf({ area: 'life-skills', subject: 'mathematics' })).toBeUndefined();
  });
  it('counts progress per subject in the child band', () => {
    const first = cat.items.find((i) => coreSubjectOf(i) === 'writing' && i.ageBands.includes('6-8'))!;
    const p = subjectProgress(cat.items, '6-8', new Set([first.id]));
    const w = p.find((x) => x.subject === 'writing')!;
    expect(w.doneInBand).toBe(1);
    expect(w.inBand).toBeGreaterThanOrEqual(6);
  });
  it('the shipped content passes the curriculum validator, which catches a broken item', () => {
    const src = readSources(root);
    expect(src.errors).toEqual([]);
    const trees = new Map(src.packs.flatMap((p) => p.skillTrees).map((t) => [t.id, new Set(t.nodes.map((n) => n.id))]));
    const all = src.packs.flatMap((p) => p.items);
    expect(validateCurriculum(all, trees, src.spine, {})).toEqual([]);
    const k = all.findIndex((i) => i.milestone);
    const bad: ContentItem = { ...all[k], milestone: 'no-such', hook: undefined, homeObjects: [] };
    const errs = validateCurriculum([...all.slice(0, k), bad, ...all.slice(k + 1)], trees, src.spine, {});
    expect(errs.some((e) => e.includes('no-such') || e.includes('milestone'))).toBe(true);
    expect(errs.some((e) => e.includes('hook'))).toBe(true);
  });
  it('docs/CURRICULUM.md is up to date (run npx tsx scripts/curriculum-doc.ts)', () => {
    // Round 12: a Windows checkout may turn the line endings into CRLF.
    expect(readFileSync(join(root, 'docs', 'CURRICULUM.md'), 'utf8').replace(/\r\n/g, '\n')).toBe(curriculumDoc(root));
  });
  it('every core item opens with a hook, uses things at home and has a kind check', () => {
    const core = loadPacks().find((p) => p.area === 'core-academics')!.items.filter((i) => i.milestone);
    expect(core.length).toBeGreaterThanOrEqual(300);
    for (const i of core) {
      expect(i.hook?.text, i.id).toBeTruthy();
      expect(i.homeObjects?.length, i.id).toBeGreaterThan(0);
      for (const c of i.check ?? []) expect(c.explain.length, i.id).toBeGreaterThan(5);
    }
  });
});

describe('country-native learning', () => {
  const cat = catalog();
  const inItem = cat.items.find((i) => i.countries?.includes('IN') && i.ageBands.includes('9-11'))!;
  const kid = child({ birth: '2016-05' });
  it('shows a native item only for its home or heritage country', () => {
    expect(visibilityFor(inItem, kid, family({ country: 'IN' }), now, { strict: true }).visible).toBe(true);
    expect(visibilityFor(inItem, kid, family({ country: 'GB' }), now, { strict: true })).toMatchObject({ visible: false, reason: 'country' });
    expect(visibilityFor(inItem, kid, family({ country: 'GB', heritageCountry: 'IN' }), now, { strict: true }).visible).toBe(true);
  });
  it('the native item wins over a neutral item for the same milestone, then the heritage one', () => {
    const home = nativeMilestonesFor(kid, family({ country: 'IN' }), cat, NOW, true);
    expect(home.has(inItem.milestone!)).toBe(true);
    const recs = recommend(kid, family({ country: 'IN' }), cat, [], { now: NOW, strict: true });
    const native = recs.find((r) => r.item.id === inItem.id);
    const neutral = recs.find((r) => r.item.milestone === inItem.milestone && !r.item.countries?.length);
    if (native && neutral) expect(native.score).toBeGreaterThan(neutral.score);
    const heritageRecs = recommend(kid, family({ country: 'GB', heritageCountry: 'IN' }), cat, [], { now: NOW, strict: true });
    const h = heritageRecs.find((r) => r.item.id === inItem.id);
    if (h) expect(h.reasons.some((r) => r.key === 'reason.heritage')).toBe(true);
  });
  it('fills in the currency and the country name', () => {
    expect(localise({ a: ['Pay {cur}5 in {curName}', 'in {country}'] }, 'IN')).toEqual({ a: ['Pay ₹5 in rupees', 'in India'] });
    expect(localise('{cur}2', 'AE')).toBe('AED 2');
    expect(currencyFor('ZZ').name).toBe('coins');
    expect(localise('{country}', 'OTHER')).toBe('your country');
  });
  it('knows regions and which country is home', () => {
    expect(regionsOf('IN')).toEqual(['south-asia']);
    expect(sameRegion('IN', 'PK')).toBe(true);
    expect(sameRegion('IN', 'GB')).toBe(false);
    expect(learnerCountries('GB', 'IN', 'IN')).toEqual({ home: 'IN', heritage: undefined });
    expect(learnerCountries('GB', 'OTHER', 'AE')).toEqual({ home: 'GB', heritage: 'AE' });
  });
  it('sorts books into country, heritage, region and world', () => {
    expect(bookPlace({ countries: ['IN'] }, 'IN', 'AE')).toBe('country');
    expect(bookPlace({ countries: ['AE'] }, 'IN', 'AE')).toBe('heritage');
    expect(bookPlace({ countries: ['PK'] }, 'IN', undefined)).toBe('region');
    expect(bookPlace({ countries: ['US'] }, 'IN', undefined)).toBe('world');
    expect(bookPlace({}, 'IN', undefined)).toBe('world');
    // D-076: a family in the UK with Pakistani heritage sees South Asian books as heritage books.
    expect(bookPlace({ countries: ['IN'] }, 'GB', 'PK')).toBe('heritage');
    expect(bookPlace({ countries: ['FR'] }, 'GB', 'PK')).toBe('region');
  });
  it('India and the Arab world have at least 5 books per band, the other countries 3', () => {
    const books = JSON.parse(readFileSync(join(root, 'content', 'books.json'), 'utf8')) as { band: string; countries?: string[] }[];
    const arab = regionsOf('AE').length ? ['AE', 'SA', 'EG', 'JO', 'LB', 'SY', 'PS', 'IQ', 'KW', 'QA', 'BH', 'OM', 'YE', 'MA', 'DZ', 'TN', 'LY', 'SD'] : [];
    const count = (codes: string[], b: string) => books.filter((x) => x.band === b && x.countries?.some((c) => codes.includes(c))).length;
    for (const b of AGE_BANDS) {
      expect(count(['IN'], b), `IN ${b}`).toBeGreaterThanOrEqual(5);
      expect(count(arab, b), `Arab ${b}`).toBeGreaterThanOrEqual(5);
      for (const c of ['GB', 'US', 'PK', 'PH', 'NG', 'KE', 'ZA', 'BR']) expect(count([c], b), `${c} ${b}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('the look ladder', () => {
  it('every palette passes WCAG AA for its text pairs', () => {
    for (const look of Object.values(LOOKS))
      for (const [name, fg, bg] of contrastPairs(look.palette)) expect(contrast(fg, bg), `${look.id} ${name}`).toBeGreaterThanOrEqual(4.5);
  });
  it('follows age, and a level-up moves at most one stage ahead', () => {
    expect([3, 6, 9, 12, 15].map(stageForAge)).toEqual([0, 1, 2, 3, 4]);
    expect(reachedStage(undefined, 7, 5)).toBe(2); // a strong 7-year-old reaches the classroom look
    expect(reachedStage(undefined, 4, 9)).toBe(1); // but never more than one stage ahead
  });
  it('never goes back on its own', () => {
    expect(reachedStage(3, 9, 0)).toBe(3); // stored stage wins over a younger age or a lower level
    expect(themeForChild({ birth: '2017-01', lookReached: 3 }, now).stage).toBe(3);
  });
  it('opens the chalkboard and notebook themes from age 8 or the 9-11 stage', () => {
    expect(schoolThemesOpen(7, 1)).toBe(false);
    expect(schoolThemesOpen(8, 1)).toBe(true);
    expect(schoolThemesOpen(7, 2)).toBe(true);
    expect(childThemes(6, 1)).toEqual(['bright']);
    expect(childThemes(9, 2)).toEqual(['classroom', 'chalkboard', 'notebook']);
  });
  it('a parent may pick an earlier look by hand and lock it; a child cannot pick an earlier one', () => {
    expect(parentThemes(10, 2)).toContain('playful');
    expect(activeTheme(2, 10, 'playful', true)).toBe('playful');
    expect(activeTheme(2, 10, 'chalkboard', false)).toBe('chalkboard');
    expect(activeTheme(1, 6, 'chalkboard', false)).toBe('bright'); // not open yet
  });
  it('Sprout is off by default for 15-17', () => {
    expect(themeForChild({ birth: '2010-01' }, now).sprout).toBe(false);
    expect(themeForChild({ birth: '2019-01' }, now).sprout).toBe(true);
  });
});
