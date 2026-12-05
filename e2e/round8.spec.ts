/**
 * Round 8: on the class ladder overview the teacher picks a step and opens its LEARN IT lesson for
 * Teach together or a class lesson; class notes show a trend line per group (share right, counts
 * only); the parent's one-page progress letter (printed with print emulation to one A4 page); the teen
 * maths ladder; and 12-14 LEARN IT lessons in Hindi and Gujarati. No test here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const now = Date.now();
const DAY = 86_400_000;
const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ['child-0', 'child-1'], updatedAt: now };
const day = (t: number) => new Date(t).toISOString().slice(0, 10);
const note = (id: string, at: number, right: number, wrong: number) => ({
  id,
  day: day(at),
  itemId: 'sf-l-water-cycle',
  title: '💧 The water cycle',
  groupId: 'g1',
  rows: [{ question: 'Where does rain come from?', options: ['clouds', 'the ground'], counts: [right, wrong], right: 0 }],
  createdAt: at,
  updatedAt: at,
});

test('@projector class ladder: pick a step and open its LEARN IT lesson as a class lesson', async ({ page }) => {
  await seed(page, {
    children: [
      { name: 'Asha', birth: '2013-03' },
      { name: 'Ben', birth: '2013-06' },
    ],
    extra: { groups: { g1: group } },
  });
  await page.goto('/classroom/ladder?group=g1&subject=science');
  await enterPin(page);
  await expect(tid(page, 'class-ladder')).toBeVisible();
  // The focus step is chosen first; tapping another row chooses that one.
  await expect(tid(page, 'class-ladder-picked')).toBeVisible();
  await tid(page, 'class-ladder-row-sf-water-cycle').click();
  await expect(tid(page, 'class-ladder-picked-step')).toContainText('(9-11)');
  for (const name of ['Asha', 'Ben']) await expect(tid(page, 'class-ladder')).not.toContainText(name);
  await expectNoSeriousA11y(page);
  await tid(page, 'class-ladder-class').click();
  await expect(page).toHaveURL(/\/teach\?item=sf-l-water-cycle&mode=class&group=g1/);
  await expect(tid(page, 'teach-start')).toBeVisible();
});

test('@desktop class notes: a trend line of the share right per group, counts only', async ({ page }) => {
  await seed(page, {
    children: [{ name: 'Asha', birth: '2015-03' }],
    extra: { groups: { g1: group }, classNotes: { n1: note('n1', now - 9 * DAY, 2, 6), n2: note('n2', now - 2 * DAY, 6, 2) } },
  });
  await page.goto('/classroom/notes?group=g1');
  await enterPin(page);
  await expect(tid(page, 'class-notes-trend-g1')).toBeVisible();
  await expect(tid(page, 'class-notes-trend-line-g1-last')).toContainText('75%');
  await expect(tid(page, 'class-notes-trend-line-g1')).toHaveAttribute('aria-label', /25%.*75%/);
  await expect(tid(page, 'class-notes')).not.toContainText('Asha');
  await expectNoSeriousA11y(page);
});

test('progress letter: the week and the ladder summary in plain words, on one A4 page', async ({ page, browserName }) => {
  const ev = (id: string, p: object) => ({ id, childId: 'child-0', by: 'child', ...p });
  await seed(page, {
    children: [{ name: 'Ravi', birth: '2015-05' }],
    extra: {
      events: [
        ev('e1', { type: 'minutes', minutes: 25, at: now - DAY }),
        ev('e2', { type: 'minutes', minutes: 15, at: now - 2 * DAY }),
        ev('e3', { type: 'completed', itemId: 'sf-l-water-cycle', at: now - DAY }),
        ev('e4', { type: 'check', itemId: 'sf-l-water-cycle', score: 1, at: now - DAY }),
        ev('e5', { type: 'completed', itemId: 'ma-spoon-party-count', at: now - 2 * DAY }),
      ],
    },
  });
  await page.goto('/parent/child/child-0');
  await enterPin(page);
  await tid(page, 'parent-letter').click();
  await expect(tid(page, 'letter')).toBeVisible();
  await expect(tid(page, 'letter-heading')).toContainText('Ravi');
  await expect(tid(page, 'letter-numbers')).toContainText('40 minutes on 2 days and finished 2 lessons');
  await expect(tid(page, 'letter-lessons')).toContainText('Count the spoons for a party');
  await expect(tid(page, 'letter-subjects')).toContainText('Science 1');
  await expect(tid(page, 'letter-well')).toContainText('Going well');
  await expect(tid(page, 'letter-next')).toContainText('Practise next');
  await expect(tid(page, 'letter-tips')).toBeVisible();
  await expectNoSeriousA11y(page);
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'letter-print')).toBeHidden();
  await expect(tid(page, 'letter-summary')).toBeVisible();
  if (browserName === 'chromium') {
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    expect(pages).toBe(1);
  }
});

test('teen maths ladder: a 13-year-old starts on a 12-14 maths step with a LEARN IT lesson', async ({ page }) => {
  await seed(page, { children: [{ name: 'Zara', birth: '2013-03' }] });
  await page.goto('/learn/child-0/item/mf-l-negative-numbers');
  await expect(tid(page, 'learn-it')).toBeVisible();
  await page.goto('/learn/child-0/item/mf-l-quadratic-equations');
  await expect(tid(page, 'learn-it')).toBeVisible();
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const)
  test(`a 12-14 LEARN IT lesson opens in ${lang} from its lazy 12-14 chunk`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2013-02' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    for (const [id, chunk] of [
      ['sf-l-scientific-method', 'science-1214'],
      ['mf-l-negative-numbers', 'mathematics-3-1214'],
    ]) {
      // The lesson's own translated text (either framing) must appear, not only translated screen chrome.
      const tr = JSON.parse(readFileSync(join(__dirname, '..', 'content', 'i18n', 'lessons', `${lang}-${chunk}.json`), 'utf8')).items[id].learn;
      await page.goto(`/learn/child-0/item/${id}`);
      await expect(tid(page, 'learn-it')).toBeVisible();
      await expect(tid(page, 'learn-it').locator('h1, h2, [role="heading"]').first()).toHaveText(text, { timeout: 15_000 });
      const piece = (x: string) => x.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim().slice(0, 30);
      const sees = [tr.young.see, tr.older.see].map((x: string) => piece(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      await expect(tid(page, 'learn-it')).toContainText(new RegExp(sees.join('|')), { timeout: 15_000 });
    }
  });
