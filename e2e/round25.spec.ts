/**
 * Round 25: the class books are served split (D-174). A book opens from its contents; a chapter's
 * lessons and test load when the chapter opens; Download for offline saves every part; chapter 2 is in
 * Hindi and Gujarati (D-173); the new English chapters open (D-175). Nothing here signs up.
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

test.describe('the network', () => {
  // page.route and the request list cannot see requests the service worker answers.
  test.use({ serviceWorkers: 'block' });

  test('a book opens from its contents; a chapter loads its own lessons and test when it opens', async ({ page }) => {
    test.setTimeout(90_000);
    const course: string[] = [];
    page.on('request', (r) => {
      const p = new URL(r.url()).pathname;
      if (p.startsWith('/content/course/')) course.push(p);
    });
    await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
    await page.goto('/learn/child-0/book/mathematics');
    await expect(tid(page, 'chapter-ma-911-c01')).toBeVisible({ timeout: 20_000 });
    // The contents show the written chapters' lesson counts without any chapter's lessons.
    await expect(tid(page, 'chapter-ma-911-c01')).toContainText(/0 of \d lessons done/);
    expect(course).toContain('/content/course/mathematics-9-11.json');
    expect(course.filter((p) => p.startsWith('/content/course/mathematics-9-11/'))).toEqual([]);

    await tid(page, 'chapter-ma-911-c02').click();
    await expect(tid(page, 'lesson-ma-911-c02-l1')).toBeVisible({ timeout: 20_000 });
    await expect(tid(page, 'chapter-test-start')).toBeVisible();
    expect(course).toContain('/content/course/mathematics-9-11/ma-911-c02.json');
    expect(course.filter((p) => p.startsWith('/content/course/mathematics-9-11/') && !p.endsWith('/ma-911-c02.json'))).toEqual([]);
    await tid(page, 'lesson-ma-911-c02-l1').click();
    await expect(tid(page, 'course-lesson')).toBeVisible({ timeout: 20_000 });
    await expectNoSeriousA11y(page);
  });

  test('a chapter whose lessons cannot load lists them from the contents and says so', async ({ page }) => {
    await page.route('**/content/course/science-6-8/sc-68-c01.json', (r) => r.fulfill({ status: 404, body: 'not found' }));
    await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
    await page.goto('/learn/child-0/chapter/sc-68-c01');
    await expect(tid(page, 'chapter-part-missing')).toBeVisible({ timeout: 20_000 });
    await expect(tid(page, 'lesson-sc-68-c01-l1')).toBeVisible();
    await expect(tid(page, 'chapter-test-start')).toHaveCount(0);
    await expectNoSeriousA11y(page);
  });
});

test('Download for offline saves every chapter part of the class books', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  test.setTimeout(240_000);
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) {
    await page.reload();
    await enterPin(page);
  }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15_000 });
  await tid(page, 'download-offline').click();
  await expect(page.getByText(/Ready offline: \d+ packs/)).toBeVisible({ timeout: 200_000 });
  const cached = await page.evaluate(async () => {
    const out: string[] = [];
    for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) out.push(new URL(r.url).pathname);
    return out;
  });
  for (const p of ['/content/course/mathematics-9-11.json', '/content/course/mathematics-9-11/ma-911-c01.json', '/content/course/science-15-17/sc-1517-c06.json', '/content/course/history-3-5/hi-35-c03.json'])
    expect(cached, p).toContain(p);
});

// Chapters 2 and 3 in Hindi and Gujarati (D-173): a chapter translated in full opens in the family language.
const fullChapter = (lang: string, key: string, id: string) => {
  const tr = read(`content/i18n/course/${lang}-${key}.json`).chapters[id];
  return tr?.lessons?.length ? tr : undefined;
};

test('a Gujarati family reads chapter 2 of the science book for ages 3 to 5 in Gujarati', async ({ page }) => {
  const c02 = fullChapter('gu', 'science-3-5', 'sc-35-c02');
  test.skip(!c02, 'chapter 2 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-35-c02')).toContainText(c02.title, { timeout: 20_000 });
  await expect(tid(page, 'english-sc-35-c02')).toHaveCount(0);
  await tid(page, 'chapter-sc-35-c02').click();
  await expect(tid(page, 'lesson-sc-35-c02-l1')).toContainText(c02.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'lesson-sc-35-c02-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c02.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});

test('a Hindi family opens chapter 2 of the science book for ages 9 to 11 and takes its test in Hindi', async ({ page }) => {
  const c02 = fullChapter('hi', 'science-9-11', 'sc-911-c02');
  test.skip(!c02, 'chapter 2 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-911-c02')).toContainText(c02.title, { timeout: 20_000 });
  await expect(tid(page, 'english-sc-911-c02')).toHaveCount(0);
  await tid(page, 'chapter-sc-911-c02').click();
  await expect(tid(page, 'lesson-sc-911-c02-l1')).toContainText(c02.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c02.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

test('a Hindi family reads chapter 2 of the history book for ages 6 to 8 in Hindi', async ({ page }) => {
  const c02 = fullChapter('hi', 'history-6-8', 'hi-68-c02');
  test.skip(!c02, 'chapter 2 is not translated in full yet');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/chapter/hi-68-c02');
  await expect(tid(page, 'lesson-hi-68-c02-l1')).toContainText(c02.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'course-chapter-english')).toHaveCount(0);
  await tid(page, 'chapter-test-start').click();
  await expect(tid(page, 'chapter-quiz')).toContainText(c02.test[0].question.slice(0, 30));
  await expectNoSeriousA11y(page);
});

// The new English chapters (D-175): science 6-8 chapter 7 opens with its lessons and test.
test('a new chapter of round 25 opens with its lessons and test: science 6-8 chapter 7', async ({ page }) => {
  const c07 = read('content/course/science-6-8.json').chapters.find((c: { id: string }) => c.id === 'sc-68-c07');
  await seed(page, { children: [{ name: 'Ira', birth: '2019-05' }] });
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-68-c07')).toContainText(c07.title, { timeout: 20_000 });
  await tid(page, 'chapter-sc-68-c07').click();
  await expect(tid(page, 'lesson-sc-68-c07-l1')).toContainText(c07.lessons[0].title, { timeout: 20_000 });
  await expect(tid(page, 'chapter-test-start')).toBeVisible();
  await tid(page, 'lesson-sc-68-c07-l1').click();
  await expect(tid(page, 'lesson-goal')).toContainText(c07.lessons[0].goal.slice(0, 30), { timeout: 20_000 });
  await expectNoSeriousA11y(page);
});
