/**
 * Round 49: the item page reads aloud in the language of the text on it, whatever the child's first language; the line on food
 * that can choke a small child; a long lesson name wraps on the projector screen of a phone. No sign-ups.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

const inLanguage = async (page: Page, lang: string) => {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
};
const LONG = { id: 'ma-hundred-square-percent', title: 'Fractions, decimals and percentages on a 100 square' };
const line = (lang: string): string => JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, 'utf8'))['safety.smallFood'];

test('the voice follows the text, not the first language of the child', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).spoken = [];
    window.speechSynthesis.speak = (u) => void (window as any).spoken.push(u.lang);
  });
  // First language Hindi, app in English: the lesson is English text.
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03', primaryLanguage: 'hi' }] });
  for (const lang of ['en', 'hi', 'gu']) {
    if (lang !== 'en') await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/sf-l-circuits');
    await expect(tid(page, 'hook')).toContainText(lang === 'en' ? /[a-z]{3}/ : lang === 'hi' ? /[\u0900-\u097F]/ : /[\u0A80-\u0AFF]/, { timeout: 15_000 });
    await tid(page, 'hook').getByRole('button').click();
    await expect.poll(() => page.evaluate(() => (window as any).spoken.at(-1))).toBe(lang);
  }
});

test('a lesson for older children that hands out grapes shows the line in the family language', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2019-03' }] });
  for (const lang of ['en', 'hi', 'gu']) {
    if (lang !== 'en') await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/mf-l-division-sharing');
    await expect(tid(page, 'small-food')).toContainText(line(lang), { timeout: 15_000 });
  }
});

test('a long lesson name wraps in the lesson list of the projector on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await seed(page, {
    children: [{ name: 'Ira', birth: '2016-03' }],
    extra: {
      groups: { g1: { id: 'g1', name: 'Class 9', kind: 'classroom', childIds: ['child-0'], updatedAt: 1 } },
      assignments: { a1: { id: 'a1', groupId: 'g1', itemId: LONG.id, childIds: [], createdAt: 1, updatedAt: 1 } },
    },
  });
  await page.goto('/classroom/present?group=g1');
  await enterPin(page);
  const button = page.getByRole('button', { name: LONG.title }).locator('visible=true').first();
  await expect(button).toBeVisible({ timeout: 15_000 });
  const box = (await button.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(await button.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  expect(await noHorizontalScroll(page)).toBe(true);
});
