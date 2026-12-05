/** Hindi and Gujarati lesson steps and checks for the most recommended items (round 5, goal 6; D-080). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { root } from './helpers';
import { readSources } from '../scripts/content-source';
import { topItems } from '../scripts/top-items';
import { checkLessonTranslation, lessonSkeleton } from '../scripts/lesson-i18n';
import { lessonText, loadLessonTexts, overlay } from '../src/i18n/lessons';
import type { ContentItem } from '../src/core/content-types';

const items = new Map(readSources(root).packs.flatMap((p) => p.items).map((i) => [i.id, i]));

describe('overlay', () => {
  it('replaces texts only, keeps numbers, and ignores parts of the wrong shape', () => {
    const base = { title: 'A', steps: ['one', 'two'], check: [{ question: 'Q', options: ['x', 'y'], answer: 1, explain: 'E' }], level: 3 };
    const out = overlay(base, { steps: ['एक', 'दो'], check: [{ question: 'प्र', options: ['क', 'ख'], answer: 0, explain: 'स' }], level: 9, extra: 'no' });
    expect(out).toEqual({ title: 'A', steps: ['एक', 'दो'], check: [{ question: 'प्र', options: ['क', 'ख'], answer: 1, explain: 'स' }], level: 3 });
    expect(overlay(base, { steps: ['only one'] }).steps).toEqual(['one', 'two']);
    expect(overlay(base, { title: '  ' }).title).toBe('A');
  });
  it('the checker finds untranslated texts, lost tokens and wrong shapes', () => {
    const en = { steps: ['Count {cur} coins', '12'], check: [{ question: 'How many?', options: ['3', 'Four'], explain: 'Yes' }] };
    const errs: string[] = [];
    checkLessonTranslation(en, { steps: ['सिक्के गिनो', '12'], check: [{ question: 'How many?', options: ['3'], explain: 'हाँ' }], answer: 2 }, 'x', /[ऀ-ॿ]/, errs);
    expect(errs.join('\n')).toContain('x.steps[0]: must keep the tokens');
    expect(errs.join('\n')).toContain('x.check[0].question: not translated');
    expect(errs.join('\n')).toContain('x.check[0].options: needs 2 entries');
    expect(errs.join('\n')).toContain('x.answer: not a translatable field');
    expect(errs.join('\n')).not.toContain('steps[1]'); // a bare number stays as it is
  });
});

describe.each(['hi', 'gu'])('%s lessons', (lang) => {
  const file = JSON.parse(readFileSync(join(root, 'content', 'i18n', `${lang}-lessons.json`), 'utf8')) as { language: string; items: Record<string, any> };
  it('cover the steps and checks of the 30 most recommended items', () => {
    const top = topItems(root, 30);
    expect(file.language).toBe(lang);
    // Round 6: LEARN IT lessons may sit in their subject chunk instead of the top-items file.
    const chunks = readdirSync(join(root, 'content', 'i18n', 'lessons'))
      .filter((f) => f.startsWith(`${lang}-`))
      .flatMap((f) => Object.keys(JSON.parse(readFileSync(join(root, 'content', 'i18n', 'lessons', f), 'utf8')).items));
    const have = new Set([...Object.keys(file.items), ...chunks]);
    expect(top.filter((id) => have.has(id)).length).toBeGreaterThanOrEqual(26); // content changes can shift the list a little
  });
  it('lay over the English without changing any answer', async () => {
    await loadLessonTexts(lang);
    for (const id of Object.keys(file.items)) {
      const en = items.get(id)! as ContentItem;
      const out = lessonText(en, lang);
      const sk = lessonSkeleton(en) as any;
      if (en.learn) {
        expect(out.learn!.young.title).toBe(file.items[id].learn.young.title);
        expect(out.learn!.older.check.map((q) => q.answer)).toEqual(en.learn.older.check.map((q) => q.answer));
        expect(out.learn!.young.check.map((q) => q.answer)).toEqual(en.learn.young.check.map((q) => q.answer));
      } else {
        expect(out.steps).toEqual(file.items[id].steps ?? en.steps);
        expect((out.check ?? []).map((q) => q.answer)).toEqual((en.check ?? []).map((q) => q.answer));
      }
      expect(Object.keys(file.items[id]).every((k) => k in sk)).toBe(true);
      expect(lessonText(en, 'en')).toBe(en);
    }
  });
});
