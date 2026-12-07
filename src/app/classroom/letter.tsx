/**
 * Round 9 (D-107): a printable class progress letter for the families of one classroom group. It is
 * built on the class ladder overview (per subject: the step most of the group is secure on and the
 * step most need next) and the class notes trend (class lessons of the last 30 days and the share of
 * answers right). Counts only: no names, so the same letter can go home to every family. ?group=
 * On the web Print uses the browser dialog and the page is scaled to fit one A4 sheet.
 * Round 10 (D-111): the last 30 days or this term (?period=term), and the share right as a small chart.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Screen, Txt } from '../../ui/kit';
import { TrendLine } from '../../ui/TrendLine';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { useAppState } from '../../data/store';
import { useCatalog, useChildren } from '../../data/hooks';
import { CORE_SUBJECTS } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { classLadder } from '../../core/engine/class-ladder';
import { classLetter, type ClassLetterPeriod } from '../../core/engine/class-letter';

export default function ClassLetterScreen() {
  const t = useT();
  return (
    <ParentGate title={t('classLetter.title')}>
      <Letter />
    </ParentGate>
  );
}

function Letter() {
  const t = useT();
  const { group: groupId, period: periodParam } = useLocalSearchParams<{ group: string; period?: string }>();
  // Round 10 (D-111): the last 30 days or this term (?period=term).
  const [period, setPeriod] = useState<ClassLetterPeriod>(periodParam === 'term' ? 'term' : 'days30');
  const group = useAppState((s) => (groupId ? s.groups[groupId] : undefined));
  const events = useAppState((s) => s.events);
  const notes = useAppState((s) => s.classNotes);
  const children = useChildren();
  const catalog = useCatalog();
  const letter = useMemo(() => {
    if (!group || !catalog?.ladders) return undefined;
    const learners = children
      .filter((c) => group.childIds.includes(c.id))
      .map((c) => ({ band: ageBandFor(ageFromBirth(c.birth)), events: events.filter((e) => e.childId === c.id) }));
    const ladders = CORE_SUBJECTS.map((s) => catalog.ladders!.find((l) => l.subject === s))
      .filter((m): m is NonNullable<typeof m> => !!m)
      .map((m) => classLadder(m, learners));
    return classLetter(ladders, Object.values(notes ?? {}), group.id, Date.now(), period);
  }, [group, catalog, children, events, notes, period]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.setAttribute('data-class-letter-onepage', '1');
    el.textContent = '@media print { #root { zoom: 0.72; } }';
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  if (!group) return <Screen title={t('classLetter.title')} back="/classroom">{<Txt>{t('report.noGroup')}</Txt>}</Screen>;
  const n = letter?.learners ?? 0;
  const withNext = letter?.subjects.filter((s) => s.next) ?? [];
  return (
    <Screen title={t('classLetter.title')} bg={colors.white} testID="class-letter" back={`/classroom/ladder?group=${group.id}`}>
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        <Txt variant="small">{t('classLetter.intro')}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Txt bold>{t('classLetter.periodPick')}</Txt>
          {(['days30', 'term'] as const).map((p) => (
            <Chip key={p} label={t(p === 'term' ? 'classLetter.termButton' : 'classLetter.days30Button')} selected={period === p} onPress={() => setPeriod(p)} testID={`class-letter-period-${p}`} />
          ))}
        </View>
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="class-letter-print" /> : null}
      </View>
      {!letter ? (
        <Txt>{t('common.loading')}</Txt>
      ) : (
        <Card>
          <Txt variant="h2" testID="class-letter-heading">
            ✉️ {t('classLetter.heading', { group: group.name })}
          </Txt>
          <Txt testID="class-letter-period">{t(letter.period === 'term' ? 'classLetter.periodTerm' : 'classLetter.period', { from: letter.from, to: letter.to, n })}</Txt>
          <Txt>{t('classLetter.dear')}</Txt>

          <Txt variant="h3">{t('classLetter.lessonsHeading')}</Txt>
          {letter.lessonCount ? (
            <View testID="class-letter-lessons" style={{ gap: 2 }}>
              <Txt>{t('classLetter.lessons', { n: letter.lessonCount })}</Txt>
              {letter.lessons.map((x) => (
                <Txt key={x} variant="small">
                  • {x}
                </Txt>
              ))}
              {letter.firstPct !== undefined && letter.lastPct !== undefined ? (
                <Txt testID="class-letter-trend">
                  {letter.trend.length > 1
                    ? t('classLetter.trend', { first: letter.firstPct, last: letter.lastPct })
                    : t('classLetter.trendOne', { pct: letter.lastPct })}
                </Txt>
              ) : null}
              {letter.trend.length ? (
                <View style={{ maxWidth: 420 }}>
                  <TrendLine points={letter.trend} label={t('classLetter.chart')} testID="class-letter-chart" />
                </View>
              ) : null}
            </View>
          ) : (
            <Txt testID="class-letter-no-lessons">{t(letter.period === 'term' ? 'classLetter.noLessonsTerm' : 'classLetter.noLessons')}</Txt>
          )}

          <Txt variant="h3">{t('classLetter.laddersHeading')}</Txt>
          <View testID="class-letter-subjects" style={{ gap: 4 }}>
            {letter.subjects.map((s) => (
              <View key={s.subject} testID={`class-letter-subject-${s.subject}`} style={{ borderLeftWidth: 4, borderColor: colors.green, paddingLeft: 8 }}>
                <Txt bold>
                  {SUBJECT_EMOJI[s.subject]} {t(`subject.${s.subject}`)}
                </Txt>
                <Txt variant="small">
                  {s.strong ? t('classLetter.strong', { step: s.strong.title, n: s.strong.learners, total: n }) : t('classLetter.noStrong')}{' '}
                  {s.next ? t('classLetter.next', { step: s.next.title, n: s.next.learners, total: n }) : n ? t('classLadder.allDone') : ''}
                </Txt>
              </View>
            ))}
          </View>

          <Txt variant="h3">{t('classLetter.help')}</Txt>
          <View testID="class-letter-tips" style={{ gap: 2 }}>
            {withNext.slice(0, 2).map((s) => (
              <Txt key={s.subject}>• {t('classLetter.tipNext', { step: s.next!.title, subject: t(`subject.${s.subject}`) })}</Txt>
            ))}
            <Txt>• {t('classLetter.tipAsk')}</Txt>
            <Txt>• {t('letter.tipShort')}</Txt>
          </View>
          <Txt variant="small">{t('classLetter.footer')}</Txt>
        </Card>
      )}
    </Screen>
  );
}
