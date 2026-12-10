/**
 * Round 16: titles of the items outside the core subjects and the skill tree names in Hindi and
 * Gujarati (D-138), and the key words, mistakes and things to say of the ladder steps on the drawn
 * step card and in the adult's ladder view (D-139). The New marks on tutor notes (D-137) are checked
 * in e2e/tutor.spec.ts, which reuses the tutor invite flow and adds no sign-up. Nothing here signs up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { enterPin, expectNoSeriousA11y, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '..', f), 'utf8'));
const pack = (area: string) => read(`content/areas/${area}.json`) as { items: { id: string; title: string; ageBands: string[]; healthModule?: string; kind: string }[]; skillTrees: { id: string; title: string; nodes: { id: string; title: string }[] }[] };

async function chooseLanguage(page: Page, lang: 'hi' | 'gu' | 'en') {
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, `ui-language-${lang}`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

test('a Hindi family sees life-skill and health titles in Hindi; health keeps its review label', async ({ page }) => {
  const hiArea = (a: string) => read(`content/i18n/areas/hi-area-${a}.json`).items;
  const life = pack('life-skills').items.find((i) => i.ageBands.includes('9-11') && hiArea('life-skills')[i.id])!;
  // A general health lesson (no module to switch on) for a 10-year-old.
  const health = pack('health').items.find((i) => !i.healthModule && i.ageBands.includes('9-11') && hiArea('health')[i.id])!;
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');

  await page.goto('/learn/child-0/area/life-skills');
  await expect(tid(page, `item-${life.id}`)).toContainText(hiArea('life-skills')[life.id].title, { timeout: 20_000 });
  await expectNoSeriousA11y(page);

  await page.goto(`/learn/child-0/item/${health.id}`);
  await expect(tid(page, 'item')).toContainText(hiArea('health')[health.id].title, { timeout: 20_000 });
  await expect(tid(page, 'item')).toContainText(read('src/i18n/locales/hi.json')['item.awaitingReview']);
});

test('a Hindi family finds a life-skill activity by its Hindi title, and sees the skill trees in Hindi', async ({ page }) => {
  const hiLife = read('content/i18n/areas/hi-area-life-skills.json').items;
  const trees = read('content/i18n/areas/hi-trees.json').trees;
  const life = pack('life-skills').items.find((i) => i.ageBands.includes('9-11') && hiLife[i.id])!;
  // The longest word of the Hindi title (two or more letters) is a search on its own.
  const word = (hiLife[life.id].title as string).split(/[\s,.;:!?()]+/).sort((a, b) => b.length - a.length)[0];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');

  await page.goto('/learn/child-0/explore');
  await expect(tid(page, 'explore-screen')).toBeVisible({ timeout: 20_000 });
  await tid(page, 'explore-search').fill(word);
  await expect(tid(page, `search-result-${life.id}`)).toBeVisible({ timeout: 20_000 });
  await expect(tid(page, `search-result-${life.id}`)).toContainText(hiLife[life.id].title);

  const tree = pack('life-skills').skillTrees[0];
  await page.goto('/learn/child-0/skills');
  await expect(tid(page, `tree-${tree.id}`)).toContainText(trees[tree.id].title, { timeout: 20_000 });
  await expect(tid(page, `tree-${tree.id}`)).toContainText(trees[tree.id].nodes[tree.nodes[0].id]);
  await expectNoSeriousA11y(page);
});

test('the adult ladder view shows key words, mistakes and things to say in Gujarati, in English for an English family', async ({ page }) => {
  const gu = read('content/i18n/steps/gu-step-fields-mathematics.json').steps['mf-what-is-a-number'];
  await seed(page, { children: [{ name: 'Asha', birth: '2019-03' }] });
  await chooseLanguage(page, 'gu');
  await page.goto('/parent/ladder?child=child-0&subject=mathematics');
  await enterPin(page);
  await expect(tid(page, 'adult-ladder')).toBeVisible({ timeout: 20_000 });
  const notes = tid(page, 'teach-mf-what-is-a-number');
  await expect(notes).toContainText(gu.say[0], { timeout: 20_000 });
  await expect(notes).toContainText(gu.mistakes[0]);
  await expect(notes).toContainText(gu.words[0]);
  await expectNoSeriousA11y(page);

  await chooseLanguage(page, 'en');
  const en = read('content/curriculum/ladders/mathematics.json').steps.find((s: { id: string }) => s.id === 'mf-what-is-a-number');
  await page.goto('/parent/ladder?child=child-0&subject=mathematics');
  await enterPin(page);
  await expect(tid(page, 'teach-mf-what-is-a-number')).toContainText(en.say[0], { timeout: 20_000 });
});

test('a drawn Hindi step card shows its key words, a mistake to watch out for and something to say', async ({ page }) => {
  const f = read('content/i18n/steps/hi-step-fields-geography.json').steps['gf-rivers'];
  const plain = (l: string[]) => l.find((x) => !x.includes('{')) ?? l[0];
  await seed(page, { children: [{ name: 'Ira', birth: '2016-05' }] });
  await chooseLanguage(page, 'hi');
  await page.goto('/learn/child-0/item/gf-l-rivers');
  const card = tid(page, 'card-text-card-gf-rivers');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByTestId('card-text-words')).toContainText(f.words[0]);
  await expect(card.getByTestId('card-text-mistake')).toContainText(plain(f.mistakes));
  await expect(card.getByTestId('card-text-say')).toContainText(plain(f.say));
  await expect(card).toContainText(read('src/i18n/locales/hi.json')['card.watchOut']);
  await expectNoSeriousA11y(page);
});
