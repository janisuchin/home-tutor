/** Skill trees with visible progression (brief section 26). */
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Card, Grid, ProgressBar, Row, Screen, Txt } from '../../../ui/kit';
import { areaColors, colors, space, useTheme } from '../../../ui/theme';
import { useT } from '../../../i18n';
import { useTreeNames } from '../../../i18n/trees';
import { useCatalog, useChild, useChildEvents, useProgress } from '../../../data/hooks';
import { nodeKey, nodeLevels } from '../../../core/engine/node-levels';
import { usePhotoData } from '../../../data/photos';
import { photosFor } from '../../../core/photos';
import { Photo } from '../../../ui/Photo';

export default function Skills() {
  const t = useT();
  const th = useTheme();
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const child = useChild(childId)!;
  const catalog = useCatalog();
  const progress = useProgress(child);
  const photoData = usePhotoData();
  const events = useChildEvents(childId);
  // Round 16 (D-138): tree and node names in the UI language.
  const names = useTreeNames();
  const levels = useMemo(() => (catalog && progress ? nodeLevels(events, catalog, childId, Date.now(), progress.subjectLevels) : undefined), [events, catalog, progress, childId]);
  if (!catalog || !progress) return <Screen title={t('common.loading')}>{null}</Screen>;
  const trees = catalog.skillTrees
    .filter((tr) => !child.areasOff.includes(tr.area))
    .map((tr) => ({ tr, done: progress.skillNodesDone.get(tr.id) ?? new Set<string>() }))
    .sort((a, b) => b.done.size - a.done.size);
  return (
    <Screen title={t('skills.title')} back={`/learn/${childId}`} testID="skills-screen">
      <Txt>{t('skills.intro')}</Txt>
      <Grid columns={th.layout === 'phone' ? 1 : 2}>
        {trees.map(({ tr, done }) => (
          <Card key={tr.id} tint={done.size ? areaColors[tr.area]?.bg : undefined} testID={`tree-${tr.id}`}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt variant="h3">
                {tr.emoji} {names.tree(tr)}
              </Txt>
              <Txt variant="small">
                {done.size}/{tr.nodes.length}
              </Txt>
            </Row>
            {photoData ? photosFor(photoData.index, [tr.id]).map((p) => <Photo key={p.id} photo={p} thumb maxHeight={180} />) : null}
            <ProgressBar value={done.size / tr.nodes.length} label={names.tree(tr)} color={areaColors[tr.area]?.fg} />
            <View style={{ gap: 2, marginTop: space.xs }}>
              {tr.nodes.map((n, i) => {
                const reached = done.has(n.id);
                const nl = levels?.get(nodeKey(tr.id, n.id));
                return (
                  <View key={n.id}>
                    <Row>
                      <Txt>{nl?.state === 'mastered' ? '🌟' : reached ? '✅' : '⚪'}</Txt>
                      <Txt bold={reached} style={{ flex: 1 }} color={reached ? colors.text : colors.muted}>
                        {names.node(tr.id, n)}
                      </Txt>
                      {nl && nl.state !== 'new' ? (
                        <Txt variant="small" testID={`node-${tr.id}-${n.id}`}>
                          {t(`skills.state.${nl.state}`)} · {t('skills.nodeLevel', { n: nl.level })}
                        </Txt>
                      ) : null}
                    </Row>
                    {nl?.review ? <Txt variant="small" color={colors.muted}>🔁 {t('skills.review')}</Txt> : null}
                    {i < tr.nodes.length - 1 ? (
                      <Txt variant="small" style={{ marginLeft: 6 }}>
                        ↓
                      </Txt>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </Card>
        ))}
      </Grid>
    </Screen>
  );
}
