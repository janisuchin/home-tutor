/**
 * Core subjects as first-class tiles and progress bars (round 4, D-060): Mathematics, Science,
 * Reading, Writing, History and Geography, on the child home and in the parent and tutor views.
 */
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Grid, ProgressBar, Row, Tile, Txt } from './kit';
import { colors, useTheme } from './theme';
import { useT } from '../i18n';
import type { Catalog } from '../core/catalog';
import type { Child, Family } from '../core/model';
import { ageBandFor, ageFromBirth } from '../core/model';
import { isVisible } from '../core/engine/gating';
import { SUBJECT_EMOJI, subjectProgress } from '../core/subjects';

const TINT_KEY = { mathematics: 'skySoft', science: 'greenSoft', reading: 'purpleSoft', writing: 'pinkSoft', history: 'amberSoft', geography: 'tealSoft' } as const;
/** Read at render time, so the tint follows the live look (chalkboard, high contrast...). */
export function subjectTint(subject: string): string | undefined {
  const k = TINT_KEY[subject as keyof typeof TINT_KEY];
  return k ? colors[k] : undefined;
}

export function useSubjectProgress(child: Child | undefined, family: Family | undefined, catalog: Catalog | undefined, completed: { has(id: string): boolean } | undefined) {
  return useMemo(() => {
    if (!child || !catalog || !completed) return [];
    const band = ageBandFor(ageFromBirth(child.birth));
    return subjectProgress(catalog.items, band, completed, (i) => isVisible(i, child, family));
  }, [child, family, catalog, completed]);
}

/** Six big subject tiles for the child home. */
export function SubjectTiles({ child, family, catalog, completed }: { child: Child; family?: Family; catalog: Catalog; completed: { has(id: string): boolean } }) {
  const t = useT();
  const th = useTheme();
  const rows = useSubjectProgress(child, family, catalog, completed);
  const picture = th.look === 'picture';
  return (
    <Grid columns={th.layout === 'phone' ? (picture ? 2 : 3) : 6}>
      {rows.map((r) => (
        <Tile
          key={r.subject}
          testID={`subject-${r.subject}`}
          emoji={SUBJECT_EMOJI[r.subject]}
          title={t(`subject.${r.subject}`)}
          subtitle={picture ? undefined : t('explore.done', { a: r.doneInBand, b: r.inBand })}
          tint={subjectTint(r.subject)}
          onPress={() => router.push(`/learn/${child.id}/subject/${r.subject}`)}
        />
      ))}
    </Grid>
  );
}

/** Compact progress bars per subject for parents and tutors. */
export function SubjectBars({ child, family, catalog, completed }: { child: Child; family?: Family; catalog: Catalog; completed: { has(id: string): boolean } }) {
  const t = useT();
  const rows = useSubjectProgress(child, family, catalog, completed);
  return (
    <View style={{ gap: 6 }} testID="subject-bars">
      {rows.map((r) => (
        <View key={r.subject} style={{ gap: 2 }}>
          <Row>
            <Txt variant="small" style={{ flex: 1 }}>
              {SUBJECT_EMOJI[r.subject]} {t(`subject.${r.subject}`)}
            </Txt>
            <Txt variant="small" color={colors.muted}>
              {t('explore.done', { a: r.doneInBand, b: r.inBand })}
            </Txt>
          </Row>
          <ProgressBar value={r.inBand ? r.doneInBand / r.inBand : 0} label={t(`subject.${r.subject}`)} />
        </View>
      ))}
    </View>
  );
}
