/**
 * Round 23 (D-166): the class book of one subject: the chapters of the child's age band in school
 * order (another band can be opened), what to do next, and a short guide for the adult.
 */
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Notice, ProgressBar, Row, Screen, Section, Txt } from '../../../../ui/kit';
import { colors } from '../../../../ui/theme';
import { useT } from '../../../../i18n';
import { useChild, useProgress } from '../../../../data/hooks';
import { useCourseBook } from '../../../../data/course';
import { AGE_BANDS, type AgeBand } from '../../../../core/content-types';
import { ageBandFor, ageFromBirth } from '../../../../core/model';
import { bookProgress, isCourseSubject } from '../../../../core/course';
import { SUBJECT_EMOJI } from '../../../../core/subjects';
import { CourseLanguageNotice, EnglishTag, StatusPill } from '../../../../ui/Course';

export default function BookScreen() {
  const t = useT();
  const { childId, subject: raw, band: rawBand } = useLocalSearchParams<{ childId: string; subject: string; band?: string }>();
  const subject = isCourseSubject(raw) ? raw : 'mathematics';
  const child = useChild(childId)!;
  const own = ageBandFor(ageFromBirth(child.birth));
  const band: AgeBand = (AGE_BANDS as readonly string[]).includes(rawBand ?? '') ? (rawBand as AgeBand) : own;
  const { book, loading, notice } = useCourseBook(subject, band, child.country);
  const bookNotice = notice();
  const progress = useProgress(child);
  const bp = useMemo(() => (book && progress ? bookProgress(book, progress.completed, progress.checkScores) : undefined), [book, progress]);
  const title = `📖 ${t('course.bookTitle', { subject: t(`subject.${subject}`) })}`;
  const next = bp?.next;

  return (
    <Screen title={title} back={`/learn/${childId}/subject/${subject}`} testID="course-book">
      <Choice
        testID="course-band"
        value={band}
        onChange={(b) => router.replace(`/learn/${childId}/book/${subject}?band=${b}`)}
        options={AGE_BANDS.map((b) => ({ value: b, label: b === own ? `${t('course.ages', { band: b })} ★` : t('course.ages', { band: b }) }))}
      />
      <CourseLanguageNotice notice={bookNotice} />
      {loading ? <Txt>{t('common.loading')}</Txt> : null}
      {!loading && !book ? <Notice tone="warn" text={t('course.missing')} testID="course-missing" /> : null}
      {book && bp ? (
        <>
          <Card tint={colors.primarySoft} testID="course-next">
            <Txt variant="label">{t('course.yearOf', { band, subject: t(`subject.${subject}`) })}</Txt>
            <Txt>{t('course.chaptersCount', { n: book.chapters.length, w: bp.written, d: bp.done })}</Txt>
            <ProgressBar value={book.chapters.length ? bp.done / book.chapters.length : 0} label={title} />
            {next ? (
              <>
                <Txt variant="h3">
                  {t('course.chapterN', { n: next.chapter.n })}: {next.chapter.title}
                </Txt>
                <Txt variant="small">{next.lesson ? `${t('course.nextLesson')}: ${next.lesson.title}` : t('course.nextTest')}</Txt>
                <Row wrap>
                  <Button
                    testID="course-continue"
                    icon="▶"
                    label={next.lesson ? t('course.continue') : t('course.takeTest')}
                    onPress={() => router.push(next.lesson ? `/learn/${childId}/lesson/${next.lesson.id}` : `/learn/${childId}/chapter/${next.chapter.id}?test=1`)}
                  />
                </Row>
              </>
            ) : (
              <Txt>{bp.written ? t('course.allWrittenDone') : t('course.noneWritten')}</Txt>
            )}
          </Card>
          <Card tint={colors.amberSoft} testID="course-intro">
            <Txt variant="label">👩‍🏫 {t('course.forTutor')}</Txt>
            <Txt>{book.intro}</Txt>
            <Txt variant="small">{t('course.howToUse')}</Txt>
          </Card>
          <Section title={`🗂️ ${t('course.contents')}`} testID="course-contents">
            <View style={{ gap: 10 }}>
              {bp.chapters.map((c) => (
                <Card key={c.chapter.id} testID={`chapter-${c.chapter.id}`} onPress={() => router.push(`/learn/${childId}/chapter/${c.chapter.id}`)} accessibilityLabel={`${t('course.chapterN', { n: c.chapter.n })}: ${c.chapter.title}`}>
                  <Row>
                    <Txt variant="label" style={{ flex: 1 }}>
                      {SUBJECT_EMOJI[subject]} {t('course.chapterN', { n: c.chapter.n })}
                    </Txt>
                    {bookNotice === 'some-english' && notice(c.chapter.id) === 'chapter-english' ? <EnglishTag testID={`english-${c.chapter.id}`} /> : null}
                    <StatusPill status={c.status} />
                  </Row>
                  <Txt variant="h3">{c.chapter.title}</Txt>
                  <Txt variant="small">{c.chapter.bigIdea}</Txt>
                  {c.written ? (
                    <Txt variant="small">
                      {t('course.lessonsDone', { a: c.lessonsDone, b: c.lessons })}
                      {c.testScore !== undefined ? ` · ${t('course.bestTest', { n: Math.round(c.testScore * 100) })}` : ''}
                    </Txt>
                  ) : (
                    <Txt variant="small">{c.chapter.steps.length ? t('course.plannedWithSteps', { n: c.chapter.steps.length }) : t('course.planned')}</Txt>
                  )}
                </Card>
              ))}
            </View>
          </Section>
          <Txt variant="small">{t('course.boardsNote')}</Txt>
        </>
      ) : null}
      {book && !progress ? <Txt>{t('common.loading')}</Txt> : null}
    </Screen>
  );
}
