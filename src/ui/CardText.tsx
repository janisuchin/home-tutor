/**
 * Round 15 (D-134): a step or activity card drawn by the app, with its words as real text in the
 * UI language (Hindi or Gujarati), in the layout and colours of the English card image. Built from
 * existing translations only (src/i18n/cards.ts). In English, for any other picture, and while a
 * part is missing (offline before its chunk was cached), the picture itself is shown.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Txt } from './kit';
import { radius } from './theme';
import { Photo } from './Photo';
import { getLanguage, useT } from '../i18n';
import { CARD_LANGS, cardSource, cardTextFor, isCardId, type CardText, type Framing } from '../i18n/cards';
import { loadLessonChunk, unloadedChunks } from '../i18n/lessons';
import { loadStepFields, loadStepTitles, stepFieldsLoaded, stepTitlesLoaded } from '../i18n/steps';
import { useCatalog } from '../data/hooks';
import { localise } from '../core/places';
import type { Photo as PhotoT } from '../core/content-types';

/** The card colours of scripts/make-step-cards.py, darkened where text sits on them (WCAG AA). */
const CARD_COLORS: Record<string, { dark: string; soft: string }> = {
  mathematics: { dark: '#2A62A6', soft: '#DCEAFA' },
  science: { dark: '#2E7048', soft: '#DEF3E4' },
  reading: { dark: '#6B4799', soft: '#ECE4F8' },
  writing: { dark: '#A8482A', soft: '#FDE8DE' },
  history: { dark: '#7A5520', soft: '#F6ECD6' },
  geography: { dark: '#17697A', soft: '#D6F0F4' },
};
const INK = '#282C34';
const PAPER = '#FCFAF5';
const ASK = { dark: '#1F5A99', soft: '#DCEAFA' };
/** The English card's Watch out (orange) and Try saying (blue) boxes, darkened for text (WCAG AA). */
const WATCH = { dark: '#A34A0B', soft: '#FDEBD8' };
const SAY = { dark: '#1F5A99', soft: '#DCEAFA' };

type State = { kind: 'image' } | { kind: 'loading' } | { kind: 'text'; card: CardText };

/** Hook: the drawn card for a card picture in the UI language, once its chunks are loaded. */
export function useCardText(photoId: string, framing?: Framing): State {
  useT();
  const lang = getLanguage();
  const catalog = useCatalog();
  const [, setTick] = useState(0);
  const [failed, setFailed] = useState('');
  const wanted = CARD_LANGS.includes(lang) && isCardId(photoId);
  const src = wanted && catalog ? cardSource(photoId, catalog) : undefined;
  const missing = src
    ? unloadedChunks(src.chunks, lang).length + (src.kind === 'step' && !stepTitlesLoaded(lang) ? 1 : 0) + (src.kind === 'step' && !stepFieldsLoaded(src.subject, lang) ? 1 : 0)
    : 0;
  useEffect(() => {
    if (!src || !missing) return;
    let live = true;
    Promise.all([
      ...unloadedChunks(src.chunks, lang).map((c) => loadLessonChunk(lang, c)),
      src.kind === 'step' ? loadStepTitles(lang) : undefined,
      // Round 16 (D-139): the step's key words, mistake and thing to say.
      src.kind === 'step' ? loadStepFields(lang, src.subject) : undefined,
    ])
      .then(() => live && setTick((v) => v + 1))
      .catch(() => live && setFailed(`${lang}:${photoId}`));
    return () => {
      live = false;
    };
  }, [lang, photoId, !!src, missing]);
  return useMemo<State>(() => {
    if (!wanted) return { kind: 'image' };
    if (!catalog) return { kind: 'loading' };
    if (!src || failed === `${lang}:${photoId}`) return { kind: 'image' };
    if (missing) return { kind: 'loading' };
    const card = cardTextFor(photoId, catalog, lang, framing);
    return card ? { kind: 'text', card } : { kind: 'image' };
  }, [wanted, catalog, src, failed, missing, lang, photoId, framing]);
}

/** A picture, or in Hindi and Gujarati its card drawn with the words in that language. */
export function PictureOrCard({ photo, maxHeight, framing, country }: { photo: PhotoT; maxHeight?: number; framing?: Framing; country?: string }) {
  const state = useCardText(photo.id, framing);
  if (state.kind === 'image') return <Photo photo={photo} maxHeight={maxHeight} />;
  if (state.kind === 'loading') return <View testID={`card-loading-${photo.id}`} style={{ minHeight: 160, borderRadius: radius.md, backgroundColor: PAPER }} />;
  return <CardTextView card={localise(state.card, country)} />;
}

export function CardTextView({ card }: { card: CardText }) {
  const t = useT();
  const c = CARD_COLORS[card.subject] ?? CARD_COLORS.mathematics;
  const subject = t(`subject.${card.subject}`);
  const head = [subject, t('books.band', { band: card.band }), card.kind === 'step' ? t('card.step') : t('card.activity')].join('  ·  ');
  return (
    <View testID={`card-text-${card.id}`} style={{ borderRadius: radius.md, overflow: 'hidden', backgroundColor: PAPER, borderWidth: 1, borderColor: c.dark }}>
      <View style={{ backgroundColor: c.dark, paddingHorizontal: 16, paddingVertical: 12, gap: 4 }}>
        <Txt variant="small" color="#FFFFFF" bold>
          {head}
        </Txt>
        <Txt variant="h2" color="#FFFFFF" role="header" testID="card-text-title">
          {card.title}
        </Txt>
      </View>
      <View style={{ padding: 12, gap: 10 }}>
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: radius.sm, borderWidth: 2, borderColor: c.dark, padding: 12, gap: 4 }}>
          <Txt variant="label" color={c.dark}>
            {card.kind === 'step' ? t('card.idea') : t('card.challenge')}
          </Txt>
          <Txt color={INK} testID="card-text-idea">
            {card.idea}
          </Txt>
        </View>
        {card.see ? (
          <View style={{ backgroundColor: c.soft, borderRadius: radius.sm, padding: 12, gap: 4 }}>
            <Txt variant="label" color={c.dark}>
              {t('learn.see')}
            </Txt>
            <Txt color={INK} testID="card-text-see">
              {card.see}
            </Txt>
          </View>
        ) : null}
        {card.words?.length ? (
          <View style={{ gap: 6 }} testID="card-text-words">
            <Txt variant="label" color={c.dark}>
              {t('card.words')}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {card.words.map((w, i) => (
                <View key={i} style={{ backgroundColor: c.soft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Txt variant="small" color={INK} bold>
                    {w}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        {card.mistake || card.say ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {(
              [
                [card.mistake, WATCH, t('card.watchOut'), 'card-text-mistake'],
                [card.say, SAY, t('card.trySaying'), 'card-text-say'],
              ] as const
            ).map(([text, col, head, id]) =>
              text ? (
                <View key={id} testID={id} style={{ flexGrow: 1, flexBasis: 220, backgroundColor: col.soft, borderRadius: radius.sm, borderLeftWidth: 4, borderColor: col.dark, padding: 10, gap: 4 }}>
                  <Txt variant="label" color={col.dark}>
                    {head}
                  </Txt>
                  <Txt variant="small" color={INK}>
                    {text}
                  </Txt>
                </View>
              ) : null,
            )}
          </View>
        ) : null}
        {card.ask ? (
          <View style={{ backgroundColor: ASK.soft, borderRadius: radius.sm, borderWidth: 2, borderColor: ASK.dark, padding: 12, gap: 6 }} testID="card-text-ask">
            <Txt variant="label" color={ASK.dark}>
              {card.kind === 'step' ? t('learn.together') : t('item.check')}
            </Txt>
            <Txt color={INK} bold>
              {card.ask.question}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {card.ask.options.map((o, i) => (
                <View key={i} style={{ backgroundColor: '#FFFFFF', borderRadius: radius.pill, borderWidth: 1, borderColor: ASK.dark, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Txt variant="small" color={INK}>
                    {o}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
