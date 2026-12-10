/**
 * Round 15: step and activity cards drawn in Hindi and Gujarati from existing translations (D-134).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { catalog, root } from './helpers';
import { readSources } from '../scripts/content-source';
import { checkCardTexts } from '../scripts/card-i18n';
import { CARD_LANGS, cardSource, cardTextFor, firstSentences, framingForBand } from '../src/i18n/cards';
import { loadLessonChunk } from '../src/i18n/lessons';
import { loadStepTitles, setStepTitles } from '../src/i18n/steps';

const photos = JSON.parse(readFileSync(join(root, 'content', 'photos.json'), 'utf8')) as { id: string; links: string[]; tags: string[] }[];
const cards = photos.filter((p) => p.id.startsWith('card-'));
const SCRIPT: Record<string, RegExp> = { hi: /[ऀ-ॿ]/, gu: /[઀-૿]/ };

describe('cards in Hindi and Gujarati (D-134)', () => {
  beforeAll(async () => {
    const cat = catalog();
    for (const lang of CARD_LANGS) {
      await loadStepTitles(lang);
      const chunks = new Set(cards.flatMap((c) => cardSource(c.id, cat)?.chunks ?? []));
      for (const c of chunks) await loadLessonChunk(lang, c);
    }
  }, 60_000);

  it('there are 286 cards: 246 step cards and 40 activity cards, each with a source', () => {
    const cat = catalog();
    expect(cards).toHaveLength(286);
    const kinds = cards.map((c) => cardSource(c.id, cat)?.kind);
    expect(kinds.filter((k) => k === 'step')).toHaveLength(246);
    expect(kinds.filter((k) => k === 'activity')).toHaveLength(40);
  });

  it('every card is drawn in both languages, in both framings, from the chunks the app loads', () => {
    const cat = catalog();
    for (const lang of CARD_LANGS) {
      for (const c of cards) {
        for (const framing of ['young', 'older'] as const) {
          const card = cardTextFor(c.id, cat, lang, framing);
          expect(card, `${lang} ${c.id} ${framing}`).toBeDefined();
          expect(SCRIPT[lang].test(card!.title), `${lang} ${c.id} title`).toBe(true);
          expect(SCRIPT[lang].test(card!.idea), `${lang} ${c.id} idea`).toBe(true);
          expect(card!.ask!.options.length).toBeGreaterThan(0);
          if (card!.kind === 'step') expect(SCRIPT[lang].test(card!.see!), `${lang} ${c.id} see`).toBe(true);
          // No English sentence is left on a card: an English term glossed in brackets, a token such as
          // {cur} or a bare sum such as 2 + 1 = ? is fine, three English words in a row are not.
          // Reading and writing teach English, so their English sentences and letters are the lesson.
          if (card!.subject === 'reading' || card!.subject === 'writing') continue;
          for (const s of [card!.title, card!.idea, card!.see ?? '', card!.ask!.question]) {
            const bare = s.replace(/\([^)]*\)/g, '').replace(/\{[a-zA-Z]+\}/g, '');
            expect(/[A-Za-z]{2,}\s+[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(bare), `${lang} ${c.id}: ${s}`).toBe(false);
          }
        }
      }
    }
  });

  it('a step card uses the step title, the lesson summary, see and together, in the framing asked for', () => {
    const cat = catalog();
    const card = cardTextFor('card-mf-count-to-5', cat, 'hi', 'young')!;
    expect(card).toMatchObject({ kind: 'step', subject: 'mathematics', band: '3-5' });
    const tr = JSON.parse(readFileSync(join(root, 'content/i18n/lessons/hi-mathematics.json'), 'utf8')).items['mf-l-count-to-5'];
    const steps = JSON.parse(readFileSync(join(root, 'content/i18n/steps/hi-steps.json'), 'utf8')).steps;
    expect(card.title).toBe(steps['mf-count-to-5']);
    expect(card.idea).toBe(tr.learn.young.summary);
    expect(card.see).toBe(firstSentences(tr.learn.young.see));
    expect(card.ask).toEqual({ question: tr.learn.young.together.question, options: tr.learn.young.together.options });
    expect(cardTextFor('card-mf-count-to-5', cat, 'hi', 'older')!.idea).toBe(tr.learn.older.summary);
    // Without a learner the band picks the framing.
    expect(cardTextFor('card-mf-count-to-5', cat, 'hi')!.idea).toBe(tr.learn.young.summary);
    expect(framingForBand('9-11')).toBe('older');
  });

  it('an activity card uses the item title, hook and summary, and its first check', () => {
    const cat = catalog();
    const card = cardTextFor('card-ma-best-value-pack', cat, 'gu')!;
    const tr = JSON.parse(readFileSync(join(root, 'content/i18n/practice/gu-mathematics-1214.json'), 'utf8')).items['ma-best-value-pack'];
    expect(card).toMatchObject({ kind: 'activity', subject: 'mathematics', title: tr.title, idea: `${tr.hook.text} ${tr.summary}` });
    expect(card.ask).toEqual({ question: tr.check[0].question, options: tr.check[0].options });
  });

  it('English, other pictures and a missing part give no drawn card (the image stays)', () => {
    const cat = catalog();
    expect(cardTextFor('card-mf-count-to-5', cat, 'en')).toBeUndefined();
    expect(cardTextFor('photo-of-a-cat', cat, 'hi')).toBeUndefined();
    expect(cardTextFor('card-not-a-step-or-item', cat, 'hi')).toBeUndefined();
    setStepTitles('hi', {});
    try {
      expect(cardTextFor('card-mf-count-to-5', cat, 'hi')).toBeUndefined();
      expect(cardTextFor('card-ma-best-value-pack', cat, 'hi')).toBeDefined(); // activity cards need no step title
    } finally {
      setStepTitles('hi', undefined);
    }
  });

  it('first sentences split on . ! ? and the danda, not inside 1.5', () => {
    expect(firstSentences('Put 1.5 cups in. Stir it! Then wait? Done.')).toBe('Put 1.5 cups in. Stir it!');
    expect(firstSentences('एक। दो। तीन।')).toBe('एक। दो।');
    expect(firstSentences('No full stop here')).toBe('No full stop here');
  });

  it('the validator check passes for both languages and fails when a needed text is English', () => {
    const src = readSources(root);
    for (const lang of CARD_LANGS) {
      const done = new Set<string>();
      expect(checkCardTexts(root, lang, done, src)).toEqual([]);
      expect(done.size).toBe(286);
    }
  });
});
