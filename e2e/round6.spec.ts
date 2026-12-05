/**
 * Round 6: the longer ladders reach the teenage bands, the printable ladder report for parents and
 * teachers, and LEARN IT lessons of the young bands in Hindi and Gujarati (lazy per subject).
 * The class summary at the end of a class lesson is checked in class-mode.spec.ts.
 */
import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

test('a 16-year-old starts the science ladder at the first 15-17 step, with its LEARN IT lesson', async ({ page }) => {
  await seed(page, { children: [{ name: 'Zara', birth: '2010-03' }] });
  await page.goto('/learn/child-0/ladder/science');
  await expect(tid(page, 'ladder-now')).toContainText('Designing investigations');
  await expect(tid(page, 'step-sf-genetics')).toBeVisible();
  await page.goto('/learn/child-0/item/sf-l-research');
  await expect(tid(page, 'learn-it')).toBeVisible();
  await expect(tid(page, 'check')).toBeVisible();
});

test('printable ladder report: secure, assumed, next and last reviewed for every subject', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ravi', birth: '2013-05' }] });
  await page.goto('/parent/child/child-0');
  await enterPin(page);
  await tid(page, 'parent-ladder-report').click();
  await expect(tid(page, 'ladder-report')).toBeVisible();
  for (const s of ['mathematics', 'science', 'reading', 'writing', 'history', 'geography']) await expect(tid(page, `ladder-report-${s}`)).toBeVisible();
  // A 13-year-old without a starting check: earlier bands assumed, the first 12-14 step next.
  await expect(tid(page, 'ladder-report-science-next')).toContainText('Hypothesis, method, results and conclusion');
  await expect(tid(page, 'ladder-report-row-sf-water-cycle')).toContainText('Assumed');
  await expect(tid(page, 'ladder-report-history-next')).toContainText('Primary and secondary sources');
  await expect(tid(page, 'ladder-report-print')).toBeVisible();
  await expectNoSeriousA11y(page);
  // One subject only.
  await tid(page, 'ladder-report-pick').getByText('Reading').click();
  await expect(tid(page, 'ladder-report-reading')).toBeVisible();
  await expect(tid(page, 'ladder-report-science')).toHaveCount(0);
  // From the adult ladder too.
  await page.goto('/parent/ladder?child=child-0&subject=writing');
  await enterPin(page).catch(() => {});
  await tid(page, 'ladder-report-open').click();
  await expect(tid(page, 'ladder-report-writing')).toBeVisible();
});
