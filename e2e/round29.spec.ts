/**
 * Round 29: the twelve new English chapters open with their lessons and test (D-192, D-193); a written chapter
 * whose lessons are not translated yet shows its contents in Hindi, its lessons marked In English; chapter 6
 * reads in the family language (D-194). Nothing here signs up.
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

test('measures, conversions and time open from the maths book for ages 9 to 11, with their lessons and test', async ({ page }) => {
  const c09 = english('mathematics-9-11', 'ma-911-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c09')).toContainText(c09.title, { timeout: 20_000 });
  await tid(page, 'chapter-ma-911-c09').click();
  await expect(tid(page, `lesson-ma-911-c09-l${c09.lessons!.length}`)).toContainText(c09.lessons!.at(-1)!.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-ma-911-c09-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c09.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('heat and temperature open from the science book for ages 9 to 11, with the chapter test', async ({ page }) => {
  const c09 = english('science-9-11', 'sc-911-c09');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/chapter/sc-911-c09');
  await expect(tid(page, 'lesson-sc-911-c09-l1')).toContainText(c09.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c09.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a new chapter of round 29 opens with its test: history 15-17 chapter 7, the Second World War', async ({ page }) => {
  const c07 = english('history-15-17', 'hi-1517-c07');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await page.goto('/learn/child-0/chapter/hi-1517-c07');
  await expect(tid(page, 'lesson-hi-1517-c07-l1')).toContainText(c07.lessons![0].title, { timeout: 20_000 });
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c07.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family sees the contents of a written chapter in Hindi, its lessons marked In English until they are translated', async ({ page }) => {
  const c = englishOnly('hi', 'geography-3-5');
  test.skip(!c, 'every written chapter of the book is translated in full');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/geography');
  await expect(tid(page, `chapter-${c!.id}`)).toContainText(c!.title, { timeout: 20_000 });
  await expect(tid(page, `english-${c!.id}`)).toBeVisible();
  await page.goto(`/learn/child-0/chapter/${c!.id}`);
  await expect(tid(page, 'course-chapter-english')).toBeVisible({ timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 6 of the maths book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c06 = fullChapter('hi', 'mathematics-6-8', 'ma-68-c06');
  test.skip(!c06, 'chapter 6 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-68-c06')).toContainText(c06!.title, { timeout: 20_000 });
  await expect(tid(page, 'english-ma-68-c06')).toHaveCount(0);
  await tid(page, 'chapter-ma-68-c06').click();
  await expect(tid(page, 'lesson-ma-68-c06-l1')).toContainText(c06!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-ma-68-c06-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c06!.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 6 of the history book for ages 12 to 14 and takes its test in Gujarati', async ({ page }) => {
  const c06 = fullChapter('gu', 'history-12-14', 'hi-1214-c06');
  test.skip(!c06, 'chapter 6 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2013-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/hi-1214-c06');
  await expect(tid(page, 'lesson-hi-1214-c06-l1')).toContainText(c06!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c06!.test![0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Gujarati family opens chapter 6 of the geography book for ages 15 to 17 in Gujarati', async ({ page }) => {
  const c06 = fullChapter('gu', 'geography-15-17', 'ge-1517-c06');
  test.skip(!c06, 'chapter 6 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2010-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/chapter/ge-1517-c06');
  await expect(tid(page, 'lesson-ge-1517-c06-l1')).toContainText(c06!.lessons![0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-ge-1517-c06-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c06!.lessons![0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});
