/**
 * Round 43: one adult style in Hindi safety lines (D-254), one spelling per name and word (D-255) and the errors-only
 * recheck of the 12-14 and 15-17 books (D-256) are live: the served chapter parts carry the fixes. Nothing here signs up.
 */
import { expect, test } from '@playwright/test';

const part = async (request: import('@playwright/test').APIRequestContext, path: string) => {
  const res = await request.get(`/content/course/${path}.json`);
  expect(res.ok(), path).toBe(true);
  return JSON.stringify(await res.json());
};

test('the Hindi safety line names your grown-up as तुम्हारे बड़े, and Hindi hot is गर्म (maths 6-8, geography 12-14)', async ({ request }) => {
  const c14 = await part(request, 'hi/mathematics-6-8/ma-68-c14');
  expect(c14).toContain('जिन्हें तुम्हारे बड़े जानते हैं, घर पर या अपने बड़े के साथ रहकर');
  expect(c14).not.toContain('बड़ा व्यक्ति');
  const geo = await part(request, 'hi/geography-12-14/ge-1214-c06');
  expect(geo).toContain('गर्म');
  expect(geo).not.toMatch(/(^|[^\u0900-\u097F])गरम/);
});

test('the English and both translations bend the Brandt Line south round Australia and New Zealand (geography 12-14)', async ({ request }) => {
  expect(await part(request, 'geography-12-14/ge-1214-c13')).toContain('bend far south to put Australia and New Zealand');
  expect(await part(request, 'hi/geography-12-14/ge-1214-c13')).toContain('दूर दक्षिण तक मुड़ना पड़ा');
  expect(await part(request, 'gu/geography-12-14/ge-1214-c13')).toContain('છેક દક્ષિણ સુધી વળવું પડ્યું');
});

test('the Hindi megacity is मेगासिटी and the Gujarati tithe is asked in English', async ({ request }) => {
  expect(await part(request, 'hi/geography-12-14/ge-1214-c11')).toContain('मेगासिटी (megacity)');
  expect(await part(request, 'gu/history-12-14/hi-1214-c03')).toContain('tithe');
});
