/**
 * Round 27: the twelve new English chapters open with their lessons and test (D-181, D-182); their contents
 * show in Hindi and Gujarati while their lessons stay English; chapter 4 reads in the family language (D-183).
 * Nothing here signs up.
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

test('the last chapter of the maths book for ages 3 to 5 opens with its lessons and test', async ({ page }) => {
  const c09 = english('mathematics-3-5', 'ma-35-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-35-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-35-c09').click();
  await expect(tid(page, `lesson-ma-35-c09-l${c09.lessons.length}`)).toContainText(c09.lessons.at(-1).title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-35-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 27 opens with its test: history 15-17 chapter 5, revolution in Russia', async ({ page }) => {
  const c05 = english('history-15-17', 'hi-1517-c05');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c05');
  await expect(tid(page, 'lesson-hi-1517-c05-l1')).toContainText(c05.lessons[0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c05.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family sees the contents of the new geography chapter 5 in Hindi, its lessons marked In English', async ({ page }) => {
  const tr = read('content/i18n/course/hi-geography-9-11.json').chapters['ge-911-c05'];
  test.skip(!!tr?.lessons?.length, 'chapter 5 is translated in full now');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-911-c05')).toContainText(tr.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ge-911-c05')).toBeVisible();
  await page.goto('/learn/child-0/chapter/ge-911-c05');
  await expect(tid(page, 'course-chapter-english')).toBeVisible({ timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 4 of the maths book for ages 3 to 5 in Hindi', async ({ page }) => {
  const c04 = fullChapter('hi', 'mathematics-3-5', 'ma-35-c04');
  test.skip(!c04, 'chapter 4 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-35-c04')).toContainText(c04.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-35-c04')).toHaveCount(0);
  await tid(page, 'chapter-ma-35-c04').click();
  await expect(tid(page, 'lesson-ma-35-c04-l1')).toContainText(c04.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-ma-35-c04-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c04.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 4 of the maths book for ages 9 to 11 and takes its test in Gujarati', async ({ page }) => {
  const c04 = fullChapter('gu', 'mathematics-9-11', 'ma-911-c04');
  test.skip(!c04, 'chapter 4 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ma-911-c04');
  await expect(tid(page, 'lesson-ma-911-c04-l1')).toContainText(c04.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c04.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family opens chapter 4 of the science book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c04 = fullChapter('hi', 'science-6-8', 'sc-68-c04');
  test.skip(!c04, 'chapter 4 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/chapter/sc-68-c04');
  await expect(tid(page, 'lesson-sc-68-c04-l1')).toContainText(c04.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-sc-68-c04-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c04.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});
