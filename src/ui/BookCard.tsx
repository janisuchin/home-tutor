/**
 * An original illustrated book card (no publisher cover images: they are copyrighted).
 * Round 19 (D-151): in Hindi or Gujarati why the book is suggested, its note for adults and its genre
 * pill come from the language's books chunk (src/i18n/books.ts); the title and author stay as
 * published. English until the chunk has loaded.
 */
import React from 'react';
import { View } from 'react-native';
import { Pill, Row, Txt } from './kit';
import { colors, radius, space } from './theme';
import { getLanguage, useT } from '../i18n';
import { bookText, genreLabel, useBookChunk } from '../i18n/books';
import { bookCardLook } from '../core/engine/books';
import type { Book } from '../core/content-types';

export function BookCard({ book: en, children, testID }: { book: Book; children?: React.ReactNode; testID?: string }) {
  const t = useT();
  const chunk = useBookChunk(getLanguage());
  const book = bookText(en, chunk);
  const look = bookCardLook(en);
  return (
    <View testID={testID} style={{ flexDirection: 'row', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.md }}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: 64, height: 88, borderRadius: 6, backgroundColor: `hsl(${look.hue}, 70%, 86%)`, borderLeftWidth: 8, borderLeftColor: `hsl(${look.hue}, 55%, 40%)`, alignItems: 'center', justifyContent: 'center' }}
      >
        <Txt style={{ fontSize: 30, lineHeight: 36 }}>{look.emoji}</Txt>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Txt variant="h3">{book.title}</Txt>
        <Txt variant="small">
          {book.author}{book.ancient ? '' : ` · ${book.year}`}
        </Txt>
        <Txt>{book.why}</Txt>
        <Row wrap>
          <Pill text={t(book.type === 'fiction' ? 'books.fiction' : 'books.nonFiction')} />
          <Pill text={genreLabel(book.genre, chunk)} />
          {(book.languages ?? []).filter((l) => l !== 'en').map((l) => (
            <Pill key={l} text={t(`books.lang.${l === 'hi' || l === 'gu' ? l : 'other'}`)} bg={colors.tealSoft} />
          ))}
        </Row>
        {book.contentNotes ? <Txt variant="small">⚠️ {t('books.contentNote', { note: book.contentNotes })}</Txt> : null}
        {children}
      </View>
    </View>
  );
}
