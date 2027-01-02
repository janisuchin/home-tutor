/** Round 59: the history and geography guides for ages 9 to 14 read beside the English (D-298). */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8');
const tree = (dir: string): string[] => readdirSync(join(root, dir)).flatMap((f) => {
  const p = `${dir}/${f}`;
  return statSync(join(root, p)).isDirectory() ? tree(p) : p.endsWith('.json') ? [p] : [];
});
const lesson = (lang: string, book: string, id: string) => {
  const [, chapter, n] = /^(.*)-l(\d+)$/.exec(id) as RegExpExecArray;
  return JSON.parse(text(`content/i18n/course/${lang}-${book}.json`)).chapters[chapter].lessons[Number(n) - 1];
};

describe('one word for one thing (D-298)', () => {
  it('the Thames has one spelling in Gujarati', () => {
    const files = tree('content/i18n').filter((p) => /(^|\/)gu[-.]/.test(p));
    expect(files.length).toBeGreaterThan(40);
    expect(files.filter((p) => text(p).includes('ટેમ્સ'))).toEqual([]);
    expect(text('content/i18n/course/gu-geography-9-11.json')).toContain('થેમ્સ');
  });
  it('Zoroastrians have one name in history 9 to 11, and only the community in India is called Parsi', () => {
    expect(text('content/i18n/course/gu-history-9-11.json')).not.toMatch(/[ઝજ]રથોસ્તી/);
    const changan = JSON.stringify(lesson('hi', 'history-9-11', 'hi-911-c14-l4'));
    expect(changan).toContain('ज़रथुश्त्रियों');
    expect(changan).not.toContain('पारसी');
  });
  it('fresh water is never said to be clean: the guide says fresh only means not salty', () => {
    for (const [book, id, i] of [['geography-6-8', 'ge-68-c06-l4', 2], ['geography-9-11', 'ge-911-c09-l3', 0]] as const) {
      expect(lesson('hi', book, id).tutor.mistakes[i]).toContain('यह नहीं कि वह साफ़ है');
    }
  });
});
