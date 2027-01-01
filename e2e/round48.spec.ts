/**
 * Round 48: a failed catalogue download is tried again by itself, with Try again on the page; the things you need at home and
 * the projector lesson are in the family's language; a child's device reads aloud in the language of the text. No sign-ups.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, noHorizontalScroll, seed, tid } from './helpers';

const SCRIPT: Record<string, RegExp> = { hi: /[\u0900-\u097F]/, gu: /[\u0A80-\u0AFF]/ };
const lesson = (lang: string) => JSON.parse(readFileSync(`content/i18n/lessons/${lang}-science-911.json`, 'utf8')).items['sf-l-circuits'] as { homeObjects: string[]; learn: { young: { title: string; see: string } } };
const inLanguage = async (page: Page, lang: string) => {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
};

test.describe('a failed download', () => {
  // The worker would answer from its precache, and its requests cannot be stopped here.
  test.use({ serviceWorkers: 'block' });

  test('the page says so, offers Try again in the family language, and opens when it is pressed', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await seed(page);
    for (const [lang, label] of [['hi', 'फिर से कोशिश करें'], ['gu', 'ફરી પ્રયત્ન કરો'], ['en', 'Try again']]) {
      await inLanguage(page, lang);
      let down = true;
      await page.route('**/content/catalog.json', (r) => (down ? r.abort() : r.continue()));
      await page.goto('/learn/child-0');
      await expect(tid(page, 'content-try-again')).toContainText(label, { timeout: 15_000 });
      await expect(page.getByTestId('child-home')).toHaveCount(0);
      expect(await noHorizontalScroll(page)).toBe(true);
      if (lang === 'hi') await expectNoSeriousA11y(page);
      down = false;
      await tid(page, 'content-try-again').click();
      await expect(tid(page, 'child-home')).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('content-trouble')).toHaveCount(0);
      await page.unroute('**/content/catalog.json');
    }
  });

  test('it is tried again by itself, also after an error of the server', async ({ page }) => {
    await seed(page);
    let n = 0;
    await page.route('**/content/catalog.json', (r) => (++n <= 2 ? r.fulfill({ status: 503, body: 'busy' }) : r.continue()));
    await page.goto('/learn/child-0');
    await expect(tid(page, 'child-home')).toBeVisible({ timeout: 25_000 });
    expect(n).toBe(3);
    await expect(page.getByTestId('content-trouble')).toHaveCount(0);
  });

  test('a class book whose download stands still says so at once, not that the book is missing', async ({ page }) => {
    await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }] });
    let hang = true;
    await page.route('**/content/course/science-9-11.json', (r) => (hang ? undefined : r.continue()));
    await page.goto('/learn/child-0/book/science');
    await page.waitForTimeout(8_000);
    await expect(page.getByTestId('content-trouble')).toHaveCount(0); // a slow download is left alone
    await expect(tid(page, 'content-try-again')).toBeVisible({ timeout: 15_000 }); // stalled for 15 s
    await expect(page.getByTestId('course-missing')).toHaveCount(0);
    hang = false;
    await tid(page, 'content-try-again').click();
    await expect(tid(page, 'chapter-sc-911-c01')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('content-trouble')).toHaveCount(0);
  });
});

test('Hindi and Gujarati: the things you need at home, on the item page and in Teach together', async ({ page }) => {
  await page.route('**/api/**', (r) => r.fulfill(r.request().method() === 'POST' && r.request().url().endsWith('/rooms') ? { status: 201, json: { code: 'ABC234', hostKey: 'k' } } : { status: 503, json: { error: 'off' } }));
  await seed(page, { children: [{ name: 'Ira', birth: '2016-03' }], extra: { account: { token: 'stand-in', accountId: 'a', signedInAt: 1 } } });
  for (const lang of ['hi', 'gu']) {
    await inLanguage(page, lang);
    await page.goto('/learn/child-0/item/sf-l-circuits');
    for (const o of lesson(lang).homeObjects) await expect(tid(page, 'home-objects')).toContainText(o, { timeout: 15_000 });
    await page.goto('/teach?child=child-0&item=sf-l-circuits');
    await enterPin(page).catch(() => {});
    // The second time the lesson of this tab is still open and goes on in the new language.
    if (lang === 'hi') await tid(page, 'teach-begin').click();
    await expect(page.getByText(lesson(lang).homeObjects.join(', ')).locator('visible=true')).toBeVisible({ timeout: 15_000 });
  }
});

test('the projector shows the lesson in the family language', async ({ page }) => {
  await seed(page, {
    children: [{ name: 'Ira', birth: '2016-03' }],
    extra: {
      groups: { g1: { id: 'g1', name: 'Class 5', kind: 'classroom', childIds: ['child-0'], updatedAt: 1 } },
      assignments: { a1: { id: 'a1', groupId: 'g1', itemId: 'sf-l-circuits', childIds: [], createdAt: 1, updatedAt: 1 } },
    },
  });
  for (const lang of ['hi', 'gu']) {
    await inLanguage(page, lang);
    await page.goto('/classroom/present?group=g1');
    await enterPin(page);
    await expect(tid(page, 'present-lesson')).toContainText(lesson(lang).learn.young.title, { timeout: 15_000 });
    await expect(tid(page, 'present-step')).toHaveText(lesson(lang).learn.young.see, { timeout: 15_000 });
    // On a phone the word on the Next button stays inside the button (it was cut in Gujarati).
    expect(await tid(page, 'present-next').evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    // Another lesson of the list, with its safety line if it has one, is in the same language.
    await tid(page, 'present-next').click();
    await expect(tid(page, 'present-step')).toHaveText(SCRIPT[lang]);
  }
});

test('a child device reads the lesson aloud in the language of the text, and in its own when an older app sends none', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).spoken = [];
    window.speechSynthesis.speak = (u) => void (window as any).spoken.push(u.lang);
  });
  let lang: string | undefined = 'gu';
  const view = () => ({ kind: 'lesson', code: 'ABC234', version: 1, joined: true, paired: true, label: 'Ira', view: { title: 'પરિપથ', emoji: '💡', step: 0, steps: 2, text: 'પરિપથ જુઓ.', paused: false, done: false, ...(lang ? { lang } : {}) } });
  await page.route('**/api/class/**', (r) => r.fulfill({ status: 200, json: r.request().method() === 'GET' ? view() : { ok: true } }));
  for (const want of ['gu', 'en']) {
    lang = want === 'gu' ? 'gu' : undefined;
    await page.goto('/join?code=ABC234');
    await expect(tid(page, 'lesson-step')).toBeVisible({ timeout: 15_000 });
    await tid(page, 'lesson-child').getByRole('button', { name: 'Read aloud' }).first().click();
    await expect.poll(() => page.evaluate(() => (window as any).spoken.at(-1))).toBe(want);
  }
});
