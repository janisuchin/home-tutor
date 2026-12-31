/**
 * Round 9 (D-107): a printable class progress letter for the families of one classroom group. It is
 * built on the class ladder overview (per subject: the step most of the group is secure on and the
 * step most need next) and the class notes trend (class lessons of the last 30 days and the share of
 * answers right). Counts only: no names, so the same letter can go home to every family. ?group=
 * On the web Print uses the browser dialog and the page is scaled to fit one A4 sheet.
 * Round 10 (D-111): the last 30 days or this term (?period=term), and the share right as a small chart.
 * Round 11 (D-116): the teacher sets the group's school year start and term length (synced on the group).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Field, Screen, Txt } from '../../ui/kit';
import { TrendLine } from '../../ui/TrendLine';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { saveGroup, useAppState } from '../../data/store';
import { useChildren } from '../../data/hooks';
import { useCatalogLadders } from '../../data/ladder-hooks';
import { CORE_SUBJECTS } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { classLadder } from '../../core/engine/class-ladder';
import { classLetter, DEFAULT_SCHOOL_CALENDAR, TERM_MONTH_CHOICES, termBounds, validCalendar, type ClassLetterPeriod, type SchoolCalendar } from '../../core/engine/class-letter';
import type { Group } from '../../core/model';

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
  const group = useAppState((s) => (groupId && !s.groups[groupId]?.deleted ? s.groups[groupId] : undefined));
  const events = useAppState((s) => s.events);
  const notes = useAppState((s) => s.classNotes);
  const children = useChildren();
  // Round 12 (D-122): step titles in the UI language.
  const catalogLadders = useCatalogLadders();
  const letter = useMemo(() => {
    if (!group || !catalogLadders) return undefined;
    const learners = children
      .filter((c) => group.childIds.includes(c.id))
      .map((c) => ({ band: ageBandFor(ageFromBirth(c.birth)), events: events.filter((e) => e.childId === c.id) }));
    const ladders = CORE_SUBJECTS.map((s) => catalogLadders.find((l) => l.subject === s))
      .filter((m): m is NonNullable<typeof m> => !!m)
      .map((m) => classLadder(m, learners));
    return classLetter(ladders, Object.values(notes ?? {}), group.id, Date.now(), period, validCalendar(group.calendar));
  }, [group, catalogLadders, children, events, notes, period]);
  // Round 12 (D-121): the term's first and last day, shown with This term.
  const term = useMemo(() => termBounds(Date.now(), validCalendar(group?.calendar)), [group?.calendar]);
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
        {period === 'term' ? <SchoolCalendarPicker group={group} /> : null}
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
          {letter.period === 'term' ? <Txt testID="class-letter-term-dates">{t('classLetter.termDates', { start: term.start, end: term.end })}</Txt> : null}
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

/** Round 11 (D-116): school year start (month and day) and term length for one classroom group. */
function SchoolCalendarPicker({ group }: { group: Group }) {
  const t = useT();
  const cal = validCalendar(group.calendar) ?? DEFAULT_SCHOOL_CALENDAR;
  const [month, day] = cal.yearStart.split('-').map(Number);
  const [dayText, setDayText] = useState(String(day));
  const save = (next: SchoolCalendar) => {
    const ok = validCalendar(next);
    if (ok) saveGroup({ ...group, calendar: ok });
  };
  const ymd = (m: number, d: number) => `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return (
    <View testID="class-calendar" style={{ gap: 6 }}>
      <Txt bold>{t('classLetter.calendarHeading')}</Txt>
      <Txt variant="small">{t('classLetter.calendarIntro')}</Txt>
      <Txt variant="label">{t('classLetter.yearStartMonth')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
          <Chip key={m} label={t(`month.${m}`)} selected={m === month} onPress={() => save({ ...cal, yearStart: ymd(m, day) })} testID={`class-calendar-month-${m}`} />
        ))}
      </View>
      <View style={{ maxWidth: 160 }}>
        <Field
          label={t('classLetter.yearStartDay')}
          value={dayText}
          keyboardType="number-pad"
          testID="class-calendar-day"
          onChangeText={(x) => {
            const clean = x.replace(/[^0-9]/g, '').slice(0, 2);
            setDayText(clean);
            const d = Number(clean);
            if (d >= 1 && d <= 31) save({ ...cal, yearStart: ymd(month, d) });
          }}
        />
      </View>
      <Txt variant="label">{t('classLetter.termLength')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {TERM_MONTH_CHOICES.map((n) => (
          <Chip key={n} label={t('classLetter.termMonths', { n })} selected={n === cal.termMonths} onPress={() => save({ ...cal, termMonths: n })} testID={`class-calendar-term-${n}`} />
        ))}
      </View>
    </View>
  );
}
