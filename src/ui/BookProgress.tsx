/**
 * Round 23 (D-166): the class books on the parent's child page: per subject, the chapters done in the
 * child's age band and what comes next, with a button that opens the book.
 */
import React, { useMemo } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, ProgressBar, Row, Txt } from './kit';
import { useT } from '../i18n';
import { useCourseBook } from '../data/course';
import { bookProgress } from '../core/course';
import { COURSE_SUBJECTS, type AgeBand, type CourseSubject } from '../core/content-types';
import type { Child } from '../core/model';
import { SUBJECT_EMOJI } from '../core/subjects';

function One({ child, subject, band, completed, scores }: { child: Child; subject: CourseSubject; band: AgeBand; completed: ReadonlyMap<string, number>; scores: ReadonlyMap<string, number> }) {
  const t = useT();
  const { book } = useCourseBook(subject, band, child.country);
  const bp = useMemo(() => (book ? bookProgress(book, completed, scores) : undefined), [book, completed, scores]);
  return (
    <Card testID={`parent-book-${subject}`}>
      <Row>
        <Txt variant="label" style={{ flex: 1 }}>
          {SUBJECT_EMOJI[subject]} {t('course.bookTitle', { subject: t(`subject.${subject}`) })}
        </Txt>
        <Button small variant="soft" label={t('course.open')} onPress={() => router.push(`/learn/${child.id}/book/${subject}`)} />
      </Row>
      {book && bp ? (
        <>
          <Txt variant="small">{t('course.chaptersCount', { n: book.chapters.length, w: bp.written, d: bp.done })}</Txt>
          <ProgressBar value={book.chapters.length ? bp.done / book.chapters.length : 0} label={subject} />
          {bp.next ? (
            <Txt variant="small">
              {t('course.chapterN', { n: bp.next.chapter.n })}: {bp.next.chapter.title}
              {bp.next.lesson ? ` · ${t('course.nextLesson')}: ${bp.next.lesson.title}` : ` · ${t('course.nextTest')}`}
            </Txt>
          ) : null}
        </>
      ) : (
        <Txt variant="small">{t('common.loading')}</Txt>
      )}
    </Card>
  );
}

export function BookProgressList({ child, band, completed, scores }: { child: Child; band: AgeBand; completed: ReadonlyMap<string, number>; scores: ReadonlyMap<string, number> }) {
  return (
    <View style={{ gap: 8 }}>
      {COURSE_SUBJECTS.map((s) => (
        <One key={s} child={child} subject={s} band={band} completed={completed} scores={scores} />
      ))}
    </View>
  );
}
