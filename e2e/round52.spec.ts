/** Round 52: right after the switch the opened lesson comes first, nothing is fetched twice, and the save still ends by itself. No sign-ups. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

const hi = (f: string, id: string) => JSON.parse(readFileSync(`content/i18n/${f}`, 'utf8')).items[id];

test('a family switches to Hindi and opens a lesson at once: the text shows, and the language is then saved by itself', async ({ page, context }) => {
  test.setTimeout(240_000);
  const asked: string[] = [];
  context.on('request', (r) => {
    if (r.serviceWorker() && /\/(hi)-[a-z0-9-]+-[0-9a-f]{32}\.js$/.test(r.url())) asked.push(r.url());
  });
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }] });
  await page.goto('/parent/settings');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto('/learn/child-0/item/sf-l-circuits');
  await expect(tid(page, 'home-objects')).toContainText(hi('lessons/hi-science-911.json', 'sf-l-circuits').homeObjects[0], { timeout: 30_000 });
  // The save goes on behind the page and ends without anybody asking.
  const left = () =>
    page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const ch = new MessageChannel();
          ch.port1.onmessage = (e) => resolve(e.data.total - e.data.saved);
          navigator.serviceWorker.controller!.postMessage({ type: 'language-status', lang: 'hi', countries: ['in'] }, [ch.port2]);
        }),
    );
  await expect.poll(left, { timeout: 180_000, intervals: [1000] }).toBe(0);
  expect(asked.filter((u, i) => asked.indexOf(u) !== i)).toEqual([]);
});

test('a corrected activity shows its new safety line in Hindi', async ({ page }) => {
  test.setTimeout(120_000);
  await seed(page, { children: [{ name: 'Dev', birth: '2013-06' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await page.goto('/learn/child-0/item/il-check-a-source');
  const notes = hi('activities/hi-activity-independent-learning.json', 'il-check-a-source').safety.notes;
  await expect(tid(page, 'item')).toContainText(notes, { timeout: 30_000 });
  expect(await noHorizontalScroll(page)).toBe(true);
});
