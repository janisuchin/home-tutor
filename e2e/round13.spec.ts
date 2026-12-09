/**
 * Round 13: the first visit precaches no Hindi or Gujarati chunk (D-125); a Hindi family's lesson
 * still works offline after it was opened once; a language whose chunks never loaded falls back to
 * the English text offline, never to an error; the class report of a class of 30 prints on one A4
 * page with the term dates (D-128); the practice items of the 3-5 and 6-8 steps in Hindi and
 * Gujarati from their lazy chunks (D-126).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, seed, tid } from './helpers';
import { termBounds } from '../src/core/engine/class-letter';
import { readSources } from '../scripts/content-source';

const now = Date.now();
const DAY = 86400_000;
const json = (...p: string[]) => JSON.parse(readFileSync(join(__dirname, '..', ...p), 'utf8'));
const english = new Map(
  readSources(join(__dirname, '..'))
    .packs.flatMap((p) => p.items)
    .map((i) => [i.id, i]),
);
const day = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** The longest piece of a text between {tokens}, as the screen shows it. */
const piece = (x: string) => x.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim().slice(0, 24);
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function pdfPages(page: Page) {
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

/** Waits until the service worker is installed (its precache filled) and controls the page. */
async function swControls(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15_000 });
}

/** Every path in every cache of the page's origin. */
const cachedPaths = (page: Page) =>
  page.evaluate(async () => {
    const out: string[] = [];
    for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) out.push(new URL(r.url).pathname);
    return out;
  });

test("an English family's first visit precaches the app without any Hindi or Gujarati chunk", async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await seed(page);
  await page.goto('/');
  await swControls(page);
  await tid(page, 'child-Asha').click();
  await expect(tid(page, 'child-home')).toBeVisible();
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const langs: Record<string, string[]> = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]);
  const precache: string[] = JSON.parse(sw.match(/const PRECACHE = (\[[^\n]*\]);/)![1]);
  expect(langs.hi.length).toBeGreaterThan(40);
  expect(langs.gu.length).toBeGreaterThan(40);
  const langFiles = new Set([...langs.hi, ...langs.gu]);
  expect(precache.filter((p) => langFiles.has(p))).toEqual([]);
  const cached = await cachedPaths(page);
  expect(cached.length).toBeGreaterThanOrEqual(precache.length);
  expect(cached.filter((p) => langFiles.has(p))).toEqual([]);
});

test('a Hindi family: a lesson opened once still opens in Hindi offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  const items = json('content', 'i18n', 'practice', 'hi-mathematics-35.json').items;
  const id = Object.keys(items)[0];
  const want = new RegExp(esc(piece(items[id].steps[0])));
  await seed(page, { children: [{ name: 'Ira', birth: '2022-05' }] });
  await page.goto('/');
  await swControls(page);
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(want, { timeout: 15_000 });
  // The translation chunks it used are in the worker's language cache now (first use).
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const hi = new Set<string>(JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]).hi);
  await expect.poll(async () => (await cachedPaths(page)).filter((p) => hi.has(p)).length, { timeout: 15_000 }).toBeGreaterThanOrEqual(2);
  await context.setOffline(true);
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(want);
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await context.setOffline(false);
});

test('offline before Gujarati ever loaded: choosing it keeps the English text, never an error', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  const id = Object.keys(json('content', 'i18n', 'practice', 'gu-mathematics-35.json').items)[0];
  const en = english.get(id)!;
  const want = new RegExp(esc(piece(en.steps[0])));
  await seed(page, { children: [{ name: 'Ira', birth: '2022-05' }] });
  await page.goto('/');
  await swControls(page);
  // Opened once in English, so the item itself is cached.
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toContainText(want, { timeout: 20_000 });
  await context.setOffline(true);
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-gu').click();
  await expect(page.getByText('Family settings').locator('visible=true').first()).toBeVisible();
  await page.goto(`/learn/child-0/item/${id}`);
  await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(want);
  await expect(tid(page, 'item')).not.toContainText(/[઀-૿]/);
  await context.setOffline(false);
});

test('@desktop class report: a class of 30 prints on one A4 page with the term dates', async ({ page, browserName }) => {
  const ids = Array.from({ length: 30 }, (_, i) => `child-${i}`);
  const group = { id: 'g1', name: 'Morning class', kind: 'classroom', childIds: ids, updatedAt: now };
  // Twenty school days of attendance this term, a few learners away each day.
  const attendance = { g1: Object.fromEntries(Array.from({ length: 20 }, (_, k) => [day(now - k * DAY), ids.filter((_, i) => (i + k) % 7 !== 0)])) };
  await seed(page, {
    children: ids.map((id, i) => ({ id, name: `Learner ${String(i + 1).padStart(2, '0')}`, birth: '2016-03' })),
    extra: { groups: { g1: group }, attendance },
  });
  await page.goto('/classroom/report?group=g1&period=term');
  await enterPin(page);
  await expect(tid(page, 'class-report')).toBeVisible();
  await expect(tid(page, 'report-row-Learner 30')).toBeVisible();
  const b = termBounds(now);
  await expect(tid(page, 'report-term')).toContainText(`${b.start} to ${b.end}`);
  await expect(tid(page, 'report-areas')).toContainText('Learner 30');
  await page.emulateMedia({ media: 'print' });
  await expect(tid(page, 'print-report')).toBeHidden();
  await expect(tid(page, 'report-term')).toBeVisible();
  if (browserName === 'chromium') expect(await pdfPages(page)).toBe(1);
});

for (const [lang, text] of [
  ['hi', /[ऀ-ॿ]/],
  ['gu', /[઀-૿]/],
] as const) {
  test(`3-5 and 6-8 practice items open in ${lang} from their lazy young chunks`, async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2022-05' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, `ui-language-${lang}`).click();
    for (const [subject, tier] of [
      ['mathematics', '35'],
      ['writing', '68'],
    ]) {
      const items = json('content', 'i18n', 'practice', `${lang}-${subject}-${tier}.json`).items;
      const id = Object.keys(items)[0];
      await page.goto(`/learn/child-0/item/${id}`);
      await expect(tid(page, 'item')).toBeVisible({ timeout: 20_000 });
      await expect(tid(page, 'item')).toContainText(new RegExp(esc(piece(items[id].steps[0]))), { timeout: 15_000 });
      await expect(tid(page, 'item')).toContainText(text);
    }
  });
}
