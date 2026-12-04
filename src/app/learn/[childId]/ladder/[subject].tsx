/** The ladder of one subject for the child (round 5, D-072): done, learning now, ready and later. */
import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Choice, Screen, Txt } from '../../../../ui/kit';
import { useT } from '../../../../i18n';
import { useChild } from '../../../../data/hooks';
import { useLadders, useLadderStatus } from '../../../../data/ladder-hooks';
import { CORE_SUBJECTS, type CoreSubject } from '../../../../core/content-types';
import { SUBJECT_EMOJI } from '../../../../core/subjects';
import { LadderActions, LadderView } from '../../../../ui/LadderView';
import { startFromBeginning } from '../../../../data/ladder-actions';

export default function LadderScreen() {
  const t = useT();
  const { childId, subject: raw } = useLocalSearchParams<{ childId: string; subject: string }>();
  const subject = (CORE_SUBJECTS as readonly string[]).includes(raw) ? (raw as CoreSubject) : 'mathematics';
  const child = useChild(childId)!;
  const ladders = useLadders(child);
  const { status } = useLadderStatus(child, subject);
  const ladder = ladders?.find((l) => l.subject === subject);
  return (
    <Screen title={`🪜 ${t(`subject.${subject}`)}`} back={`/learn/${childId}/subject/${subject}`} testID="ladder-screen">
      <Choice
        testID="ladder-pick"
        value={subject}
        onChange={(s) => router.replace(`/learn/${childId}/ladder/${s}`)}
        options={CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))}
      />
      <LadderActions
        onStart={() => router.push(`/learn/${childId}/start/${subject}`)}
        onBeginning={() => ladder && void startFromBeginning(t, childId, ladder)}
      />
      {ladder && status ? (
        <LadderView ladder={ladder} status={status} onOpen={(s) => router.push(`/learn/${childId}/item/${s.lessons[0]}`)} />
      ) : (
        <Txt>{t('common.loading')}</Txt>
      )}
    </Screen>
  );
}
