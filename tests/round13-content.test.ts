/**
 * Round 13 content: Hindi and Gujarati for the practice items of the 3-5 and 6-8 ladder steps, the
 * young tiers of lazy chunks (D-126). With them every practice item of every ladder step is translated.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readSources } from '../scripts/content-source';
import { checkPracticeChunks, practiceChunkName, practiceIds, PRACTICE_SUBJECTS, TIER_IDS } from '../scripts/practice-i18n';
import { practiceChunkFor } from '../src/i18n/lessons';

const root = join(__dirname, '..');
const src = readSources(root);
const allById = new Map(src.packs.flatMap((p) => p.items).map((i) => [i.id, i]));

describe('every translated practice item is loaded by the app (D-126)', () => {
  it('each item of every practice chunk asks for that chunk, biology items on the science ladder too', () => {
    const files = readdirSync(join(root, 'content', 'i18n', 'practice')).filter((f) => f.startsWith('hi-'));
    expect(files.length).toBe(PRACTICE_SUBJECTS.length * TIER_IDS.length);
    let n = 0;
    for (const f of files) {
      const chunk = `practice-${f.slice(3, -5)}`.replace(/-911$/, '');
      const data = JSON.parse(readFileSync(join(root, 'content', 'i18n', 'practice', f), 'utf8'));
      for (const id of Object.keys(data.items)) {
        n++;
        expect(practiceChunkFor(allById.get(id)!), `${f} ${id}`).toContain(chunk);
      }
    }
    expect(n).toBeGreaterThan(480);
    expect(practiceChunkFor({ id: 'x', subject: 'biology', ageBands: ['3-5'] })).toEqual(['practice-science-35']);
  });
  it('an item on steps of two tiers goes to the tier that loads it for its own band', () => {
    const ids = (t: (typeof TIER_IDS)[number], s: string) => practiceIds(root, t, src).get(s) ?? [];
    expect(allById.get('re-robot-blending')!.ageBands).toEqual(['6-8']);
    expect(ids('35', 'reading')).not.toContain('re-robot-blending');
    expect(ids('68', 'reading')).toContain('re-robot-blending');
    expect(ids('68', 'writing')).toContain('wr-letters-on-a-wire');
    // A 9-11 item sits on a 9-11 step, not on the 6-8 place-value step.
    expect(ids('911', 'mathematics')).toContain('ma-big-number-newsreader');
    expect(ids('68', 'mathematics')).toContain('ma-68-paper-hundreds');
  });
});

describe('Hindi and Gujarati practice items of the 3-5 and 6-8 steps (D-126)', () => {
  const tiers = [
    // 83 and 102: two 6-8 items listed on 3-5 and 6-8 steps load with the 6-8 tier (D-126).
    ['35', 83],
    ['68', 102],
  ] as const;
  for (const [tier, count] of tiers) {
    const want = practiceIds(root, tier, src);
    it(`${tier}: covers ${count} practice items, none already in an older tier, each loading its young chunk`, () => {
      const earlier = new Set(TIER_IDS.slice(0, TIER_IDS.indexOf(tier)).flatMap((t) => [...practiceIds(root, t, src).values()].flat()));
      expect(PRACTICE_SUBJECTS.every((s) => (want.get(s) ?? []).length > 0)).toBe(true);
      expect([...want.values()].flat().length).toBe(count);
      for (const [subject, ids] of want)
        for (const id of ids) {
          expect(earlier.has(id), id).toBe(false);
          expect(practiceChunkFor(allById.get(id)!), id).toContain(`practice-${subject}-${tier}`);
        }
    });
    for (const lang of ['hi', 'gu']) {
      it(`${lang} ${tier}: every one is translated, shaped like the English, and each chunk is under 60 KB gzip`, () => {
        const done = new Set<string>();
        expect(checkPracticeChunks(root, lang, allById, done, src, tier)).toEqual([]);
        expect(done.size).toBe(count);
        for (const s of PRACTICE_SUBJECTS) {
          const raw = readFileSync(join(root, practiceChunkName(lang, s, tier)));
          expect(gzipSync(raw).length, s).toBeLessThan(60 * 1024);
        }
      });
    }
  }
  it('numbers and option order in the young maths items are kept', () => {
    const nums = (x: string) => (x.match(/\d+(?:[.,]\d+)?/g) ?? []).sort().join(' ');
    for (const lang of ['hi', 'gu'])
      for (const tier of ['35', '68'] as const) {
        const items = JSON.parse(readFileSync(join(root, practiceChunkName(lang, 'mathematics', tier)), 'utf8')).items;
        for (const [id, tr] of Object.entries<any>(items)) {
          const en = allById.get(id)!;
          (en.check ?? []).forEach((c, i) => {
            expect(nums(tr.check[i].question), `${lang} ${id} ${i} q`).toBe(nums(c.question));
            c.options.forEach((o, j) => expect(nums(tr.check[i].options[j]), `${lang} ${id} ${i} ${j}`).toBe(nums(o)));
          });
        }
      }
  });
  it('every practice item of every ladder step of every band is now in Hindi and Gujarati', () => {
    for (const lang of ['hi', 'gu']) {
      const top = JSON.parse(readFileSync(join(root, 'content', 'i18n', `${lang}-lessons.json`), 'utf8')).items;
      const translated = new Set<string>(Object.keys(top));
      for (const tier of TIER_IDS)
        for (const s of PRACTICE_SUBJECTS) for (const id of Object.keys(JSON.parse(readFileSync(join(root, practiceChunkName(lang, s, tier)), 'utf8')).items)) translated.add(id);
      const missing: string[] = [];
      for (const l of src.ladders) for (const step of l.steps) for (const p of step.practice ?? []) if (!allById.get(p)?.learn && !translated.has(p)) missing.push(`${step.id}: ${p}`);
      expect(missing, lang).toEqual([]);
    }
  });
});
