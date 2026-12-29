/**
 * Round 24: the class book in Hindi and Gujarati (D-170). The translation of a book is laid over the
 * English book; the screens say when a book or a chapter is still in English. Nothing here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, noHorizontalScroll, seed, tid } from './helpers';
import { splitBook, splitBookText } from '../scripts/course-split';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));

async function chooseLanguage(page: Page, lang: 'hi' | 'gu' | 'en') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

test('a Hindi family reads the maths class book in Hindi: contents, a chapter and a lesson', async ({ page }) => {
  test.setTimeout(90_000);
  const hi = read('content/i18n/course/hi-mathematics-9-11.json');
  const c01 = hi.chapters['ma-911-c01'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c01')).toContainText(c01.title, { timeout: 20_000 });
  await expect(tid(page, 'course-intro')).toContainText(hi.intro.slice(0, 40));
  await expect(tid(page, 'course-book-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  expect(await noHorizontalScroll(page)).toBe(true);

  await tid(page, 'chapter-ma-911-c01').click();
  await expect(tid(page, 'course-chapter')).toBeVisible();
  await expect(tid(page, 'chapter-big-idea')).toContainText(c01.bigIdea.slice(0, 40));
  await expect(tid(page, 'lesson-ma-911-c01-l1')).toContainText(c01.lessons[0].title);
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);

  await tid(page, 'lesson-ma-911-c01-l1').click();
  await expect(tid(page, 'course-lesson')).toBeVisible();
  await expect(tid(page, 'lesson-goal')).toContainText(c01.lessons[0].goal.slice(0, 40));
  await expectNoSeriousA11y(page);
});

test.describe('a planned chapter in Gujarati', () => {
  // page.route cannot see requests the service worker answers.
  test.use({ serviceWorkers: 'block' });
test('a Gujarati family sees a planned chapter with its plan in Gujarati', async ({ page }) => {
  // Round 39 completed the science 9-11 book (D-245): the planned chapter is taken from the first 9-11 book that
  // still has one. Round 40 completed every book (D-247): then the served English contents of history 9-11 have
  // their last chapter cut back to its plan, as a planned one (the service worker is blocked for this test).
  const key = ['science-9-11', 'geography-9-11', 'history-9-11'].find((k) =>
    read(`content/course/${k}.json`).chapters.some((c: { lessons?: unknown[] }) => !c.lessons?.length)) ?? 'history-9-11';
  const gu = read(`content/i18n/course/gu-${key}.json`);
  const en = read(`content/course/${key}.json`);
  let planned = en.chapters.filter((c: { lessons?: unknown[] }) => !c.lessons?.length).pop();
  if (!planned) {
    const { contents } = splitBook(en);
    planned = contents.chapters[contents.chapters.length - 1];
    delete planned.outline;
    await page.route(`**/content/course/${key}.json`, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(contents) }));
  }
  const tr = gu.chapters[planned.id];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto(`/learn/child-0/chapter/${planned.id}`);
  await expect(tid(page, 'course-chapter')).toContainText(tr.title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-planned')).toContainText(tr.plan[0]);
  await expect(tid(page, 'chapter-words')).toContainText(tr.words[0].word);
  await expectNoSeriousA11y(page);
});
});

test.describe('with the translation files replaced', () => {
  // page.route cannot see requests the service worker answers.
  test.use({ serviceWorkers: 'block' });
  test('a chapter still in English is marked In English, and a book with no translation says so', async ({ page }) => {
    const hi = read('content/i18n/course/hi-mathematics-9-11.json');
    // The same book with chapter 2 cut back to its contents: its lessons stay English. Round 25 (D-174):
    // the served translation is split, so the replacement is the contents file the build would write.
    const { lessons: _l, test: _t, ...toc } = hi.chapters['ma-911-c02'];
    const partial = splitBookText({ ...hi, chapters: { ...hi.chapters, 'ma-911-c02': toc } }, read('content/course/mathematics-9-11.json')).contents;
    await page.route('**/content/course/hi/mathematics-9-11.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(partial) }));
    await page.route('**/content/course/hi/science-9-11.json', (r) => r.fulfill({ status: 404, body: 'not found' }));
    await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
    await chooseLanguage(page, 'hi');
    await page.goto('/learn/child-0/book/mathematics');
    await expect(tid(page, 'course-some-english')).toBeVisible({ timeout: 20_000 });
    await expect(tid(page, 'english-ma-911-c02')).toBeVisible();
    await expect(tid(page, 'english-ma-911-c01')).toHaveCount(0);
    await page.goto('/learn/child-0/chapter/ma-911-c02');
    await expect(tid(page, 'course-chapter-english')).toBeVisible({ timeout: 20_000 });
    await page.goto('/learn/child-0/book/science');
    await expect(tid(page, 'course-book-english')).toBeVisible({ timeout: 20_000 });
    await expectNoSeriousA11y(page);
  });
});

test('an English family sees no language notice on the class book', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/mathematics');
  await expect(tid(page, 'chapter-ma-911-c01')).toBeVisible({ timeout: 20_000 });
  for (const id of ['course-book-english', 'course-some-english', 'english-ma-911-c01']) await expect(tid(page, id)).toHaveCount(0);
});
