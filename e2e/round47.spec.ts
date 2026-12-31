/**
 * Round 47: a group has its own delete, which asks first; the note for the adult of a LEARN IT lesson is in the family's
 * language; the career cards show the choking line to a young child. Nothing here signs up.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

const extra = {
  groups: { g1: { id: 'g1', name: 'Class 5', kind: 'classroom', childIds: ['child-0'], updatedAt: 1 }, g2: { id: 'g2', name: 'Class 6', kind: 'classroom', childIds: ['child-0'], updatedAt: 1 } },
  assignments: { a1: { id: 'a1', groupId: 'g1', itemId: 'art-leaf-rubbing', childIds: [], createdAt: 1, updatedAt: 1 } },
  attendance: { g1: { '2026-12-30': ['child-0'] } },
  attendanceAt: { 'g1:2026-12-30': 1 },
  classNotes: { 'note-1': { id: 'note-1', day: '2026-12-30', itemId: 'x', title: 'Moon class', groupId: 'g1', rows: [{ question: 'Which is bigger?', options: ['Moon', 'Earth'], counts: [1, 4], right: 1 }], createdAt: 1, updatedAt: 1 } },
};
const stored = (page: Page) => page.evaluate(() => localStorage.getItem('home-tutor:v1') ?? '');
const inLanguage = async (page: Page, lang: string) => {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
};
const note = (lang: string, chunk: string, id: string): string => JSON.parse(readFileSync(`content/i18n/lessons/${lang}-${chunk}.json`, 'utf8')).items[id].adultNote;

test('a group is deleted only after Yes, with its assignments, attendance and notes; the child stays', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }], extra });
  await page.goto('/classroom');
  await enterPin(page);
  await expect(tid(page, 'group-delete')).toContainText('Class 5');
  expect(await noHorizontalScroll(page)).toBe(true);
  let asked = '';
  page.once('dialog', (d) => {
    asked = d.message();
    void d.dismiss();
  });
  await tid(page, 'group-delete').click();
  expect(asked).toContain('Delete the group Class 5?');
  expect(asked).toContain('The children and their progress stay.');
  await expect(tid(page, 'group-delete')).toContainText('Class 5');
  page.once('dialog', (d) => d.accept());
  await tid(page, 'group-delete').click();
  // The other group is chosen next.
  await expect(tid(page, 'group-delete')).toContainText('Class 6');
  await expect.poll(() => stored(page)).not.toMatch(/Class 5|Moon class/);
  const s = JSON.parse(await stored(page));
  expect(s.attendance.g1).toBeUndefined();
  expect(s.assignments.a1.deleted).toBe(true);
  expect(s.children['child-0'].name).toBe('Ira');
  await page.goto('/classroom/report?group=g1');
  await enterPin(page);
  await expect(page.locator('body')).not.toContainText('Class 5');
});

test('Hindi and Gujarati: the note for the adult of a LEARN IT lesson is translated, on the item page and in Teach together', async ({ page }) => {
  // No account is made: the server's answers are stand-ins, enough to open the adult's screen.
  await page.route('**/api/**', (r) => r.fulfill(r.request().method() === 'POST' && r.request().url().endsWith('/rooms') ? { status: 201, json: { code: 'ABC234', hostKey: 'k' } } : { status: 503, json: { error: 'off' } }));
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }], extra: { account: { token: 'stand-in', accountId: 'a', signedInAt: 1 } } });
  for (const lang of ['hi', 'gu']) {
    await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/sf-l-circuits');
    await expect(tid(page, 'adult-note')).toContainText(note(lang, 'science-911', 'sf-l-circuits'), { timeout: 15_000 });
    await page.goto('/teach?child=child-0&item=sf-l-circuits');
    await enterPin(page).catch(() => {});
    // The second time the lesson of this tab is still open and goes on in the new language.
    if (lang === 'hi') await tid(page, 'teach-begin').click();
    await expect(tid(page, 'teach-adult-note')).toContainText(note(lang, 'science-911', 'sf-l-circuits'), { timeout: 15_000 });
    // The step beside it is in the same language.
    await expect(tid(page, 'teach-step-text')).toHaveText(lang === 'hi' ? /[\u0900-\u097F]/ : /[\u0A80-\u0AFF]/);
  }
});

test('Hindi: the career cards show the choking line to a child of four, and not to a child of ten', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ira', birth: '2022-03' }, { name: 'Dev', birth: '2016-03' }] });
  await inLanguage(page, 'hi');
  await page.goto('/learn/child-0/careers');
  for (const id of ['civil-engineer', 'farmer', 'fashion-designer']) await expect(tid(page, `career-${id}`).getByTestId('small-things')).toContainText('गले में अटक सकती हैं', { timeout: 15_000 });
  await page.goto('/learn/child-1/careers');
  await expect(tid(page, 'career-farmer')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('small-things')).toHaveCount(0);
});
