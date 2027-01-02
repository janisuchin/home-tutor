/** Round 51: an older lesson speaks to the child with તમે, and a filled safety line shows in the family's language. No sign-ups. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { enterPin, noHorizontalScroll, seed, tid } from './helpers';

const read = (f: string) => JSON.parse(readFileSync(`content/i18n/${f}`, 'utf8')).items;

test('a Gujarati family reads an older lesson in the form તમે and the filled safety line of the bean', async ({ page }) => {
  test.setTimeout(120_000);
  await seed(page, { children: [{ name: 'Dev', birth: '2016-02' }] });
  await page.goto('/parent/settings');
  await enterPin(page);
  await tid(page, 'ui-language-gu').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
  await page.goto('/learn/child-0/item/ge-911-region-fact-file');
  const item = tid(page, 'item');
  await expect(item).toContainText('પ્રદેશો બતાવતો નકશો શોધો. જાણો કે', { timeout: 30_000 });
  await expect(item).not.toContainText(/(^|[^\u0A80-\u0AFF])(તું|તારું|તને)(?![\u0A80-\u0AFF])/);
  await page.goto('/learn/child-0/item/prj-bean-in-a-jar');
  await expect(tid(page, 'item')).toContainText('મોં, નાક કે કાન', { timeout: 30_000 });
  expect(read('activities/gu-activity-projects.json')['prj-bean-in-a-jar'].safety.notes).toContain('મોં, નાક કે કાન');
  expect(await noHorizontalScroll(page)).toBe(true);
});
