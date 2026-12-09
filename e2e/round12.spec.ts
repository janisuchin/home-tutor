/**
 * Round 12: the school term's first and last day on the class report (with a This term period) and
 * on the class letter (D-121); ladder step titles in Hindi and Gujarati on the ladder report and the
 * ladder screen (D-122); 15-17 practice items in Hindi and Gujarati from their lazy chunks (D-120).
 * No test here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';
import { termBounds } from '../src/core/engine/class-letter';

const now = Date.now();
const json = (...p: string[]) => JSON.parse(readFileSync(join(__dirname, '..', ...p), 'utf8'));

test('@desktop class report: the term dates of the group, and a This term period', async ({ page }) => {
  const calendar = { yearStart: '06-15', termMonths: 6 };
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0'], updatedAt: now };
  await seed(page, { children: [{ name: 'Asha', birth: '2016-03' }], extra: { groups: { g1: group } } });
  await page.goto('/classroom/report?group=g1');
  await enterPin(page);
  // Without a school calendar: the default terms, and a hint where to set the group's own.
  const def = termBounds(now);
  await expect(tid(page, 'report-term')).toContainText(`${def.start} to ${def.end}`);
  await expect(tid(page, 'report-term')).toContainText('class letter');
  await tid(page, 'report-days-term').click();
  await expect(tid(page, 'report-period')).toContainText(`From ${def.start} to`);
  await expectNoSeriousA11y(page);

  // With the group's own calendar, set on the class letter (kept on the group).
  await page.goto('/classroom/letter?group=g1&period=term');
  await enterPin(page).catch(() => {});
  await tid(page, 'class-calendar-month-6').click();
  await tid(page, 'class-calendar-term-6').click();
  await tid(page, 'class-calendar-day').fill('15');
  await expect(tid(page, 'class-letter-term-dates')).toContainText(termBounds(now, calendar).start);
  await page.goto('/classroom/report?group=g1&period=term');
  await enterPin(page).catch(() => {});
  const own = termBounds(now, calendar);
  await expect(tid(page, 'report-term')).toContainText(`${own.start} to ${own.end}`);
  await expect(tid(page, 'report-term')).not.toContainText('class letter');
  await expect(tid(page, 'report-period')).toContainText(`From ${own.start} to`);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'report-term')).toBeVisible();
});

test('@desktop class letter: This term shows the first and last day of the term', async ({ page }) => {
  const calendar = { yearStart: '04-01', termMonths: 3 };
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0'], updatedAt: now, calendar };
  await seed(page, { children: [{ name: 'Asha', birth: '2016-03' }], extra: { groups: { g1: group } } });
  await page.goto('/classroom/letter?group=g1');
  await enterPin(page);
  await expect(tid(page, 'class-letter-term-dates')).toHaveCount(0);
  await tid(page, 'class-letter-period-term').click();
  const b = termBounds(now, calendar);
  await expect(tid(page, 'class-letter-term-dates')).toContainText(`${b.start} to ${b.end}`);
  // Changing the term length moves the dates.
  await tid(page, 'class-calendar-term-6').click();
  const b6 = termBounds(now, { yearStart: '04-01', termMonths: 6 });
  await expect(tid(page, 'class-letter-term-dates')).toContainText(`${b6.start} to ${b6.end}`);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'class-letter-term-dates')).toBeVisible();
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const) {
  test(`ladder step titles in ${lang} on the ladder report and the ladder screen`, async ({ page }) => {
    const titles = json('content', 'i18n', 'steps', `${lang}-steps.json`).steps;
    await seed(page, { children: [{ name: 'Ira', birth: '2021-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    await page.goto('/parent/ladder-report?child=child-0&subject=mathematics');
    await enterPin(page).catch(() => {});
    await expect(tid(page, 'ladder-report-row-mf-count-to-5')).toContainText(titles['mf-count-to-5'], { timeout: 15_000 });
    await expect(tid(page, 'ladder-report-row-mf-count-to-5')).not.toContainText('Counting up to 5 things');
    await page.goto('/learn/child-0/ladder/mathematics');
    await expect(tid(page, 'ladder-screen')).toContainText(titles['mf-what-is-a-number'], { timeout: 15_000 });
    await expect(tid(page, 'ladder-screen')).toContainText(text);
  });

  test(`15-17 practice items open in ${lang} from their lazy practice chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Dev', birth: '2009-08' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    for (const subject of ['mathematics', 'history']) {
      const items = json('content', 'i18n', 'practice', `${lang}-${subject}-1517.json`).items;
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
}
