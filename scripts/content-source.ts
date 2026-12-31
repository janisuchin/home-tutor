/**
 * Reads the content sources: one AreaPack per area in content/areas/, plus the round-4 core
 * curriculum files content/curriculum/<subject>.json ({ items }) merged into core-academics (D-060).
 * Used by the validator and the content build so both see exactly the same packs.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { AREA_IDS, type AreaPack, type ContentItem, type CurriculumSpine, type FoundationLesson, type Ladder } from '../src/core/content-types';

export const CURRICULUM_FILES = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'];

export interface Sources {
  packs: AreaPack[];
  /** Which file each curriculum item came from (for messages and per-subject web chunks). */
  curriculumItems: Map<string, ContentItem[]>;
  spine?: CurriculumSpine;
  /** Round 5 (D-072): one ladder per core subject, content/curriculum/ladders/<subject>.json. */
  ladders: Ladder[];
  /** LEARN IT lessons as written (before expansion), per subject. */
  foundations: Map<string, FoundationLesson[]>;
  errors: string[];
}

/**
 * A LEARN IT lesson becomes an ordinary core item: the young framing gives the title, summary,
 * steps, hook and mastery check, so every existing screen, check and engine rule works with it.
 */
export function expandLesson(l: FoundationLesson, ladder: Ladder): ContentItem {
  const step = ladder.steps.find((s) => s.id === l.step);
  const y = l.young;
  const item: ContentItem = {
    id: l.id,
    kind: 'lesson',
    area: 'core-academics',
    subject: ladder.subject,
    title: y?.title,
    emoji: l.emoji,
    ageBands: step ? [step.band] : [],
    level: l.level,
    minutes: l.minutes,
    summary: y?.summary,
    steps: y ? [y.see, y.draw, y.write] : [],
    practical: false,
    competencies: [],
    skills: step ? [step.node] : [],
    interests: l.interests ?? [],
    check: y?.check,
    adultNote: l.adultNote,
    milestone: step?.milestone,
    hook: { kind: l.hookKind, text: y?.why },
    homeObjects: l.homeObjects,
    learn: { step: l.step, young: l.young, older: l.older, another: l.another },
  };
  if (l.smallThings) item.smallThings = l.smallThings;
  if (l.game) item.game = l.game;
  if (l.realWorld) item.realWorld = l.realWorld;
  return item;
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
      if (name === 'spine' || ((name === 'ladders' || name === 'foundations') && statSync(join(curDir, f)).isDirectory())) continue;
      if (!CURRICULUM_FILES.some((n) => name === n || name.startsWith(`${n}-`))) errors.push(`unexpected file content/curriculum/${f}`);
    }
    const sp = join(curDir, 'spine.json');
    if (existsSync(sp)) spine = JSON.parse(readFileSync(sp, 'utf8'));
    else errors.push('missing content/curriculum/spine.json');
    // A subject may be split over several files: history.json plus country packs such as history-gb.json (round 5).
    for (const f of readdirSync(curDir)) {
      if (!f.endsWith('.json') || f === 'spine.json') continue;
      const name = CURRICULUM_FILES.find((n) => f === `${n}.json` || f.startsWith(`${n}-`));
      if (!name) continue;
      try {
        const items = (JSON.parse(readFileSync(join(curDir, f), 'utf8')) as { items: ContentItem[] }).items ?? [];
        curriculumItems.set(name, [...(curriculumItems.get(name) ?? []), ...items]);
      } catch (e) {
        errors.push(`content/curriculum/${f} is not valid JSON: ${(e as Error).message}`);
      }
    }
  }
  const ladders: Ladder[] = [];
  const foundations = new Map<string, FoundationLesson[]>();
  const subjectFiles = (dir: string, name: string) =>
    existsSync(dir)
      ? readdirSync(dir)
          .filter((f) => f === `${name}.json` || (f.startsWith(`${name}-`) && f.endsWith('.json')))
          .sort((a, b) => (a === `${name}.json` ? -1 : b === `${name}.json` ? 1 : a.localeCompare(b)))
      : [];
  for (const name of CURRICULUM_FILES) {
    // A subject may be split over several files (mathematics.json, mathematics-2.json): steps keep file order.
    const lfs = subjectFiles(join(curDir, 'ladders'), name);
    if (!lfs.length) continue;
    const ladder: Ladder = { subject: name as Ladder['subject'], steps: [] };
    for (const f of lfs) {
      try {
        const part = JSON.parse(readFileSync(join(curDir, 'ladders', f), 'utf8')) as Ladder;
        if (part.subject !== name) errors.push(`content/curriculum/ladders/${f}: subject must be ${name}`);
        if (part.note && !ladder.note) ladder.note = part.note;
        ladder.steps.push(...(part.steps ?? []));
      } catch (e) {
        errors.push(`content/curriculum/ladders/${f} is not valid JSON: ${(e as Error).message}`);
      }
    }
    ladders.push(ladder);
    const lessons: FoundationLesson[] = [];
    for (const f of subjectFiles(join(curDir, 'foundations'), name)) {
      try {
        lessons.push(...((JSON.parse(readFileSync(join(curDir, 'foundations', f), 'utf8')) as { lessons: FoundationLesson[] }).lessons ?? []));
      } catch (e) {
        errors.push(`content/curriculum/foundations/${f} is not valid JSON: ${(e as Error).message}`);
      }
    }
    foundations.set(name, lessons);
    if (lessons.length) curriculumItems.set(`${name}-foundations`, lessons.map((l) => expandLesson(l, ladder)));
  }
  const core = packs.find((p) => p.area === 'core-academics');
  if (core) for (const items of curriculumItems.values()) core.items = [...core.items, ...items];
  return { packs, curriculumItems, spine, ladders, foundations, errors };
}
