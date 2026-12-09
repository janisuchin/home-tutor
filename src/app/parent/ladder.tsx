/**
 * The ladder for the parent and the tutor (round 5, D-072): where the learner is, and for every step
 * the idea, how to teach it, what to say, common mistakes and words to know. ?child=&subject=, and
 * &link= for a tutor's view of a tutored child.
 */
import React, { useEffect, useMemo } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Choice, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { useT } from '../../i18n';
import { useChild, useChildEvents } from '../../data/hooks';
import { useCatalogLadders, useLadders } from '../../data/ladder-hooks';
import { loadTutoring, useTutoring } from '../../data/tutoring';
import { CORE_SUBJECTS, type CoreSubject } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { ladderStatus } from '../../core/engine/ladder';
import { LadderActions, LadderView } from '../../ui/LadderView';
import { startFromBeginning } from '../../data/ladder-actions';

export default function ParentLadderScreen() {
  const t = useT();
  const { link } = useLocalSearchParams<{ link?: string }>();
  return (
    <ParentGate title={t('ladder.adultTitle')} optional={!!link}>
      <AdultLadder />
    </ParentGate>
  );
}

function AdultLadder() {
  const t = useT();
  const { child: childId, subject: raw, link } = useLocalSearchParams<{ child: string; subject?: string; link?: string }>();
  const subject = (CORE_SUBJECTS as readonly string[]).includes(raw ?? '') ? (raw as CoreSubject) : 'mathematics';
  useEffect(() => {
    if (link) void loadTutoring();
  }, [link]);
  const own = useChild(childId);
  const ownEvents = useChildEvents(childId);
  const tutored = useTutoring((s) => (link ? s.families[link] : undefined));
  const child = link ? tutored?.children[childId] : own;
  const events = useMemo(() => (link ? (tutored?.events ?? []).filter((e) => e.childId === childId) : ownEvents), [link, tutored, ownEvents, childId]);
  // Round 12 (D-122): step titles in the UI language.
  const catalogLadders = useCatalogLadders();
  const ladders = useLadders(child);
  const ladder = ladders?.find((l) => l.subject === subject);
  const meta = catalogLadders?.find((l) => l.subject === subject);
  const status = useMemo(() => (child && meta ? ladderStatus(meta, events, ageBandFor(ageFromBirth(child.birth))) : undefined), [child, meta, events]);
  const q = (s: string) => `/parent/ladder?child=${childId}&subject=${s}${link ? `&link=${link}` : ''}`;
  return (
    <Screen title={`🪜 ${child ? `${child.avatar} ${child.name}: ` : ''}${t(`subject.${subject}`)}`} testID="adult-ladder">
      <Txt variant="small">{t('ladder.adultIntro')}</Txt>
      <Choice testID="adult-ladder-pick" value={subject} onChange={(s) => router.replace(q(s))} options={CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))} />
      {!link && child && ladder ? (
        <LadderActions onStart={() => router.push(`/learn/${child.id}/start/${subject}`)} onBeginning={() => void startFromBeginning(t, child.id, ladder)} />
      ) : null}
      <Button small variant="soft" icon="🖨️" testID="ladder-report-open" label={t('ladderReport.open')} onPress={() => router.push(`/parent/ladder-report?child=${childId}&subject=${subject}${link ? `&link=${link}` : ''}`)} />
      {ladder && status ? <LadderView ladder={ladder} status={status} adult /> : <Txt>{t('common.loading')}</Txt>}
    </Screen>
  );
}
