/**
 * Round 7 (D-094): class notes. Class summaries the adult saved at the end of a class lesson, each
 * dated: question texts, options and how many devices chose each option, with the right answer.
 * Counts only, no names. ?id= opens one note (printable); ?group= filters by classroom group.
 */
import React, { useMemo } from 'react';
import { Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Row, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { confirmAsync } from '../../ui/confirm';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
import { saveClassNote, useAppState } from '../../data/store';
import { noteTotals, noteTrend, type ClassNote } from '../../core/class-notes';
import { TrendLine } from '../../ui/TrendLine';

export default function ClassNotesScreen() {
  const t = useT();
  return (
    <ParentGate title={t('classNotes.title')}>
      <Notes />
    </ParentGate>
  );
}

function Notes() {
  const t = useT();
  const { id, group } = useLocalSearchParams<{ id?: string; group?: string }>();
  const notesMap = useAppState((s) => s.classNotes);
  const groupsMap = useAppState((s) => s.groups);
  const notes = useMemo(
    () =>
      Object.values(notesMap ?? {})
        .filter((n) => !n.deleted && (!group || n.groupId === group))
        .sort((a, b) => b.day.localeCompare(a.day) || b.createdAt - a.createdAt),
    [notesMap, group],
  );
  const note = id ? notesMap?.[id] : undefined;
  if (note && !note.deleted) return <NoteView note={note} groupName={note.groupId ? groupsMap[note.groupId]?.name : undefined} />;
  const groups = Object.values(groupsMap).filter((g) => !g.deleted && Object.values(notesMap ?? {}).some((n) => !n.deleted && n.groupId === g.id));
  return (
    <Screen title={t('classNotes.title')} testID="class-notes" back="/classroom">
      <Txt>{t('classNotes.intro')}</Txt>
      {groups.length ? (
        <Row wrap>
          <Chip label={t('classNotes.all')} selected={!group} onPress={() => router.replace('/classroom/notes')} />
          {groups.map((g) => (
            <Chip key={g.id} label={g.name} selected={group === g.id} onPress={() => router.replace(`/classroom/notes?group=${g.id}`)} />
          ))}
        </Row>
      ) : null}
      {notes.length === 0 ? <Txt testID="class-notes-empty">{t('classNotes.empty')}</Txt> : null}
      {/* Round 8 (D-101): share right over time, one line per group (or the chosen group). */}
      {(group ? groups.filter((g) => g.id === group) : groups).map((g) => {
        const pts = noteTrend(Object.values(notesMap ?? {}), g.id);
        return pts.length ? (
          <Card key={`trend-${g.id}`} testID={`class-notes-trend-${g.id}`}>
            <Txt variant="h3">📈 {t('classNotes.trend', { group: g.name })}</Txt>
            <TrendLine points={pts} label={t('classNotes.trend', { group: g.name })} testID={`class-notes-trend-line-${g.id}`} />
            <Txt variant="small">{t('classNotes.trendKey', { days: pts.length })}</Txt>
          </Card>
        ) : null;
      })}
      {notes.map((n) => {
        const tot = noteTotals(n);
        return (
          <Card key={n.id} testID="class-note" onPress={() => router.push(`/classroom/notes?id=${n.id}`)} accessibilityLabel={`${n.day} ${n.title}`}>
            <Txt bold>
              {n.day} · {n.title}
            </Txt>
            <Txt variant="small">
              {tot.rightPct !== undefined
                ? t('classNotes.lineRight', { questions: tot.questions, answers: tot.answers, pct: tot.rightPct })
                : t('classNotes.line', { questions: tot.questions, answers: tot.answers })}
              {n.groupId && groupsMap[n.groupId] ? ` · ${groupsMap[n.groupId].name}` : ''}
            </Txt>
          </Card>
        );
      })}
    </Screen>
  );
}

function NoteView({ note, groupName }: { note: ClassNote; groupName?: string }) {
  const t = useT();
  const tot = noteTotals(note);
  return (
    <Screen title={t('classNotes.title')} bg={colors.white} testID="class-note-view" back="/classroom/notes">
      <Card>
        <Txt variant="h2">{note.title}</Txt>
        <Txt testID="class-note-day">
          {note.day}
          {groupName ? ` · ${groupName}` : ''}
        </Txt>
        <Txt>
          {tot.rightPct !== undefined
            ? t('classNotes.lineRight', { questions: tot.questions, answers: tot.answers, pct: tot.rightPct })
            : t('classNotes.line', { questions: tot.questions, answers: tot.answers })}
        </Txt>
        <Txt variant="small">{t('classNotes.privacy')}</Txt>
      </Card>
      {note.rows.map((r, ri) => {
        const max = Math.max(1, ...r.counts);
        return (
          <Card key={ri} testID={`class-note-q-${ri}`} accessibilityLabel={`${r.question}: ${r.options.map((o, oi) => `${o} ${r.counts[oi] ?? 0}`).join(', ')}`}>
            <Txt variant="h3">
              {ri + 1}. {r.question}
            </Txt>
            {r.options.map((o, oi) => {
              const n = r.counts[oi] ?? 0;
              const ok = oi === r.right;
              return (
                <View key={oi} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Txt style={{ width: 140 }}>
                    {ok ? '✅ ' : ''}
                    {o}
                  </Txt>
                  <View style={{ flex: 1, height: 18, backgroundColor: colors.border, borderRadius: 6 }}>
                    <View style={{ width: `${(n / max) * 100}%`, height: 18, backgroundColor: ok ? colors.green : colors.primary, borderRadius: 6 }} />
                  </View>
                  <Txt bold testID={`class-note-q-${ri}-${oi}`} style={{ width: 32, textAlign: 'right' }}>
                    {n}
                  </Txt>
                </View>
              );
            })}
          </Card>
        );
      })}
      <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} testID="class-note-print" onPress={() => window.print()} /> : null}
        <Button
          variant="ghost"
          testID="class-note-delete"
          label={t('classNotes.delete')}
          onPress={async () => {
            if (!(await confirmAsync(t('classNotes.deleteConfirm')))) return;
            saveClassNote({ ...note, deleted: true });
            router.replace('/classroom/notes');
          }}
        />
      </View>
    </Screen>
  );
}
