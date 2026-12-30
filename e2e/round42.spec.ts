/**
 * Round 42: one word per book (D-252) and the errors-only recheck of the 3-5, 6-8 and 9-11 books (D-253) are live:
 * the served chapter parts carry the fixes. Nothing here signs up.
 */
import { expect, test } from '@playwright/test';

const part = async (request: import('@playwright/test').APIRequestContext, path: string) => {
  const res = await request.get(`/content/course/${path}.json`);
  expect(res.ok(), path).toBe(true);
  return JSON.stringify(await res.json());
};

test('the English and both translations put the BCE to CE mark three quarters of the way along (history 9-11)', async ({ request }) => {
  expect(await part(request, 'history-9-11/hi-911-c01')).toContain('near the BCE to CE mark, three quarters of the way along');
  expect(await part(request, 'hi/history-9-11/hi-911-c01')).toContain('तीन-चौथाई');
  expect(await part(request, 'gu/history-9-11/hi-911-c01')).toContain('ત્રણ-ચતુર્થાંશ');
});

test('the Hindi mittens are gloves without separate fingers, and the Hindi meteorologist is asked in English', async ({ request }) => {
  const c11 = await part(request, 'hi/geography-6-8/ge-68-c11');
  expect(c11).toContain('बिना अलग उँगलियों वाले दस्ताने');
  expect(c11).not.toContain('बिना उँगलियों वाले');
  expect(await part(request, 'hi/geography-9-11/ge-911-c06')).toContain('meteorologist');
});

test('Gujarati history 12-14 writes about as આશરે, and Gujarati frogspawn is asked in English', async ({ request }) => {
  expect(await part(request, 'gu/history-12-14/hi-1214-c16')).toContain('આશરે');
  expect(await part(request, 'gu/science-6-8/sc-68-c05')).toContain('frogspawn');
});
