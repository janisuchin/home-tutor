/**
 * Round 44: the older Hindi and Gujarati lessons after the errors-only recheck are live (D-257 to D-260): the fixed texts
 * show on the lesson and practice screens. Nothing here signs up.
 */
import { expect, test } from '@playwright/test';
import { enterPin, seed, tid } from './helpers';

const open = async (page: import('@playwright/test').Page, lang: string, birth: string, id: string) => {
  await seed(page, { children: [{ name: 'Ira', birth }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await page.goto(`/learn/child-0/item/${id}`);
};

test('Gujarati: the dissolving lesson says warm water, not hot (the younger framing)', async ({ page }) => {
  await open(page, 'gu', '2019-03', 'sf-l-reversible-changes');
  await expect(tid(page, 'learn-it')).toBeVisible();
  await expect(tid(page, 'learn-it')).toContainText('હૂંફાળા પાણીમાં', { timeout: 15_000 });
});

test('Hindi: the 1860 mill child is eight', async ({ page }) => {
  await open(page, 'hi', '2019-03', 'hi-gb-victorian-children');
  await expect(page.locator('body')).toContainText('आठ साल', { timeout: 15_000 });
});

test('Hindi: the globalisation lesson glosses interdependence once (ages 15 to 17)', async ({ page }) => {
  await open(page, 'hi', '2010-02', 'gf-l-globalisation');
  await expect(tid(page, 'learn-it')).toContainText('परस्पर निर्भरता (interdependence)', { timeout: 15_000 });
});
