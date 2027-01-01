/**
 * Round 50: the safety line, the versions, the substitutions and the note for the adult of a practice lesson in the language of
 * the family, and a list of things at home that matches the lesson. No sign-ups.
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
const lesson = (lang: string, file: string, id: string) => JSON.parse(readFileSync(`content/i18n/practice/${lang}-${file}.json`, 'utf8')).items[id];

test('a science lesson shows its safety line, versions, substitutions and adult note in Hindi and in Gujarati', async ({ page }) => {
  test.setTimeout(90_000);
  await seed(page, { children: [{ name: 'Ira', birth: '2019-03' }] });
  for (const lang of ['hi', 'gu']) {
    const t = lesson(lang, 'science-68', 'sc-68-magnet-hunt');
    await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/sc-68-magnet-hunt');
    await expect(page.getByText(t.safety.notes).locator('visible=true').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(t.adultNote).locator('visible=true').first()).toBeVisible();
    await expect(tid(page, 'versions')).toContainText(t.versions.basic.description);
    await expect(tid(page, 'substitutions')).toContainText(t.substitutions[0].use);
    for (const part of ['versions', 'substitutions']) await expect(tid(page, part)).not.toContainText(/[a-z]{4}/);
    expect(await noHorizontalScroll(page)).toBe(true);
  }
});

test('the fizz lesson lists safety goggles, in three languages', async ({ page }) => {
  test.setTimeout(90_000);
  await seed(page, { children: [{ name: 'Ira', birth: '2014-03' }] });
  for (const [lang, word] of [['en', 'safety goggles'], ['hi', 'सुरक्षा चश्मा'], ['gu', 'સલામતી ચશ્માં']]) {
    if (lang !== 'en') await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/sc-1214-fizz-reaction');
    await expect(page.getByText(word, { exact: false }).locator('visible=true').first()).toBeVisible({ timeout: 15_000 });
  }
});
