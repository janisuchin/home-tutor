/** Hindi and Gujarati titles and summaries for the most recommended items (round 4, goal 6; D-071). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { topItems } from '../scripts/top-items';
import { itemText, loadItemTexts } from '../src/i18n/items';

const items = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));
const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

describe.each(['hi', 'gu'])('%s item texts', (lang) => {
  const file = JSON.parse(readFileSync(join(root, 'content', 'i18n', `${lang}.json`), 'utf8')) as { language: string; items: Record<string, { title: string; summary: string }> };
  it('covers at least 100 items, all real, translated, with the same tokens', () => {
    const entries = Object.entries(file.items);
    expect(file.language).toBe(lang);
    expect(entries.length).toBeGreaterThanOrEqual(100);
    const script = lang === 'hi' ? /[ऀ-ॿ]/ : /[઀-૿]/;
    for (const [id, tr] of entries) {
      const en = items.get(id);
      expect(en, id).toBeDefined();
      expect(tr.title).not.toBe(en!.title);
      expect(tr.summary).not.toBe(en!.summary);
      expect(script.test(tr.title + tr.summary), id).toBe(true);
      expect(tokens(tr.title)).toBe(tokens(en!.title));
      expect(tokens(tr.summary)).toBe(tokens(en!.summary));
    }
  });
  it('includes most of the items the engine recommends most often today', () => {
    const top = topItems(root, 100);
    const have = top.filter((id) => id in file.items).length;
    expect(have).toBeGreaterThanOrEqual(80); // content changes can shift the list a little
  });
  it('replaces title and summary only when the language is on and the file has loaded', async () => {
    const [id] = Object.keys(file.items);
    const en = items.get(id)!;
    expect(itemText(en, lang).title).toBe(en.title); // not loaded yet: English
    await loadItemTexts(lang);
    expect(itemText(en, lang).title).toBe(file.items[id].title);
    expect(itemText(en, lang).summary).toBe(file.items[id].summary);
    expect(itemText(en, 'en').title).toBe(en.title);
    expect(itemText({ id: 'no-such', title: 'X', summary: 'Y' }, lang).title).toBe('X');
  });
});
