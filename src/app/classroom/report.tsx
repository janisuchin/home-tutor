/**
 * Printable class report: attendance and progress for one group over 7, 30 or 90 days.
 * On the web "Print / Save as PDF" uses the browser's print dialog. Works offline.
 * Round 12 (D-121): or over this term so far, and the term's dates (start and end) from the group's
 * school calendar (D-116), or the default terms when none is set, are always shown.
 * Round 13 (D-128): it prints on one A4 page, like the class letter: scaled in print, with tighter
 * table rows and the learning areas in columns, so a class of 30 still fits (e2e print check).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Row, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors, space } from '../../ui/theme';
import { useT } from '../../i18n';
import { useAppState } from '../../data/store';
import { useCatalog, useChildren } from '../../data/hooks';
import { buildClassReport } from '../../core/engine/class-report';
import { termBounds, validCalendar } from '../../core/engine/class-letter';

export default function ClassReportScreen() {
  const t = useT();
  return (
    <ParentGate title={t('report.title')}>
      <Report />
    </ParentGate>
  );
}

/** Print-only rules for the one-page layout (web), added while the report is open. */
const ONE_PAGE_CSS =
  '@media print { #root { zoom: 0.72; } ' +
  '[data-rcell] { padding-top: 1px !important; padding-bottom: 1px !important; } ' +
  '[data-rcell], [data-rcell] * { font-size: 12px !important; line-height: 16px !important; } ' +
  '[data-rareas] { display: block !important; column-count: 3; column-gap: 16px; } ' +
  '[data-rareas] > * { display: block !important; break-inside: avoid; font-size: 11px !important; line-height: 14px !important; } }';

function Cell({ children, w = 90, bold }: { children: React.ReactNode; w?: number; bold?: boolean }) {
  return (
    <View style={{ width: w, paddingVertical: 6, paddingHorizontal: 4 }} {...({ dataSet: { rcell: '1' } } as object)}>
      <Txt variant="small" bold={bold}>
        {children}
      </Txt>
    </View>
  );
}

function Report() {
  const t = useT();
  const { group: groupId, period } = useLocalSearchParams<{ group: string; period?: string }>();
  const group = useAppState((s) => (groupId && !s.groups[groupId]?.deleted ? s.groups[groupId] : undefined));
  const attendance = useAppState((s) => (groupId ? s.attendance[groupId] : undefined));
  const events = useAppState((s) => s.events);
  const family = useAppState((s) => s.family);
  const children = useChildren();
  const catalog = useCatalog();
  const [days, setDays] = useState(period === 'term' ? 'term' : '30');
  const term = useMemo(() => termBounds(Date.now(), validCalendar(group?.calendar)), [group?.calendar]);
  const report = useMemo(
    () => (group ? buildClassReport(group, children, attendance, events, catalog, days === 'term' ? { days: 1, from: term.start } : { days: Number(days) }) : undefined),
    [group, children, attendance, events, catalog, days, term.start],
  );
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.setAttribute('data-class-report-onepage', '1');
    el.textContent = ONE_PAGE_CSS;
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  if (!group || !report) return <Screen title={t('report.title')}>{<Txt>{t('report.noGroup')}</Txt>}</Screen>;
  const pct = (n?: number) => (n === undefined ? '—' : `${n}%`);
  return (
    <Screen title={t('report.title')} bg={colors.white} testID="class-report" back="/classroom">
      {Platform.OS === 'web' ? (
        <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
          <Choice
            testID="report-days"
            value={days}
            onChange={setDays}
            options={[...['7', '30', '90'].map((d) => ({ value: d, label: t('report.lastDays', { n: d }) })), { value: 'term', label: t('report.thisTerm') }]}
          />
          <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="print-report" />
        </View>
      ) : null}
      <Card>
        <Txt variant="h2">
          🏫 {report.groupName}
          {family?.name ? ` · ${family.name}` : ''}
        </Txt>
        <Txt testID="report-period">{t('report.period', { from: report.from, to: report.to })}</Txt>
        <Txt testID="report-term">{t(term.custom ? 'report.termDates' : 'report.termDatesDefault', { start: term.start, end: term.end })}</Txt>
        <Row wrap>
          <Txt bold testID="report-sessions">{t('report.sessions', { n: report.sessions })}</Txt>
          <Txt bold>{t('report.avgAttendance', { pct: pct(report.averageAttendancePct) })}</Txt>
        </Row>
      </Card>
      <Card>
        <Txt variant="h3">✅ {t('report.attendanceTitle')}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: 1, borderColor: colors.border }}>
          <Cell w={140} bold>{t('report.col.name')}</Cell>
          <Cell bold>{t('report.col.present')}</Cell>
          <Cell bold>{t('report.col.attendance')}</Cell>
          <Cell bold>{t('report.col.done')}</Cell>
          <Cell bold>{t('report.col.group')}</Cell>
          <Cell bold>{t('report.col.minutes')}</Cell>
          <Cell bold>{t('report.col.score')}</Cell>
          <Cell bold>{t('report.col.confirmed')}</Cell>
        </View>
        {report.rows.map((r) => (
          <View key={r.childId} testID={`report-row-${r.name}`} style={{ flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: 1, borderColor: colors.border }}>
            <Cell w={140} bold>
              {r.avatar} {r.name}
            </Cell>
            <Cell>{`${r.present}/${r.sessions}`}</Cell>
            <Cell>{pct(r.attendancePct)}</Cell>
            <Cell>{r.completed}</Cell>
            <Cell>{r.groupLessons}</Cell>
            <Cell>{r.minutes}</Cell>
            <Cell>{pct(r.avgScore)}</Cell>
            <Cell>{r.confirmedStages}</Cell>
          </View>
        ))}
      </Card>
      <Card>
        <Txt variant="h3">📅 {t('report.daysTitle')}</Txt>
        {report.days.length === 0 ? <Txt variant="small">{t('report.noDays')}</Txt> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {report.days.map((d) => (
            <Txt key={d.day} variant="small">
              {d.day}: {d.present}/{report.rows.length}
            </Txt>
          ))}
        </View>
      </Card>
      <Card>
        <Txt variant="h3">📚 {t('report.areasTitle')}</Txt>
        <View testID="report-areas" {...({ dataSet: { rareas: '1' } } as object)}>
          {report.rows.map((r) => (
            <Txt key={r.childId} variant="small">
              {r.name}: {r.areas.length ? r.areas.map((a) => t(`area.${a}`)).join(', ') : '—'}
            </Txt>
          ))}
        </View>
      </Card>
      <Txt variant="small">{t('report.footer')}</Txt>
    </Screen>
  );
}
