/**
 * Round 33: the twelve new English chapters open with their lessons and test (D-213, D-214); chapter 10 reads in the
 * family language (D-215). Nothing here signs up.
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

test('right-angled trigonometry opens from the maths book for ages 15 to 17, with its lessons and test', async ({ page }) => {
  const c10 = english('mathematics-15-17', 'ma-1517-c10');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-1517-c10')).toContainText(c10.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-1517-c10').click();
  await expect(tid(page, `lesson-ma-1517-c10-l${c10.lessons!.length}`)).toContainText(c10.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-1517-c10-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c10.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 33 opens with its test: history 15-17 chapter 11, civil rights and equality movements', async ({ page }) => {
  const c11 = english('history-15-17', 'hi-1517-c11');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c11');
  await expect(tid(page, 'lesson-hi-1517-c11-l1')).toContainText(c11.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c11.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('oceans and coasts open from the geography book for ages 9 to 11', async ({ page }) => {
  const c11 = english('geography-9-11', 'ge-911-c11');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-911-c11')).toContainText(c11.title, { timeout: 20_000 });
  await tid(page, 'chapter-ge-911-c11').click();
  await tid(page, 'lesson-ge-911-c11-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c11.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 10 of the maths book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c10 = fullChapter('hi', 'mathematics-9-11', 'ma-911-c10');
  test.skip(!c10, 'chapter 10 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c10')).toContainText(c10!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-911-c10')).toHaveCount(0);
  await tid(page, 'chapter-ma-911-c10').click();
  await expect(tid(page, 'lesson-ma-911-c10-l1')).toContainText(c10!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 10 of the science book for ages 6 to 8 and takes its test in Gujarati', async ({ page }) => {
  const c10 = fullChapter('gu', 'science-6-8', 'sc-68-c10');
  test.skip(!c10, 'chapter 10 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2018-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/sc-68-c10');
  await expect(tid(page, 'lesson-sc-68-c10-l1')).toContainText(c10!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c10!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
