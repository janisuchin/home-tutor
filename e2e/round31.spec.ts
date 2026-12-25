/**
 * Round 31: the eleven new English chapters open with their lessons and test (D-204, D-205); chapter 8 reads in the
 * family language (D-206). Nothing here signs up.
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

type Chapter = { id: string; title: string; lessons?: { title: string; goal: string }[]; test?: { question: string }[] };
const fullChapter = (lang: string, key: string, id: string): Chapter | undefined => {
  const tr = read(`content/i18n/course/${lang}-${key}.json`).chapters[id];
  return tr?.lessons?.length ? tr : undefined;
};
const english = (key: string, id: string): Chapter => read(`content/course/${key}.json`).chapters.find((c: Chapter) => c.id === id);

test('coordinate geometry and vectors open from the maths book for ages 15 to 17, with their lessons and test', async ({ page }) => {
  const c09 = english('mathematics-15-17', 'ma-1517-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-1517-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-1517-c09').click();
  await expect(tid(page, `lesson-ma-1517-c09-l${c09.lessons!.length}`)).toContainText(c09.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-1517-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 31 opens with its test: history 15-17 chapter 9, the Cold War', async ({ page }) => {
  const c09 = english('history-15-17', 'hi-1517-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c09');
  await expect(tid(page, 'lesson-hi-1517-c09-l1')).toContainText(c09.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c09.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('your country opens from the history book for ages 3 to 5', async ({ page }) => {
  const c09 = english('history-3-5', 'hi-35-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-35-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-hi-35-c09').click();
  await tid(page, 'lesson-hi-35-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 8 of the science book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c08 = fullChapter('hi', 'science-9-11', 'sc-911-c08');
  test.skip(!c08, 'chapter 8 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-911-c08')).toContainText(c08!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-sc-911-c08')).toHaveCount(0);
  await tid(page, 'chapter-sc-911-c08').click();
  await expect(tid(page, 'lesson-sc-911-c08-l1')).toContainText(c08!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 8 of the geography book for ages 15 to 17 and takes its test in Gujarati', async ({ page }) => {
  const c08 = fullChapter('gu', 'geography-15-17', 'ge-1517-c08');
  test.skip(!c08, 'chapter 8 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ge-1517-c08');
  await expect(tid(page, 'lesson-ge-1517-c08-l1')).toContainText(c08!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c08!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
