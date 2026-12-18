/**
 * Round 28: the twelve new English chapters open with their lessons and test (D-186, D-187); their contents
 * show in Hindi and Gujarati while their lessons stay English; chapter 5 reads in the family language (D-188).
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

test('the times tables of 3, 4 and 8 open from the maths book for ages 6 to 8, with their lessons and test', async ({ page }) => {
  const c09 = english('mathematics-6-8', 'ma-68-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-68-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-68-c09').click();
  await expect(tid(page, `lesson-ma-68-c09-l${c09.lessons.length}`)).toContainText(c09.lessons.at(-1).title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-68-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 28 opens with its test: history 15-17 chapter 6, depression and dictatorships', async ({ page }) => {
  const c06 = english('history-15-17', 'hi-1517-c06');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c06');
  await expect(tid(page, 'lesson-hi-1517-c06-l1')).toContainText(c06.lessons[0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c06.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family sees the contents of the new geography chapter 6 in Hindi, its lessons marked In English', async ({ page }) => {
  const tr = read('content/i18n/course/hi-geography-3-5.json').chapters['ge-35-c06'];
  test.skip(!!tr?.lessons?.length, 'chapter 6 is translated in full now');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-35-c06')).toContainText(tr.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ge-35-c06')).toBeVisible();
  await page.goto('/learn/child-0/chapter/ge-35-c06');
  await expect(tid(page, 'course-chapter-english')).toBeVisible({ timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 5 of the history book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c05 = fullChapter('hi', 'history-6-8', 'hi-68-c05');
  test.skip(!c05, 'chapter 5 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-68-c05')).toContainText(c05.title, { timeout: 20_000 });
  await expect(tid(page, 'english-hi-68-c05')).toHaveCount(0);
  await tid(page, 'chapter-hi-68-c05').click();
  await expect(tid(page, 'lesson-hi-68-c05-l1')).toContainText(c05.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-hi-68-c05-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c05.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 5 of the geography book for ages 12 to 14 and takes its test in Gujarati', async ({ page }) => {
  const c05 = fullChapter('gu', 'geography-12-14', 'ge-1214-c05');
  test.skip(!c05, 'chapter 5 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ge-1214-c05');
  await expect(tid(page, 'lesson-ge-1214-c05-l1')).toContainText(c05.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c05.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 5 of the science book for ages 15 to 17 in Gujarati', async ({ page }) => {
  const c05 = fullChapter('gu', 'science-15-17', 'sc-1517-c05');
  test.skip(!c05, 'chapter 5 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/sc-1517-c05');
  await expect(tid(page, 'lesson-sc-1517-c05-l1')).toContainText(c05.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-sc-1517-c05-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c05.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});
