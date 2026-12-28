/**
 * Round 36: the round 35 follow-ups (D-229, D-230), twelve English chapters (chapter 13 of maths and science
 * 6-17 and of history and geography 6-11) with their contents in Hindi and Gujarati, and chapter 12 of maths
 * and science 6-17 and of history and geography 12-17 in Hindi and Gujarati.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(join(root, p), 'utf8')) as T;
type Tr = { chapters: Record<string, unknown> };
/** Every string of a value, with its JSON path. */
const strings = (o: unknown, p = '', out: [string, string][] = []): [string, string][] => {
  if (typeof o === 'string') out.push([p, o]);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) strings(v, `${p}/${k}`, out);
  return out;
};
const courseFiles = (lang: string, prefix = '') =>
  readdirSync(join(root, 'content', 'i18n', 'course')).filter((f) => f.startsWith(`${lang}-${prefix}`) && f.endsWith('.json'));
const courseStrings = (lang: string, prefix = '') =>
  courseFiles(lang, prefix).flatMap((f) => strings(read<Tr>(`content/i18n/course/${f}`).chapters, f));

describe('round 36: follow-ups of round 35 (D-229, D-230)', () => {
  it('give each Gujarati settlement word one form: પુલ-સ્થળ, સૂકું સ્થળ, નેસડો (D-229)', () => {
    let seen = 0;
    for (const [p, s] of courseStrings('gu', 'geography')) {
      expect(s, p).not.toMatch(/પુલ-બિંદુ|સૂકું બિંદુ|સૂકા બિંદુ|નાનો વાસ|નાના વાસ/u);
      if (/પુલ-સ્થળ|સૂકું સ્થળ|સૂકા સ્થળ|નેસડ/u.test(s)) seen++;
    }
    expect(seen).toBeGreaterThan(40);
  });

  it('call a face of a solid સપાટી in the Gujarati maths books, as the key word does; surface area stays પૃષ્ઠફળ (D-229)', () => {
    let area = 0;
    for (const [p, s] of courseStrings('gu', 'mathematics')) {
      expect(s, p).not.toMatch(/પૃષ્ઠ(?!ફળ)/u);
      if (s.includes('પૃષ્ઠફળ')) area++;
    }
    expect(area).toBeGreaterThan(4);
  });

  it('name the Hindi percussion group ताल वाले, never थाप वाले (D-229)', () => {
    let seen = 0;
    for (const [p, s] of courseStrings('hi', 'science')) {
      expect(s, p).not.toMatch(/थाप वाल/u);
      if (/ताल वाल/u.test(s)) seen++;
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('quote UDHR Article 2 in Gujarati from the official translation, no longer a marked translation (D-230)', () => {
    const all = courseStrings('gu', 'history-15-17').map(([, s]) => s);
    const line = all.find((s) => s.includes('કલમ 2 કહે છે'));
    expect(line).toBeDefined();
    expect(line).toContain('સત્તાવાર ગુજરાતી અનુવાદના શબ્દોમાં');
    expect(line).toContain('રાષ્ટ્રીય અથવા સામાજિક ઉદ્ભવસ્થાન, મિલકત, જન્મ અથવા મોભા જેવા કોઇપણ જાતના ભેદભાવ વગર');
    expect(all.some((s) => s.includes('ગુજરાતી અનુવાદમાં: \'કોઈ પણ પ્રકારના ભેદ વિના'))).toBe(false);
  });
});
