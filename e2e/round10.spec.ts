/**
 * Round 10: the month view of the parent's progress letter (four weeks of minutes per day and lessons
 * per subject, one A4 page, D-112); the class progress letter for the last 30 days or this term with
 * the share-right chart (one A4 page, D-111); and 9-11 practice items in Hindi and Gujarati from
 * their lazy chunks (D-110). No test here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';
import { termStart } from '../src/core/engine/class-letter';

const now = Date.now();
const DAY = 86_400_000;
const day = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function pdfPages(page: Page) {
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

test('progress letter: the month view shows four weeks on one A4 page', async ({ page, browserName }) => {
  const ev = (id: string, p: object) => ({ id, childId: 'child-0', by: 'child', ...p });
  await seed(page, {
    children: [{ name: 'Ravi', birth: '2015-05' }],
    extra: {
      events: [
        ev('e1', { type: 'minutes', minutes: 25, at: now - DAY }),
        ev('e2', { type: 'completed', itemId: 'sf-l-water-cycle', at: now - DAY }),
        ev('e3', { type: 'minutes', minutes: 30, at: now - 9 * DAY }),
        ev('e4', { type: 'completed', itemId: 'ma-spoon-party-count', at: now - 9 * DAY }),
        ev('e5', { type: 'minutes', minutes: 17, at: now - 25 * DAY }),
        ev('e6', { type: 'minutes', minutes: 80, at: now - 40 * DAY }),
      ],
    },
  });
  await page.goto('/parent/child/child-0');
  await enterPin(page);
  await tid(page, 'parent-letter').click();
  await expect(tid(page, 'letter')).toBeVisible();
  await tid(page, 'letter-week-month').click();
  await expect(tid(page, 'letter-month')).toBeVisible();
  await expect(tid(page, 'letter-month-numbers')).toContainText('72 minutes on 3 days and finished 2 lessons');
  for (const w of [1, 2, 3, 4]) await expect(tid(page, `letter-month-week-${w}`)).toBeVisible();
  await expect(page.locator('[data-testid^="letter-month-day-"]').locator('visible=true')).toHaveCount(28);
  await expect(tid(page, `letter-month-day-${day(now - DAY)}`)).toContainText('25');
  await expect(tid(page, 'letter-month-week-4')).toHaveAttribute('aria-label', /25 minutes/);
  await expect(tid(page, 'letter-month-subject-science')).toHaveAttribute('aria-label', /Total 1/);
  await expect(tid(page, 'letter-month-subject-mathematics')).toHaveAttribute('aria-label', /Total 1/);
  await expect(tid(page, 'letter-month-subject-history')).toHaveAttribute('aria-label', /Total 0/);
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'letter-week-month')).toBeHidden();
  await expect(tid(page, 'letter-month-subjects')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

test('@desktop class progress letter: last 30 days or this term, with the share-right chart, on one A4 page', async ({ page, browserName }) => {
  // A fixed day in the middle of a term (round 48): on the first days of a term, such as 1 January, notes
  // of two days ago rightly belong to the term before, and the test failed.
  const now = new Date('2026-11-20T12:00:00').getTime();
  await page.clock.setFixedTime(now);
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0', 'child-1'], updatedAt: now };
  const note = (id: string, at: number, right: number, wrong: number, title: string) => ({
    id,
    day: day(at),
    itemId: 'sf-l-water-cycle',
    title,
    groupId: 'g1',
    rows: [{ question: 'Where does rain come from?', options: ['clouds', 'the ground'], counts: [right, wrong], right: 0 }],
    createdAt: at,
    updatedAt: at,
  });
  // One note on the first day of this term (noon), one two days ago. When the term began more than
  // 30 days ago, only the recent one is in the 30-day letter.
  const start = new Date(`${termStart(now)}T12:00:00`).getTime();
  const termOnly = start < now - 29 * DAY;
  expect(termOnly).toBe(true);
  await seed(page, {
    children: [
      { name: 'Asha', birth: '2016-03' },
      { name: 'Ben', birth: '2016-06' },
    ],
    extra: {
      groups: { g1: group },
      classNotes: { n1: note('n1', Math.min(start, now - 3 * DAY), 1, 3, '💧 The water cycle'), n2: note('n2', now - 2 * DAY, 3, 1, '🌱 Plants need light') },
    },
  });
  await page.goto('/classroom/letter?group=g1');
  await enterPin(page);
  await expect(tid(page, 'class-letter')).toBeVisible();
  await expect(tid(page, 'class-letter-period-days30')).toHaveAttribute('aria-checked', 'true');
  await expect(tid(page, 'class-letter-period')).toContainText('The last 30 days');
  await expect(tid(page, 'class-letter-lessons')).toContainText(`We did ${termOnly ? 1 : 2} class lessons`);
  await expect(tid(page, 'class-letter-chart')).toBeVisible();
  await tid(page, 'class-letter-period-term').click();
  await expect(tid(page, 'class-letter-period')).toContainText(`This term: ${termStart(now)}`);
  await expect(tid(page, 'class-letter-lessons')).toContainText('We did 2 class lessons');
  await expect(tid(page, 'class-letter-trend')).toContainText('from 25% to 75%');
  await expect(tid(page, 'class-letter-chart')).toHaveAttribute('aria-label', /25%.*75%/);
  for (const name of ['Asha', 'Ben']) await expect(tid(page, 'class-letter')).not.toContainText(name);
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'class-letter-period-term')).toBeHidden();
  await expect(tid(page, 'class-letter-chart')).toBeVisible();
  await expect(tid(page, 'class-letter-subjects')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const)
  test(`9-11 practice items open in ${lang} from their lazy practice chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2016-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    for (const subject of ['science', 'history']) {
      const items = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'i18n', 'practice', `${lang}-${subject}-911.json`), 'utf8')).items;
      const id = Object.keys(items)[0];
      const tr = items[id];
      await page.goto(`/learn/child-0/item/${id}`);
      await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
      const piece = (x: string) => x.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim().slice(0, 24);
      const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await expect(tid(page, 'item')).toContainText(new RegExp(esc(piece(tr.steps[0]))), { timeout: 15_000 });
      await expect(tid(page, 'item')).toContainText(text);
      if (tr.hook) await expect(tid(page, 'hook')).toContainText(new RegExp(esc(piece(tr.hook.text))));
    }
  });
