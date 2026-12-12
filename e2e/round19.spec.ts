/**
 * Round 19: the activity text of technology and AI, civics, languages and philosophy in Hindi and
 * Gujarati (D-150), the 389 books in Hindi and Gujarati on the books screens and in the explore
 * search (D-151), and the background save of a language in its save order (D-152).
 * Nothing here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));

async function chooseLanguage(page: Page, lang: 'hi' | 'gu' | 'en') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

test('a Hindi family sees a technology activity and a philosophy activity in Hindi', async ({ page }) => {
  const tech = read('content/i18n/activities/hi-activity-technology-ai.json').items['tech-first-program'];
  const phil = read('content/i18n/activities/hi-activity-philosophy-worldviews.json').items['phil-major-worldviews'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/tech-first-program');
  await expect(tid(page, 'item')).toContainText(tech.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(tech.safety.notes);
  await expect(tid(page, 'versions')).toContainText(tech.versions.basic.description);
  await expect(tid(page, 'adult-note')).toContainText(tech.adultNote);
  await expectNoSeriousA11y(page);
  await page.goto('/learn/child-0/item/phil-major-worldviews');
  await expect(tid(page, 'item')).toContainText(phil.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(phil.adultNote);
});

test('a Gujarati family sees a civics activity and a languages activity in Gujarati', async ({ page }) => {
  const civ = read('content/i18n/activities/gu-activity-civics-social.json').items['civ-child-rights'];
  const lang = read('content/i18n/activities/gu-activity-languages.json').items['lang-introduce-yourself'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/civ-child-rights');
  await expect(tid(page, 'item')).toContainText(civ.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(civ.adultNote);
  await page.goto('/learn/child-0/item/lang-introduce-yourself');
  await expect(tid(page, 'item')).toContainText(lang.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(lang.adultNote);
  await expectNoSeriousA11y(page);
});

test('the books in Hindi on the books screen and in the search, and in Gujarati on the reading list', async ({ page }) => {
  const id = 'black-beauty';
  const hi = read('content/i18n/books/hi-books.json');
  const book = (read('content/books.json') as { id: string; title: string; author: string; genre: string; band: string }[]).find((b) => b.id === id)!;
  expect(book.band).toBe('9-11');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/books');
  const card = tid(page, `book-${id}`);
  await expect(card).toContainText(hi.books[id].why, { timeout: 20_000 });
  await expect(card).toContainText(hi.books[id].contentNotes);
  await expect(card).toContainText(hi.genres[book.genre]);
  // The title and author stay as published.
  await expect(card).toContainText(book.title);
  await expect(card).toContainText(book.author);
  await expectNoSeriousA11y(page);

  // Found by a Hindi word of why it is suggested, shown in Hindi.
  const word = (hi.books[id].why as string).split(/[\s,.()।]+/).filter((w) => /[ऀ-ॿ]{4,}/.test(w)).sort((a, b) => b.length - a.length)[0];
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  await tid(page, 'explore-search').fill(word);
  await expect(tid(page, `search-book-${id}`)).toContainText(hi.books[id].why, { timeout: 20_000 });

  // The parent's reading list in Gujarati.
  const gu = read('content/i18n/books/gu-books.json');
  await chooseLanguage(page, 'gu');
  await page.goto('/parent/books');
  await enterPin(page);
  // The reading list opens on ages 6-8; Black Beauty is a 9-11 book.
  await tid(page, 'books-band-9-11').click();
  await expect(tid(page, `pbook-${id}`)).toContainText(gu.books[id].why, { timeout: 20_000 });
  await expect(tid(page, `pbook-${id}`)).toContainText(gu.genres[book.genre]);
});

test('the worker saves a language with the screens and titles first and the careers and books last', async ({ page }) => {
  await page.goto('/');
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const langs = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]) as Record<string, string[]>;
  for (const lang of ['hi', 'gu']) {
    const list = langs[lang];
    const at = (re: RegExp) => list.findIndex((p) => re.test(p));
    const base = (name: string) => new RegExp(`/${name}-[0-9a-f]{32}\\.js$`);
    expect(at(base(lang)), lang).toBe(0);
    expect(at(base(`${lang}-steps`))).toBeLessThan(at(base(`${lang}-lessons`)));
    expect(at(base(`${lang}-lessons`))).toBeLessThan(at(base(`${lang}-activity-languages`)));
    expect(at(base(`${lang}-activity-languages`))).toBeLessThan(at(base(`${lang}-books`)));
    expect(list.slice(-2).every((p) => base(`${lang}-books`).test(p) || base(`${lang}-careers`).test(p)), lang).toBe(true);
  }
});
