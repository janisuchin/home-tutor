/**
 * Round 15 (D-135): the search index of the explore list. For every activity, its title and
 * summary per language, written by `npm run content` (scripts/build-content.ts) into
 * src/content-generated/search/<lang>-search-<group>.json, one file per language and group (the six
 * core subjects and `other`). src/i18n/search.ts imports each one lazily, so each is its own chunk:
 *
 * - the English files (`en-search-*`) are shared chunks, precached like the other lazy screens, so
 *   English search works offline from the first visit;
 * - the Hindi and Gujarati files are translation chunks (scripts/pwa-precache.ts lists their names),
 *   cached with the language on first use and never precached, like every other translation.
 *
 * Built only from texts that already exist: the English packs (a LEARN IT lesson with both
 * framings), and for Hindi and Gujarati the top titles, the catalogue chunks, the LEARN IT lesson
 * chunks (both framings), the practice chunks and (round 16, D-138) the area chunks. An entry is [title, summary] or [title, summary,
 * more], where more is the other framing's title and summary (searched, not shown).
 * Round 18 (D-148): [title, summary, more, uses] for an activity with a Basic version: uses is its
 * materials (English from the packs; Hindi and Gujarati from the activity chunks, D-142 and D-146),
 * searched, and shown under the summary when a word was found there.
 *
 * Run: npx tsx scripts/search-index.ts (prints the sizes)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { readSources, type Sources } from './content-source';
import { coreSubjectName } from '../src/core/subjects';

export const SEARCH_LANGS = ['en', 'hi', 'gu'] as const;
export const SEARCH_GROUPS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography', 'other'] as const;
export type SearchGroup = (typeof SEARCH_GROUPS)[number];
export type SearchEntry = [string, string] | [string, string, string] | [string, string, string, string];
export interface SearchFile {
  language: string;
  group: SearchGroup;
  items: Record<string, SearchEntry>;
}
export const searchDir = (root: string) => join(root, 'src', 'content-generated', 'search');
export const searchBase = (lang: string, group: string) => `${lang}-search-${group}`;

const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
type Tr = { title?: unknown; summary?: unknown; learn?: { young?: Tr; older?: Tr }; versions?: { basic?: { materials?: unknown } } };

/** Round 18 (D-148): the Basic version's materials as one text, or ''. */
export function usesText(tr: Tr | undefined): string {
  const m = tr?.versions?.basic?.materials;
  return Array.isArray(m) ? m.map(s).filter(Boolean).join(' · ') : '';
}

/** An entry with `uses` added as the fourth element when there is one. */
const withUses = (e: SearchEntry, uses: string): SearchEntry => (uses ? [e[0], e[1], e[2] ?? '', uses] : e);

function readItems(f: string): Record<string, Tr> {
  return existsSync(f) ? ((JSON.parse(readFileSync(f, 'utf8')).items ?? {}) as Record<string, Tr>) : {};
}

/** Every translated title and summary of `lang`, by item id, in the order the lists use them. */
function translated(root: string, lang: string): Map<string, SearchEntry> {
  const out = new Map<string, SearchEntry>();
  const put = (id: string, tr: Tr) => {
    if (out.has(id)) return;
    const young = tr.learn?.young;
    const older = tr.learn?.older;
    if (young && s(young.title)) {
      const more = [s(older?.title), s(older?.summary)].filter(Boolean).join(' · ');
      out.set(id, more ? [s(young.title), s(young.summary), more] : [s(young.title), s(young.summary)]);
    } else if (s(tr.title)) out.set(id, [s(tr.title), s(tr.summary)]);
  };
  const i18n = join(root, 'content', 'i18n');
  const dirFiles = (d: string) => (existsSync(join(i18n, d)) ? readdirSync(join(i18n, d)).filter((f) => f.startsWith(`${lang}-`) && f.endsWith('.json')).sort() : []);
  // A LEARN IT lesson's list title is its young framing's title (as src/i18n/lessons.ts loadedItemTitle).
  for (const f of dirFiles('lessons')) for (const [id, tr] of Object.entries(readItems(join(i18n, 'lessons', f)))) put(id, tr);
  for (const [id, tr] of Object.entries(readItems(join(i18n, `${lang}.json`)))) put(id, tr);
  for (const f of dirFiles('catalog')) for (const [id, tr] of Object.entries(readItems(join(i18n, 'catalog', f)))) put(id, tr);
  for (const f of dirFiles('practice')) for (const [id, tr] of Object.entries(readItems(join(i18n, 'practice', f)))) put(id, tr);
  // Round 16 (D-138): the items outside the core subjects (the area chunks; the tree file has no items).
  for (const f of dirFiles('areas')) for (const [id, tr] of Object.entries(readItems(join(i18n, 'areas', f)))) put(id, tr);
  // Round 18 (D-148): what an activity needs, from its translated activity text (titles come from above).
  for (const f of dirFiles('activities'))
    for (const [id, tr] of Object.entries(readItems(join(i18n, 'activities', f)))) {
      const e = out.get(id);
      if (e) out.set(id, withUses(e, usesText(tr)));
    }
  return out;
}

/** The group of an item: its core subject, or other. */
export function searchGroup(item: { area: string; subject: string }): SearchGroup {
  const core = item.area === 'core-academics' ? coreSubjectName(item.subject) : undefined;
  return core ?? 'other';
}

/** The search files of every language and group, from the sources (pure; nothing is written). */
export function buildSearchIndex(root: string, src: Sources = readSources(root)): SearchFile[] {
  const items = src.packs.flatMap((p) => p.items);
  const files: SearchFile[] = [];
  for (const lang of SEARCH_LANGS) {
    const byGroup = new Map<SearchGroup, Record<string, SearchEntry>>(SEARCH_GROUPS.map((g) => [g, {}]));
    const tr = lang === 'en' ? undefined : translated(root, lang);
    for (const it of items) {
      let entry: SearchEntry | undefined;
      if (lang === 'en') {
        const older = (it as { learn?: { older?: Tr } }).learn?.older;
        const more = older ? [s(older.title), s(older.summary)].filter(Boolean).join(' · ') : '';
        entry = withUses(more ? [it.title, it.summary, more] : [it.title, it.summary], usesText(it as Tr));
      } else entry = tr!.get(it.id);
      if (entry) byGroup.get(searchGroup(it))![it.id] = entry;
    }
    for (const g of SEARCH_GROUPS) files.push({ language: lang, group: g, items: byGroup.get(g)! });
  }
  return files;
}

/** Writes the search files (called by scripts/build-content.ts). */
export function writeSearchIndex(root: string, src: Sources = readSources(root)): SearchFile[] {
  const dir = searchDir(root);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const files = buildSearchIndex(root, src);
  for (const f of files) writeFileSync(join(dir, `${searchBase(f.language, f.group)}.json`), JSON.stringify(f));
  return files;
}

if (process.argv[1]?.endsWith('search-index.ts')) {
  const root = join(__dirname, '..');
  const files = writeSearchIndex(root);
  for (const f of files) {
    const json = JSON.stringify(f);
    console.log(`${searchBase(f.language, f.group).padEnd(28)} ${String(Object.keys(f.items).length).padStart(4)} items  ${(gzipSync(json).length / 1024).toFixed(1)} KB gzip`);
  }
}
