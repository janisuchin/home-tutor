/**
 * Round 20: the activity text of the last four areas outside the core subjects in Hindi and Gujarati
 * (D-154), the lesson text of the history items that had only their titles (D-155), and the item page
 * saying why a lesson's steps are still in English (D-156). Nothing here signs up. Round 21 shows the
 * note with a first-aid lesson (the geography items are translated now, D-158).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));
/** The English item from its curriculum file (geography.json, history.json). */
const english = (id: string, subject: string) => {
  const f = read(`content/curriculum/${subject}.json`);
  const it = (Array.isArray(f) ? f : (f.items ?? [])).find((i: { id: string }) => i.id === id);
  if (!it) throw new Error(id);
  return it as { steps: string[] };
};

async function chooseLanguage(page: Page, lang: 'hi' | 'gu' | 'en') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

test('a Hindi family sees a special-interests activity and a careers lesson in Hindi', async ({ page }) => {
  const bridge = read('content/i18n/activities/hi-activity-special-interests.json').items['spi-paper-bridge'];
  const job = read('content/i18n/activities/hi-activity-careers.json').items['car-strengths-interests'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/spi-paper-bridge');
  await expect(tid(page, 'item')).toContainText(bridge.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'safety')).toContainText(bridge.safety.notes);
  await expect(tid(page, 'versions')).toContainText(bridge.versions.basic.description);
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  await page.goto('/learn/child-0/item/car-strengths-interests');
  await expect(tid(page, 'item')).toContainText(job.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(job.adultNote);
});

test('a Gujarati family sees an arts activity and an independent-learning lesson in Gujarati', async ({ page }) => {
  const drama = read('content/i18n/activities/gu-activity-arts-creativity.json').items['art-freeze-frame'];
  const memory = read('content/i18n/activities/gu-activity-independent-learning.json').items['il-memory-story'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/art-freeze-frame');
  await expect(tid(page, 'item')).toContainText(drama.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(drama.adultNote);
  await page.goto('/learn/child-0/item/il-memory-story');
  await expect(tid(page, 'item')).toContainText(memory.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(memory.adultNote);
  await expectNoSeriousA11y(page);
});

test('an India history lesson in Hindi and a Pakistan history lesson in Gujarati, steps and adult note', async ({ page }) => {
  const india = read('content/i18n/catalog-lessons/hi-history-in.json').items['hi-in-harappan-detectives'];
  const pak = read('content/i18n/catalog-lessons/gu-history-pk.json').items['hi-pk-taxila-gandhara'];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/hi-in-harappan-detectives');
  await expect(tid(page, 'item')).toContainText(india.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(india.steps[india.steps.length - 1]);
  await expect(tid(page, 'adult-note')).toContainText(india.adultNote);
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
  await expectNoSeriousA11y(page);
  await chooseLanguage(page, 'gu');
  await page.goto('/learn/child-0/item/hi-pk-taxila-gandhara');
  await expect(tid(page, 'item')).toContainText(pak.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'adult-note')).toContainText(pak.adultNote);
});

// Round 21 translated the geography items (D-158), so the note is shown with a first-aid lesson,
// which stays English until the medical review.
test('a first-aid lesson still in English says why in Hindi; an English family sees no such note', async ({ page }) => {
  const hi = read('src/i18n/locales/hi.json');
  const fa = read('content/areas/first-aid.json').items.find((i: { id: string }) => i.id === 'fa-spot-danger') as { steps: string[] };
  await seed(page, { children: [{ name: 'Ira', birth: '2020-05' }] });
  await page.goto('/learn/child-0/item/fa-spot-danger');
  await expect(tid(page, 'item')).toContainText(fa.steps[0], { timeout: 20_000 });
  await expect(tid(page, 'lesson-in-english')).toHaveCount(0);
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/fa-spot-danger');
  await expect(tid(page, 'lesson-in-english')).toContainText(hi['item.inEnglish.medical'], { timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(fa.steps[0]);
  await expectNoSeriousA11y(page);
});

test.describe('without the language saved', () => {
  test.use({ serviceWorkers: 'block' });
  test('offline before Hindi was saved, a history lesson shows in English and says why', async ({ page }) => {
    const hi = read('src/i18n/locales/hi.json');
    const lesson = english('hi-in-harappan-detectives', 'history');
    await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
    await chooseLanguage(page, 'hi');
    await page.route(/\/hi-history-in-[0-9a-f]{32}\.js$/, (r) => r.abort('internetdisconnected'));
    await page.goto('/learn/child-0/item/hi-in-harappan-detectives');
    await expect(tid(page, 'lesson-in-english')).toContainText(hi['item.inEnglish.offline'].replace('{language}', hi['langName.hi']), { timeout: 20_000 });
    await expect(tid(page, 'item')).toContainText(lesson.steps[0]);
  });
});

test('the worker saves the history lessons after the lessons and before the activity texts', async ({ page }) => {
  await page.goto('/');
  const sw = await page.evaluate(async () => (await fetch('/sw.js')).text());
  const langs = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)![1]) as Record<string, string[]>;
  for (const lang of ['hi', 'gu']) {
    const list = langs[lang];
    const at = (name: string) => list.findIndex((p) => new RegExp(`/${name}-[0-9a-f]{32}\\.js$`).test(p));
    for (const cc of ['ae', 'gb', 'in', 'pk', 'us']) {
      expect(at(`${lang}-history-${cc}`), `${lang} ${cc}`).toBeGreaterThan(at(`${lang}-lessons`));
      expect(at(`${lang}-history-${cc}`)).toBeLessThan(at(`${lang}-activity-careers`));
    }
    expect(at(`${lang}-activity-special-interests`)).toBeLessThan(at(`${lang}-books`));
  }
});
