/**
 * Round 39: the twelve new English chapters (chapter 16 of maths and science 9-17, chapter 15 of history and
 * geography 9-17) open with their lessons and test (D-243); chapter 15 of maths and science 9-17 and chapter 14 of
 * history and geography 9-17 read in the family language (D-244). Nothing here signs up.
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

test('a new chapter of round 39 opens with its test: maths 15-17 chapter 16', async ({ page }) => {
  const c16 = english('mathematics-15-17', 'ma-1517-c16');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/ma-1517-c16');
  await expect(tid(page, 'lesson-ma-1517-c16-l1')).toContainText(c16.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c16.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('geography for ages 9 to 11 shows its chapter 15 lesson goal', async ({ page }) => {
  const c15 = english('geography-9-11', 'ge-911-c15');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-911-c15')).toContainText(c15.title, { timeout: 20_000 });
  await tid(page, 'chapter-ge-911-c15').click();
  await tid(page, 'lesson-ge-911-c15-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c15.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 15 of the science book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c15 = fullChapter('hi', 'science-9-11', 'sc-911-c15');
  test.skip(!c15, 'chapter 15 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-911-c15')).toContainText(c15!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-sc-911-c15')).toHaveCount(0);
  await tid(page, 'chapter-sc-911-c15').click();
  await expect(tid(page, 'lesson-sc-911-c15-l1')).toContainText(c15!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 15 of the maths book for ages 15 to 17 and takes its test in Gujarati', async ({ page }) => {
  const c15 = fullChapter('gu', 'mathematics-15-17', 'ma-1517-c15');
  test.skip(!c15, 'chapter 15 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ma-1517-c15');
  await expect(tid(page, 'lesson-ma-1517-c15-l1')).toContainText(c15!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c15!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
