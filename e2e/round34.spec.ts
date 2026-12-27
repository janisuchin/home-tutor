/**
 * Round 34: the twelve new English chapters open with their lessons and test (D-218, D-219); chapter 11 of history and
 * geography and chapter 10 of maths and science 12-17 read in the family language (D-220). Nothing here signs up.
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

test('sound and hearing opens from the science book for ages 6 to 8, with its lessons and test', async ({ page }) => {
  const c11 = english('science-6-8', 'sc-68-c11');
  await seed(page, { children: [{ name: 'Ira', birth: '2018-05' }] });
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-68-c11')).toContainText(c11.title, { timeout: 20_000 });
  await tid(page, 'chapter-sc-68-c11').click();
  await expect(tid(page, `lesson-sc-68-c11-l${c11.lessons!.length}`)).toContainText(c11.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-sc-68-c11-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c11.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 34 opens with its test: maths 12-14 chapter 11, angles, parallel lines, polygons and constructions', async ({ page }) => {
  const c11 = english('mathematics-12-14', 'ma-1214-c11');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await page.goto('/learn/child-0/chapter/ma-1214-c11');
  await expect(tid(page, 'lesson-ma-1214-c11-l1')).toContainText(c11.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c11.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('the kingdoms of Africa open from the history book for ages 9 to 11', async ({ page }) => {
  const c12 = english('history-9-11', 'hi-911-c12');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-911-c12')).toContainText(c12.title, { timeout: 20_000 });
  await tid(page, 'chapter-hi-911-c12').click();
  await tid(page, 'lesson-hi-911-c12-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c12.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 11 of the geography book for ages 15 to 17 in Hindi', async ({ page }) => {
  const c11 = fullChapter('hi', 'geography-15-17', 'ge-1517-c11');
  test.skip(!c11, 'chapter 11 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-1517-c11')).toContainText(c11!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ge-1517-c11')).toHaveCount(0);
  await tid(page, 'chapter-ge-1517-c11').click();
  await expect(tid(page, 'lesson-ge-1517-c11-l1')).toContainText(c11!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 10 of the science book for ages 12 to 14 and takes its test in Gujarati', async ({ page }) => {
  const c10 = fullChapter('gu', 'science-12-14', 'sc-1214-c10');
  test.skip(!c10, 'chapter 10 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/sc-1214-c10');
  await expect(tid(page, 'lesson-sc-1214-c10-l1')).toContainText(c10!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c10!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
