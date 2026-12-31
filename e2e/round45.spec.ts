/**
 * Round 45: the activities, safety lines and screen texts after the errors-only recheck are live (D-261): the fixed texts show
 * on the screens. Nothing here signs up.
 */
import { expect, test } from '@playwright/test';
import { enterPin, seed, tid } from './helpers';

const language = async (page: import('@playwright/test').Page, lang: string, birth: string) => {
  await seed(page, { children: [{ name: 'Ira', birth }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
};

test('Hindi: an adult makes the holes in the seed container', async ({ page }) => {
  await language(page, 'hi', '2019-03');
  await page.goto('/learn/child-0/item/life-seed-in-a-pot');
  await expect(page.locator('body')).toContainText('कोई बड़ा उसकी तली में छोटे-छोटे छेद करे', { timeout: 15_000 });
});

test('Gujarati: buttons and bottle tops as play money only for children over five', async ({ page }) => {
  await language(page, 'gu', '2019-03');
  await page.goto('/learn/child-0/item/fin-play-shop');
  await expect(page.locator('body')).toContainText('ફક્ત પાંચ વર્ષથી મોટાં બાળકો માટે', { timeout: 15_000 });
});

test('Hindi: the privacy notice says nickname, not surname', async ({ page }) => {
  await language(page, 'hi', '2019-03');
  await page.goto('/privacy');
  await expect(page.locator('body')).toContainText('निकनेम', { timeout: 15_000 });
  await expect(page.locator('body')).not.toContainText('उपनाम');
});
