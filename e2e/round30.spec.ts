/**
 * Round 30: the twelve new English chapters open with their lessons and test (D-198, D-199); a written chapter
 * whose lessons are not translated yet shows its contents in Hindi, its lessons marked In English; chapter 7
 * reads in the family language (D-200). Nothing here signs up.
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
/** The first chapter of a book written in English whose contents are translated but whose lessons are not (yet). */
const englishOnly = (lang: string, key: string): Chapter | undefined => {
  const tr = read(`content/i18n/course/${lang}-${key}.json`).chapters;
  const c = (read(`content/course/${key}.json`).chapters as Chapter[]).find((x) => x.lessons?.length && tr[x.id]?.title && !tr[x.id]?.lessons?.length);
  return c && { ...tr[c.id], id: c.id };
};

test('sequences and patterns open from the maths book for ages 12 to 14, with their lessons and test', async ({ page }) => {
  const c09 = english('mathematics-12-14', 'ma-1214-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-1214-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-1214-c09').click();
  await expect(tid(page, `lesson-ma-1214-c09-l${c09.lessons!.length}`)).toContainText(c09.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-1214-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('mixtures, solutions and separation open from the science book for ages 12 to 14, with the chapter test', async ({ page }) => {
  const c09 = english('science-12-14', 'sc-1214-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await page.goto('/learn/child-0/chapter/sc-1214-c09');
  await expect(tid(page, 'lesson-sc-1214-c09-l1')).toContainText(c09.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c09.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 30 opens with its test: history 15-17 chapter 8, the Holocaust and human rights', async ({ page }) => {
  const c08 = english('history-15-17', 'hi-1517-c08');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c08');
  await expect(tid(page, 'lesson-hi-1517-c08-l1')).toContainText(c08.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c08.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('homes around the world open from the geography book for ages 3 to 5', async ({ page }) => {
  const c08 = english('geography-3-5', 'ge-35-c08');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, 'chapter-ge-35-c08')).toContainText(c08.title, { timeout: 20_000 });
  await tid(page, 'chapter-ge-35-c08').click();
  await tid(page, 'lesson-ge-35-c08-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c08.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family sees the contents of a written chapter in Hindi, its lessons marked In English until they are translated', async ({ page }) => {
  const c = englishOnly('hi', 'history-6-8');
  test.skip(!c, 'every written chapter of the book is translated in full');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, `chapter-${c!.id}`)).toContainText(c!.title, { timeout: 20_000 });
  await expect(tid(page, `english-${c!.id}`)).toBeVisible();
  await page.goto(`/learn/child-0/chapter/${c!.id}`);
  await expect(tid(page, 'course-chapter-english')).toBeVisible({ timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 7 of the maths book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c07 = fullChapter('hi', 'mathematics-6-8', 'ma-68-c07');
  test.skip(!c07, 'chapter 7 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-68-c07')).toContainText(c07!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-68-c07')).toHaveCount(0);
  await tid(page, 'chapter-ma-68-c07').click();
  await expect(tid(page, 'lesson-ma-68-c07-l1')).toContainText(c07!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-ma-68-c07-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c07!.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 7 of the history book for ages 12 to 14 and takes its test in Gujarati', async ({ page }) => {
  const c07 = fullChapter('gu', 'history-12-14', 'hi-1214-c07');
  test.skip(!c07, 'chapter 7 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/hi-1214-c07');
  await expect(tid(page, 'lesson-hi-1214-c07-l1')).toContainText(c07!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c07!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 7 of the science book for ages 15 to 17 in Gujarati', async ({ page }) => {
  const c07 = fullChapter('gu', 'science-15-17', 'sc-1517-c07');
  test.skip(!c07, 'chapter 7 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/sc-1517-c07');
  await expect(tid(page, 'lesson-sc-1517-c07-l1')).toContainText(c07!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-sc-1517-c07-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c07!.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});
