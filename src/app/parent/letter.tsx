/**
 * Round 8 (D-103): a printable one-page progress letter per child for the family. It puts the ladder
 * report summary (going well, a review due, what to practise next) beside the last seven days:
 * minutes, days with learning, lessons finished, checks passed and books, in plain language, with a
 * few ways to help at home. ?child= . Made on this device; on the web Print uses the browser dialog
 * and the page is scaled to fit one A4 sheet.
 */
import React, { useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Screen, Txt } from '../../ui/kit';
import { ParentGate } from '../../ui/ParentGate';
import { colors } from '../../ui/theme';
import { useT } from '../../i18n';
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
  const { child: childId } = useLocalSearchParams<{ child: string }>();
  const child = useChild(childId);
  const events = useChildEvents(childId);
  const catalog = useCatalog();
  const family = useAppState((s) => s.family);
  const letter = useMemo(() => {
    if (!child || !catalog?.ladders) return undefined;
    const band = ageBandFor(ageFromBirth(child.birth));
    const reports = catalog.ladders.map((l) => ladderReport(l, events, band));
    const items = new Map(catalog.items.map((i) => [i.id, { title: tr(i).title, subject: i.subject }]));
    return progressLetter(reports, events, items);
  }, [child, catalog, events, tr]);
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
        {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} onPress={() => window.print()} testID="letter-print" /> : null}
      </View>
      {!letter || !s ? (
        <Txt>{t('common.loading')}</Txt>
      ) : (
        <Card>
          <Txt variant="h2" testID="letter-heading">
            ✉️ {t('letter.heading', { name })}
          </Txt>
          <Txt testID="letter-week">{t('letter.week', { from: letter.from, to: letter.to })}</Txt>
          <Txt>{family?.name ? t('letter.dearFamily', { family: family.name }) : t('letter.dear')}</Txt>

          <Txt variant="h3">{t('letter.thisWeek')}</Txt>
          {letter.quietWeek ? (
            <Txt testID="letter-quiet">{t('letter.quiet', { name })}</Txt>
          ) : (
            <Txt testID="letter-numbers">
              {t('letter.numbers', { name, minutes: letter.minutes, days: letter.activeDays, lessons: letter.lessonCount })}
              {letter.checksPassed ? ` ${t('letter.checks', { n: letter.checksPassed })}` : ''}
              {letter.books ? ` ${t('letter.books', { n: letter.books })}` : ''}
            </Txt>
          )}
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
