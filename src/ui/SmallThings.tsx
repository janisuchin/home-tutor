/** Round 46 (D-268): the choking line for the adult, in the family's language, where a young child is given small things. */
import React from 'react';
import type { SmallThings } from '../core/content-types';
import { useT } from '../i18n';
import { Txt } from './kit';

export function SmallThingsNote({ kind }: { kind?: SmallThings }) {
  const t = useT();
  if (!kind) return null;
  return (
    <>
      {kind !== 'food' ? (
        <Txt variant="small" testID="small-things">
          ⚠️ {t('safety.smallThings')}
        </Txt>
      ) : null}
      {kind !== 'things' ? (
        <Txt variant="small" testID="small-food">
          ⚠️ {t('safety.smallFood')}
        </Txt>
      ) : null}
    </>
  );
}
