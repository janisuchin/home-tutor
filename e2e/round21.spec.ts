/**
 * Round 21: the lesson text of the geography country items (D-158) and of the 19 other core items
 * (D-159) in Hindi and Gujarati, and the background save keeping only the family's countries' lessons
 * (D-160). Nothing here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));
type Lesson = { steps: string[]; adultNote?: string; safety?: { notes?: string }; check?: { question: string }[] };

async function chooseLanguage(page: Page, lang: 'hi' | 'gu' | 'en') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

test('a UAE geography lesson in Hindi and a Pakistan geography lesson in Gujarati, steps and adult note', async ({ page }) => {
  const coasts: Lesson = read('content/i18n/catalog-lessons/hi-geography-ae.json').items['ge-ae-coasts-khors-wadis'];
  const pkItems: Record<string, Lesson> = read('content/i18n/catalog-lessons/gu-geography-pk.json').items;
  const [pkId, pk] = Object.entries(pkItems).find(([, v]) => v.adultNote)!;
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/ge-ae-coasts-khors-wadis');
  await expect(tid(page, 'item')).toContainText(coasts.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(coasts.steps[coasts.steps.length - 1]);
  await expect(tid(page, 'adult-note')).toContainText(coasts.adultNote!);
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  await chooseLanguage(page, 'gu');
  await page.goto(`/learn/child-0/item/${pkId}`);
  await expect(tid(page, 'item')).toContainText(pk.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(pk.adultNote!);
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
});

test('the core items: household electricity in Gujarati with its safety lines, a reading clue story in Hindi', async ({ page }) => {
  const gu: Record<string, Lesson> = read('content/i18n/catalog-lessons/gu-core.json').items;
  const hi: Record<string, Lesson> = read('content/i18n/catalog-lessons/hi-core.json').items;
  const el = gu['ac-household-electricity'];
  const clues = hi['re-market-morning-clues'];
  await seed(page, { children: [{ name: 'Ira', birth: '2011-05' }, { name: 'Dev', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/ac-household-electricity');
  await expect(tid(page, 'item')).toContainText(el.steps[0], { timeout: 20_000 });
  if (el.safety?.notes) await expect(tid(page, 'safety')).toContainText(el.safety.notes);
  if (el.adultNote) await expect(tid(page, 'adult-note')).toContainText(el.adultNote);
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-1/item/re-market-morning-clues');
  await expect(tid(page, 'item')).toContainText(clues.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
});

test('the worker saves the geography lessons and the core lessons with the history lessons', async ({ page }) => {
  await page.goto('/');
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const langs = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]) as Record<string, string[]>;
  for (const lang of ['hi', 'gu']) {
    const list = langs[lang];
    const at = (name: string) => list.findIndex((p) => new RegExp(`/${name}-[0-9a-f]{32}\\.js$`).test(p));
    for (const name of ['ae', 'gb', 'in', 'pk', 'us'].map((cc) => `${lang}-geography-${cc}`).concat(`${lang}-core`)) {
      expect(at(name), name).toBeGreaterThan(at(`${lang}-lessons`));
      expect(at(name), name).toBeLessThan(at(`${lang}-activity-careers`));
    }
  }
  // The worker knows the country lesson chunks by name (D-160).
  expect(sw).toContain('(?:history|geography)-(ae|gb|in|pk|us)-');
});

test('a family in India with Pakistan as its heritage country saves only those countries lessons', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15_000 });
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const all: string[] = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]).hi;
  const others = all.filter((p) => /\/hi-(?:history|geography)-(?:ae|gb|us)-[0-9a-f]{32}\.js$/.test(p));
  expect(others).toHaveLength(6);
  const kept = all.length - others.length;
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'heritage-PK').click();
  await tid(page, 'ui-language-hi').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  // Family settings count the parts this family needs: every chunk but the other three countries' lessons.
  const panel = tid(page, 'language-offline');
  await expect(panel).toContainText(`${kept}`, { timeout: 30_000 });
  await expect(panel).not.toContainText(`${all.length}`);
  // The worker answers the same total for the family's countries, and every chunk without them.
  const status = (countries?: string[]) =>
    page.evaluate(
      (c) =>
        new Promise<{ total: number }>((resolve) => {
          const ch = new MessageChannel();
          ch.port1.onmessage = (e) => resolve(e.data);
          navigator.serviceWorker.controller!.postMessage(c ? { type: 'language-status', lang: 'hi', countries: c } : { type: 'language-status', lang: 'hi' }, [ch.port2]);
        }),
      countries,
    );
  expect((await status(['in', 'pk'])).total).toBe(kept);
  expect((await status()).total).toBe(all.length);
});
