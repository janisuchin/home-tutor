/**
 * One core subject (round 4, D-060): progress, this band's milestones (what you will learn), the
 * games in this subject and every activity, best first for this child.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Grid, Pill, ProgressBar, Row, SafetyBadge, Screen, Section, Tile, Txt } from '../../../../ui/kit';
import { colors, useTheme } from '../../../../ui/theme';
import { useT } from '../../../../i18n';
import { useCatalog, useChild, useChildEvents, useProgress } from '../../../../data/hooks';
import { useAppState } from '../../../../data/store';
import { recommend } from '../../../../core/engine/recommend';
import { reasonText } from '../../../../ui/reasons';
import { CORE_SUBJECTS, type CoreSubject, type CurriculumSpine } from '../../../../core/content-types';
import { coreSubjectOf, SUBJECT_EMOJI } from '../../../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../../../core/model';
import { loadSpine } from '../../../../content/loader';
import { keepTrying } from '../../../../core/keep-trying';
import { subjectTint } from '../../../../ui/Subjects';
import { useItemText } from '../../../../i18n/items';
import { useLadderStatus } from '../../../../data/ladder-hooks';
import { LadderActions } from '../../../../ui/LadderView';
import { startFromBeginning } from '../../../../data/ladder-actions';
import { loadLadders } from '../../../../content/loader';
import { isCourseSubject } from '../../../../core/course';

export default function SubjectScreen() {
  const t = useT();
  const tx = useItemText();
  const th = useTheme();
  const { childId, subject: raw } = useLocalSearchParams<{ childId: string; subject: string }>();
  const subject = (CORE_SUBJECTS as readonly string[]).includes(raw) ? (raw as CoreSubject) : 'mathematics';
  const child = useChild(childId)!;
  const family = useAppState((s) => s.family);
  const catalog = useCatalog();
  const events = useChildEvents(childId);
  const progress = useProgress(child);
  const [spine, setSpine] = useState<CurriculumSpine>();
  const [show, setShow] = useState<'all' | 'games'>('all');
  useEffect(() => {
    return keepTrying(loadSpine, setSpine);
  }, []);
  const band = ageBandFor(ageFromBirth(child.birth));
  const recs = useMemo(
    () => (catalog ? recommend(child, family, catalog, events, { areas: ['core-academics'] }).filter((r) => coreSubjectOf(r.item) === subject) : []),
    [catalog, child, family, events, subject],
  );
  const shown = show === 'games' ? recs.filter((r) => r.item.game) : recs;
  const milestones = (spine?.milestones ?? []).filter((m) => m.subject === subject && m.band === band);
  const doneMilestones = new Set(recs.filter((r) => progress?.completed.has(r.item.id)).map((r) => r.item.milestone));
  const inBand = recs.filter((r) => r.item.ageBands.includes(band));
  const done = inBand.filter((r) => progress?.completed.has(r.item.id)).length;
  const title = `${SUBJECT_EMOJI[subject]} ${t(`subject.${subject}`)}`;
  const { status } = useLadderStatus(child, subject);
  const nextStep = status?.next;

  return (
    <Screen title={title} back={`/learn/${childId}`} testID="subject-screen">
      <Choice
        testID="subject-pick"
        value={subject}
        onChange={(s) => router.replace(`/learn/${childId}/subject/${s}`)}
        options={CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))}
      />
      {isCourseSubject(subject) ? (
        <Card tint={colors.skySoft} testID="course-card">
          <Txt variant="label">📖 {t('course.bookTitle', { subject: t(`subject.${subject}`) })}</Txt>
          <Txt variant="h3">{t('course.cardTitle', { band })}</Txt>
          <Txt variant="small">{t('course.cardBody')}</Txt>
          <Row wrap>
            <Button small icon="📖" testID="course-open" label={t('course.open')} onPress={() => router.push(`/learn/${childId}/book/${subject}`)} />
          </Row>
        </Card>
      ) : null}
      <Card tint={colors.primarySoft} testID="ladder-card">
        <Txt variant="label">🪜 {t('ladder.now')}</Txt>
        {nextStep ? (
          <Txt variant="h3" testID="ladder-next">
            {nextStep.title}
          </Txt>
        ) : (
          <Txt>{status ? t('ladder.allDone') : t('common.loading')}</Txt>
        )}
        {status && !status.placed && status.assumed.size ? <Txt variant="small">{t('start.suggest')}</Txt> : null}
        <Row wrap>
          {nextStep ? <Button small icon="💡" testID="ladder-learn" label={t('start.openLesson')} onPress={() => router.push(`/learn/${childId}/item/${nextStep.lessons[0]}`)} /> : null}
        </Row>
        <LadderActions
          onLadder={() => router.push(`/learn/${childId}/ladder/${subject}`)}
          onStart={() => router.push(`/learn/${childId}/start/${subject}`)}
          onBeginning={() => void loadLadders().then((ls) => { const l = ls.find((x) => x.subject === subject); if (l) void startFromBeginning(t, childId, l); })}
        />
      </Card>
      <Card tint={subjectTint(subject)}>
        <Txt variant="h3">{t('subject.progress', { a: done, b: inBand.length })}</Txt>
        <ProgressBar value={inBand.length ? done / inBand.length : 0} label={title} />
      </Card>

      {milestones.length ? (
        <Section title={`🧭 ${t('subject.milestones')}`} testID="milestones">
          <View style={{ gap: 4 }}>
            {milestones.map((m) => (
              <Row key={m.id}>
                <Txt>{doneMilestones.has(m.id) ? '✅' : '⚪'}</Txt>
                <Txt style={{ flex: 1 }} color={doneMilestones.has(m.id) ? colors.text : colors.muted}>
                  {m.title}
                </Txt>
              </Row>
            ))}
          </View>
        </Section>
      ) : null}

      <Section title={`🎯 ${t('subject.activities')}`}>
        <Choice
          testID="subject-show"
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: t('subject.all') },
            { value: 'games', label: t('subject.games'), icon: '🎮' },
          ]}
        />
        <Grid columns={th.layout === 'phone' ? (th.look === 'picture' ? 2 : 1) : th.layout === 'tablet' ? 2 : 3}>
          {shown.map((r) => (
            <Tile
              key={r.item.id}
              testID={`item-${r.item.id}`}
              emoji={r.item.emoji}
              title={tx(r.item).title}
              subtitle={th.look === 'picture' ? undefined : reasonText(t, r, 1)}
              tint={progress?.completed.has(r.item.id) ? colors.greenSoft : subjectTint(subject)}
              onPress={() => router.push(`/learn/${childId}/item/${r.item.id}`)}
              badge={
                <Row wrap style={{ justifyContent: 'center' }}>
                  {r.item.game ? <Pill text={`🎮 ${t('subject.game')}`} /> : null}
                  {r.item.rating && r.item.rating !== 'green' ? <SafetyBadge rating={r.item.rating} /> : null}
                </Row>
              }
            />
          ))}
        </Grid>
        {!shown.length ? <Txt>{t('area.empty')}</Txt> : null}
      </Section>
    </Screen>
  );
}
