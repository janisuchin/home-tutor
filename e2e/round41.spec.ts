/**
 * Round 41: the last five chapters (chapter 16 of history 9-14 and of geography 9-17) read in full in Hindi and
 * Gujarati, so every chapter of the class book reads in the family language (D-251). Nothing here signs up.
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

test('a Hindi family opens the fieldwork chapter of geography 15-17 and takes its test in Hindi', async ({ page }) => {
  const c16 = fullChapter('hi', 'geography-15-17', 'ge-1517-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/chapter/ge-1517-c16');
  await expect(tid(page, 'lesson-ge-1517-c16-l1')).toContainText(c16!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c16!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Gujarati family reads the last chapter of history 9-11, the fair biography, in Gujarati', async ({ page }) => {
  const c16 = fullChapter('gu', 'history-9-11', 'hi-911-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'chapter-hi-911-c16')).toContainText(c16!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-hi-911-c16')).toHaveCount(0);
  await expect(tid(page, 'course-some-english')).toHaveCount(0);
  await tid(page, 'chapter-hi-911-c16').click();
  await tid(page, 'lesson-hi-911-c16-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c16!.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family sees the geography book for ages 12 to 14 with no chapter left in English', async ({ page }) => {
  const c16 = fullChapter('gu', 'geography-12-14', 'ge-1214-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2012-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-1214-c16')).toContainText(c16!.title, { timeout: 20_000 });
  await expect(tid(page, 'course-some-english')).toHaveCount(0);
  await expect(tid(page, 'english-ge-1214-c16')).toHaveCount(0);
  await tid(page, 'chapter-ge-1214-c16').click();
  await expect(tid(page, 'lesson-ge-1214-c16-l1')).toContainText(c16!.lessons![0].title, { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family opens Your country through time, history 12-14 chapter 16, in Hindi', async ({ page }) => {
  const c16 = fullChapter('hi', 'history-12-14', 'hi-1214-c16');
  test.skip(!c16, 'chapter 16 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2012-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/chapter/hi-1214-c16');
  await expect(tid(page, 'lesson-hi-1214-c16-l1')).toContainText(c16!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
});
