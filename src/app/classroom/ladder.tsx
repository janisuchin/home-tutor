/**
 * Round 7 (D-096): class ladder overview for a classroom group. For one subject, every ladder step
 * with how many learners of the group are secure on it, assumed from age, or have it as their next
 * step. Counts only: no names, so it can be shown on a projector. ?group=&subject=
 */
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { useAppState } from '../../data/store';
import { useChildren } from '../../data/hooks';
import { useCatalogLadders } from '../../data/ladder-hooks';
import { CORE_SUBJECTS, type CoreSubject } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { classLadder } from '../../core/engine/class-ladder';

export default function ClassLadderScreen() {
  const t = useT();
  return (
    <ParentGate title={t('classLadder.title')}>
      <Overview />
    </ParentGate>
  );
}

function Overview() {
  const t = useT();
  const { group: groupId, subject: raw } = useLocalSearchParams<{ group: string; subject?: string }>();
  const subject = ((CORE_SUBJECTS as readonly string[]).includes(raw ?? '') ? raw : 'mathematics') as CoreSubject;
  const group = useAppState((s) => (groupId && !s.groups[groupId]?.deleted ? s.groups[groupId] : undefined));
  const events = useAppState((s) => s.events);
  const children = useChildren();
  // Round 12 (D-122): step titles in the UI language.
  const ladders = useCatalogLadders();
  const [picked, setPicked] = useState<string>();
  const data = useMemo(() => {
    const meta = ladders?.find((l) => l.subject === subject);
    if (!group || !meta) return undefined;
    const learners = children
      .filter((c) => group.childIds.includes(c.id))
      .map((c) => ({ band: ageBandFor(ageFromBirth(c.birth)), events: events.filter((e) => e.childId === c.id) }));
    return classLadder(meta, learners);
  }, [ladders, group, children, events, subject]);
  if (!group) return <Screen title={t('classLadder.title')} back="/classroom">{<Txt>{t('report.noGroup')}</Txt>}</Screen>;
  const n = data?.learners ?? 0;
  // Round 8 (D-102): the teacher picks a step (the class focus by default) and teaches its LEARN IT
  // lesson together or as a class lesson; the group goes along so a class note can be filed under it.
  const meta = ladders?.find((l) => l.subject === subject);
  const pickedId = picked && meta?.steps.some((s) => s.id === picked) ? picked : data?.focus?.id ?? meta?.steps[0]?.id;
  const pickedStep = meta?.steps.find((s) => s.id === pickedId);
  const lessonId = pickedStep?.lessons[0];
  return (
    <Screen title={t('classLadder.title')} bg={colors.white} testID="class-ladder" back="/classroom">
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        <Choice
          testID="class-ladder-pick"
          value={subject}
          onChange={(s) => router.replace(`/classroom/ladder?group=${group.id}&subject=${s}`)}
          options={CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))}
        />
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="class-ladder-print" /> : null}
        <Button icon="✉️" variant="ghost" label={t('classLetter.open')} onPress={() => router.push(`/classroom/letter?group=${group.id}`)} testID="class-ladder-letter" />
      </View>
      <Card>
        <Txt variant="h2">
          {SUBJECT_EMOJI[subject]} {t(`subject.${subject}`)} · {group.name}
        </Txt>
        <Txt testID="class-ladder-learners">{t('classLadder.learners', { n })}</Txt>
        <Txt variant="small">{t('classLadder.intro')}</Txt>
        {data?.focus ? (
          <Txt bold testID="class-ladder-focus">
            👉 {t('classLadder.focus', { step: data.focus.title, n: data.focus.learners })}
          </Txt>
        ) : n ? (
          <Txt testID="class-ladder-focus">{t('classLadder.allDone')}</Txt>
        ) : (
          <Txt testID="class-ladder-empty">{t('classLadder.empty')}</Txt>
        )}
        <Txt variant="small">{t('classLadder.key')}</Txt>
      </Card>
      {pickedStep && lessonId ? (
        <Card testID="class-ladder-picked">
          <Txt variant="h3">🎯 {t('classLadder.teachTitle')}</Txt>
          <Txt bold testID="class-ladder-picked-step">
            {pickedStep.title} ({pickedStep.band})
          </Txt>
          <Txt variant="small">{t('classLadder.teachIntro')}</Txt>
          <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
            <Button testID="class-ladder-teach" icon="📲" label={t('classLadder.teachTogether')} onPress={() => router.push(`/teach?item=${lessonId}&group=${group.id}`)} />
            <Button
              testID="class-ladder-class"
              variant="secondary"
              icon="🏫"
              label={t('classLadder.teachClass')}
              onPress={() => router.push(`/teach?item=${lessonId}&mode=class&group=${group.id}`)}
            />
            <Button testID="class-ladder-notes" variant="ghost" icon="📈" label={t('classLadder.notes')} onPress={() => router.push(`/classroom/notes?group=${group.id}`)} />
          </View>
        </Card>
      ) : null}
      {data && n ? (
        <Card>
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 4 }}>
            <Txt variant="small" bold style={{ flex: 1 }}>
              {t('ladderReport.col.step')}
            </Txt>
            <Txt variant="small" bold style={{ width: 70, textAlign: 'right' }}>
              {t('classLadder.col.secure')}
            </Txt>
            <Txt variant="small" bold style={{ width: 70, textAlign: 'right' }}>
              {t('classLadder.col.assumed')}
            </Txt>
            <Txt variant="small" bold style={{ width: 56, textAlign: 'right' }}>
              {t('classLadder.col.next')}
            </Txt>
          </View>
          {data.rows.map((r, i) => (
            <Pressable
              key={r.id}
              testID={`class-ladder-row-${r.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: r.id === pickedId }}
              accessibilityLabel={t('classLadder.row', { step: r.title, secure: r.secure, assumed: r.assumed, next: r.next })}
              onPress={() => setPicked(r.id)}
              style={{
                borderBottomWidth: 1,
                borderColor: colors.border,
                paddingVertical: 3,
                backgroundColor: r.next ? colors.primarySoft : undefined,
                borderLeftWidth: r.id === pickedId ? 4 : 0,
                borderLeftColor: colors.primary,
                paddingLeft: r.id === pickedId ? 4 : 0,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Txt variant="small" style={{ flex: 1 }}>
                  {i + 1}. {r.title} <Txt variant="small">({r.band})</Txt>
                </Txt>
                <Txt variant="small" bold testID={`class-ladder-secure-${r.id}`} style={{ width: 70, textAlign: 'right' }}>
                  {r.secure}
                </Txt>
                <Txt variant="small" style={{ width: 70, textAlign: 'right' }}>
                  {r.assumed}
                </Txt>
                <Txt variant="small" bold={!!r.next} style={{ width: 56, textAlign: 'right' }}>
                  {r.next || ''}
                </Txt>
              </View>
              <View style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.border, marginTop: 2 }}>
                <View style={{ width: `${(r.secure / n) * 100}%`, backgroundColor: colors.green }} />
                <View style={{ width: `${(r.assumed / n) * 100}%`, backgroundColor: colors.greenSoft }} />
              </View>
            </Pressable>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
