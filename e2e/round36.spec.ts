/**
 * Round 36: the twelve new English chapters 13 open with their lessons and test (D-231, D-232); chapter 12 of maths
 * and science 6-17 and of history and geography 12-17 read in the family language. Nothing here signs up.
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

test('a new chapter 13 opens from the maths book for ages 6 to 8, with its lessons and test', async ({ page }) => {
  const c13 = english('mathematics-6-8', 'ma-68-c13');
  await seed(page, { children: [{ name: 'Ira', birth: '2018-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-68-c13')).toContainText(c13.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-68-c13').click();
  await expect(tid(page, `lesson-ma-68-c13-l${c13.lessons!.length}`)).toContainText(c13.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 36 opens with its test: science 15-17 chapter 13', async ({ page }) => {
  const c13 = english('science-15-17', 'sc-1517-c13');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/sc-1517-c13');
  await expect(tid(page, 'lesson-sc-1517-c13-l1')).toContainText(c13.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c13.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('history for ages 9 to 11 shows its chapter 13 lesson goal', async ({ page }) => {
  const c13 = english('history-9-11', 'hi-911-c13');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-911-c13')).toContainText(c13.title, { timeout: 20_000 });
  await tid(page, 'chapter-hi-911-c13').click();
  await tid(page, 'lesson-hi-911-c13-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c13.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 12 of the science book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c12 = fullChapter('hi', 'science-9-11', 'sc-911-c12');
  test.skip(!c12, 'chapter 12 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-911-c12')).toContainText(c12!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-sc-911-c12')).toHaveCount(0);
  await tid(page, 'chapter-sc-911-c12').click();
  await expect(tid(page, 'lesson-sc-911-c12-l1')).toContainText(c12!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 12 of the maths book for ages 15 to 17 and takes its test in Gujarati', async ({ page }) => {
  const c12 = fullChapter('gu', 'mathematics-15-17', 'ma-1517-c12');
  test.skip(!c12, 'chapter 12 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ma-1517-c12');
  await expect(tid(page, 'lesson-ma-1517-c12-l1')).toContainText(c12!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c12!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
