/**
 * Lists the items the engine recommends most often (round 4, goal 6): it asks the engine for the
 * top 12 of sample learners (every age 3-17, a few countries, with and without interests) and
 * counts how often each item appears. Used to pick which items get Hindi and Gujarati titles first.
 * Run: npx tsx scripts/top-items.ts [count]
 */
import { readSources } from './content-source';
import { buildCatalog } from '../src/core/catalog';
import { newChild, DEFAULT_FAMILY_SETTINGS, type Family } from '../src/core/model';
import { recommend } from '../src/core/engine/recommend';
import { join } from 'node:path';

export function topItems(root: string, count = 100, now = Date.UTC(2026, 11, 1)): string[] {
  const { packs, ladders } = readSources(root);
  const catalog = buildCatalog(packs, 'top', undefined, ladders);
  const tally = new Map<string, number>();
  const interestSets = [[], ['animals', 'space'], ['cooking', 'art'], ['sport', 'technology']];
  for (const country of ['IN', 'AE', 'GB', 'US', 'PK']) {
    const family: Family = { id: 'f', name: 'F', mode: 'A', country, settings: { ...DEFAULT_FAMILY_SETTINGS }, updatedAt: now };
    for (let age = 3; age <= 17; age++)
      for (const [k, interests] of interestSets.entries()) {
        const y = new Date(now).getUTCFullYear() - age;
        const child = newChild({ id: `c-${country}-${age}-${k}`, familyId: 'f', name: 'A', birth: `${y}-01`, country, interests });
        for (const r of recommend(child, family, catalog, [], { now, strict: true }).slice(0, 12)) tally.set(r.item.id, (tally.get(r.item.id) ?? 0) + 1);
      }
  }
  return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, count).map(([id]) => id);
}

if (process.argv[1]?.endsWith('top-items.ts')) console.log(topItems(join(__dirname, '..'), Number(process.argv[2] ?? 100)).join('\n'));
