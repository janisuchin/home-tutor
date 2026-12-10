/**
 * Round 17: the idea and how to teach it of the ladder steps in Hindi and Gujarati (D-141), the
 * activity text of the life-skills and projects items in Hindi and Gujarati (D-142), and books and
 * careers in the explore search (D-143). Nothing here signs up.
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

test('the adult ladder view shows the idea and how to teach it in Hindi, in English for an English family', async ({ page }) => {
  const hi = read('content/i18n/steps/hi-step-teach-mathematics.json').steps['mf-what-is-a-number'];
  await seed(page, { children: [{ name: 'Asha', birth: '2019-03' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/parent/ladder?child=child-0&subject=mathematics');
  await enterPin(page);
  await expect(tid(page, 'adult-ladder')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'teach-mf-what-is-a-number')).toContainText(hi.teach, { timeout: 20_000 });
  await expect(tid(page, 'step-mf-what-is-a-number')).toContainText(hi.idea);
  await expectNoSeriousA11y(page);

  await chooseLanguage(page, 'en');
  const en = read('content/curriculum/ladders/mathematics.json').steps.find((s: { id: string }) => s.id === 'mf-what-is-a-number');
  await page.goto('/parent/ladder?child=child-0&subject=mathematics');
  await enterPin(page);
  await expect(tid(page, 'teach-mf-what-is-a-number')).toContainText(en.teach, { timeout: 20_000 });
});

test('a Gujarati family sees a life-skills activity in Gujarati: steps, safety, versions and the adult note', async ({ page }) => {
  const id = 'life-find-water-shutoff';
  const gu = read('content/i18n/activities/gu-activity-life-skills.json').items[id];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toContainText(gu.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(gu.safety.notes);
  await expect(tid(page, 'versions')).toContainText(gu.versions.basic.description);
  await expect(tid(page, 'adult-note')).toContainText(gu.adultNote);
  await expectNoSeriousA11y(page);
});

test('a Hindi family sees a project in Hindi', async ({ page }) => {
  const id = 'prj-bean-in-a-jar';
  const hi = read('content/i18n/activities/hi-activity-projects.json').items[id];
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toContainText(hi.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(hi.safety.notes);
});

test('the explore search also finds the child’s books and careers', async ({ page }) => {
  const books = read('content/books.json') as { id: string; title: string; band: string }[];
  const careers = read('content/careers.json') as { id: string; title: string; ageBands: string[] }[];
  const book = books.find((b) => b.id === 'angry-river')!;
  const career = careers.find((c) => c.id === 'veterinarian')!;
  expect(book.band).toBe('9-11');
  expect(career.ageBands).toContain('9-11');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });

  await tid(page, 'explore-search').fill('angry river');
  await expect(tid(page, `search-book-${book.id}`)).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'explore-search-books')).toContainText(book.title);

  await tid(page, 'explore-search').fill('veterinarian');
  await expect(tid(page, `search-career-${career.id}`)).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, `search-book-${book.id}`)).toHaveCount(0);
  await expectNoSeriousA11y(page);

  await tid(page, 'explore-search-see-careers').click();
  await expect(tid(page, 'careers')).toBeVisible({ timeout: 20_000 });
});
