/**
 * Round 15: step and activity cards in Hindi and Gujarati (D-134) and search in the explore list
 * (D-135). Tutor note edits (D-136) are checked in e2e/tutor.spec.ts, which reuses the tutor invite
 * flow and adds no sign-up. Nothing here signs up.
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

test('a Hindi family sees a step card drawn in Hindi, an English family the card picture', async ({ page }) => {
  const steps = read('content/i18n/steps/hi-steps.json').steps;
  const lesson = read('content/i18n/lessons/hi-geography-911.json').items['gf-l-rivers'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/gf-l-rivers');
  const card = tid(page, 'card-text-card-gf-rivers');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByTestId('card-text-title')).toHaveText(steps['gf-rivers']);
  // A 10-year-old gets the older framing of the lesson: its summary is the big idea.
  await expect(card.getByTestId('card-text-idea')).toHaveText(lesson.learn.older.summary);
  await expect(card.getByTestId('card-text-ask')).toContainText(lesson.learn.older.together.question);
  await expect(card).toContainText('मुख्य बात');
  await expect(page.getByTestId('photo-card-gf-rivers')).toHaveCount(0);
  await expectNoSeriousA11y(page);

  await chooseLanguage(page, 'en');
  await page.goto('/learn/child-0/item/gf-l-rivers');
  await expect(tid(page, 'photo-card-gf-rivers')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('card-text-card-gf-rivers')).toHaveCount(0);
});

test('a Gujarati family sees an activity card drawn in Gujarati', async ({ page }) => {
  const item = read('content/i18n/practice/gu-mathematics-1214.json').items['ma-best-value-pack'];
  await seed(page, { children: [{ name: 'Dev', birth: '2013-02' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/ma-best-value-pack');
  const card = tid(page, 'card-text-card-ma-best-value-pack');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByTestId('card-text-title')).toHaveText(item.title);
  // The family lives in India, so {cur} on the card is the rupee sign, as on the rest of the page.
  const inr = (x: string) => x.replace(/\{cur\}/g, '₹');
  await expect(card.getByTestId('card-text-ask')).toContainText(inr(item.check[0].question));
  for (const o of item.check[0].options) await expect(card.getByTestId('card-text-ask')).toContainText(inr(o));
  await expect(card).toContainText('પ્રવૃત્તિ કાર્ડ');
  await expect(page.getByTestId('photo-card-ma-best-value-pack')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});
