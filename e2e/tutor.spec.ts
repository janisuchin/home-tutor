import { expect, test } from '@playwright/test';
import { accountToken, deleteAccountByToken, enterPin, expectNoSeriousA11y, seed, signUp, testEmail, tid } from './helpers';

test('a parent invites a tutor, who sees only the shared child, logs a session, and is removed', async ({ page, browser }) => {
  test.setTimeout(180_000);
  let parentToken: string | null = null;
  let tutorToken: string | null = null;
  const ctx = await browser.newContext();
  const tutor = await ctx.newPage();
  try {
    await seed(page, { children: [{ name: 'Asha', birth: '2018-03' }, { name: 'Kabir', birth: '2015-06' }] });
    await page.goto('/account');
    await enterPin(page);
    await signUp(page, testEmail('tparent'));
    await expect(page.getByText('All saved in the cloud.').locator('visible=true')).toBeVisible();
    parentToken = await accountToken(page);

    await page.goto('/parent/tutors');
    await enterPin(page).catch(() => {});
    await tid(page, 'tutor-label').fill('Maths tutor');
    await tid(page, 'share-Asha').click();
    await tid(page, 'create-invite').click();
    const code = (await tid(page, 'invite-code').textContent())!;
    expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    await expectNoSeriousA11y(page);

    // The tutor uses their own account on their own device.
    await tutor.goto('/');
    await tid(tutor, 'open-tutoring').click();
    await tid(tutor, 'tutoring-sign-in').click();
    await signUp(tutor, testEmail('tutor'));
    await expect(tid(tutor, 'recovery-key')).toBeVisible();
    tutorToken = await accountToken(tutor);
    await tid(tutor, 'account-tutoring').click();
    await tid(tutor, 'invite-input').fill(code);
    await tid(tutor, 'accept-invite').click();
    await expect(tid(tutor, 'tutored-Asha')).toBeVisible();
    await expect(tutor.getByTestId('tutored-Kabir')).toHaveCount(0);
    await expectNoSeriousA11y(tutor);
    // Round 14 (D-129): a session note in three parts, linked to a ladder step.
    await tid(tutor, 'note-practised-Asha').fill('Fractions with a recipe');
    await tid(tutor, 'note-well-Asha').fill('Named every quarter without help');
    await tid(tutor, 'note-next-Asha').fill('Practise halves next');
    const stepChip = tutor.locator('[data-testid^="note-step-"]').locator('visible=true').first();
    await expect(stepChip).toBeVisible();
    const stepId = (await stepChip.getAttribute('data-testid'))!.replace('note-step-', '');
    const stepTitle = (await stepChip.textContent())!.replace(/^\S+\s/, '').trim();
    await stepChip.click();
    await expectNoSeriousA11y(tutor);
    await tid(tutor, 'log-Asha-30').click();
    await expect(tid(tutor, 'tutor-notes-Asha')).toContainText('Fractions with a recipe');

    // The tutor's session reaches the parent's account, recorded as by the tutor, and the note is
    // stored for the family with the tutor's name, the minutes and the step.
    await expect
      .poll(async () => {
        const r = await page.request.post('/api/sync', { headers: { authorization: `Bearer ${parentToken}` }, data: { cursor: 0, changes: [] } });
        const body = await r.json();
        return body.changes.some((c: any) => c.kind === 'event' && c.data.by === 'tutor' && c.data.minutes === 30);
      })
      .toBe(true);
    await expect
      .poll(async () => {
        const r = await page.request.get('/api/tutor-notes', { headers: { authorization: `Bearer ${parentToken}` } });
        return (await r.json()).notes;
      })
      .toEqual([expect.objectContaining({ practised: 'Fractions with a recipe', wentWell: 'Named every quarter without help', next: 'Practise halves next', minutes: 30, tutorLabel: 'Maths tutor', stepIds: [stepId] })]);
    // The note is no longer waiting on the tutor's device.
    await expect(tid(tutor, 'tutor-notes-Asha')).not.toContainText('not sent yet');

    // Round 15 (D-136): within 24 hours the tutor changes the note; the family's copy follows.
    const parentNotes = async () => (await (await page.request.get('/api/tutor-notes', { headers: { authorization: `Bearer ${parentToken}` } })).json()).notes as any[];
    const noteId = (await tutor.locator('[data-testid^="edit-note-"]').locator('visible=true').first().getAttribute('data-testid'))!.replace('edit-note-', '');
    await tid(tutor, `edit-note-${noteId}`).click();
    await expect(tid(tutor, 'note-changing-Asha')).toBeVisible();
    await expect(tid(tutor, 'note-practised-Asha')).toHaveValue('Fractions with a recipe');
    await tid(tutor, 'note-next-Asha').fill('Practise thirds next');
    await expectNoSeriousA11y(tutor);
    await tid(tutor, 'save-note-change-Asha').click();
    await expect(tid(tutor, 'tutor-notes-Asha')).toContainText('Practise thirds next');
    await expect
      .poll(parentNotes)
      .toEqual([expect.objectContaining({ id: noteId, practised: 'Fractions with a recipe', next: 'Practise thirds next', minutes: 30, stepIds: [stepId], editedAt: expect.any(Number) })]);
    // A second note, sent and then deleted by the tutor, does not stay with the family.
    await tid(tutor, 'note-practised-Asha').fill('A note written by mistake');
    await tid(tutor, 'save-note-Asha').click();
    await expect.poll(async () => (await parentNotes()).length).toBe(2);
    const slip = (await parentNotes()).find((n) => n.practised === 'A note written by mistake').id as string;
    await expect(tid(tutor, `delete-note-${slip}`)).toBeVisible();
    tutor.once('dialog', (d) => d.accept());
    await tid(tutor, `delete-note-${slip}`).click();
    await expect(tid(tutor, 'tutor-notes-Asha')).not.toContainText('A note written by mistake');
    await expect.poll(async () => (await parentNotes()).map((n) => n.id)).toEqual([noteId]);

    // The tutor's ladder report shows the step they linked in the note.
    await tid(tutor, 'tutor-ladder-Asha').click();
    await tid(tutor, 'ladder-report-open').click();
    await expect(tid(tutor, 'ladder-report-tutor-steps')).toContainText(stepTitle);
    await expect(tid(tutor, `ladder-report-noted-${stepId}`)).toBeVisible();
    await tutor.goto('/tutoring');
    await expect(tid(tutor, 'tutored-Asha')).toBeVisible();

    await page.reload();
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'tutor-status-Maths tutor')).toContainText('Joined');
    // The parent reads the tutor's session note and activity (after the device syncs).
    await expect(tid(page, 'tutor-activity-Maths tutor')).toContainText('Fractions with a recipe', { timeout: 20_000 });
    await expect(tid(page, 'tutor-activity-Maths tutor')).toContainText('1 sessions, 30 minutes');
    // Round 16 (D-137): the note the parent has not seen yet is marked New and counted on the Tutors page.
    await expect(tid(page, 'tutors-new-total')).toContainText('New notes from tutors: 1');
    await expect(tid(page, 'tutor-new-Maths tutor')).toContainText('New notes from tutors: 1');
    await expect(page.locator('[data-testid^="tutor-note-new-"]').locator('visible=true')).toHaveCount(1);
    // ... and on the parent home, on the shared child's card only.
    await page.goto('/parent');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'new-notes-Asha')).toContainText('New notes from tutors: 1');
    await expect(page.getByTestId('new-notes-Kabir')).toHaveCount(0);
    await expect(tid(page, 'open-tutors')).toContainText('New notes from tutors: 1');

    // The parent reads the note on the child's page (with the step's title) and in the progress letter.
    await page.goto('/parent/child/child-0');
    await enterPin(page).catch(() => {});
    // Round 16 (D-137): the note keeps its New mark during this visit; opening the page clears it.
    await expect(tid(page, 'parent-tutor-notes').locator('[data-testid^="tutor-note-new-"]')).toHaveCount(1);
    await expect(tid(page, 'parent-tutor-notes')).toContainText('Practised: Fractions with a recipe');
    await expect(tid(page, 'parent-tutor-notes')).toContainText('Went well: Named every quarter without help');
    await expect(tid(page, 'parent-tutor-notes')).toContainText('Maths tutor');
    await expect(tid(page, 'parent-tutor-notes')).toContainText(stepTitle);
    // Round 15 (D-136): the tutor's change shows, marked as changed; the deleted note does not.
    await expect(tid(page, 'parent-tutor-notes')).toContainText('Next: Practise thirds next');
    await expect(tid(page, 'parent-tutor-notes')).toContainText('changed later');
    await expect(tid(page, 'parent-tutor-notes')).not.toContainText('A note written by mistake');
    await expectNoSeriousA11y(page);
    // Back on the parent home the count is gone, kept on this device (a new page load does not bring it
    // back). The home reads the notes from this device first, then from the server: wait for that read.
    const notesRead = page.waitForResponse((r) => r.url().includes('/api/tutor-notes') && r.request().method() === 'GET', { timeout: 30_000 });
    await page.goto('/parent');
    await enterPin(page).catch(() => {});
    await notesRead;
    await expect(tid(page, 'parent-dashboard')).toBeVisible();
    await expect(page.getByTestId('new-notes-Asha')).toHaveCount(0);
    await expect(tid(page, 'open-tutors')).not.toContainText('New notes');
    await page.goto('/parent/letter?child=child-0');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'letter-tutor-notes')).toContainText('Next: Practise thirds next');
    await tid(page, 'letter-week-month').click();
    await expect(tid(page, 'letter-tutor-notes')).toContainText('Fractions with a recipe');
    // Round 15 (D-136): the parent's ladder report lists the steps tutors linked in their notes.
    await page.goto('/parent/ladder-report?child=child-0&subject=all');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'ladder-report-tutor-steps')).toContainText(stepTitle);
    await expect(tid(page, 'ladder-report-tutor-steps')).toContainText('Maths tutor');
    await expect(tid(page, `ladder-report-noted-${stepId}`)).toBeVisible();
    await expectNoSeriousA11y(page);

    await page.goto('/parent/tutors');
    await enterPin(page).catch(() => {});
    // Round 16 (D-137): seen on the child's page, so no longer new on the Tutors page either.
    await expect(tid(page, 'tutor-activity-Maths tutor')).toContainText('Fractions with a recipe', { timeout: 20_000 });
    await expect(page.getByTestId('tutors-new-total')).toHaveCount(0);
    await expect(page.locator('[data-testid^="tutor-note-new-"]')).toHaveCount(0);
    page.once('dialog', (d) => d.accept());
    await tid(page, 'remove-tutor-Maths tutor').click();
    await expect(page.getByTestId('tutor-link-Maths tutor')).toHaveCount(0);

    await tid(tutor, 'tutoring-sync').click();
    await expect(tutor.getByTestId('tutored-Asha')).toHaveCount(0);
    await expect(tutor.getByText('No families yet.').locator('visible=true')).toBeVisible();

    // Removing the tutor keeps the family's notes; the parent may delete one.
    await page.goto('/parent/child/child-0');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'parent-tutor-notes')).toContainText('Fractions with a recipe');
    await expect(tid(page, 'parent-tutor-notes').locator('[data-testid^="tutor-note-new-"]')).toHaveCount(0);
    page.once('dialog', (d) => d.accept());
    await page.locator('[data-testid^="delete-tutor-note-"]').locator('visible=true').first().click();
    await expect(tid(page, 'parent-tutor-notes')).toContainText('No notes from a tutor yet');
  } finally {
    await deleteAccountByToken(page, parentToken);
    await deleteAccountByToken(tutor, tutorToken);
    await ctx.close();
  }
});
