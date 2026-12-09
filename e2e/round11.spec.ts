/**
 * Round 11: the month view of the progress letter lists the ladder steps passed in the four weeks per
 * subject, still one A4 page (D-117); the class letter's This term follows the group's own school
 * calendar, set on the letter and kept on the group (D-116); 12-14 practice items in Hindi and
 * Gujarati from their lazy chunks (D-115). No test here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';
import { termStart } from '../src/core/engine/class-letter';

const now = Date.now();
const DAY = 86_400_000;

async function pdfPages(page: Page) {
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

test('progress letter month view: steps passed on the ladders per subject, on one A4 page', async ({ page, browserName }) => {
  const ladder = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'curriculum', 'ladders', 'science.json'), 'utf8'));
  const step = ladder.steps.find((s: { band: string }) => s.band === '9-11');
  const ev = (id: string, p: object) => ({ id, childId: 'child-0', by: 'child', ...p });
  await seed(page, {
    children: [{ name: 'Ravi', birth: '2015-05' }],
    extra: {
      events: [
        ev('e1', { type: 'minutes', minutes: 20, at: now - DAY }),
        ev('e2', { type: 'check', itemId: step.lessons[0], score: 1, at: now - DAY }),
        ev('e3', { type: 'check', itemId: step.lessons[0], score: 0.25, at: now - 10 * DAY }),
      ],
    },
  });
  await page.goto('/parent/letter?child=child-0&week=month');
  await enterPin(page);
  await expect(tid(page, 'letter-month')).toBeVisible();
  await expect(tid(page, 'letter-month-steps')).toBeVisible();
  await expect(tid(page, 'letter-month-steps-science')).toContainText(step.title);
  await expect(tid(page, 'letter-month-steps-science')).toHaveAttribute('aria-label', /Week 4 1; Total 1/);
  await expect(tid(page, 'letter-month-steps-history')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'letter-month-steps')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

test('progress letter month view: a month with no step passed says so', async ({ page }) => {
  await seed(page, { children: [{ name: 'Mia', birth: '2017-01' }] });
  await page.goto('/parent/letter?child=child-0&week=month');
  await enterPin(page);
  await expect(tid(page, 'letter-month-no-steps')).toBeVisible();
});

test('@desktop class letter: the teacher sets the school year and term length, and This term follows it', async ({ page, browserName }) => {
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0'], updatedAt: now };
  await seed(page, { children: [{ name: 'Asha', birth: '2016-03' }], extra: { groups: { g1: group } } });
  await page.goto('/classroom/letter?group=g1&period=term');
  await enterPin(page);
  await expect(tid(page, 'class-calendar')).toBeVisible();
  await expect(tid(page, 'class-letter-period')).toContainText(`This term: ${termStart(now)}`);
  await tid(page, 'class-calendar-month-6').click();
  await tid(page, 'class-calendar-term-6').click();
  await expect(tid(page, 'class-calendar-term-6')).toHaveAttribute('aria-checked', 'true');
  await expect(tid(page, 'class-letter-period')).toContainText(`This term: ${termStart(now, { yearStart: '06-01', termMonths: 6 })}`);
  await tid(page, 'class-calendar-day').fill('15');
  await expect(tid(page, 'class-letter-period')).toContainText(`This term: ${termStart(now, { yearStart: '06-15', termMonths: 6 })}`);
  await expectNoSeriousA11y(page);
  // Kept on the group: still there after a reload.
  await page.reload();
  await enterPin(page);
  await expect(tid(page, 'class-calendar-month-6')).toHaveAttribute('aria-checked', 'true');
  await expect(tid(page, 'class-letter-period')).toContainText(`This term: ${termStart(now, { yearStart: '06-15', termMonths: 6 })}`);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'class-calendar')).toBeHidden();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const)
  test(`12-14 practice items open in ${lang} from their lazy practice chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2012-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    for (const subject of ['mathematics', 'geography']) {
      const items = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'i18n', 'practice', `${lang}-${subject}-1214.json`), 'utf8')).items;
      const id = Object.keys(items)[0];
      const tr = items[id];
      await page.goto(`/learn/child-0/item/${id}`);
      await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
      const piece = (x: string) => x.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim().slice(0, 24);
      const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await expect(tid(page, 'item')).toContainText(new RegExp(esc(piece(tr.steps[0]))), { timeout: 15_000 });
      await expect(tid(page, 'item')).toContainText(text);
    }
  });
