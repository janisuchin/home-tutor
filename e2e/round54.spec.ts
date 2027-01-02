/** Round 54: an older lesson in Hindi speaks to the learner with तुम. No sign-ups. */
import { expect, test } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

test('a Hindi family reads an older lesson in the form तुम', async ({ page }) => {
  test.setTimeout(120_000);
  await seed(page, { children: [{ name: 'Ira', birth: '2010-02' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto('/learn/child-0/item/sc-1517-ice-insulation');
  const item = tid(page, 'item');
  await expect(item).toContainText('तुम्हारा लंच', { timeout: 30_000 });
  await expect(item).toContainText('बर्फ़ तौलकर डालो');
  await expect(item).not.toContainText(/आपका लंच|मापिए/);
  expect(await noHorizontalScroll(page)).toBe(true);
});
