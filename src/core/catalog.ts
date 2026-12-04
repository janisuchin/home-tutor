/**
 * The catalogue is the light index of all content items (no steps or long text), small enough to
 * load at start-up so the offline what-next engine can rank everything. Full items load per area.
 */
import type {
  AreaId,
  AreaPack,
  Competency,
  ContentItem,
  Ladder,
  Pathway,
  SafetyRating,
  SkillTree,
} from './content-types';
import type { LadderMeta } from './engine/ladder';

export interface ItemMeta {
  id: string;
  kind: ContentItem['kind'];
  area: AreaId;
  subject: string;
  title: string;
  emoji: string;
  ageBands: ContentItem['ageBands'];
  level: number;
  minutes: number;
  practical: boolean;
  rating?: SafetyRating;
  interests: string[];
  competencies: string[];
  skills: { tree: string; node: string }[];
  connects?: string[];
  languageHooks?: string[];
  healthModule?: ContentItem['healthModule'];
  /** Round 4: curriculum milestone, native countries and the web chunk holding the full item. */
  milestone?: string;
  countries?: string[];
  part?: string;
  game?: string;
  /** Round 5 (D-072): this item is a LEARN IT lesson for a ladder step; visible at any age. */
  step?: string;
}

export interface AreaMeta {
  area: AreaId;
  title: string;
  emoji: string;
  description: string;
  count: number;
}

export interface Catalog {
  version: string;
  areas: AreaMeta[];
  items: ItemMeta[];
  skillTrees: SkillTree[];
  competencies: Competency[];
  pathways: Pathway[];
  /** Round 5 (D-072): the light ladder of every core subject (the full ladders load on demand). */
  ladders?: LadderMeta[];
}

export function toLadderMeta(l: Ladder): LadderMeta {
  return {
    subject: l.subject,
    steps: l.steps.map((s) => ({ id: s.id, title: s.title, band: s.band, needs: s.needs, milestone: s.milestone, node: s.node, lessons: s.lessons, practice: s.practice })),
  };
}

export function toMeta(i: ContentItem): ItemMeta {
  const m: ItemMeta = {
    id: i.id,
    kind: i.kind,
    area: i.area,
    subject: i.subject,
    title: i.title,
    emoji: i.emoji,
    ageBands: i.ageBands,
    level: i.level,
    minutes: i.minutes,
    practical: i.practical,
    interests: i.interests,
    competencies: i.competencies,
    skills: i.skills,
  };
  if (i.safety) m.rating = i.safety.rating;
  if (i.connects?.length) m.connects = i.connects;
  if (i.languageHooks?.length) m.languageHooks = i.languageHooks;
  if (i.healthModule) m.healthModule = i.healthModule;
  if (i.milestone) m.milestone = i.milestone;
  if (i.countries?.length) m.countries = i.countries;
  if (i.game) m.game = i.game.id;
  if (i.learn) m.step = i.learn.step;
  return m;
}

export function buildCatalog(packs: AreaPack[], version: string, partOf?: Map<string, string>, ladders?: Ladder[]): Catalog {
  return {
    ...(ladders?.length ? { ladders: ladders.map(toLadderMeta) } : {}),
    version,
    areas: packs.map((p) => ({
      area: p.area,
      title: p.title,
      emoji: p.emoji,
      description: p.description,
      count: p.items.length,
    })),
    items: packs.flatMap((p) =>
      p.items.map((i) => {
        const m = toMeta(i);
        const part = partOf?.get(i.id);
        return part ? { ...m, part } : m;
      }),
    ),
    skillTrees: packs.flatMap((p) => p.skillTrees),
    competencies: packs.flatMap((p) => p.competencies),
    pathways: packs.flatMap((p) => p.pathways ?? []),
  };
}
