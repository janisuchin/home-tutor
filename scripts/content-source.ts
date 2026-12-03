/**
 * Reads the content sources: one AreaPack per area in content/areas/, plus the round-4 core
 * curriculum files content/curriculum/<subject>.json ({ items }) merged into core-academics (D-060).
 * Used by the validator and the content build so both see exactly the same packs.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { AREA_IDS, type AreaPack, type ContentItem, type CurriculumSpine } from '../src/core/content-types';

export const CURRICULUM_FILES = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];

export interface Sources {
  packs: AreaPack[];
  /** Which file each curriculum item came from (for messages and per-subject web chunks). */
  curriculumItems: Map<string, ContentItem[]>;
  spine?: CurriculumSpine;
  errors: string[];
}

export function readSources(root: string): Sources {
  const errors: string[] = [];
  const packs: AreaPack[] = [];
  const areasDir = join(root, 'content', 'areas');
  for (const area of AREA_IDS) {
    const f = join(areasDir, `${area}.json`);
    if (!existsSync(f)) {
      errors.push(`missing content pack content/areas/${area}.json`);
      continue;
    }
    try {
      packs.push(JSON.parse(readFileSync(f, 'utf8')));
    } catch (e) {
      errors.push(`content/areas/${area}.json is not valid JSON: ${(e as Error).message}`);
    }
  }
  for (const f of readdirSync(areasDir))
    if (!AREA_IDS.includes(f.replace(/\.json$/, '') as any)) errors.push(`unexpected file content/areas/${f}`);

  const curDir = join(root, 'content', 'curriculum');
  const curriculumItems = new Map<string, ContentItem[]>();
  let spine: CurriculumSpine | undefined;
  if (existsSync(curDir)) {
    for (const f of readdirSync(curDir)) {
      const name = f.replace(/\.json$/, '');
      if (name === 'spine') continue;
      if (!CURRICULUM_FILES.includes(name)) errors.push(`unexpected file content/curriculum/${f}`);
    }
    const sp = join(curDir, 'spine.json');
    if (existsSync(sp)) spine = JSON.parse(readFileSync(sp, 'utf8'));
    else errors.push('missing content/curriculum/spine.json');
    for (const name of CURRICULUM_FILES) {
      const f = join(curDir, `${name}.json`);
      if (!existsSync(f)) continue;
      try {
        const items = (JSON.parse(readFileSync(f, 'utf8')) as { items: ContentItem[] }).items ?? [];
        curriculumItems.set(name, items);
      } catch (e) {
        errors.push(`content/curriculum/${name}.json is not valid JSON: ${(e as Error).message}`);
      }
    }
  }
  const core = packs.find((p) => p.area === 'core-academics');
  if (core) for (const items of curriculumItems.values()) core.items = [...core.items, ...items];
  return { packs, curriculumItems, spine, errors };
}
