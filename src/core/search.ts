/**
 * Round 15 (D-135): matching for the search box of the explore list. Pure and offline: given the
 * activities a learner may see and the title and summary texts per language that are loaded, it
 * returns the activities whose texts hold every word of the query, best first.
 *
 * Matching ignores case, punctuation and the invisible joiners of Indic scripts (ZWJ and ZWNJ), and
 * compares Unicode NFC forms, so a Hindi or Gujarati word typed on any keyboard matches. A word in
 * a title counts more than one in a summary, and a word that starts a title word more still.
 *
 * Round 18 (D-148): an entry may also hold what the activity needs (its Basic version's materials),
 * so a family can search for something they have at home (a ball, a box, rice). A hit found through
 * those words carries them in `uses`, and the list shows them under the summary.
 */

/**
 * [title, summary], [title, summary, more] or [title, summary, more, uses]: more is searched but not
 * shown (the other framing); uses (round 18) is what the activity needs, shown when a word matched it.
 */
export type SearchEntry = [string, string] | [string, string, string] | [string, string, string, string];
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
  /** Round 18 (D-148): what the activity needs, when a word of the query was found only there. */
  uses?: string;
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
    const usesText = normalise(fix([en?.[3], local?.[3]].filter(Boolean).join(' · ')));
    let score = 0;
    let byUses = false;
    for (const w of words) {
      let s = scoreWord(w, titles, rest);
      if (!s && usesText.includes(w)) {
        s = 1;
        byUses = true;
      }
      if (!s) {
        score = 0;
        break;
      }
      score += s;
    }
    // Round 18: a title that is exactly the query comes first (a Hindi career title can sit inside a
    // longer one, such as the vet inside the horse vet).
    if (score && [it.title, en?.[0], local?.[0]].some((t) => t && normalise(fix(t)) === normalise(query))) score += 10;
    if (score) {
      const hit: SearchHit = { id: it.id, title: fix(local?.[0] || en?.[0] || it.title), summary: fix(local?.[1] || en?.[1] || ''), score };
      const uses = local?.[3] || en?.[3];
      if (byUses && uses) hit.uses = fix(uses);
      hits.push(hit);
    }
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

/**
 * Round 17 (D-143): books and careers in the same search box. Their texts are English only (the book
 * list and the career list have no translations): a book is found by its title (or author), and by
 * why it is suggested, its genre, type and interests; a career by its title, and by its description,
 * family, subjects, interests and things to try at home.
 */
export function bookSearchTexts(books: readonly { id: string; title: string; author: string; why: string; genre: string; type: string; interests: readonly string[] }[]): SearchTexts {
  return Object.fromEntries(books.map((b) => [b.id, [`${b.title} · ${b.author}`, b.why, [b.genre, b.type, ...b.interests].join(' · ')]]));
}

export function careerSearchTexts(
  careers: readonly { id: string; title: string; description: string; family: string; subjects: readonly string[]; interests: readonly string[]; tryAtHome: readonly string[] }[],
): SearchTexts {
  return Object.fromEntries(careers.map((c) => [c.id, [c.title, c.description, [c.family, ...c.subjects, ...c.interests, ...c.tryAtHome].join(' · ')]]));
}
