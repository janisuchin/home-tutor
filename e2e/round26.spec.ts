/**
 * Round 26: the 13 English chapters left over from round 25 open with their lessons and test (D-176, D-177);
 * chapter 2 of every book and the chapter 3s of this round read in Hindi and Gujarati (D-178). Nothing here
 * signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));

async function chooseLanguage(page: Page, lang: 'hi' | 'gu') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

const fullChapter = (lang: string, key: string, id: string) => {
  const tr = read(`content/i18n/course/${lang}-${key}.json`).chapters[id];
  return tr?.lessons?.length ? tr : undefined;
};
const english = (key: string, id: string) => read(`content/course/${key}.json`).chapters.find((c: { id: string }) => c.id === id);

test('a new chapter of round 26 opens with its lessons and test: geography 15-17 chapter 4, on climate change', async ({ page }) => {
  const c04 = english('geography-15-17', 'ge-1517-c04');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-1517-c04')).toContainText(c04.title, { timeout: 20_000 });
  await tid(page, 'chapter-ge-1517-c04').click();
  await expect(tid(page, `lesson-ge-1517-c04-l${c04.lessons.length}`)).toContainText(c04.lessons.at(-1).title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ge-1517-c04-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c04.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 26 opens with its test: science 12-14 chapter 8, the periodic table', async ({ page }) => {
  const c08 = english('science-12-14', 'sc-1214-c08');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await page.goto('/learn/child-0/chapter/sc-1214-c08');
  await expect(tid(page, 'lesson-sc-1214-c08-l1')).toContainText(c08.lessons[0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c08.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 2 of the geography book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c02 = fullChapter('hi', 'geography-6-8', 'ge-68-c02');
  test.skip(!c02, 'chapter 2 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-68-c02')).toContainText(c02.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ge-68-c02')).toHaveCount(0);
  await tid(page, 'chapter-ge-68-c02').click();
  await expect(tid(page, 'lesson-ge-68-c02-l1')).toContainText(c02.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-ge-68-c02-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c02.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family takes the test of chapter 2 of the history book for ages 12 to 14 in Gujarati', async ({ page }) => {
  const c02 = fullChapter('gu', 'history-12-14', 'hi-1214-c02');
  test.skip(!c02, 'chapter 2 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/hi-1214-c02');
  await expect(tid(page, 'lesson-hi-1214-c02-l1')).toContainText(c02.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c02.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family opens chapter 3 of the maths book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c03 = fullChapter('hi', 'mathematics-9-11', 'ma-911-c03');
  test.skip(!c03, 'chapter 3 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c03')).toContainText(c03.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-911-c03')).toHaveCount(0);
  await tid(page, 'chapter-ma-911-c03').click();
  await expect(tid(page, 'lesson-ma-911-c03-l1')).toContainText(c03.lessons[0].title, { timeout: 20_000 });
  await tid(page, 'lesson-ma-911-c03-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c03.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 3 of the maths book for ages 6 to 8 and takes its test in Gujarati', async ({ page }) => {
  const c03 = fullChapter('gu', 'mathematics-6-8', 'ma-68-c03');
  test.skip(!c03, 'chapter 3 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ma-68-c03');
  await expect(tid(page, 'lesson-ma-68-c03-l1')).toContainText(c03.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c03.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
