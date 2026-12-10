/**
 * Round 8 (D-103): a printable one-page progress letter per child for the family. It puts the ladder
 * report summary (going well, a review due, what to practise next) beside the last seven days:
 * minutes, days with learning, lessons finished, checks passed and books, in plain language, with a
 * few ways to help at home. ?child= . Made on this device; on the web Print uses the browser dialog
 * and the page is scaled to fit one A4 sheet.
 * Round 9 (D-108): This week or Last week (?week=last), and a small bar chart of minutes per day.
 * Round 10 (D-112): a month view (?week=month): four weeks of minutes per day and lessons per subject.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { getLanguage, useT } from '../../i18n';
import { useItemText } from '../../i18n/items';
import { useCatalog, useChild, useChildEvents } from '../../data/hooks';
import { useCatalogLadders } from '../../data/ladder-hooks';
import { useAppState } from '../../data/store';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { ladderReport } from '../../core/engine/ladder-report';
import { progressLetter, progressMonth, type ProgressMonth } from '../../core/engine/progress-letter';
import { CORE_SUBJECTS } from '../../core/content-types';
import type { CoreSubject } from '../../core/content-types';
import { useTutorNotes } from '../../data/tutor-notes';
import { notesInPeriod, type TutorNote } from '../../core/engine/tutor-notes';

export default function LetterScreen() {
  const t = useT();
  return (
    <ParentGate title={t('letter.title')}>
      <Letter />
    </ParentGate>
  );
}

function Letter() {
  const t = useT();
  const tr = useItemText();
  const { child: childId, week } = useLocalSearchParams<{ child: string; week?: string }>();
  // 0 this week, 1 last week, 4 the month view (D-112).
  const [weeksAgo, setWeeksAgo] = useState(week === 'last' ? 1 : week === 'month' ? 4 : 0);
  const child = useChild(childId);
  const events = useChildEvents(childId);
  const catalog = useCatalog();
  // Round 12 (D-122): step titles in the UI language.
  const ladders = useCatalogLadders();
  const family = useAppState((s) => s.family);
  const letter = useMemo(() => {
    if (!child || !catalog || !ladders) return undefined;
    const band = ageBandFor(ageFromBirth(child.birth));
    const reports = ladders.map((l) => ladderReport(l, events, band));
    const items = new Map(catalog.items.map((i) => [i.id, { title: tr(i).title, subject: i.subject }]));
    return progressLetter(reports, events, items, Date.now(), weeksAgo === 1 ? 1 : 0);
  }, [child, catalog, ladders, events, tr, weeksAgo]);
  const month = useMemo(() => {
    if (weeksAgo !== 4 || !catalog || !child) return undefined;
    const items = new Map(catalog.items.map((i) => [i.id, { title: i.title, subject: i.subject }]));
    // Round 11 (D-117): with the ladders, the steps passed in the four weeks per subject.
    return progressMonth(events, items, Date.now(), ladders ?? [], ageBandFor(ageFromBirth(child.birth)));
  }, [catalog, ladders, events, weeksAgo, child]);
  // Printing: scale the page so the letter fits one A4 sheet (web only).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.setAttribute('data-letter-onepage', '1');
    el.textContent = '@media print { #root { zoom: 0.8; } }';
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  if (!child) return <Screen title={t('letter.title')} back="/parent">{<Txt>{t('common.loading')}</Txt>}</Screen>;
  const name = child.name;
  const s = letter?.summary;
  const list = (xs: { subject: CoreSubject; title: string }[]) => xs.map((x) => `${x.title} (${t(`subject.${x.subject}`)})`).join('; ');
  return (
    <Screen title={t('letter.title')} bg={colors.white} testID="letter" back={`/parent/child/${child.id}`}>
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Txt bold>{t('letter.chooseWeek')}</Txt>
          {[0, 1, 4].map((w) => (
            <Chip
              key={w}
              label={t(w === 4 ? 'letter.monthButton' : w ? 'letter.lastWeek' : 'letter.thisWeekButton')}
              selected={weeksAgo === w}
              onPress={() => setWeeksAgo(w)}
              testID={`letter-week-${w === 4 ? 'month' : w ? 'last' : 'this'}`}
            />
          ))}
        </View>
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="letter-print" /> : null}
      </View>
      {weeksAgo === 4 ? (
        month ? (
          <MonthView month={month} name={name} family={family?.name} notes={<LetterNotes childId={child.id} name={name} from={month.from} to={month.to} />} />
        ) : (
          <Txt>{t('common.loading')}</Txt>
        )
      ) : !letter || !s ? (
        <Txt>{t('common.loading')}</Txt>
      ) : (
        <Card>
          <Txt variant="h2" testID="letter-heading">
            ✉️ {t('letter.heading', { name })}
          </Txt>
          <Txt testID="letter-week">{t(letter.weeksAgo ? 'letter.weekLast' : 'letter.week', { from: letter.from, to: letter.to })}</Txt>
          <Txt>{family?.name ? t('letter.dearFamily', { family: family.name }) : t('letter.dear')}</Txt>

          <Txt variant="h3">{t(letter.weeksAgo ? 'letter.lastWeekHeading' : 'letter.thisWeek')}</Txt>
          {letter.quietWeek ? (
            <Txt testID="letter-quiet">{t(letter.weeksAgo ? 'letter.quietLast' : 'letter.quiet', { name })}</Txt>
          ) : (
            <Txt testID="letter-numbers">
              {t('letter.numbers', { name, minutes: letter.minutes, days: letter.activeDays, lessons: letter.lessonCount })}
              {letter.checksPassed ? ` ${t('letter.checks', { n: letter.checksPassed })}` : ''}
              {letter.books ? ` ${t('letter.books', { n: letter.books })}` : ''}
            </Txt>
          )}
          <MinutesChart days={letter.perDay} />
          {letter.bySubject.length ? (
            <Txt testID="letter-subjects">
              {t('letter.subjects')} {letter.bySubject.map((x) => `${SUBJECT_EMOJI[x.subject]} ${t(`subject.${x.subject}`)} ${x.lessons}`).join(' · ')}
            </Txt>
          ) : null}
          {letter.lessons.length ? (
            <View testID="letter-lessons" style={{ gap: 2 }}>
              <Txt bold>{t('letter.lessons')}</Txt>
              {letter.lessons.map((l) => (
                <Txt key={l.id} variant="small">
                  • {l.title}
                </Txt>
              ))}
              {letter.lessonCount > letter.lessons.length ? <Txt variant="small">{t('letter.more', { n: letter.lessonCount - letter.lessons.length })}</Txt> : null}
            </View>
          ) : null}

          <Txt variant="h3">{t('letter.ladders')}</Txt>
          <View testID="letter-summary" style={{ gap: 2, borderLeftWidth: 4, borderColor: colors.green, paddingLeft: 8 }}>
            {s.nothingYet ? (
              <Txt testID="letter-start">{t('ladderReport.summary.nothingYet')}</Txt>
            ) : (
              <>
                <Txt testID="letter-well">{s.wins.length ? t('ladderReport.summary.wins', { steps: list(s.wins) }) : t('ladderReport.summary.noWins')}</Txt>
                {s.strongest ? <Txt>{t('ladderReport.summary.strongest', { subject: t(`subject.${s.strongest.subject}`), secure: s.strongest.secure, total: s.strongest.total })}</Txt> : null}
              </>
            )}
            {s.due.length ? <Txt testID="letter-due">{t('ladderReport.summary.due', { steps: list(s.due) })}</Txt> : null}
            <Txt testID="letter-next">{s.next.length ? t('ladderReport.summary.next', { steps: list(s.next) }) : t('ladderReport.summary.allSecure')}</Txt>
          </View>

          <Txt variant="h3">{t('letter.help')}</Txt>
          <View testID="letter-tips" style={{ gap: 2 }}>
            {s.next[0] ? <Txt>• {t('letter.tipNext', { name, step: s.next[0].title })}</Txt> : null}
            {s.wins[0] ? <Txt>• {t('letter.tipTeach', { name, step: s.wins[0].title })}</Txt> : null}
            <Txt>• {t('letter.tipShort')}</Txt>
            <Txt>• {t('letter.tipPraise')}</Txt>
          </View>
          <LetterNotes childId={child.id} name={name} from={letter.from} to={letter.to} />
          <Txt variant="small">{t('letter.footer')}</Txt>
        </Card>
      )}
    </Screen>
  );
}

/** Round 9 (D-108): minutes per day as seven small bars (plain views, so they print anywhere). */
function MinutesChart({ days }: { days: { day: string; minutes: number }[] }) {
  const t = useT();
  const lang = getLanguage();
  const max = Math.max(...days.map((d) => d.minutes), 1);
  const name = (day: string) => {
    try {
      return new Date(`${day}T12:00:00`).toLocaleDateString(lang, { weekday: 'short' });
    } catch {
      return day.slice(5);
    }
  };
  const label = `${t('letter.chart')}: ${days.map((d) => `${name(d.day)} ${t('letter.chartMinutes', { n: d.minutes })}`).join(', ')}`;
  return (
    <View testID="letter-chart" accessible accessibilityRole="image" accessibilityLabel={label} style={{ gap: 2 }}>
      <Txt bold>{t('letter.chart')}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 76 }}>
        {days.map((d) => (
          <View key={d.day} testID={`letter-chart-day-${d.day}`} style={{ flex: 1, maxWidth: 48, alignItems: 'center', justifyContent: 'flex-end', height: 76 }}>
            <Txt variant="small">{d.minutes}</Txt>
            <View style={{ width: '70%', height: Math.max(2, Math.round((d.minutes / max) * 48)), backgroundColor: d.minutes ? colors.green : colors.border, borderRadius: 3 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {days.map((d) => (
          <Txt key={d.day} variant="small" style={{ flex: 1, maxWidth: 48, textAlign: 'center' }}>
            {name(d.day)}
          </Txt>
        ))}
      </View>
    </View>
  );
}

/**
 * Round 10 (D-112): the month view: four rows of seven day cells (minutes, shaded by the most on any
 * day) and a table of lessons per subject per week. Plain views, so it prints anywhere; every number
 * is printed as text and each row is read out in its accessible label.
 */
function MonthView({ month, name, family, notes }: { month: ProgressMonth; name: string; family?: string; notes?: React.ReactNode }) {
  const t = useT();
  const lang = getLanguage();
  const weekday = (day: string) => {
    try {
      return new Date(`${day}T12:00:00`).toLocaleDateString(lang, { weekday: 'short' });
    } catch {
      return day.slice(5);
    }
  };
  const shade = (m: number) => (m <= 0 || !month.maxDay ? colors.white : m >= month.maxDay * 0.66 ? '#9fd8a8' : m >= month.maxDay * 0.33 ? '#c6ebcc' : '#e6f6e8');
  const cell = { flex: 1, minWidth: 0, borderWidth: 1, borderColor: colors.border, paddingVertical: 4, alignItems: 'center' as const };
  return (
    <Card>
      <View testID="letter-month">
        <Txt variant="h2" testID="letter-heading">
          ✉️ {t('letter.monthHeading', { name })}
        </Txt>
        <Txt testID="letter-month-period">{t('letter.monthPeriod', { from: month.from, to: month.to })}</Txt>
        <Txt>{family ? t('letter.dearFamily', { family }) : t('letter.dear')}</Txt>
        <Txt testID="letter-month-numbers">
          {month.quiet ? t('letter.monthQuiet', { name }) : t('letter.monthNumbers', { name, minutes: month.minutes, days: month.activeDays, lessons: month.lessons })}
        </Txt>

        <Txt variant="h3">{t('letter.monthMinutes')}</Txt>
        <View style={{ gap: 2 }}>
          <View style={{ flexDirection: 'row', gap: 2 }}>
            <View style={{ width: 92 }} />
            {month.weeks[0].days.map((d) => (
              <Txt key={d.day} variant="small" style={{ flex: 1, textAlign: 'center' }}>
                {weekday(d.day)}
              </Txt>
            ))}
            <Txt variant="small" bold style={{ width: 56, textAlign: 'center' }}>
              {t('letter.monthTotal')}
            </Txt>
          </View>
          {month.weeks.map((w, i) => (
            <View
              key={w.from}
              testID={`letter-month-week-${i + 1}`}
              accessible
              accessibilityLabel={`${t('letter.monthWeek', { n: i + 1, from: w.from, to: w.to })}: ${w.days.map((d) => `${d.day} ${t('letter.chartMinutes', { n: d.minutes })}`).join(', ')}`}
              style={{ flexDirection: 'row', gap: 2, alignItems: 'stretch' }}
            >
              <View style={{ width: 92, justifyContent: 'center' }}>
                <Txt variant="small" bold>
                  {t('letter.monthWeekShort', { n: i + 1 })}
                </Txt>
                <Txt variant="small">{`${w.from.slice(5)}–${w.to.slice(5)}`}</Txt>
              </View>
              {w.days.map((d) => (
                <View key={d.day} testID={`letter-month-day-${d.day}`} style={[cell, { backgroundColor: shade(d.minutes) }]}>
                  <Txt variant="small">{d.day.slice(8)}</Txt>
                  <Txt variant="small" bold>
                    {d.minutes}
                  </Txt>
                </View>
              ))}
              <View style={[cell, { width: 56, flex: 0 }]}>
                <Txt variant="small" bold>
                  {w.minutes}
                </Txt>
              </View>
            </View>
          ))}
          <Txt variant="small">{t('letter.monthMinutesNote')}</Txt>
        </View>

        <Txt variant="h3">{t('letter.monthLessons')}</Txt>
        <View testID="letter-month-subjects" style={{ gap: 2 }}>
          <View style={{ flexDirection: 'row', gap: 2 }}>
            <View style={{ flex: 2 }} />
            {month.weeks.map((w, i) => (
              <Txt key={w.from} variant="small" bold style={{ flex: 1, textAlign: 'center' }}>
                {t('letter.monthWeekShort', { n: i + 1 })}
              </Txt>
            ))}
            <Txt variant="small" bold style={{ flex: 1, textAlign: 'center' }}>
              {t('letter.monthTotal')}
            </Txt>
          </View>
          {CORE_SUBJECTS.map((sub) => (
            <View
              key={sub}
              testID={`letter-month-subject-${sub}`}
              accessible
              accessibilityLabel={`${t(`subject.${sub}`)}: ${month.weeks.map((w, i) => `${t('letter.monthWeekShort', { n: i + 1 })} ${w.bySubject[sub]}`).join(', ')}; ${t('letter.monthTotal')} ${month.bySubject[sub]}`}
              style={{ flexDirection: 'row', gap: 2 }}
            >
              <Txt variant="small" style={{ flex: 2 }}>
                {SUBJECT_EMOJI[sub]} {t(`subject.${sub}`)}
              </Txt>
              {month.weeks.map((w) => (
                <View key={w.from} style={[cell, { paddingVertical: 2 }]}>
                  <Txt variant="small">{w.bySubject[sub]}</Txt>
                </View>
              ))}
              <View style={[cell, { paddingVertical: 2 }]}>
                <Txt variant="small" bold>
                  {month.bySubject[sub]}
                </Txt>
              </View>
            </View>
          ))}
        </View>

        <Txt variant="h3">{t('letter.monthSteps')}</Txt>
        {month.stepCount ? (
          <View testID="letter-month-steps" style={{ gap: 2 }}>
            {month.steps
              .filter((x) => x.total)
              .map((x) => (
                <View
                  key={x.subject}
                  testID={`letter-month-steps-${x.subject}`}
                  accessible
                  accessibilityLabel={`${t(`subject.${x.subject}`)}: ${x.perWeek.map((n, i) => `${t('letter.monthWeekShort', { n: i + 1 })} ${n}`).join(', ')}; ${t('letter.monthTotal')} ${x.total}. ${x.titles.join('; ')}`}
                >
                  <Txt variant="small">
                    {SUBJECT_EMOJI[x.subject]} <Txt variant="small" bold>{`${t(`subject.${x.subject}`)} ${x.total}`}</Txt>
                    {` (${x.perWeek.map((n, i) => `${t('letter.monthWeekShort', { n: i + 1 })}: ${n}`).join(' · ')}): ${x.titles.join('; ')}`}
                    {x.total > x.titles.length ? ` ${t('letter.more', { n: x.total - x.titles.length })}` : ''}
                  </Txt>
                </View>
              ))}
          </View>
        ) : (
          <Txt variant="small" testID="letter-month-no-steps">
            {t('letter.monthNoSteps', { name })}
          </Txt>
        )}
        {notes}
        <Txt variant="small">{t('letter.footer')}</Txt>
      </View>
    </Card>
  );
}

/**
 * Round 14 (D-129): From the tutor: up to three tutor session notes whose session day falls in the
 * letter's week or four weeks, one short line each (so the letter stays one A4 page). Nothing when
 * there are none, or when the family does not use the cloud.
 */
function LetterNotes({ childId, name, from, to }: { childId: string; name: string; from: string; to: string }) {
  const t = useT();
  const { notes } = useTutorNotes();
  const { shown, total } = notesInPeriod(notes, childId, from, to, 3);
  if (!shown.length) return null;
  const line = (n: TutorNote) =>
    [n.practised && t('tutorNotes.practisedShort', { text: n.practised }), n.wentWell && t('tutorNotes.wentWellShort', { text: n.wentWell }), n.next && t('tutorNotes.nextShort', { text: n.next })]
      .filter(Boolean)
      .join(' · ');
  return (
    <View testID="letter-tutor-notes" style={{ gap: 2 }}>
      <Txt variant="h3">{t('tutorNotes.letterTitle')}</Txt>
      {shown.map((n) => (
        <Txt key={n.id} variant="small">
          <Txt variant="small" bold>{`${new Date(n.at).toLocaleDateString()} · ${n.tutorLabel}${n.minutes ? ` · ${t('tutorNotes.minutes', { n: n.minutes })}` : ''}: `}</Txt>
          {line(n)}
        </Txt>
      ))}
      {total > shown.length ? <Txt variant="small">{t('tutorNotes.letterMore', { n: total - shown.length, name })}</Txt> : null}
    </View>
  );
}
