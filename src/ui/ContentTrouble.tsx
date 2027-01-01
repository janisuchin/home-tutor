/** Round 48 (D-273): the line and the Try again button shown over any screen while a content download waits for its next try.
 * It stands in the root layout, so it uses plain parts: ui/kit would put 10 KB into the first download. */
import React, { useSyncExternalStore } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, useTheme } from './theme';
import { useT } from '../i18n';
import { onTrouble, troubleCount, tryAgainNow } from '../core/keep-trying';

export function ContentTrouble() {
  const t = useT();
  const th = useTheme();
  const n = useSyncExternalStore(onTrouble, troubleCount, troubleCount);
  if (!n) return null;
  return (
    <View
      testID="content-trouble"
      accessibilityLiveRegion="polite"
      {...({ dataSet: { noprint: '1' } } as object)}
      style={{ backgroundColor: colors.amberSoft, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12 }}
    >
      <Text style={{ flexShrink: 1, color: colors.text, fontSize: th.fs(17), lineHeight: th.fs(25) }}>📶 {t('content.trouble')}</Text>
      <Pressable
        testID="content-try-again"
        onPress={tryAgainNow}
        accessibilityRole="button"
        accessibilityLabel={t('content.tryAgain')}
        style={{ minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 14, backgroundColor: colors.teal }}
      >
        <Text style={{ color: colors.onTeal, fontSize: th.fs(15), fontWeight: '700' }}>{t('content.tryAgain')}</Text>
      </Pressable>
    </View>
  );
}
