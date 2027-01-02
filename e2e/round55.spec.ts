/** Round 55: the screen numbers the pages as the tutor guide does, and the guide names the parts as the screen does. No sign-ups. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { noHorizontalScroll, seed, tid } from './helpers';

test('Read page 1 in the tutor guide is Page 1 on the screen', async ({ page }) => {
  test.setTimeout(90_000);
  const book = JSON.parse(readFileSync('content/course/science-9-11.json', 'utf8'));
  const lesson = book.chapters[0].lessons[0];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }] });
  await page.goto(`/learn/child-0/lesson/${lesson.id}`);
  const count = tid(page, 'lesson-page-count');
  await expect(count).toHaveText('Today', { timeout: 30_000 });
  await tid(page, 'lesson-next').click();
  await expect(tid(page, 'lesson-slide-page-0')).toContainText(lesson.pages[0].heading);
  await expect(count).toHaveText(`Page 1 of ${lesson.pages.length} · ${lesson.pages[0].heading}`);
  for (let i = 1; i < lesson.pages.length; i++) await tid(page, 'lesson-next').click();
  await expect(count).toContainText(`Page ${lesson.pages.length} of ${lesson.pages.length}`);
  await tid(page, 'lesson-next').click();
  await expect(count).toHaveText('Worked examples');
  expect(await noHorizontalScroll(page)).toBe(true);
});
