import { expect, test } from '@playwright/test';
import { accountToken, deleteAccountByToken, enterPin, expectNoSeriousA11y, seed, signUp, testEmail, tid } from './helpers';

// Teach together (D-067): the adult's signed-in session pairs a child's device that joined with a
// code. The child's screen never shows answers or adult notes. The account is deleted at the end.
test('@desktop teach together: two screens, pairing, live answers, hint and confirm', async ({ page, browser }) => {
  let token: string | null = null;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const kid = await ctx.newPage();
  try {
    await seed(page, { children: [{ name: 'Asha', birth: '2018-03' }, { name: 'Ravi', birth: '2015-05' }] });
    await page.goto('/account');
    await enterPin(page);
    await signUp(page, testEmail('teach'));
    await expect(tid(page, 'recovery-key')).toBeVisible();
    token = await accountToken(page);

    await page.goto('/teach?child=child-0&item=ma-paper-ball-scores');
    await enterPin(page).catch(() => {});
    await tid(page, 'teach-begin').click();
    const code = ((await tid(page, 'teach-code').textContent()) ?? '').trim();
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    await expect(tid(page, 'teach-qr')).toBeVisible();

    // The child's device joins by typing the code (no account); a QR link would join straight away.
    await kid.goto('/join');
    await tid(kid, 'join-code').fill(code);
    await tid(kid, 'join-submit').click();
    await expect(tid(kid, 'lesson-waiting')).toBeVisible();
    await expect(kid).toHaveURL(new RegExp(`/join\\?code=${code}$`));

    await tid(page, 'teach-pair-0-child-0').click();
    await expect(tid(kid, 'lesson-step')).toBeVisible({ timeout: 10_000 });
    await expect(tid(kid, 'lesson-step-count')).toContainText('Step 1 of');
    await expectNoSeriousA11y(kid);

    // The adult moves on; the child follows.
    await tid(page, 'teach-next').click();
    await expect(tid(kid, 'lesson-step-count')).toContainText('Step 2 of', { timeout: 10_000 });
    await tid(page, 'teach-hint-text').fill('Count the balls in the bin first.');
    await tid(page, 'teach-hint').click();
    await expect(tid(kid, 'lesson-hint')).toContainText('Count the balls', { timeout: 10_000 });
    await tid(kid, 'lesson-help').click();
    await expect(page.getByText('Needs help').locator('visible=true')).toBeVisible({ timeout: 10_000 });

    // Go to the first question: the adult sees the answer key, the child only the options.
    for (let i = 0; i < 12 && !(await tid(page, 'teach-answer-key').isVisible()); i++) await tid(page, 'teach-next').click();
    await expect(tid(page, 'teach-answer-key')).toBeVisible();
    await expect(tid(kid, 'lesson-question')).toBeVisible({ timeout: 10_000 });
    await expect(kid.getByText('Answer (only on your screen)')).toHaveCount(0);
    await expect(kid.getByText('For grown-ups')).toHaveCount(0);
    await tid(kid, 'lesson-opt-0').click();
    await expect(tid(kid, 'lesson-answered')).toBeVisible();
    await expect(tid(page, 'teach-device-0')).toContainText('✅', { timeout: 10_000 });

    await tid(page, 'teach-praise-0').click();
    await expect(tid(kid, 'lesson-praise')).toBeVisible({ timeout: 10_000 });
    await tid(page, 'teach-confirm').click();
    await expect(page.getByText('Saved for Asha.').locator('visible=true')).toBeVisible();
    await tid(page, 'teach-end').click();
    await expect(tid(kid, 'join-screen')).toBeVisible({ timeout: 15_000 });
  } finally {
    await ctx.close();
    await deleteAccountByToken(page, token);
  }
});
