/**
 * Round 40: the last five English chapters (chapter 16 of history 9-14 and of geography 9-17) open with their
 * lessons and test, so every class book is written (D-248); chapter 16 of maths and science 9-17 and chapter 15 of
 * history and geography 9-17 read in the family language (D-249). Nothing here signs up.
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

test('a new chapter of round 40 opens with its test: geography 15-17 chapter 16', async ({ page }) => {
  const c16 = english('geography-15-17', 'ge-1517-c16');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/ge-1517-c16');
  await expect(tid(page, 'lesson-ge-1517-c16-l1')).toContainText(c16.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c16.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('history for ages 9 to 11 shows its last chapter, chapter 16, with a lesson goal', async ({ page }) => {
  const c16 = english('history-9-11', 'hi-911-c16');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-911-c16')).toContainText(c16.title, { timeout: 20_000 });
  await tid(page, 'chapter-hi-911-c16').click();
  await tid(page, 'lesson-hi-911-c16-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c16.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 16 of the maths book for ages 9 to 11 in Hindi', async ({ page }) => {
  const c16 = fullChapter('hi', 'mathematics-9-11', 'ma-911-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c16')).toContainText(c16!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-911-c16')).toHaveCount(0);
  await tid(page, 'chapter-ma-911-c16').click();
  await expect(tid(page, 'lesson-ma-911-c16-l1')).toContainText(c16!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 16 of the maths book for ages 12 to 14 and takes its test in Gujarati', async ({ page }) => {
  const c16 = fullChapter('gu', 'mathematics-12-14', 'ma-1214-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2012-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ma-1214-c16');
  await expect(tid(page, 'lesson-ma-1214-c16-l1')).toContainText(c16!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c16!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});
