/**
 * Round 46: the full privacy notice, the question before a class note, an assignment is deleted, and the choking line for
 * small things. Nothing here signs up.
 */
import { expect, test, type Page } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

const note = { id: 'note-1', day: '2026-12-30', itemId: 'x', title: 'Moon class', groupId: 'g1', rows: [{ question: 'Which is bigger?', options: ['Moon', 'Earth'], counts: [1, 4], right: 1 }], createdAt: 1, updatedAt: 1 };
const extra = {
  groups: { g1: { id: 'g1', name: 'Class 5', kind: 'classroom', childIds: ['child-0'], updatedAt: 1 } },
  assignments: { a1: { id: 'a1', groupId: 'g1', itemId: 'art-leaf-rubbing', childIds: [], createdAt: 1, updatedAt: 1 } },
  classNotes: { 'note-1': note },
};
const stored = (page: Page) => page.evaluate(() => localStorage.getItem('home-tutor:v1') ?? '');

test('the privacy notice lists groups, attendance, notes, counters and how long each is kept', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/privacy');
  const body = page.locator('body');
  for (const s of ['family or group name you type', 'attendance day by day', 'class notes', 'the notes the tutor writes', 'internet address (IP)', 'How long we keep it', 'cleared after a day']) await expect(body).toContainText(s, { timeout: 15_000 });
  await expect(body).not.toContainText('no surnames');
  expect(await noHorizontalScroll(page)).toBe(true);
});

test('a class note is deleted only after Yes, and its text is gone from the device', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }], extra });
  await page.goto('/classroom/notes?id=note-1');
  await enterPin(page);
  await expect(tid(page, 'class-note-view')).toBeVisible();
  let asked = '';
  page.once('dialog', (d) => {
    asked = d.message();
    void d.dismiss();
  });
  await tid(page, 'class-note-delete').click();
  expect(asked).toContain('Delete this class note?');
  await expect(tid(page, 'class-note-view')).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await tid(page, 'class-note-delete').click();
  await expect(tid(page, 'class-notes-empty')).toBeVisible();
  await expect.poll(() => stored(page)).not.toContain('Moon class');
});

test('an assignment asks before it is removed', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }], extra });
  await page.goto('/classroom');
  await enterPin(page);
  page.once('dialog', (d) => d.dismiss());
  await tid(page, 'assignment-remove').click();
  await expect(tid(page, 'assignment-remove')).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await tid(page, 'assignment-remove').click();
  await expect(page.getByTestId('assignment-remove')).toHaveCount(0);
});

test('Hindi: leaf rubbing with coins shows the choking line', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await page.goto('/learn/child-0/item/art-leaf-rubbing');
  await expect(tid(page, 'small-things')).toContainText('गले में अटक सकती हैं', { timeout: 15_000 });
});
