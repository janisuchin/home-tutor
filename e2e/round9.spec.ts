/**
 * Round 9: the parent's progress letter for this week or last week with a minutes-per-day bar chart
 * (still one A4 page); the class progress letter per group for families (counts only, one A4 page);
 * the 9-11 maths gap steps; and 15-17 LEARN IT lessons in Hindi and Gujarati. No test here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const now = Date.now();
const DAY = 86_400_000;
const day = (t: number) => new Date(t).toISOString().slice(0, 10);

async function pdfPages(page: Page) {
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

test('progress letter: this week or last week, with minutes per day, on one A4 page', async ({ page, browserName }) => {
  const ev = (id: string, p: object) => ({ id, childId: 'child-0', by: 'child', ...p });
  await seed(page, {
    children: [{ name: 'Ravi', birth: '2015-05' }],
    extra: {
      events: [
        ev('e1', { type: 'minutes', minutes: 25, at: now - DAY }),
        ev('e2', { type: 'minutes', minutes: 15, at: now - 2 * DAY }),
        ev('e3', { type: 'completed', itemId: 'sf-l-water-cycle', at: now - DAY }),
        ev('e4', { type: 'minutes', minutes: 30, at: now - 9 * DAY }),
        ev('e5', { type: 'minutes', minutes: 12, at: now - 10 * DAY }),
        ev('e6', { type: 'completed', itemId: 'ma-spoon-party-count', at: now - 9 * DAY }),
      ],
    },
  });
  await page.goto('/parent/child/child-0');
  await enterPin(page);
  await tid(page, 'parent-letter').click();
  await expect(tid(page, 'letter')).toBeVisible();
  await expect(tid(page, 'letter-numbers')).toContainText('40 minutes on 2 days and finished 1 lessons');
  await expect(tid(page, 'letter-chart')).toBeVisible();
  await expect(tid(page, 'letter-chart')).toHaveAttribute('aria-label', /25 minutes.*15 minutes|15 minutes.*25 minutes/);
  await expect(page.locator('[data-testid^="letter-chart-day-"]')).toHaveCount(7);
  await tid(page, 'letter-week-last').click();
  await expect(tid(page, 'letter-week')).toContainText('The week before');
  await expect(tid(page, 'letter-numbers')).toContainText('42 minutes on 2 days and finished 1 lessons');
  await expect(tid(page, 'letter-lessons')).toContainText('Count the spoons for a party');
  await expect(tid(page, 'letter-chart')).toHaveAttribute('aria-label', /30 minutes/);
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'letter-week-this')).toBeHidden();
  await expect(tid(page, 'letter-chart')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

test('@desktop class progress letter: per group, counts only, on one A4 page', async ({ page, browserName }) => {
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0', 'child-1', 'child-2'], updatedAt: now };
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
  const check = (id: string, child: string, itemId: string) => ({ id, childId: child, by: 'child', type: 'check', itemId, score: 1, at: now - DAY });
  await seed(page, {
    children: [
      { name: 'Asha', birth: '2016-03' },
      { name: 'Ben', birth: '2016-06' },
      { name: 'Chandni', birth: '2016-01' },
    ],
    extra: {
      groups: { g1: group },
      classNotes: { n1: note('n1', now - 12 * DAY, 1, 3, '💧 The water cycle'), n2: note('n2', now - 2 * DAY, 3, 1, '🌱 Plants need light') },
      events: [check('c1', 'child-0', 'mf-l-count-to-10'), check('c2', 'child-1', 'mf-l-count-to-10')],
    },
  });
  await page.goto('/classroom');
  await enterPin(page);
  await page.goto('/classroom/ladder?group=g1&subject=mathematics');
  await tid(page, 'class-ladder-letter').click();
  await expect(page).toHaveURL(/\/classroom\/letter\?group=g1/);
  await expect(tid(page, 'class-letter')).toBeVisible();
  await expect(tid(page, 'class-letter-heading')).toContainText('Morning class');
  await expect(tid(page, 'class-letter-period')).toContainText('3 learners');
  await expect(tid(page, 'class-letter-lessons')).toContainText('We did 2 class lessons');
  await expect(tid(page, 'class-letter-lessons')).toContainText('Plants need light');
  await expect(tid(page, 'class-letter-trend')).toContainText('from 25% to 75%');
  await expect(tid(page, 'class-letter-subject-mathematics')).toContainText('Next for');
  for (const s of ['science', 'reading', 'writing', 'history', 'geography']) await expect(tid(page, `class-letter-subject-${s}`)).toBeVisible();
  await expect(tid(page, 'class-letter-tips')).toBeVisible();
  for (const name of ['Asha', 'Ben', 'Chandni']) await expect(tid(page, 'class-letter')).not.toContainText(name);
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'class-letter-print')).toBeHidden();
  await expect(tid(page, 'class-letter-subjects')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

test('9-11 maths gap steps: a 10-year-old opens the new LEARN IT lessons', async ({ page }) => {
  await seed(page, { children: [{ name: 'Zara', birth: '2016-03' }] });
  for (const id of ['mf-l-percentages', 'mf-l-area-rectangles', 'mf-l-angles', 'mf-l-chance']) {
    await page.goto(`/learn/child-0/item/${id}`);
    await expect(tid(page, 'learn-it')).toBeVisible();
  }
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const)
  test(`a 15-17 LEARN IT lesson opens in ${lang} from its lazy 15-17 chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2010-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    const chunks = [
      ['mathematics-3-1517', 'mf-l-quadratic-equations'],
      ['history-1517', undefined],
    ] as const;
    for (const [chunk, wanted] of chunks) {
      const items = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`), 'utf8')).items;
      const id = wanted && items[wanted] ? wanted : Object.keys(items)[0];
      const tr = items[id].learn;
      await page.goto(`/learn/child-0/item/${id}`);
      await expect(tid(page, 'learn-it')).toBeVisible();
      await expect(tid(page, 'learn-it').locator('h1, h2, [role="heading"]').first()).toHaveText(text, { timeout: 15_000 });
      const piece = (x: string) => x.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim().slice(0, 30);
      const sees = [tr.young.see, tr.older.see].map((x: string) => piece(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      await expect(tid(page, 'learn-it')).toContainText(new RegExp(sees.join('|')), { timeout: 15_000 });
    }
  });
