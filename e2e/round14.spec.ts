/**
 * Round 14: Family settings say whether the chosen Hindi or Gujarati is saved for use without
 * internet, and Save now saves the rest (D-130); the explore lists show the other core items'
 * titles in Hindi (D-131). Tutor session notes (D-129) are checked in e2e/tutor.spec.ts, which reuses
 * the tutor invite flow and adds no sign-up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

/** Waits until the service worker is installed (its precache filled) and controls the page. */
async function swControls(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15_000 });
}
/**
 * The translation chunks the worker saves for a language. Round 21 (D-160): the seeded family lives in
 * India with no heritage country, so the country lessons of the other four countries are left out.
 */
const OTHER_COUNTRIES = /\/[a-z]{2}-(?:history|geography)-(?:ae|gb|pk|us)-[0-9a-f]{32}\.js$/;
const allLangFiles = async (page: Page, lang: string): Promise<string[]> => {
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  return JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1])[lang];
};
const langFiles = async (page: Page, lang: string) => (await allLangFiles(page, lang)).filter((p) => !OTHER_COUNTRIES.test(p));
const savedCount = (page: Page, files: string[]) =>
  page.evaluate(async (fs) => {
    const c = await caches.open('ht-lang-v1');
    let n = 0;
    for (const f of fs) if (await c.match(f)) n++;
    return n;
  }, files);

test('choosing Hindi saves it for use without internet and Family settings say so', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  test.setTimeout(150_000);
  await seed(page);
  await page.goto('/');
  await swControls(page);
  const files = await langFiles(page, 'hi');
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(tid(page, 'language-offline')).toBeVisible();
  // The background save (D-125) finishes; the panel shows every part saved, with the count.
  await expect(tid(page, 'language-offline-saved')).toBeVisible({ timeout: 120_000 });
  await expect(tid(page, 'language-offline-saved')).toContainText(`${files.length}`);
  expect(await savedCount(page, files)).toBe(files.length);
  // Round 21 (D-160): the other countries' lessons are not saved (8 chunks: history and geography of 4 countries).
  const others = (await allLangFiles(page, 'hi')).filter((p) => OTHER_COUNTRIES.test(p));
  expect(others).toHaveLength(8);
  expect(await savedCount(page, others)).toBe(0);
  await expect(page.getByTestId('language-save-now')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('Save now: offline it says what is missing, online it saves the rest', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  test.setTimeout(150_000);
  await seed(page);
  await page.goto('/');
  await swControls(page);
  const files = await langFiles(page, 'gu');
  await page.goto('/parent/settings');
  await enterPin(page);
  // Chosen while offline: nothing of Gujarati can be saved yet.
  await context.setOffline(true);
  await tid(page, 'ui-language-gu').click();
  await expect(tid(page, 'language-offline-partial')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'language-offline-partial')).toContainText(`0`);
  await expect(tid(page, 'language-offline-partial')).toContainText(`${files.length}`);
  await tid(page, 'language-save-now').click();
  await expect(page.getByText(/Not everything could be saved|બધું સેવ થઈ શક્યું નહીં/).locator('visible=true')).toBeVisible({ timeout: 30_000 });
  expect(await savedCount(page, files)).toBe(0);
  await context.setOffline(false);
  // Back online the worker may save the rest by itself (D-152), so the button can be busy or gone: press it only if it can be pressed.
  await tid(page, 'language-save-now').click({ timeout: 5_000 }).catch(() => {});
  await expect(tid(page, 'language-offline-saved')).toBeVisible({ timeout: 120_000 });
  // Round 48 (D-273): the line that not everything was saved goes once everything is.
  await expect(page.getByText(/Not everything could be saved|બધું સેવ થઈ શક્યું નહીં/).locator('visible=true')).toHaveCount(0);
  expect(await savedCount(page, files)).toBe(files.length);
  await expect(page.getByTestId('language-save-now')).toHaveCount(0);
});

test('English families see no offline language panel', async ({ page }) => {
  await seed(page);
  await page.goto('/parent/settings');
  await enterPin(page);
  await expect(tid(page, 'download-offline')).toBeVisible();
  await expect(page.getByTestId('language-offline')).toHaveCount(0);
});

test('a Hindi family sees the history list titles in Hindi from the catalogue chunk', async ({ page }) => {
  const hi: Record<string, { title: string }> = JSON.parse(
    readFileSync(join(__dirname, '..', 'content', 'i18n', 'catalog', 'hi-catalog-history.json'), 'utf8'),
  ).items;
  const titles = Object.values(hi).map((x) => x.title);
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto('/learn/child-0/subject/history');
  await expect(tid(page, 'subject-screen')).toBeVisible({ timeout: 20_000 });
  // At least one Indian history item that is not on a ladder shows its Hindi title (lazy chunk, D-131).
  await expect
    .poll(async () => {
      const text = await tid(page, 'subject-screen').innerText();
      return titles.filter((x) => text.includes(x)).length;
    }, { timeout: 20_000 })
    .toBeGreaterThan(0);
});
