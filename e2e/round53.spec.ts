/** Round 53: a lesson in Hindi does not wait for the file of other lessons, and a corrected question shows. No sign-ups. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { enterPin, seed, tid } from './helpers';

const hi = (f: string, id: string) => JSON.parse(readFileSync(`content/i18n/${f}`, 'utf8')).items[id];

test.describe('a lesson in Hindi', () => {
  test.use({ serviceWorkers: 'block' }); // the page's own requests only
  test('shows while every other language file stands still, and never asks for the top lessons', async ({ page }) => {
    test.setTimeout(120_000);
    const lesson = hi('lessons/hi-science-911.json', 'sf-l-circuits');
    await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }] });
    await page.goto('/parent/settings');
    await enterPin(page);
    await tid(page, 'ui-language-hi').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    const asked: string[] = [];
    page.on('request', (r) => void asked.push(r.url()));
    await page.route(/\/hi-(steps|step-fields-[a-z]+|books|catalog-[a-z]+)-[0-9a-f]{32}\.js$/, () => undefined);
    await page.goto('/learn/child-0/item/sf-l-circuits');
    await expect(tid(page, 'home-objects')).toContainText(lesson.homeObjects[0], { timeout: 30_000 });
    expect(asked.filter((u) => /\/hi-lessons-[0-9a-f]{32}\.js$/.test(u))).toEqual([]);
    expect(asked.some((u) => /\/hi-science-911-[0-9a-f]{32}\.js$/.test(u))).toBe(true);
  });
});
