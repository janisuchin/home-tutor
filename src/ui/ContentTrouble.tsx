/** Round 48 (D-273): the line and the Try again button shown over any screen while a content download waits for its next try. */
import React, { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Button, Txt } from './kit';
import { colors } from './theme';
import { useT } from '../i18n';
import { onTrouble, troubleCount, tryAgainNow } from '../core/keep-trying';

export function ContentTrouble() {
  const t = useT();
  const n = useSyncExternalStore(onTrouble, troubleCount, troubleCount);
  if (!n) return null;
  return (
    <View
      testID="content-trouble"
      accessibilityLiveRegion="polite"
      {...({ dataSet: { noprint: '1' } } as object)}
      style={{ backgroundColor: colors.amberSoft, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12 }}
    >
      <Txt style={{ flexShrink: 1 }}>📶 {t('content.trouble')}</Txt>
      <Button small variant="secondary" testID="content-try-again" label={t('content.tryAgain')} onPress={tryAgainNow} />
    </View>
  );
}
