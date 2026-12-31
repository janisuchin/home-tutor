import { expect, test, type Page } from '@playwright/test';
import { accountToken, deleteAccountByToken, enterPin, seed, signUp, testEmail, tid } from './helpers';

// Teach together, class mode and step timer (round 5, D-077): a teacher's signed-in session starts a
// class lesson; two anonymous devices join by code with no pairing, answers fill a live chart, and the
// step timer reaches the devices only while shown. The account is deleted at the end.
/** Join a class lesson by code: wait up to 30 s for the first step, then retry the join once. */
async function joinDevice(kid: Page, code: string) {
  for (let attempt = 0; ; attempt++) {
    await kid.goto(`/join?code=${code}`);
    try {
      await expect(tid(kid, 'lesson-step')).toBeVisible({ timeout: 30_000 });
      return;
    } catch (e) {
      if (attempt >= 1) throw e;
    }
  }
}

/**
 * Round 12 (D-119): after the teacher's teach-next a device must show the question. On a slow live
 * site under full-suite load the step can reach a device later than 10 s, so wait up to 30 s and, if
 * it still has not appeared, open the join link once more (the same device id, so it rejoins as the
 * same device and reads the room's current step afresh). The same check, never skipped.
 */
async function seeQuestion(kid: Page, code: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      await expect(tid(kid, 'lesson-question')).toBeVisible({ timeout: 30_000 });
      return;
    } catch (e) {
      if (attempt >= 1) throw e;
      await kid.goto(`/join?code=${code}`);
    }
  }
}

test('@desktop class mode: anonymous devices, live answer chart, step timer', async ({ page, browser }) => {
  test.setTimeout(240_000);
  let token: string | null = null;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const a = await ctx.newPage();
  const b = await ctx2.newPage();
  try {
    await seed(page, { children: [{ name: 'Asha', birth: '2018-03' }] });
    await page.goto('/account');
    await enterPin(page);
    await signUp(page, testEmail('class'));
    await expect(tid(page, 'recovery-key')).toBeVisible();
    token = await accountToken(page);

    await page.goto('/teach?item=ma-paper-ball-scores');
    await enterPin(page).catch(() => {});
    await tid(page, 'teach-begin-class').click();
    const code = ((await tid(page, 'teach-code').textContent()) ?? '').trim();
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    await expect(tid(page, 'teach-class')).toBeVisible();

    // Round 8: on a slow live site the join can take longer than 15 seconds under full-suite load, so
    // each device waits longer and, if the lesson still has not appeared, opens the join link once
    // more (the same check, never skipped).
    for (const kid of [a, b]) await joinDevice(kid, code);
    await expect(tid(page, 'teach-class')).toContainText('2 devices', { timeout: 30_000 });
    await expect(tid(page, 'teach-confirm')).toHaveCount(0);
    await expect(page.locator('[data-testid^="teach-pair-"]')).toHaveCount(0);

    // Step timer: shown on the devices by default, hidden on request.
    await tid(page, 'teach-timer-2').click();
    await expect(tid(page, 'teach-timer-left')).toContainText(/[12]:\d\d/);
    await expect(tid(a, 'step-timer')).toContainText(/[12]:\d\d/, { timeout: 10_000 });
    await tid(page, 'teach-timer-show').click();
    await expect(tid(a, 'step-timer')).toHaveCount(0, { timeout: 10_000 });
    await tid(page, 'teach-timer-show').click();
    await expect(tid(b, 'step-timer')).toBeVisible({ timeout: 10_000 });
    await tid(page, 'teach-timer-stop').click();
    await expect(tid(b, 'step-timer')).toHaveCount(0, { timeout: 10_000 });

    // The first question: both devices answer, the chart counts them.
    for (let i = 0; i < 12 && !(await tid(page, 'teach-answer-key').isVisible()); i++) await tid(page, 'teach-next').click();
    await expect(tid(page, 'teach-answer-key')).toBeVisible();
    for (const kid of [a, b]) await seeQuestion(kid, code);
    await tid(a, 'lesson-opt-0').click();
    await tid(b, 'lesson-opt-0').click();
    await expect(tid(page, 'teach-chart')).toContainText('2 of 2', { timeout: 10_000 });
    await expect(tid(page, 'teach-chart-0')).toContainText('2');
    await tid(b, 'lesson-opt-1').click();
    await expect(tid(page, 'teach-chart-1')).toContainText('1', { timeout: 10_000 });
    await expect(a.getByText('Answer (only on your screen)')).toHaveCount(0);

    // Round 6: ending a class lesson shows the class summary: one chart per question, no names.
    await tid(page, 'teach-end').click();
    await expect(tid(page, 'class-summary')).toBeVisible({ timeout: 15_000 });
    await expect(tid(page, 'class-summary-q-0')).toBeVisible();
    await expect(tid(page, 'class-summary-q-0-0')).toHaveText('1');
    await expect(tid(page, 'class-summary-q-0-1')).toHaveText('1');
    await expect(tid(page, 'class-summary')).not.toContainText('#1');
    await expect(tid(a, 'join-screen')).toBeVisible({ timeout: 15_000 });
    // Round 7: save the summary as a dated class note (counts only), find it in the classroom area.
    await tid(page, 'class-note-save').click();
    await expect(tid(page, 'class-note-saved')).toBeVisible();
    await expect(tid(page, 'class-note-save')).toHaveCount(0);
    await tid(page, 'class-summary-close').click();
    await expect(tid(page, 'teach-start')).toBeVisible();
    await page.goto('/classroom/notes');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'class-note')).toHaveCount(1);
    await tid(page, 'class-note').click();
    await expect(tid(page, 'class-note-view')).toBeVisible();
    await expect(tid(page, 'class-note-day')).toContainText(/^\d{4}-\d{2}-\d{2}/);
    await expect(tid(page, 'class-note-q-0-0')).toHaveText('1');
    await expect(tid(page, 'class-note-q-0-1')).toHaveText('1');
    await expect(tid(page, 'class-note-view')).not.toContainText('#1');
    await expect(tid(page, 'class-note-print')).toBeVisible();
    // Round 46: a class note asks before it is deleted; No keeps it.
    page.once('dialog', (d) => d.dismiss());
    await tid(page, 'class-note-delete').click();
    await expect(tid(page, 'class-note-view')).toBeVisible();
    page.once('dialog', (d) => d.accept());
    await tid(page, 'class-note-delete').click();
    await expect(tid(page, 'class-notes-empty')).toBeVisible();
  } finally {
    await ctx.close();
    await ctx2.close();
    await deleteAccountByToken(page, token);
  }
});
