/**
 * Round 15 (D-135): matching for the search box of the explore list. Pure and offline: given the
 * activities a learner may see and the title and summary texts per language that are loaded, it
 * returns the activities whose texts hold every word of the query, best first.
 *
 * Matching ignores case, punctuation and the invisible joiners of Indic scripts (ZWJ and ZWNJ), and
 * compares Unicode NFC forms, so a Hindi or Gujarati word typed on any keyboard matches. A word in
 * a title counts more than one in a summary, and a word that starts a title word more still.
 */

/** [title, summary] or [title, summary, more]: more is searched but not shown (the other framing). */
export type SearchEntry = [string, string] | [string, string, string];
export type SearchTexts = Record<string, SearchEntry>;

export interface Searchable {
  id: string;
  title: string;
  emoji?: string;
  area?: string;
}

export interface SearchHit {
  id: string;
  /** Shown: the title and summary in the UI language when loaded, else English. */
  title: string;
  summary: string;
  score: number;
}

export const MIN_QUERY = 2;

export function normalise(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‌‍]/g, '')
    .replace(/[.,:;!?()[\]{}"'‘’“”«»·…–—\-/\\|।॥]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function queryWords(q: string): string[] {
  return [...new Set(normalise(q).split(' ').filter(Boolean))];
}

function scoreWord(word: string, title: string, rest: string): number {
  const i = title.indexOf(word);
  if (i >= 0) return i === 0 || title[i - 1] === ' ' ? 5 : 3;
  return rest.includes(word) ? 1 : 0;
}

/**
 * The activities whose title or summary (in English or in the UI language) holds every word of the
 * query. `fix` turns tokens such as {cur} into the family's own words before matching and showing.
 */
export function searchActivities(
  items: readonly Searchable[],
  query: string,
  texts: { en?: SearchTexts; local?: SearchTexts },
  fix: (s: string) => string = (s) => s,
): SearchHit[] {
  const words = queryWords(query);
  if (!words.length || normalise(query).length < MIN_QUERY) return [];
  const hits: SearchHit[] = [];
  for (const it of items) {
    const en = texts.en?.[it.id];
    const local = texts.local?.[it.id];
    const titles = normalise(fix([it.title, en?.[0], local?.[0]].filter(Boolean).join(' · ')));
    const rest = normalise(fix([en?.[1], en?.[2], local?.[1], local?.[2]].filter(Boolean).join(' · ')));
    let score = 0;
    for (const w of words) {
      const s = scoreWord(w, titles, rest);
      if (!s) {
        score = 0;
        break;
      }
      score += s;
    }
    if (score) hits.push({ id: it.id, title: fix(local?.[0] || en?.[0] || it.title), summary: fix(local?.[1] || en?.[1] || ''), score });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}
