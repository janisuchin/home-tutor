/** Round 54: the Hindi app speaks to the learner in one form, तुम (D-292). Lines for the adult keep the polite form. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const dirs = ['lessons', 'practice', 'catalog-lessons', 'activities'];
const files = dirs.flatMap((d) => readdirSync(join(root, 'content/i18n', d)).filter((f) => /^hi-.*\.json$/.test(f)).map((f) => `content/i18n/${d}/${f}`));
files.push('content/i18n/hi-lessons.json');

function* strings(v: unknown, path = ''): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v];
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* strings(x, path ? `${path}.${k}` : k);
}

const D = '\\u0900-\\u0963\\u0966-\\u097F'; // without the full stop ।
const w = (s: string) => new RegExp(`(?<![${D}])(?:${s})(?![${D}])`, 'g');
/** अपने आप (by itself) is no form of address. */
const YOU = w('(?<!अपने[ -])आप|आपको|आपका|आपकी|आपके|आपने|आपसे|आपमें');
const DO = w(`[${D}]{1,}(?:िए|इए|िएगा|इएगा)`);
/** Words that only end like a polite command. */
const NOT_DO = new Set('लिए इसलिए इसीलिए किसलिए चाहिए ज़रिए नज़रिए रसोइए डाकिए पहिए तकिए दिए किए रुपए सिए पिए जिए छुए'.split(' '));
/** For the adult, or about safety, where the adult reads along. */
const ADULT = /\.(adultNote|safety|substitutions|versions|homeObjects|certificates?)(\.|$)|\.say$/;
/** A question to somebody older, a letter, a sign or a message, quoted: polite there, so it stays. */
const QUOTED =
  /hf-l-local-history|hf-l-asking-older-people|(rf-l-sounds-ar-or-ur-ow-oi|rf-l-sounds-g-o-c-k|rf-l-long-vowels)\.learn\.older\.example\.answer|rf-l-find-facts\.learn\.older|wf-l-functional-writing|wf-l-persuasive-letter|wf-l-questions-exclamations|wf-l-lists-notes|wf-l-letters-cards|hi-old-toy-new-toy|hi-35-celebrations-long-ago|hi-how-traditions-began|wr-volunteer-cover-letter|wr-water-fountain-letter|wr-school-garden-letter|hi-ae-majlis-welcome|hi-in-grinding-stone-and-mixer|hi-pk-|hi-us-oral-history-project|car-interview-a-worker|fin-spot-a-scam\.simulation|lang-real-conversation|nat-ask-before-stroking|phil-worldview-interview|prj-family-recipe-book/;

const polite = (s: string) => [...(s.match(YOU) ?? []), ...(s.match(DO) ?? []).filter((x) => !NOT_DO.has(x))];

describe('Hindi speaks to the learner in one form, तुम (D-292)', () => {
  it('no lesson or activity speaks to the learner with आप or a polite command', () => {
    const bad: string[] = [];
    let seen = 0;
    for (const f of files)
      for (const [p, s] of strings(JSON.parse(readFileSync(join(root, f), 'utf8')).items)) {
        seen++;
        if (!ADULT.test(p) && !QUOTED.test(p) && polite(s).length) bad.push(`${f} ${p}: ${s.slice(0, 160)}`);
      }
    expect(seen).toBeGreaterThan(20_000);
    expect(bad).toEqual([]);
  });
  it('the check finds the polite form and lets look-alikes pass', () => {
    for (const s of ['चित्र बनाइए।', 'आप क्या देखते हैं?', 'तुलना कीजिए, फिर', 'मान लीजिए']) expect(polite(s), s).not.toEqual([]);
    for (const s of ['चित्र बनाओ।', 'बर्फ़ अपने आप पिघलती है', 'अपने-आप', 'इसलिए पानी चाहिए', 'आपस में', 'उसके लिए']) expect(polite(s), s).toEqual([]);
  });
  it('the class book screens and the reasons for a step say तुम', () => {
    const ui = JSON.parse(readFileSync(join(root, 'src/i18n/locales/hi.json'), 'utf8')) as Record<string, string>;
    const child = ['youWillLearn', 'todayGoal', 'practiceHint', 'youNeed', 'yourCountry', 'testAgain', 'missing', 'partMissing', 'answerAll', 'noCountry'].map((k) => `course.${k}`);
    child.push(...Object.keys(ui).filter((k) => k.startsWith('reason.')));
    for (const k of child) {
      expect(polite(ui[k]), k).toEqual([]);
      expect(ui[k], k).not.toMatch(/(पढ़ें|सोचें|चुनें|करें|देखें|जवाब दें)/);
    }
  });
});
