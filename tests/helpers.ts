import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AREA_IDS, type AreaPack } from '../src/core/content-types';
import { readSources } from '../scripts/content-source';
import { buildCatalog, type Catalog } from '../src/core/catalog';
import { newChild, DEFAULT_FAMILY_SETTINGS, type Child, type Family } from '../src/core/model';

export const root = join(__dirname, '..');
/** All packs as the app sees them: the area files with the curriculum items merged in (round 4). */
export function loadPacks(): AreaPack[] {
  const { packs } = readSources(root);
  return AREA_IDS.map((a) => packs.find((p) => p.area === a)!);
}
let cached: Catalog | undefined;
export function catalog(): Catalog {
  cached ??= buildCatalog(loadPacks(), 'test', undefined, readSources(root).ladders);
  return cached;
}
export const NOW = new Date('2026-11-25T10:00:00Z').getTime();
export function child(p: Partial<Child> = {}): Child {
  return newChild({ id: p.id ?? 'c1', familyId: 'f1', name: p.name ?? 'Asha', birth: p.birth ?? '2018-03', ...p });
}
export function family(p: Partial<Family> = {}): Family {
  return { id: 'f1', name: 'Test', mode: 'A', country: 'IN', settings: { ...DEFAULT_FAMILY_SETTINGS }, updatedAt: NOW, ...p };
}
