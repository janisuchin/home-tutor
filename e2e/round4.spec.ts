import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, noHorizontalScroll, seed, tid } from './helpers';

// Round 4: every look (age ladder plus the two school themes) at every screen size, the six
// subjects, books by place and the heritage country.
const THEMES = [
  { theme: 'playful', birth: '2022-03' },
  { theme: 'bright', birth: '2019-03' },
  { theme: 'classroom', birth: '2016-03' },
  { theme: 'study', birth: '2013-03' },
  { theme: 'young-adult', birth: '2010-03' },
  { theme: 'chalkboard', birth: '2016-03' },
  { theme: 'notebook', birth: '2016-03' },
];

test.describe('@layout every look', () => {
  for (const th of THEMES) {
    test(`${th.theme}: child home and a lesson pass axe and fit the screen`, async ({ page }, info) => {
      await seed(page, { children: [{ name: 'Asha', birth: th.birth, theme: th.theme as any, themeLocked: true, lookReached: 4 }] });
      for (const path of ['/learn/child-0', '/learn/child-0/item/ma-paper-ball-scores']) {
        await page.goto(path);
        await expect(tid(page, path.includes('item') ? 'item' : 'child-home')).toBeVisible();
        await page.waitForTimeout(300);
        expect(await noHorizontalScroll(page)).toBe(true);
        await expectNoSeriousA11y(page);
      }
      await page.screenshot({ path: `test-results/screens/look-${th.theme}-${info.project.name}.png` });
    });
  }
});

test('six subjects: tiles on the child home, a subject page with milestones', async ({ page }) => {
  await seed(page, { children: [{ name: 'Asha', birth: '2016-03' }] });
  await page.goto('/learn/child-0');
  for (const s of ['mathematics', 'science', 'reading', 'writing', 'history', 'geography']) await expect(tid(page, `subject-${s}`)).toBeVisible();
  await tid(page, 'subject-history').click();
  await expect(tid(page, 'subject-screen')).toBeVisible();
  await expect(tid(page, 'milestones')).toBeVisible();
  // India is the seeded family's country, so its own history items are there.
  await expect(page.locator('[data-testid^="item-hi-in-"]').locator('visible=true').first()).toBeVisible();
});

test('books by place, and a heritage country adds its own section', async ({ page }) => {
  await seed(page, { children: [{ name: 'Asha', birth: '2016-03' }] });
  await page.goto('/learn/child-0/books');
  await expect(tid(page, 'books-country')).toBeVisible();
  await expect(tid(page, 'books-world')).toBeVisible();
  await expect(tid(page, 'books-heritage')).toHaveCount(0);
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'heritage-GB').click();
  // Wait for the store's save before reloading the page.
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('home-tutor:v1') ?? '{}')?.family?.heritageCountry === 'GB');
  await page.goto('/learn/child-0/books');
  await expect(tid(page, 'books-heritage')).toBeVisible();
});
