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
 *
 * Round 22 (D-163): Hindi and Gujarati words are also matched in a folded form (see foldSpelling), so
 * a word typed the way a phone keyboard writes it finds the house spelling of the lessons.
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

/**
 * Round 22 (D-163): one form for the spellings a family may type differently from the lessons. The
 * lessons keep one house spelling per word (content/house-glossary.json), but a phone keyboard rarely
 * types the nuqta or the chandrabindu, and people write long or short i and u, a half n or the
 * anusvara, and the Gujarati ૅ and ૉ signs either way. Both the query and the texts are folded the
 * same way, so खाली finds ख़ाली, उंगली finds उँगली, हिन्दी finds हिंदी and બોટલ finds બૉટલ. Used for matching
 * only, never shown.
 */
export function foldSpelling(s: string): string {
  return (
    s
      // the nuqta (NFC writes क़ as क and a nuqta)
      .replace(/[\u093C\u0ABC]/g, '')
      // chandrabindu as anusvara
      .replace(/\u0901/g, '\u0902')
      .replace(/\u0A81/g, '\u0A82')
      // the open e and o (ॅ ॉ ऍ ऑ, ૅ ૉ ઍ ઑ) as e and o
      .replace(/\u0945/g, '\u0947')
      .replace(/\u0949/g, '\u094B')
      .replace(/\u090D/g, '\u090F')
      .replace(/\u0911/g, '\u0913')
      .replace(/\u0AC5/g, '\u0AC7')
      .replace(/\u0AC9/g, '\u0ACB')
      .replace(/\u0A8D/g, '\u0A8F')
      .replace(/\u0A91/g, '\u0A93')
      // long i and u as short
      .replace(/\u0940/g, '\u093F')
      .replace(/\u0942/g, '\u0941')
      .replace(/\u0908/g, '\u0907')
      .replace(/\u090A/g, '\u0909')
      .replace(/\u0AC0/g, '\u0ABF')
      .replace(/\u0AC2/g, '\u0AC1')
      .replace(/\u0A88/g, '\u0A87')
      .replace(/\u0A8A/g, '\u0A89')
      // a half nasal before a consonant as the anusvara (हिन्दी, हिंदी)
      .replace(/[\u0919\u091E\u0923\u0928\u092E]\u094D(?=[\u0915-\u0939])/g, '\u0902')
      .replace(/[\u0A99\u0A9E\u0AA3\u0AA8\u0AAE]\u0ACD(?=[\u0A95-\u0AB9])/g, '\u0A82')
      // ये and यि after a vowel as ए and इ (पहिये, पहिए; रसोइये, रसोइए)
      .replace(/([\u093E-\u094C\u0905-\u0914])\u092F([\u0947\u093F])/g, (_m, v: string, e: string) => v + (e === '\u0947' ? '\u090F' : '\u0907'))
      // श्रृ as शृ: the keyboard spelling of शृंखला (round 28)
      .replace(/\u0936\u094D\u0930\u0943/g, '\u0936\u0943')
  );
}

/** The form a text or query is matched in: normalised, then folded. */
export function matchForm(s: string): string {
  return foldSpelling(normalise(s));
}

export function queryWords(q: string): string[] {
  return [...new Set(matchForm(q).split(' ').filter(Boolean))];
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
    const titles = matchForm(fix([it.title, en?.[0], local?.[0]].filter(Boolean).join(' · ')));
    const rest = matchForm(fix([en?.[1], en?.[2], local?.[1], local?.[2]].filter(Boolean).join(' · ')));
    const usesText = matchForm(fix([en?.[3], local?.[3]].filter(Boolean).join(' · ')));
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
    if (score && [it.title, en?.[0], local?.[0]].some((t) => t && matchForm(fix(t)) === matchForm(query))) score += 10;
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
