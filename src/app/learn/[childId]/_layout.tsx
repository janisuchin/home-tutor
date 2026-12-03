/**
 * Child area: sets the age-adaptive look, tracks time on screen and shows a gentle
 * "time for off-screen" page when the parent's daily limit is reached.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import { Slot, router, useLocalSearchParams, usePathname } from 'expo-router';
import { AgeLookContext, ChildLookContext } from '../../../ui/theme';
import { reachedStage, themeForChild } from '../../../ui/looks';
import { LOOK_STAGES } from '../../../core/model';
import { useChild, useProgress } from '../../../data/hooks';
import { useAppState, trackUsage, saveChild } from '../../../data/store';
import { ageFromBirth, ageLookFor } from '../../../core/model';
import { minutesLeft } from '../../../core/screen-time';
import { Button, Card, Screen, Txt } from '../../../ui/kit';
import { Mascot } from '../../../ui/Mascot';
import { useT } from '../../../i18n';
import { setSpeechLanguage } from '../../../ui/kit';

const TICK = 30;

export default function ChildLayout() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const child = useChild(childId);
  const usage = useAppState((s) => (childId ? s.usage[childId] : undefined));
  const t = useT();
  const progress = useProgress(child);
  const [grew, setGrew] = useState<number>();

  // The look only moves forward (D-065): age or level can raise the stage; nothing lowers it.
  const maxCore = useMemo(() => {
    let m = 0;
    for (const [s, l] of progress?.subjectLevels ?? [])
      if (['mathematics', 'science', 'reading', 'writing', 'history', 'geography', 'biology', 'physics', 'chemistry'].includes(s)) m = Math.max(m, l);
    return m;
  }, [progress]);
  // Checked on the child's home screen only, so a level-up never swaps the look in the middle of a lesson.
  const onHome = usePathname() === `/learn/${childId}`;
  useEffect(() => {
    if (!child || childId?.startsWith('viewas-') || !onHome) return;
    const stage = reachedStage(child.lookReached, ageFromBirth(child.birth), maxCore);
    if (child.lookReached === undefined) saveChild({ ...child, lookReached: stage });
    else if (stage > child.lookReached) {
      saveChild({ ...child, lookReached: stage });
      setGrew(stage);
    }
  }, [child?.lookReached, child?.birth, maxCore, onHome]);

  useEffect(() => {
    if (!childId) return;
    const id = setInterval(() => {
      if (RNAppState.currentState === 'active' && (typeof document === 'undefined' || document.visibilityState === 'visible'))
        trackUsage(childId, TICK);
    }, TICK * 1000);
    return () => clearInterval(id);
  }, [childId]);

  useEffect(() => {
    if (child) setSpeechLanguage(child.primaryLanguage);
  }, [child?.primaryLanguage]);

  if (!child) {
    return (
      <Screen title={t('child.notFound')}>
        <Button label={t('common.home')} onPress={() => router.replace('/')} />
      </Screen>
    );
  }
  const look = ageLookFor(ageFromBirth(child.birth));
  const theme = themeForChild(child);
  const lookCtx = { id: theme.id, sprout: theme.sprout };
  const left = minutesLeft(child.dailyMinutes, usage);
  if (left <= 0) {
    return (
      <AgeLookContext.Provider value={look}>
        <ChildLookContext.Provider value={lookCtx}>
        <Screen title={t('rest.title')} testID="rest">
          <Mascot size={140} mood="sleep" color={child.color} />
          <Txt variant="h2">{t('rest.body', { name: child.name })}</Txt>
          <Card>
            <Txt>🌳 {t('rest.idea1')}</Txt>
            <Txt>📚 {t('rest.idea2')}</Txt>
            <Txt>🧹 {t('rest.idea3')}</Txt>
            <Txt>🎨 {t('rest.idea4')}</Txt>
          </Card>
          <Button variant="ghost" label={t('rest.parent')} onPress={() => router.push(`/parent/child/${child.id}`)} />
          <Button variant="ghost" label={t('common.home')} onPress={() => router.replace('/')} />
        </Screen>
        </ChildLookContext.Provider>
      </AgeLookContext.Provider>
    );
  }
  return (
    <AgeLookContext.Provider value={look}>
      <ChildLookContext.Provider value={lookCtx}>
        {grew !== undefined ? <GrewUp stage={grew} name={child.name} onClose={() => setGrew(undefined)} /> : null}
        <Slot />
      </ChildLookContext.Provider>
    </AgeLookContext.Provider>
  );
}

/** A small celebration when the look moves up a stage (birthday or level-up). */
function GrewUp({ stage, name, onClose }: { stage: number; name: string; onClose: () => void }) {
  const t = useT();
  return (
    <Card tint="#FEF3C7" testID="grew-up">
      <Txt variant="h3" color="#1E1B18">
        🎉 {t('look.grew', { name })}
      </Txt>
      <Txt color="#1E1B18">{t('look.grewBody', { look: t(`look.${LOOK_STAGES[Math.min(stage, 4)]}`) })}</Txt>
      <Button small label={t('look.great')} onPress={onClose} />
    </Card>
  );
}
