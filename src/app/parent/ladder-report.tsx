/**
 * Round 6: printable ladder report for parents and teachers. One child, one subject or all six:
 * which steps are secure, assumed (from age, not yet checked), the next step, and when each step was
 * last reviewed. ?child=&subject= (or all), and &link= for a tutor's view of a tutored child.
 * On the web "Print / Save as PDF" uses the browser's print dialog. Works offline.
 * Round 7 (D-095): a plain-language summary at the top, and &layout=page, a one-page layout (each
 * subject's counts, next step and the steps around it, in two columns) that prints on one A4 sheet.
 * Round 15 (D-136): the steps tutors linked in their session notes are listed under the summary and
 * marked in the table (the parent's copy of the notes, or the tutor's own notes with &link=).
 */
import React, { useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { useChild, useChildEvents } from '../../data/hooks';
import { useCatalogLadders } from '../../data/ladder-hooks';
import { loadTutoring, useTutoring } from '../../data/tutoring';
import { CORE_SUBJECTS, type CoreSubject } from '../../core/content-types';
import { SUBJECT_EMOJI } from '../../core/subjects';
import { ageBandFor, ageFromBirth } from '../../core/model';
import { ladderReport, reportSummary, type LadderReport, type ReportState } from '../../core/engine/ladder-report';
import { applyNoteOps, notedSteps } from '../../core/engine/tutor-notes';
import { useTutorNotes } from '../../data/tutor-notes';

type Noted = ReturnType<typeof notedSteps>;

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
  const { child: childId, subject: raw, link, layout: rawLayout } = useLocalSearchParams<{ child: string; subject?: string; link?: string; layout?: string }>();
  const layout = rawLayout === 'page' ? 'page' : 'full';
  const subject = raw === 'all' || (CORE_SUBJECTS as readonly string[]).includes(raw ?? '') ? (raw as CoreSubject | 'all') : 'all';
  useEffect(() => {
    if (link) void loadTutoring();
  }, [link]);
  const own = useChild(childId);
  const ownEvents = useChildEvents(childId);
  const tutored = useTutoring((s) => (link ? s.families[link] : undefined));
  const child = link ? tutored?.children[childId] : own;
  const events = useMemo(() => (link ? (tutored?.events ?? []).filter((e) => e.childId === childId) : ownEvents), [link, tutored, ownEvents, childId]);
  // Round 12 (D-122): step titles in the UI language.
  const ladders = useCatalogLadders();
  const reports = useMemo(() => {
    if (!child || !ladders) return undefined;
    const band = ageBandFor(ageFromBirth(child.birth));
    return ladders.filter((l) => subject === 'all' || l.subject === subject).map((l) => ladderReport(l, events, band));
  }, [child, ladders, events, subject]);
  const summary = useMemo(() => (reports ? reportSummary(reports) : undefined), [reports]);
  // Round 15 (D-136): the steps tutors linked in their notes about this child.
  const familyNotes = useTutorNotes(!link).notes;
  const noted = useMemo(
    () => notedSteps(link ? applyNoteOps([...(tutored?.pendingNotes ?? []), ...(tutored?.notes ?? [])], tutored?.noteOps ?? []) : familyNotes, childId),
    [link, tutored, familyNotes, childId],
  );
  const q = (s: string, l: string = layout) => `/parent/ladder-report?child=${childId}&subject=${s}${link ? `&link=${link}` : ''}${l === 'page' ? '&layout=page' : ''}`;
  const page = layout === 'page';
  // One-page layout: when printing, shrink the whole page so it fits one A4 sheet (web only).
  useEffect(() => {
    if (!page || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.setAttribute('data-ladder-onepage', '1');
    el.textContent = '@media print { #root { zoom: 0.72; } }';
    document.head.appendChild(el);
    return () => el.remove();
  }, [page]);
  return (
    <Screen title={t('ladderReport.title')} bg={colors.white} testID="ladder-report" back={`/parent/ladder?child=${childId}${link ? `&link=${link}` : ''}`}>
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        <Choice
          testID="ladder-report-pick"
          value={subject}
          onChange={(s) => router.replace(q(s))}
          options={[{ value: 'all', label: t('ladderReport.all'), icon: '📚' }, ...CORE_SUBJECTS.map((s) => ({ value: s, label: t(`subject.${s}`), icon: SUBJECT_EMOJI[s] }))]}
        />
        <Choice
          testID="ladder-report-layout"
          value={layout}
          onChange={(l) => router.replace(q(subject, l))}
          options={[
            { value: 'full', label: t('ladderReport.layout.full'), icon: '📋' },
            { value: 'page', label: t('ladderReport.layout.page'), icon: '📄' },
          ]}
        />
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="ladder-report-print" /> : null}
      </View>
      <Card>
        <Txt variant="h2">
          🪜 {child ? `${child.avatar} ${child.name}` : ''}
        </Txt>
        <Txt testID="ladder-report-date">{t('ladderReport.made', { date: day(Date.now()) })}</Txt>
        {summary ? <Summary s={summary} /> : null}
        {reports ? <TutorSteps reports={reports} noted={noted} /> : null}
        <Txt variant="small">{t('ladderReport.key')}</Txt>
        {page ? <Txt variant="small">{t('ladderReport.footer')}</Txt> : null}
      </Card>
      {!reports ? (
        <Txt>{t('common.loading')}</Txt>
      ) : page ? (
        <View testID="ladder-report-page" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {reports.map((r) => (
            <SubjectBrief key={r.subject} r={r} noted={noted} />
          ))}
        </View>
      ) : (
        reports.map((r) => <SubjectReport key={r.subject} r={r} noted={noted} />)
      )}
      {page ? null : <Txt variant="small">{t('ladderReport.footer')}</Txt>}
    </Screen>
  );
}

/** Round 15 (D-136): the steps of the shown subjects that tutors linked in their notes. */
function TutorSteps({ reports, noted }: { reports: LadderReport[]; noted: Noted }) {
  const t = useT();
  const lines = reports.flatMap((r) => r.rows.filter((row) => noted.has(row.id)).map((row) => ({ r, row, n: noted.get(row.id)! })));
  if (!lines.length) return null;
  return (
    <View testID="ladder-report-tutor-steps" style={{ gap: 2, borderLeftWidth: 4, borderColor: colors.teal, paddingLeft: 8, marginVertical: 4 }}>
      <Txt bold>📝 {t('ladderReport.tutorSteps.title')}</Txt>
      {lines.map(({ r, row, n }) => (
        <Txt key={row.id} variant="small">
          {t('ladderReport.tutorSteps.line', { step: row.title, subject: t(`subject.${r.subject}`), n: n.notes, date: day(n.last), tutors: n.tutors.join(', ') })}
        </Txt>
      ))}
    </View>
  );
}

function SubjectReport({ r, noted }: { r: LadderReport; noted: Noted }) {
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
            {noted.has(row.id) ? (
              <Txt variant="small" testID={`ladder-report-noted-${row.id}`}>
                {' '}
                · 📝 {t('ladderReport.tutorSteps.mark')}
              </Txt>
            ) : null}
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

/** Round 7 (D-095): what is going well and what to practise next, in plain words. */
function Summary({ s }: { s: ReturnType<typeof reportSummary> }) {
  const t = useT();
  const list = (xs: { subject: CoreSubject; title: string }[]) => xs.map((x) => `${x.title} (${t(`subject.${x.subject}`)})`).join('; ');
  return (
    <View testID="ladder-report-summary" style={{ gap: 2, borderLeftWidth: 4, borderColor: colors.green, paddingLeft: 8, marginVertical: 4 }}>
      <Txt bold>{t('ladderReport.summary.title')}</Txt>
      {s.nothingYet ? (
        <Txt testID="ladder-report-summary-start">{t('ladderReport.summary.nothingYet')}</Txt>
      ) : (
        <>
          <Txt testID="ladder-report-summary-well">{s.wins.length ? t('ladderReport.summary.wins', { steps: list(s.wins) }) : t('ladderReport.summary.noWins')}</Txt>
          {s.strongest ? <Txt>{t('ladderReport.summary.strongest', { subject: t(`subject.${s.strongest.subject}`), secure: s.strongest.secure, total: s.strongest.total })}</Txt> : null}
        </>
      )}
      {s.due.length ? <Txt testID="ladder-report-summary-due">{t('ladderReport.summary.due', { steps: list(s.due) })}</Txt> : null}
      <Txt testID="ladder-report-summary-next">{s.next.length ? t('ladderReport.summary.next', { steps: list(s.next) }) : t('ladderReport.summary.allSecure')}</Txt>
    </View>
  );
}

/** One subject in the one-page layout: counts, next step and the two steps either side of it. */
function SubjectBrief({ r, noted }: { r: LadderReport; noted: Noted }) {
  const t = useT();
  const at = r.next ? r.rows.findIndex((x) => x.id === r.next!.id) : r.rows.length - 1;
  const from = Math.max(0, Math.min(at - 2, r.rows.length - 5));
  const rows = r.rows.slice(from, from + 5);
  return (
    <View testID={`ladder-report-brief-${r.subject}`} style={{ flexBasis: 300, flexGrow: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 8, gap: 2 }}>
      <Txt bold>
        {SUBJECT_EMOJI[r.subject]} {t(`subject.${r.subject}`)}
      </Txt>
      <Txt variant="small">{t('ladderReport.counts', { secure: r.counts.secure, assumed: r.counts.assumed, total: r.total })}</Txt>
      {rows.map((row) => (
        <Txt key={row.id} variant="small" bold={row.state === 'next'}>
          {STATE_ICON[row.state]} {r.rows.indexOf(row) + 1}. {row.title}
          {row.lastReviewed ? ` · ${day(row.lastReviewed)}` : ''}
          {row.reviewDue && row.reviewDue <= Date.now() ? ' 🔁' : ''}
          {noted.has(row.id) ? ' · 📝' : ''}
        </Txt>
      ))}
    </View>
  );
}
