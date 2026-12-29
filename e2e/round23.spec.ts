import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, noHorizontalScroll, seed, tid } from './helpers';
import { splitBook } from '../scripts/course-split';

// Round 23 (owner asks): the school look from 11 (D-165) and the class books (D-166). No test here
// signs up (seeded device state only).

const CHALK_BG = 'rgb(30, 58, 44)'; // #1E3A2C, the chalkboard look's background
const PAPER_BG = 'rgb(255, 255, 255)';

async function screenBg(page: Page, id: string) {
  return tid(page, id).evaluate((el) => getComputedStyle(el).backgroundColor);
}

test('a 12-year-old gets the chalkboard look and no Sprout; a 6-year-old keeps the bright look', async ({ page }) => {
  await seed(page, { children: [{ name: 'Asha', birth: '2014-05' }, { name: 'Ravi', birth: '2020-05' }] });
  await page.goto('/learn/child-0');
  await expect(tid(page, 'child-home')).toBeVisible();
  expect(await screenBg(page, 'child-home')).toBe(CHALK_BG);
  await expect(page.locator('svg[aria-label]').locator('visible=true')).toHaveCount(0);
  await page.goto('/learn/child-1');
  await expect(tid(page, 'child-home')).toBeVisible();
  expect(await screenBg(page, 'child-home')).not.toBe(CHALK_BG);
});

test('adult screens use the chalkboard, a letter keeps white paper, and Family settings can change the adult look', async ({ page }) => {
  await seed(page, { children: [{ name: 'Asha', birth: '2016-05' }] });
  await page.goto('/');
  await expect(tid(page, 'picker')).toBeVisible();
  expect(await screenBg(page, 'picker')).toBe(CHALK_BG);
  await expectNoSeriousA11y(page);
  await page.goto('/parent/settings');
  await enterPin(page);
  await expect(tid(page, 'settings')).toBeVisible();
  expect(await screenBg(page, 'settings')).toBe(CHALK_BG);
  await expectNoSeriousA11y(page);
  await tid(page, 'adult-look').getByText('Checked notebook').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('home-tutor:v1') ?? '{}')?.family?.settings?.adultLook === 'notebook');
  await expect(tid(page, 'settings')).toBeVisible();
  expect(await screenBg(page, 'settings')).not.toBe(CHALK_BG);
  await page.goto('/parent/letter?child=child-0');
  await enterPin(page);
  await expect(tid(page, 'letter')).toBeVisible();
  expect(await screenBg(page, 'letter')).toBe(PAPER_BG);
});

test('the maths class book: contents, a chapter, a lesson that teaches page by page, then the chapter test', async ({ page }) => {
  test.setTimeout(120_000);
  await seed(page, { children: [{ name: 'Asha', birth: '2016-05' }] });
  await page.goto('/learn/child-0/subject/mathematics');
  await tid(page, 'course-open').click();
  await expect(tid(page, 'course-book')).toBeVisible();
  await expect(tid(page, 'course-contents')).toBeVisible();
  await expect(tid(page, 'chapter-ma-911-c01')).toBeVisible();
  await expect(tid(page, 'course-intro')).toBeVisible();
  await expectNoSeriousA11y(page);
  expect(await noHorizontalScroll(page)).toBe(true);

  await tid(page, 'chapter-ma-911-c01').click();
  await expect(tid(page, 'course-chapter')).toBeVisible();
  await expect(tid(page, 'chapter-big-idea')).toBeVisible();
  await expect(tid(page, 'chapter-learn')).toBeVisible();
  await expect(tid(page, 'chapter-tutor')).toBeVisible();
  await expect(tid(page, 'chapter-boards')).toContainText('Singapore');
  await expectNoSeriousA11y(page);

  await tid(page, 'lesson-ma-911-c01-l1').click();
  await expect(tid(page, 'course-lesson')).toBeVisible();
  await expect(tid(page, 'lesson-goal')).toBeVisible();
  // The tutor guide: folded, then open with the script.
  await tid(page, 'tutor-guide-toggle').click();
  await expect(tid(page, 'tutor-guide-open')).toBeVisible();
  await expectNoSeriousA11y(page);
  // Teaching pages come before any practice: walk to the practice page.
  let seenBoard = false;
  for (let i = 0; i < 12; i++) {
    if (await tid(page, 'lesson-slide-practice').isVisible().catch(() => false)) break;
    if (await page.getByTestId('lesson-board').locator('visible=true').count()) seenBoard = true;
    await tid(page, 'lesson-next').click();
  }
  expect(seenBoard).toBe(true);
  await expect(tid(page, 'lesson-slide-practice')).toBeVisible();
  await page.locator('[data-testid^="practice-p-0-"]').locator('visible=true').first().click();
  await tid(page, 'lesson-next').click();
  await expect(tid(page, 'lesson-remember')).toBeVisible();
  await tid(page, 'lesson-finish').click();
  await expect(tid(page, 'lesson-finished')).toBeVisible();
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('home-tutor:v1') ?? '{}')?.events ?? []).some((e: { itemId?: string; type: string }) => e.itemId === 'ma-911-c01-l1' && e.type === 'completed'));

  // The chapter test: answer every question, hand it in, see the score.
  await page.goto('/learn/child-0/chapter/ma-911-c01?test=1');
  await expect(tid(page, 'chapter-quiz')).toBeVisible();
  const n = await page.$$eval('[data-testid^="test-q-"]', (els) => new Set(els.map((e) => e.getAttribute('data-testid')).filter((id) => /^test-q-\d+$/.test(id ?? ''))).size);
  expect(n).toBeGreaterThanOrEqual(8);
  for (let qi = 0; qi < n; qi++) await tid(page, `test-q-${qi}-0`).click();
  await tid(page, 'test-submit').click();
  await expect(tid(page, 'test-result')).toBeVisible();
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('home-tutor:v1') ?? '{}')?.events ?? []).some((e: { itemId?: string; type: string }) => e.itemId === 'ma-911-c01-test' && e.type === 'check'));
});

test.describe('a planned chapter', () => {
  // page.route cannot see requests the service worker answers.
  test.use({ serviceWorkers: 'block' });
test('a planned chapter shows its plan and the steps that already teach it; another band opens from the chips', async ({ page }) => {
  // The first chapter still planned is taken from the book file, so the test keeps working as more chapters are
  // written (round 27 wrote chapter 5, which this test used to open). Round 40 wrote the last chapter (D-247): when
  // every chapter is written, the served contents have their last chapter cut back to its plan, as a planned one.
  const history = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'course', 'history-9-11.json'), 'utf8'));
  let planned = history.chapters.find((c: { lessons?: unknown[] }) => !c.lessons?.length)?.id as string | undefined;
  if (!planned) {
    const { contents } = splitBook(history);
    const last = contents.chapters[contents.chapters.length - 1] as { id: string; outline?: unknown };
    delete last.outline;
    planned = last.id;
    await page.route('**/content/course/history-9-11.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(contents) }));
  }
  await seed(page, { children: [{ name: 'Asha', birth: '2016-05' }] });
  await page.goto('/learn/child-0/book/history');
  await expect(tid(page, 'course-contents')).toBeVisible();
  await tid(page, `chapter-${planned}`).click();
  await expect(tid(page, 'course-chapter')).toBeVisible();
  await expect(tid(page, 'chapter-planned')).toBeVisible();
  await page.goto('/learn/child-0/book/science?band=12-14');
  await expect(tid(page, 'chapter-sc-1214-c01')).toBeVisible();
  await page.goto('/learn/child-0/book/science');
  await expect(tid(page, 'chapter-sc-911-c01')).toBeVisible();
});
});

for (const v of [
  { look: 'chalkboard', birth: '2014-05', lesson: 'sc-1214-c01-l1' },
  { look: 'bright', birth: '2018-05', lesson: 'sc-68-c01-l1' },
]) {
  test(`@layout the class book and a lesson fit the screen and pass axe (${v.look})`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Asha', birth: v.birth }] });
    for (const path of ['/learn/child-0/book/science', `/learn/child-0/lesson/${v.lesson}`]) {
      await page.goto(path);
      await expect(tid(page, path.includes('lesson') ? 'course-lesson' : 'course-book')).toBeVisible();
      await page.waitForTimeout(300);
      expect(await noHorizontalScroll(page)).toBe(true);
      await expectNoSeriousA11y(page);
    }
  });
}
