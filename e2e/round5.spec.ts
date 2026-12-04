/**
 * Round 5 (D-072, D-073): Foundations first. A teenager who missed the basics does the starting
 * check, lands on the first maths step with the older framing, and sees it on the ladder; the parent
 * sees how to teach each step; a young child gets the playful framing of the same lesson.
 */
import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

test('starting check: a teenager who missed the basics starts at the first step, in grown-up words', async ({ page }) => {
  await seed(page, { children: [{ name: 'Ravi', birth: '2012-05' }] });
  await page.goto('/learn/child-0/subject/mathematics');
  await expect(tid(page, 'ladder-card')).toBeVisible();
  await tid(page, 'start-check').click();
  await expect(tid(page, 'start-screen')).toBeVisible();
  await expectNoSeriousA11y(page);
  await tid(page, 'start-go').click();
  for (let i = 0; i < 12; i++) {
    if (await tid(page, 'start-result').isVisible().catch(() => false)) break;
    const probe = tid(page, 'start-probe');
    await expect(probe).toBeVisible();
    const notYet = probe.getByTestId('probe-notyet');
    if (await notYet.isVisible().catch(() => false)) await notYet.click();
    else await probe.getByRole('button', { name: 'Not yet', exact: true }).click();
  }
  await expect(tid(page, 'start-result')).toContainText('What a number is');
  await tid(page, 'start-open').click();
  await expect(tid(page, 'learn-it')).toBeVisible();
  await expect(page.getByText('Number: the idea behind every amount').first()).toBeVisible();
  await expect(tid(page, 'learn-see')).toContainText('coins');
  await expect(tid(page, 'check')).toBeVisible();

  await page.goto('/learn/child-0/ladder/mathematics');
  await expect(tid(page, 'ladder-now')).toContainText('What a number is');
  await expect(tid(page, 'step-mf-what-is-a-number')).toBeVisible();
  await expect(tid(page, 'step-mf-count-to-5')).toBeVisible();
  await expectNoSeriousA11y(page);
});

test('ladder view for the parent: how to teach, what to say, common mistakes', async ({ page }) => {
  await seed(page, { children: [{ name: 'Asha', birth: '2019-03' }] });
  await page.goto('/parent/ladder?child=child-0&subject=mathematics');
  await enterPin(page);
  await expect(tid(page, 'adult-ladder')).toBeVisible();
  await expect(tid(page, 'teach-mf-what-is-a-number')).toContainText('How to teach this step');
  await expectNoSeriousA11y(page);
  await tid(page, 'adult-ladder-pick').getByText('Reading').click();
  await expect(page.locator('[data-testid^="teach-rf-"]').locator('visible=true').first()).toBeVisible();
});

test('a young child gets the playful framing of the same LEARN IT lesson', async ({ page }) => {
  await seed(page, { children: [{ name: 'Mira', birth: '2021-02' }] });
  await page.goto('/learn/child-0/item/mf-l-what-is-a-number');
  await expect(tid(page, 'learn-it')).toBeVisible();
  await expect(page.getByText('What is a number?').first()).toBeVisible();
  await expectNoSeriousA11y(page);
  await tid(page, 'practice-together-0').click();
  await expect(page.getByText('both are three', { exact: false }).first()).toBeVisible();
});

test('a LEARN IT lesson opens with its Gujarati steps and check when the UI is Gujarati (D-080)', async ({ page }) => {
  await seed(page, { children: [{ name: 'Mira', birth: '2021-02' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-gu').click();
  await page.goto('/learn/child-0/item/mf-l-what-is-a-number');
  await expect(tid(page, 'learn-it')).toBeVisible();
  await expect(page.getByText('સંખ્યા એટલે શું?').first()).toBeVisible();
  await expect(tid(page, 'learn-see')).not.toContainText('Put');
});
