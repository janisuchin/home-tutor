/**
 * Round 18: the activity text of nature and animals, physical education, environment and financial
 * literacy in Hindi and Gujarati (D-146), the 55 careers in Hindi and Gujarati on the careers screen
 * and in the explore search (D-147), and the search finding an activity by what it needs (D-148).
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

test('a Hindi family sees a physical education activity in Hindi: steps, safety, versions and the adult note', async ({ page }) => {
  const id = 'pe-reach-or-throw';
  const hi = read('content/i18n/activities/hi-activity-physical-education.json').items[id];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toContainText(hi.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(hi.safety.notes);
  await expect(tid(page, 'versions')).toContainText(hi.versions.basic.description);
  await expect(tid(page, 'adult-note')).toContainText(hi.adultNote);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family sees a money activity and a nature activity in Gujarati', async ({ page }) => {
  const fin = read('content/i18n/activities/gu-activity-financial-literacy.json').items['fin-savings-jar'];
  const nat = read('content/i18n/activities/gu-activity-nature-animals.json').items['nat-window-bird-watch'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/fin-savings-jar');
  await expect(tid(page, 'item')).toContainText(fin.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'versions')).toContainText(fin.versions.basic.description);
  await page.goto('/learn/child-0/item/nat-window-bird-watch');
  await expect(tid(page, 'item')).toContainText(nat.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(nat.safety.notes);
  await expectNoSeriousA11y(page);
});

test('the careers in Hindi: the careers screen and the explore search', async ({ page }) => {
  const chunk = read('content/i18n/careers/hi-careers.json');
  const vet = chunk.careers.veterinarian;
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/careers');
  await expect(tid(page, 'career-veterinarian')).toContainText(vet.title, { timeout: 20_000 });
  await expect(tid(page, 'career-veterinarian')).toContainText(vet.description);
  await expect(tid(page, 'career-veterinarian')).toContainText(chunk.subjects.biology);
  await expect(tid(page, 'career-family-medicine')).toContainText(chunk.families.medicine);
  await expectNoSeriousA11y(page);

  // Found by its Hindi title, shown in Hindi.
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  await tid(page, 'explore-search').fill(vet.title);
  await expect(tid(page, 'search-career-veterinarian')).toContainText(vet.title, { timeout: 20_000 });
});

test('the explore search finds an activity by what it needs, in English and in Hindi', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  // strainer is only in the pond dipping activity's materials, not in its title or summary.
  await tid(page, 'explore-search').fill('strainer');
  await expect(tid(page, 'search-result-nat-pond-dipping')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'search-uses-nat-pond-dipping')).toContainText('strainer');
  await expectNoSeriousA11y(page);

  // In Hindi: the first material of the composting activity, as the Hindi activity text writes it.
  const hi = read('content/i18n/activities/hi-activity-environment.json').items['env-composting'];
  const word = (hi.versions.basic.materials[0] as string).split(/[\s,()]+/).find((w) => /[ऀ-ॿ]{3,}/.test(w))!;
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  await tid(page, 'explore-search').fill(word);
  await expect(tid(page, 'search-result-env-composting')).toBeVisible({ timeout: 20_000 });
});
