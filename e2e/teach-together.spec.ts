import { expect, test, type Page } from '@playwright/test';
import { accountToken, deleteAccountByToken, enterPin, expectNoSeriousA11y, seed, signUp, testEmail, tid } from './helpers';

/**
 * Round 15 (D-133): every wait in this test is bounded well inside the test timeout, so a slow or
 * stuck step fails on its own and the clean-up in finally always runs (in round 14 the pairing
 * click waited out the whole test timeout, the clean-up never ran and one example.org account was
 * left). Each live wait gets 20 seconds, longer than the screens' 15-second quiet re-read of the
 * room, and actions and page loads get 30 seconds.
 */
const WAIT = 20_000;

/**
 * The adult pairs the child's device. If the device's pairing button has not appeared, the child
 * opens the join link once more (the same device id, so it rejoins as the same device, as D-104 and
 * D-119 do in class mode) and the adult tries again. The same check, never skipped.
 */
async function pairChild(page: Page, kid: Page, code: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      await tid(page, 'teach-pair-0-child-0').click({ timeout: WAIT });
      return;
    } catch (e) {
      if (attempt >= 1) throw e;
      await kid.goto(`/join?code=${code}`);
      await expect(tid(kid, 'lesson-waiting')).toBeVisible({ timeout: WAIT });
    }
  }
}

// Teach together (D-067): the adult's signed-in session pairs a child's device that joined with a
// code. The child's screen never shows answers or adult notes. The account is deleted at the end.
test('@desktop teach together: two screens, pairing, live answers, hint and confirm', async ({ page, browser }) => {
  test.setTimeout(180_000);
  let token: string | null = null;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const kid = await ctx.newPage();
  for (const p of [page, kid]) {
    p.setDefaultTimeout(30_000);
    p.setDefaultNavigationTimeout(30_000);
  }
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
    await expect(tid(kid, 'lesson-waiting')).toBeVisible({ timeout: WAIT });
    await expect(kid).toHaveURL(new RegExp(`/join\\?code=${code}$`));

    await pairChild(page, kid, code);
    await expect(tid(kid, 'lesson-step')).toBeVisible({ timeout: WAIT });
    await expect(tid(kid, 'lesson-step-count')).toContainText('Step 1 of');
    await expectNoSeriousA11y(kid);
    // Round 48 (D-276): the real server lets the language of the text through (the quiet re-read comes within 15 seconds).
    const seen = await kid.waitForResponse((r) => r.request().method() === 'GET' && r.url().includes(`/rooms/${code}?voter=`) && r.ok(), { timeout: WAIT });
    expect((await seen.json()).view.lang).toBe('en');

    // The adult moves on; the child follows.
    await tid(page, 'teach-next').click();
    await expect(tid(kid, 'lesson-step-count')).toContainText('Step 2 of', { timeout: WAIT });
    await tid(page, 'teach-hint-text').fill('Count the balls in the bin first.');
    await tid(page, 'teach-hint').click();
    await expect(tid(kid, 'lesson-hint')).toContainText('Count the balls', { timeout: WAIT });
    await tid(kid, 'lesson-help').click();
    await expect(page.getByText('Needs help').locator('visible=true')).toBeVisible({ timeout: WAIT });

    // Go to the first question: the adult sees the answer key, the child only the options.
    for (let i = 0; i < 12 && !(await tid(page, 'teach-answer-key').isVisible()); i++) await tid(page, 'teach-next').click();
    await expect(tid(page, 'teach-answer-key')).toBeVisible();
    await expect(tid(kid, 'lesson-question')).toBeVisible({ timeout: WAIT });
    await expect(kid.getByText('Answer (only on your screen)')).toHaveCount(0);
    await expect(kid.getByText('For grown-ups')).toHaveCount(0);
    await tid(kid, 'lesson-opt-0').click();
    await expect(tid(kid, 'lesson-answered')).toBeVisible();
    await expect(tid(page, 'teach-device-0')).toContainText('✅', { timeout: WAIT });

    await tid(page, 'teach-praise-0').click();
    await expect(tid(kid, 'lesson-praise')).toBeVisible({ timeout: WAIT });
    await tid(page, 'teach-confirm').click();
    await expect(page.getByText('Saved for Asha.').locator('visible=true')).toBeVisible();
    await tid(page, 'teach-end').click();
    await expect(tid(kid, 'join-screen')).toBeVisible({ timeout: WAIT });
  } finally {
    await ctx.close();
    await deleteAccountByToken(page, token);
  }
});
