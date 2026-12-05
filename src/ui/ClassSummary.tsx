/**
 * Round 6: the class summary at the end of a class-mode lesson. One answer chart per question asked:
 * how many devices chose each option, with the right answer marked from the adult's own lesson plan.
 * Counts only: no names, no device numbers, nothing saved to any record. Printable on the web.
 */
import React from 'react';
import { View } from 'react-native';
import { Card, Txt } from './kit';
import { colors } from './theme';
import { useT } from '../i18n';
import type { QuestionTally } from '../core/lesson-room';
import { summaryRows, type LessonStep } from '../core/lesson-plan';

export function ClassSummary({ title, tallies, steps }: { title: string; tallies: QuestionTally[]; steps: LessonStep[] }) {
  const t = useT();
  const rows = summaryRows(tallies, steps);
  return (
    <>
      <Card>
        <Txt variant="h2">{title}</Txt>
        <Txt testID="class-summary-count">{t('classSummary.count', { n: rows.length })}</Txt>
        <Txt variant="small">{t('classSummary.privacy')}</Txt>
      </Card>
      {rows.length === 0 ? <Txt testID="class-summary-empty">{t('classSummary.empty')}</Txt> : null}
      {rows.map((r, ri) => {
        const max = Math.max(1, ...r.counts);
        return (
          <Card key={`${r.step}-${r.q}`} testID={`class-summary-q-${ri}`} accessibilityLabel={`${r.question}: ${r.options.map((o, oi) => `${o} ${r.counts[oi] ?? 0}`).join(', ')}`}>
            <Txt variant="h3">
              {ri + 1}. {r.question}
            </Txt>
            <Txt variant="small">
              {t('classSummary.answered', { n: r.answered })}
              {r.rightPct !== undefined ? ` · ${t('classSummary.rightPct', { pct: r.rightPct })}` : ''}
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
                  <Txt bold testID={`class-summary-q-${ri}-${oi}`} style={{ width: 32, textAlign: 'right' }}>
                    {n}
                  </Txt>
                </View>
              );
            })}
          </Card>
        );
      })}
    </>
  );
}
