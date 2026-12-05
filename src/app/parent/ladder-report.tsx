/**
 * Round 6: printable ladder report for parents and teachers. One child, one subject or all six:
 * which steps are secure, assumed (from age, not yet checked), the next step, and when each step was
 * last reviewed. ?child=&subject= (or all), and &link= for a tutor's view of a tutored child.
 * On the web "Print / Save as PDF" uses the browser's print dialog. Works offline.
 */
import React, { useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { useCatalog, useChild, useChildEvents } from '../../data/hooks';
import { loadTutoring, useTutoring } from '../../data/tutoring';
import { CORE_SUBJECTS, type CoreSubject } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { ladderReport, type LadderReport, type ReportState } from '../../core/engine/ladder-report';

const STATE_ICON: Record<ReportState, string> = { secure: '✅', assumed: '☑️', next: '👉', learning: '🌱', later: '·' };
const day = (t?: number) => (t ? new Date(t).toISOString().slice(0, 10) : '—');

export default function LadderReportScreen() {
  const t = useT();
  const { link } = useLocalSearchParams<{ link?: string }>();
  return (
    <ParentGate title={t('ladderReport.title')} optional={!!link}>
      <Report />
    </ParentGate>
  );
}

function Report() {
  const t = useT();
  const { child: childId, subject: raw, link } = useLocalSearchParams<{ child: string; subject?: string; link?: string }>();
  const subject = raw === 'all' || (CORE_SUBJECTS as readonly string[]).includes(raw ?? '') ? (raw as CoreSubject | 'all') : 'all';
  useEffect(() => {
    if (link) void loadTutoring();
  }, [link]);
  const own = useChild(childId);
  const ownEvents = useChildEvents(childId);
  const tutored = useTutoring((s) => (link ? s.families[link] : undefined));
  const child = link ? tutored?.children[childId] : own;
  const events = useMemo(() => (link ? (tutored?.events ?? []).filter((e) => e.childId === childId) : ownEvents), [link, tutored, ownEvents, childId]);
  const catalog = useCatalog();
  const reports = useMemo(() => {
    if (!child || !catalog?.ladders) return undefined;
    const band = ageBandFor(ageFromBirth(child.birth));
    return catalog.ladders.filter((l) => subject === 'all' || l.subject === subject).map((l) => ladderReport(l, events, band));
  }, [child, catalog, events, subject]);
  const q = (s: string) => `/parent/ladder-report?child=${childId}&subject=${s}${link ? `&link=${link}` : ''}`;
  return (
    <Screen title={t('ladderReport.title')} bg={colors.white} testID="ladder-report" back={`/parent/ladder?child=${childId}${link ? `&link=${link}` : ''}`}>
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        <Choice
          testID="ladder-report-pick"
          value={subject}
          onChange={(s) => router.replace(q(s))}
          options={[{ value: 'all', label: t('ladderReport.all'), icon: '📚' }, ...CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))]}
        />
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="ladder-report-print" /> : null}
      </View>
      <Card>
        <Txt variant="h2">
          🪜 {child ? `${child.avatar} ${child.name}` : ''}
        </Txt>
        <Txt testID="ladder-report-date">{t('ladderReport.made', { date: day(Date.now()) })}</Txt>
        <Txt variant="small">{t('ladderReport.key')}</Txt>
      </Card>
      {reports ? reports.map((r) => <SubjectReport key={r.subject} r={r} />) : <Txt>{t('common.loading')}</Txt>}
      <Txt variant="small">{t('ladderReport.footer')}</Txt>
    </Screen>
  );
}

function SubjectReport({ r }: { r: LadderReport }) {
  const t = useT();
  return (
    <Card testID={`ladder-report-${r.subject}`}>
      <Txt variant="h3">
        {SUBJECT_EMOJI[r.subject]} {t(`subject.${r.subject}`)}
      </Txt>
      <Txt bold testID={`ladder-report-${r.subject}-counts`}>
        {t('ladderReport.counts', { secure: r.counts.secure, assumed: r.counts.assumed, total: r.total })}
      </Txt>
      <Txt testID={`ladder-report-${r.subject}-next`}>{r.next ? t('ladderReport.next', { step: r.next.title }) : t('ladderReport.allSecure')}</Txt>
      {r.backFrom ? <Txt variant="small">{t('ladderReport.backFrom', { step: r.backFrom.title })}</Txt> : null}
      <Txt variant="small">
        {r.placed ? t('ladderReport.placed') : t('ladderReport.notPlaced')} · {t('ladderReport.lastActivity', { date: day(r.lastActivity) })}
      </Txt>
      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 4 }}>
        <Txt variant="small" bold style={{ flex: 1 }}>
          {t('ladderReport.col.step')}
        </Txt>
        <Txt variant="small" bold style={{ width: 110 }}>
          {t('ladderReport.col.state')}
        </Txt>
        <Txt variant="small" bold style={{ width: 96 }}>
          {t('ladderReport.col.reviewed')}
        </Txt>
      </View>
      {r.rows.map((row, i) => (
        <View key={row.id} testID={`ladder-report-row-${row.id}`} style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 3, backgroundColor: row.state === 'next' ? colors.primarySoft : undefined }}>
          <Txt variant="small" style={{ flex: 1 }}>
            {i + 1}. {row.title} <Txt variant="small">({row.band})</Txt>
          </Txt>
          <Txt variant="small" style={{ width: 110 }}>
            {STATE_ICON[row.state]} {t(`ladderReport.state.${row.state}`)}
          </Txt>
          <Txt variant="small" style={{ width: 96 }}>
            {day(row.lastReviewed)}
            {row.reviewDue && row.reviewDue <= Date.now() ? ' 🔁' : ''}
          </Txt>
        </View>
      ))}
    </Card>
  );
}
