/**
 * Where shall we start? (round 5, D-073) A short adaptive starting check per subject, done with an
 * adult, at set-up or any time. It finds the first step not yet secure, whatever the learner's age.
 */
import React, { useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Notice, Row, Screen, SpeakButton, Txt } from '../../../../ui/kit';
import { colors } from '../../../../ui/theme';
import { useT } from '../../../../i18n';
import { useChild } from '../../../../data/hooks';
import { useAppState } from '../../../../data/store';
import { useLadders } from '../../../../data/ladder-hooks';
import { recordStart } from '../../../../data/ladder-actions';
import { CORE_SUBJECTS, type CoreSubject, type Ladder } from '../../../../core/content-types';
import { SUBJECT_EMOJI } from '../../../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../../../core/model';
import { ALL_SECURE } from '../../../../core/engine/ladder';
import { answerProbe, nextProbe, placementResult, startPlacement, maxQuestions, type PlacementState } from '../../../../core/engine/placement';
import { learnerCountries, localise } from '../../../../core/places';
import { useStepTeach } from '../../../../i18n/steps';

export default function StartScreen() {
  const t = useT();
  const { childId, subject: raw } = useLocalSearchParams<{ childId: string; subject: string }>();
  const subject = (CORE_SUBJECTS as readonly string[]).includes(raw) ? (raw as CoreSubject) : 'mathematics';
  const child = useChild(childId)!;
  const ladders = useLadders(child);
  const ladder = ladders?.find((l) => l.subject === subject);
  return (
    <Screen title={`🧭 ${t('start.title')}`} back={`/learn/${childId}/subject/${subject}`} testID="start-screen">
      <Choice
        testID="start-pick"
        value={subject}
        onChange={(s) => router.replace(`/learn/${childId}/start/${s}`)}
        options={CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))}
      />
      {ladder ? <Check key={subject} ladder={ladder} childId={child.id} band={ageBandFor(ageFromBirth(child.birth))} name={child.name} /> : <Txt>{t('common.loading')}</Txt>}
    </Screen>
  );
}

function Check({ ladder, childId, band, name }: { ladder: Ladder; childId: string; band: ReturnType<typeof ageBandFor>; name: string }) {
  const t = useT();
  const family = useAppState((s) => s.family);
  const child = useChild(childId)!;
  const [st, setSt] = useState<PlacementState>(() => startPlacement(ladder.steps, band));
  const [result, setResult] = useState<string>();
  const [begun, setBegun] = useState(false);
  // Round 17 (D-141): the step's idea in the UI language.
  const teach = useStepTeach(ladder.subject);
  const probeId = result ? undefined : nextProbe(st);
  const step = ladder.steps.find((s) => s.id === probeId);
  const probe = useMemo(
    () => (step ? localise(step.probe, learnerCountries(child.country, family?.country, family?.heritageCountry).home) : undefined),
    [step, child.country, family?.country, family?.heritageCountry],
  );

  const finish = (start: string) => {
    recordStart(childId, ladder.subject, start);
    setResult(start);
  };
  const answer = (ok: boolean) => {
    const next = answerProbe(st, probeId!, ok);
    setSt(next);
    if (!nextProbe(next)) finish(placementResult(next));
  };

  if (result) {
    const s = ladder.steps.find((x) => x.id === result);
    return (
      <Card tint={colors.greenSoft} testID="start-result">
        <Txt variant="h2">{s ? t('start.result', { step: s.title }) : t('start.allSecure')}</Txt>
        {s ? <Txt>{teach(s).idea}</Txt> : null}
        <Row wrap>
          {s ? <Button testID="start-open" icon="💡" label={t('start.openLesson')} onPress={() => router.push(`/learn/${childId}/item/${s.lessons[0]}`)} /> : null}
          <Button variant="soft" icon="🪜" testID="start-ladder" label={t('ladder.open')} onPress={() => router.push(`/learn/${childId}/ladder/${ladder.subject}`)} />
        </Row>
      </Card>
    );
  }
  if (!begun)
    return (
      <Card testID="start-intro">
        <Txt variant="h3">{t('start.intro', { name, subject: t(`subject.${ladder.subject}`) })}</Txt>
        <Txt variant="small">{t('start.howItWorks', { n: maxQuestions(ladder.steps.length) })}</Txt>
        <Row wrap>
          <Button testID="start-go" icon="▶️" label={t('start.go')} onPress={() => setBegun(true)} />
          <Button variant="ghost" icon="⏮️" testID="start-skip" label={t('start.skip')} onPress={() => finish(ladder.steps[0].id)} />
        </Row>
      </Card>
    );
  if (!probe || !step) return null;
  return (
    <Card testID="start-probe">
      <Txt variant="small">{t('start.question', { n: st.answers.length + 1 })}</Txt>
      {probe.observe ? <Notice icon="👀" text={t('start.observe')} /> : null}
      <Row>
        <Txt variant="h3" style={{ flex: 1 }}>
          {probe.question}
        </Txt>
        <SpeakButton text={probe.question} />
      </Row>
      {probe.options.map((o, i) => (
        <Button key={i} testID={`probe-${i}`} variant="ghost" label={o} onPress={() => answer(i === probe.answer)} />
      ))}
      {!probe.observe ? <Button small variant="ghost" icon="🤷" testID="probe-notyet" label={t('start.notYet')} onPress={() => answer(false)} /> : null}
      <Button small variant="ghost" testID="start-stop" label={t('start.stop')} onPress={() => finish(placementResult(st))} />
      {st.answers.length ? <Txt variant="small">{t('start.soFar', { step: (ladder.steps.find((x) => x.id === placementResult(st)) ?? { title: t('start.allSecure') }).title })}</Txt> : null}
    </Card>
  );
}
