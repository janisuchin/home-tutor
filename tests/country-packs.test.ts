/** History and geography tracks for GB, US and PK (round 5, goal 3). */
import { describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { NATIVE_PACKS } from '../scripts/validate-curriculum';
import { AGE_BANDS } from '../src/core/content-types';

const core = readSources(root).curriculumItems;
const all = [...core.values()].flat();

describe.each(['GB', 'US', 'PK'])('%s track', (c) => {
  const own = all.filter((i) => i.countries?.includes(c));
  it('has at least 6 history and geography items in every band, both subjects in each', () => {
    expect(NATIVE_PACKS[c]).toBe(6);
    for (const b of AGE_BANDS) {
      const inBand = own.filter((i) => i.ageBands.includes(b));
      expect(inBand.length, `${c} ${b}`).toBeGreaterThanOrEqual(6);
      expect(inBand.some((i) => i.subject.toLowerCase().startsWith('hist'))).toBe(true);
      expect(inBand.some((i) => i.subject.toLowerCase().startsWith('geo'))).toBe(true);
    }
  });
  it('names https sources on every item', () => {
    for (const i of own) expect((i.sources ?? []).some((s: any) => /^https:\/\//.test(typeof s === 'string' ? s : s.url)), i.id).toBe(true);
  });
});
