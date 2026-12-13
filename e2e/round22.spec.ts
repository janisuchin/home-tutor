/**
 * Round 22: one spelling per term in Hindi and Gujarati (D-162) and the explore search finding the
 * house spelling from the way a phone keyboard writes a word (D-163). Nothing here signs up.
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

async function search(page: Page, query: string) {
  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  await tid(page, 'explore-search').fill(query);
}

test('the explore search finds the house spelling when the nuqta or the open o is left out', async ({ page }) => {
  const id = 'ma-paper-ball-scores';
  const hi = read('content/i18n/hi.json').items[id].title as string;
  const gu = read('content/i18n/gu.json').items[id].title as string;
  // The lessons write काग़ज़ with the nuqta and બાસ્કેટબૉલ with the open o; most phone keyboards type neither.
  const hiWord = hi.normalize('NFC').split(' ').find((w) => w.includes('़'))!;
  const guWord = gu.split(' ').find((w) => w.includes('ૉ'))!;
  expect(hiWord && guWord).toBeTruthy();
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });

  await chooseLanguage(page, 'hi');
  await search(page, hiWord.replace(/़/g, ''));
  await expect(tid(page, `search-result-${id}`)).toBeVisible({ timeout: 20_000 });
  // The result keeps the lesson's own spelling.
  await expect(tid(page, `search-result-${id}`)).toContainText(hi);
  await expectNoSeriousA11y(page);

  await chooseLanguage(page, 'gu');
  await search(page, guWord.replace(/ૉ/g, 'ો'));
  await expect(tid(page, `search-result-${id}`)).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, `search-result-${id}`)).toContainText(gu);
});

test('a Hindi lesson shows the house form of glacier with its gloss', async ({ page }) => {
  const id = 'env-greenhouse-effect';
  const hi = read('content/i18n/activities/hi-activity-environment.json').items[id];
  const step = (hi.steps as string[]).find((s) => s.includes('हिमनद (ग्लेशियर)'))!;
  expect(step).toBeTruthy();
  await seed(page, { children: [{ name: 'Ira', birth: '2014-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toContainText(step, { timeout: 20_000 });
});
