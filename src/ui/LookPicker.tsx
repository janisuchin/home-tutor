/**
 * Theme picker (D-065): a child picks from the looks allowed for their age (their stage's look and,
 * from 8, Chalkboard and Checked notebook); a parent may also pick an earlier look and lock it.
 */
import React from 'react';
import { View } from 'react-native';
import { Chip, Choice, Notice, Row, Txt } from './kit';
import { useT } from '../i18n';
import { ageFromBirth, type Child, type ThemeId } from '../core/model';
import { SCHOOL_LOOK_AGE, childThemes, parentThemes, themeForChild } from './looks';

const ICON: Record<ThemeId, string> = { playful: '🎈', bright: '🌈', classroom: '🏫', study: '📘', 'young-adult': '◻️', chalkboard: '🟩', notebook: '📓' };

export function LookPicker({ child, mode, onChange }: { child: Child; mode: 'child' | 'parent'; onChange: (c: Child) => void }) {
  const t = useT();
  const age = ageFromBirth(child.birth);
  const cur = themeForChild(child);
  if (mode === 'child' && child.themeLocked) return <Notice icon="🔒" text={t('look.locked')} />;
  const options = (mode === 'parent' ? parentThemes(age, cur.stage) : childThemes(age, cur.stage)).map((id) => ({ value: id, label: t(`look.${id}`), icon: ICON[id] }));
  return (
    <View style={{ gap: 8 }} testID={`look-picker-${mode}`}>
      <Txt variant="small">{mode === 'parent' ? t('look.parentHint') : t('look.pick')}</Txt>
      {mode === 'parent' ? <Txt variant="small">{t('look.schoolHint')}</Txt> : null}
      <Choice testID="look-choice" value={cur.id} onChange={(id) => onChange({ ...child, theme: id })} options={options} />
      {mode === 'parent' || age >= SCHOOL_LOOK_AGE ? (
        <Row>
          <Chip testID="look-sprout" icon="🌱" label={t('look.sprout')} selected={cur.sprout} onPress={() => onChange({ ...child, sprout: !cur.sprout })} />
        </Row>
      ) : null}
      {mode === 'parent' ? (
        <Row>
          <Chip testID="look-lock" icon="🔒" label={t('look.lock')} selected={!!child.themeLocked} onPress={() => onChange({ ...child, themeLocked: !child.themeLocked, theme: child.theme ?? cur.id })} />
        </Row>
      ) : null}
    </View>
  );
}
