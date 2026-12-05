/**
 * Round 7: the class ladder overview for a classroom group (counts, no names), the ladder report's
 * plain-language summary and its one-page print layout (checked with print emulation and a PDF),
 * a second practice item on the teen ladder steps, and 9-11 LEARN IT lessons in Hindi and Gujarati.
 * Saving a class note is checked in class-mode.spec.ts.
 */
import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const now = Date.now();
const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0', 'child-1', 'child-2'], updatedAt: now };
const pass = (id: string, childId: string, itemId: string) => ({ id, childId, at: now - 1000, type: 'check', by: 'child', itemId, score: 1 });

test('@projector class ladder overview: learners secure per step, no names', async ({ page }) => {
  await seed(page, {
    children: [
      { name: 'Asha', birth: '2015-03' },
      { name: 'Ben', birth: '2015-06' },
      { name: 'Chen', birth: '2015-01' },
    ],
    extra: { groups: { g1: group }, events: [pass('e1', 'child-1', 'sf-l-water-cycle')] },
  });
  await page.goto('/classroom');
  await enterPin(page);
  await tid(page, 'class-ladder-open').click();
  await expect(tid(page, 'class-ladder')).toBeVisible();
  await expect(tid(page, 'class-ladder-learners')).toContainText('3 learners');
  await tid(page, 'class-ladder-pick').getByText('Science').click();
  // Ben passed the water cycle check: one learner secure on it; the 6-8 steps are assumed for all three.
  await expect(tid(page, 'class-ladder-secure-sf-water-cycle')).toHaveText('1');
  await expect(tid(page, 'class-ladder-focus')).toContainText('Most learners are ready for');
  for (const name of ['Asha', 'Ben', 'Chen']) await expect(tid(page, 'class-ladder')).not.toContainText(name);
  await expectNoSeriousA11y(page);
});

test('ladder report: plain-language summary, and a one-page layout that prints on one A4 page', async ({ page, browserName }) => {
  await seed(page, { children: [{ name: 'Ravi', birth: '2013-05' }], extra: { events: [pass('e1', 'child-0', 'sf-l-scientific-method')] } });
  await page.goto('/parent/ladder-report?child=child-0&subject=all');
  await enterPin(page);
  await expect(tid(page, 'ladder-report-summary')).toBeVisible();
  await expect(tid(page, 'ladder-report-summary-well')).toContainText('Hypothesis, method, results and conclusion');
  await expect(tid(page, 'ladder-report-summary-next')).toContainText('Practise next');
  await tid(page, 'ladder-report-layout').getByText('One page').click();
  await expect(tid(page, 'ladder-report-page')).toBeVisible();
  for (const s of ['mathematics', 'science', 'reading', 'writing', 'history', 'geography']) await expect(tid(page, `ladder-report-brief-${s}`)).toBeVisible();
  await expectNoSeriousA11y(page);
  // Print emulation: the controls are hidden and the page fits one A4 sheet.
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'ladder-report-layout')).toBeHidden();
  await expect(tid(page, 'ladder-report-summary')).toBeVisible();
  if (browserName === 'chromium') {
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    expect(pages).toBe(1);
  }
});

test('a teen ladder step now has a second practice item', async ({ page }) => {
  await seed(page, { children: [{ name: 'Zara', birth: '2010-03' }] });
  await page.goto('/learn/child-0/item/sc-1517-balloon-rocket-laws');
  await expect(tid(page, 'check')).toBeVisible();
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const)
  test(`a 9-11 LEARN IT lesson opens in ${lang} from its lazy 9-11 chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2016-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    await page.goto('/learn/child-0/item/sf-l-water-cycle');
    await expect(tid(page, 'learn-it')).toBeVisible();
    await expect(tid(page, 'learn-it').locator('h1, h2, [role="heading"]').first()).toHaveText(text, { timeout: 15_000 });
  });
