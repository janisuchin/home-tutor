/**
 * Round 8 (D-103): a printable one-page progress letter per child for the family. It puts the ladder
 * report summary (going well, a review due, what to practise next) beside the last seven days:
 * minutes, days with learning, lessons finished, checks passed and books, in plain language, with a
 * few ways to help at home. ?child= . Made on this device; on the web Print uses the browser dialog
 * and the page is scaled to fit one A4 sheet.
 * Round 9 (D-108): This week or Last week (?week=last), and a small bar chart of minutes per day.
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
import { useAppState } from '../../data/store';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { ladderReport } from '../../core/engine/ladder-report';
import { progressLetter } from '../../core/engine/progress-letter';
import type { CoreSubject } from '../../core/content-types';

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
  const [weeksAgo, setWeeksAgo] = useState(week === 'last' ? 1 : 0);
  const child = useChild(childId);
  const events = useChildEvents(childId);
  const catalog = useCatalog();
  const family = useAppState((s) => s.family);
  const letter = useMemo(() => {
    if (!child || !catalog?.ladders) return undefined;
    const band = ageBandFor(ageFromBirth(child.birth));
    const reports = catalog.ladders.map((l) => ladderReport(l, events, band));
    const items = new Map(catalog.items.map((i) => [i.id, { title: tr(i).title, subject: i.subject }]));
    return progressLetter(reports, events, items, Date.now(), weeksAgo);
  }, [child, catalog, events, tr, weeksAgo]);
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
          {[0, 1].map((w) => (
            <Chip key={w} label={t(w ? 'letter.lastWeek' : 'letter.thisWeekButton')} selected={weeksAgo === w} onPress={() => setWeeksAgo(w)} testID={`letter-week-${w ? 'last' : 'this'}`} />
          ))}
        </View>
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="letter-print" /> : null}
      </View>
      {!letter || !s ? (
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
