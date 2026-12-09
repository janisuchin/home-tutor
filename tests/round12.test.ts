/**
 * Round 12: the term's first and last day (D-121) for the class report and the class letter, and a
 * class report from a given day; ladder step titles laid over the ladders (D-122); the third practice
 * tier, 15-17 (D-120).
 */
import { describe, expect, it } from 'vitest';
import { termBounds, termStart } from '../src/core/engine/class-letter';
import { buildClassReport } from '../src/core/engine/class-report';
import { practiceChunkFor, PRACTICE_BANDS, PRACTICE_TIERS as APP_TIERS } from '../src/i18n/lessons';
import { PRACTICE_TIERS, TIER_IDS } from '../scripts/practice-i18n';
import { setStepTitles, stepTitle, titledLadders } from '../src/i18n/steps';
import { child as mk } from './helpers';

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();

describe('term dates (D-121)', () => {
  it('without a calendar: the default four-month blocks, ending the day before the next one', () => {
    expect(termBounds(at(2026, 12, 9))).toEqual({ start: '2026-09-01', end: '2026-12-31', custom: false });
    expect(termBounds(at(2026, 3, 1))).toEqual({ start: '2026-01-01', end: '2026-04-30', custom: false });
    expect(termBounds(at(2026, 8, 31, 23))).toEqual({ start: '2026-05-01', end: '2026-08-31', custom: false });
  });
  it("with the group's calendar: terms from the year start, the last one ending the day before the next school year", () => {
    const sep = { yearStart: '09-01', termMonths: 4 };
    expect(termBounds(at(2027, 2, 15), sep)).toEqual({ start: '2027-01-01', end: '2027-04-30', custom: true });
    expect(termBounds(at(2027, 8, 20), sep)).toEqual({ start: '2027-05-01', end: '2027-08-31', custom: true });
    const apr = { yearStart: '04-01', termMonths: 3 };
    expect(termBounds(at(2026, 12, 9), apr)).toMatchObject({ start: '2026-10-01', end: '2026-12-31' });
    expect(termBounds(at(2027, 3, 31), apr)).toMatchObject({ start: '2027-01-01', end: '2027-03-31' });
    expect(termBounds(at(2026, 12, 9), { yearStart: '06-15', termMonths: 6 })).toMatchObject({ start: '2026-06-15', end: '2026-12-14' });
    expect(termBounds(at(2026, 6, 14), { yearStart: '06-15', termMonths: 12 })).toMatchObject({ start: '2025-06-15', end: '2026-06-14' });
  });
  it('days past the end of a month are clamped, as for the start (D-116)', () => {
    const cal = { yearStart: '01-31', termMonths: 2 };
    expect(termBounds(at(2026, 10, 5), cal)).toMatchObject({ start: '2026-09-30', end: '2026-11-29' });
    expect(termBounds(at(2026, 12, 9), cal)).toMatchObject({ start: '2026-11-30', end: '2027-01-30' });
  });
  it('the start always agrees with termStart, today is inside, and a broken calendar falls back', () => {
    const cals = [undefined, { yearStart: '09-01', termMonths: 4 }, { yearStart: '04-01', termMonths: 3 }, { yearStart: '06-15', termMonths: 6 }, { yearStart: '02-29', termMonths: 2 }];
    for (let d = 0; d < 800; d += 3) {
      const now = at(2025, 1, 1) + d * 86_400_000;
      const today = new Date(now);
      const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      for (const c of cals) {
        const b = termBounds(now, c);
        expect(b.start).toBe(termStart(now, c));
        expect(b.start <= key && key <= b.end, `${key} ${JSON.stringify(c)} ${JSON.stringify(b)}`).toBe(true);
      }
    }
    expect(termBounds(at(2026, 12, 9), { yearStart: '13-01', termMonths: 4 } as any)).toEqual(termBounds(at(2026, 12, 9)));
  });
});

describe('class report from the first day of the term (D-121)', () => {
  const now = new Date('2026-11-25T12:00:00').getTime();
  const group = { id: 'g1', name: 'Class 4', kind: 'classroom' as const, childIds: ['a'], updatedAt: 1 };
  const kids = [mk({ id: 'a', name: 'Ana' })];
  const attendance = { '2026-09-02': ['a'], '2026-10-20': ['a'], '2026-11-24': ['a'], '2026-08-30': ['a'] };
  it('counts from the given day to today', () => {
    const r = buildClassReport(group, kids, attendance, [], undefined, { days: 1, from: '2026-09-01', now });
    expect(r.from).toBe('2026-09-01');
    expect(r.to).toBe('2026-11-25');
    expect(r.sessions).toBe(3);
  });
  it('ignores a malformed or future start day', () => {
    expect(buildClassReport(group, kids, attendance, [], undefined, { days: 7, from: 'soon', now }).sessions).toBe(1);
    expect(buildClassReport(group, kids, attendance, [], undefined, { days: 7, from: '2027-01-01', now }).from).toBe('2026-11-19');
  });
});

describe('ladder step titles (D-122)', () => {
  const ladders = [
    { subject: 'mathematics', steps: [{ id: 'a', title: 'Counting', band: '3-5', needs: [] as string[] }, { id: 'b', title: 'Adding', band: '3-5', needs: ['a'] }] },
  ];
  it('lays the titles over the ladders, keeps everything else, and falls back to English', () => {
    setStepTitles('hi', { a: 'गिनती' });
    const out = titledLadders(ladders, 'hi')!;
    expect(out[0].steps.map((s) => s.title)).toEqual(['गिनती', 'Adding']);
    expect(out[0].steps[1].needs).toEqual(['a']);
    expect(ladders[0].steps[0].title).toBe('Counting');
    expect(stepTitle({ id: 'a', title: 'Counting' }, 'hi')).toBe('गिनती');
    expect(stepTitle({ id: 'a', title: 'Counting' }, 'en')).toBe('Counting');
    setStepTitles('hi', undefined);
  });
  it('returns the same ladders when the language has no titles loaded', () => {
    expect(titledLadders(ladders, 'en')).toBe(ladders);
    expect(titledLadders(ladders, 'gu')).toBe(ladders);
    expect(titledLadders(undefined, 'hi')).toBeUndefined();
  });
});

describe('practice chunk tiers (D-120)', () => {
  it('each band loads one tier: 6-8 and 9-11 the 9-11 tier, 12-14 the 12-14 tier, 15-17 the 15-17 tier', () => {
    expect(practiceChunkFor({ id: 'ma-1214-x', subject: 'mathematics', ageBands: ['12-14'] })).toEqual(['practice-mathematics-1214']);
    expect(practiceChunkFor({ id: 'x', subject: 'history', ageBands: ['15-17'] })).toEqual(['practice-history-1517']);
    expect(practiceChunkFor({ id: 'x', subject: 'science', ageBands: ['12-14', '15-17'] })).toEqual(['practice-science-1214', 'practice-science-1517']);
    expect(practiceChunkFor({ id: 'x', subject: 'reading', ageBands: ['6-8'] })).toEqual(['practice-reading', 'practice-reading-68']);
    // Round 13 (D-126) adds the young tiers, so 3-5 items load a practice chunk too.
    expect(PRACTICE_BANDS).toEqual(['6-8', '9-11', '12-14', '15-17', '3-5']);
  });
  it('the app and the checker agree on every tier', () => {
    // Round 13 (D-126) appends the young tiers after the older ones; the first three are unchanged.
    expect(TIER_IDS).toEqual(['911', '1214', '1517', '35', '68']);
    expect(APP_TIERS.map((t) => t.bands)).toEqual(TIER_IDS.map((id) => [...PRACTICE_TIERS[id].items]));
    expect(APP_TIERS.map((t) => t.suffix)).toEqual(['', '-1214', '-1517', '-35', '-68']);
  });
});
