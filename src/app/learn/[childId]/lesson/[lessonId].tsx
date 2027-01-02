/**
 * Round 23 (D-166): one class-book lesson, page by page like a lesson in class: the goal and a
 * warm-up, the teaching pages with board notes, worked examples, a question done together, practice
 * on your own, and the points to remember. The tutor's script sits above every page. Finishing
 * writes a `completed` event (lesson id, minutes) and a `check` event with the practice first tries.
 */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Notice, ProgressBar, Row, Screen, SpeakButton, Txt } from '../../../../ui/kit';
import { colors } from '../../../../ui/theme';
import { useT } from '../../../../i18n';
import { useChild } from '../../../../data/hooks';
import { addEvent } from '../../../../data/store';
import { useCourseBook } from '../../../../data/course';
import { findInBook, lessonAfter, parseChapterId, parseLessonId } from '../../../../core/course';
import type { CourseLesson } from '../../../../core/content-types';
import { Board, CourseLanguageNotice, Example, TutorGuide } from '../../../../ui/Course';
import type { CourseTextNotice } from '../../../../i18n/course-text';
import { Practice } from '../../../../ui/Practice';

/** `page` is the number of a teaching page: the tutor guide says "Read page 3" and means these, so only these are numbered (D-294). */
type Slide = { key: string; title: string; page?: number };

function slidesFor(l: CourseLesson, t: (k: string, v?: Record<string, string | number>) => string): Slide[] {
  return [
    { key: 'start', title: t('course.page.start') },
    ...l.pages.map((p, i) => ({ key: `page-${i}`, title: p.heading, page: i + 1 })),
    { key: 'examples', title: t('course.page.examples') },
    { key: 'together', title: t('course.page.together') },
    { key: 'practice', title: t('course.page.practice') },
    { key: 'remember', title: t('course.page.remember') },
  ];
}

export default function LessonScreen() {
  const t = useT();
  const { childId, lessonId } = useLocalSearchParams<{ childId: string; lessonId: string }>();
  const child = useChild(childId)!;
  const lp = parseLessonId(lessonId);
  const parsed = lp ? parseChapterId(lp.chapterId) : undefined;
  const { book, loading, notice } = useCourseBook(parsed?.subject, parsed?.band, child.country, lp?.chapterId);
  const found = book ? findInBook(book, lessonId) : undefined;
  if (!found?.lesson || !parsed) {
    return (
      <Screen title={loading ? t('common.loading') : t('course.notFound')} back={lp ? `/learn/${childId}/chapter/${lp.chapterId}` : `/learn/${childId}`} testID="course-lesson-missing">
        {!loading ? <Notice tone="warn" text={t('course.missing')} /> : null}
      </Screen>
    );
  }
  return <Player key={lessonId} childId={childId} lesson={found.lesson} index={found.index ?? 0} chapterId={found.chapter.id} chapterN={found.chapter.n} next={lessonAfter(found.chapter, lessonId)} hasTest={!!found.chapter.test?.length} langNotice={notice(found.chapter.id)} />;
}

function Player({ childId, lesson, index, chapterId, chapterN, next, hasTest, langNotice }: { childId: string; lesson: CourseLesson; index: number; chapterId: string; chapterN: number; next?: CourseLesson; hasTest: boolean; langNotice: CourseTextNotice }) {
  const t = useT();
  const slides = useMemo(() => slidesFor(lesson, t), [lesson]);
  const [i, setI] = useState(0);
  const [finished, setFinished] = useState(false);
  const firstTries = useRef(new Map<number, boolean>());
  const startedAt = useRef(Date.now());
  const slide = slides[i];
  const where = slide.page ? `${t('course.pageOf', { a: slide.page, b: lesson.pages.length })} · ${slide.title}` : slide.title;
  const last = i === slides.length - 1;
  const right = [...firstTries.current.values()].filter(Boolean).length;

  const finish = () => {
    const minutes = Math.max(1, Math.min(lesson.minutes * 2, Math.round((Date.now() - startedAt.current) / 60000)));
    addEvent({ childId, type: 'completed', itemId: lesson.id, by: 'child', minutes });
    if (firstTries.current.size) addEvent({ childId, type: 'check', itemId: lesson.id, score: right / lesson.practice.length, by: 'child' });
    setFinished(true);
  };

  return (
    <Screen title={`${t('course.lessonN', { n: index + 1 })}: ${lesson.title}`} back={`/learn/${childId}/chapter/${chapterId}`} testID="course-lesson">
      <CourseLanguageNotice notice={langNotice} />
      <Txt variant="label">
        {t('course.chapterN', { n: chapterN })} · {t('course.minutes', { n: lesson.minutes })}
      </Txt>
      <TutorGuide script={lesson.tutor} testID="tutor-guide" />
      {finished ? (
        <Card tint={colors.greenSoft} testID="lesson-finished">
          <Txt variant="h2" accessibilityLiveRegion="polite">
            🎓 {t('course.lessonDone')}
          </Txt>
          {firstTries.current.size ? <Txt>{t('course.practiceScore', { a: right, b: lesson.practice.length })}</Txt> : null}
          <Row wrap>
            {next ? <Button testID="lesson-next-lesson" icon="▶" label={`${t('course.nextLesson')}: ${next.title}`} onPress={() => router.replace(`/learn/${childId}/lesson/${next.id}`)} /> : null}
            {!next && hasTest ? <Button testID="lesson-to-test" icon="📝" label={t('course.takeTest')} onPress={() => router.replace(`/learn/${childId}/chapter/${chapterId}?test=1`)} /> : null}
            <Button variant="ghost" label={t('course.backToChapter')} onPress={() => router.replace(`/learn/${childId}/chapter/${chapterId}`)} />
          </Row>
        </Card>
      ) : (
        <>
          <View style={{ gap: 4 }}>
            <Txt variant="small" testID="lesson-page-count">
              {where}
            </Txt>
            <ProgressBar value={(i + 1) / slides.length} label={where} />
          </View>
          <View testID={`lesson-slide-${slide.key}`} style={{ gap: 12 }}>
            <SlideBody lesson={lesson} slide={slide} onPractice={(qi, ok) => !firstTries.current.has(qi) && firstTries.current.set(qi, ok)} />
          </View>
          <Row wrap style={{ justifyContent: 'space-between' }}>
            <Button testID="lesson-prev" variant="ghost" icon="◀" label={t('course.prev')} disabled={i === 0} onPress={() => setI(i - 1)} />
            {last ? (
              <Button testID="lesson-finish" icon="✔" label={t('course.finish')} onPress={finish} />
            ) : (
              <Button testID="lesson-next" icon="▶" label={t('course.next')} onPress={() => setI(i + 1)} />
            )}
          </Row>
        </>
      )}
    </Screen>
  );
}

function SlideBody({ lesson, slide, onPractice }: { lesson: CourseLesson; slide: Slide; onPractice: (qi: number, ok: boolean) => void }) {
  const t = useT();
  if (slide.key === 'start') {
    return (
      <>
        <Board title={t('course.todayGoal')} lines={[lesson.goal]} testID="lesson-goal" />
        <Card tint={colors.skySoft}>
          <Row>
            <Txt variant="label" style={{ flex: 1 }}>
              💡 {t('course.whyMatters')}
            </Txt>
            <SpeakButton text={lesson.hook} />
          </Row>
          <Txt>{lesson.hook}</Txt>
        </Card>
        {lesson.warmUp ? <Practice q={lesson.warmUp} id="warm" label={`🔁 ${t('course.warmUp')}`} /> : null}
      </>
    );
  }
  if (slide.key.startsWith('page-')) {
    const p = lesson.pages[Number(slide.key.slice(5))];
    return (
      <>
        <Card>
          <Row>
            <Txt variant="h2" style={{ flex: 1 }}>
              {p.heading}
            </Txt>
            <SpeakButton text={`${p.heading}. ${p.text}`} />
          </Row>
          <Txt>{p.text}</Txt>
        </Card>
        {p.board?.length ? <Board title={t('course.onTheBoard')} lines={p.board} testID="lesson-board" /> : null}
        {p.check ? <Practice q={p.check} id={`page-${slide.key}`} label={`✋ ${t('course.doYouFollow')}`} /> : null}
      </>
    );
  }
  if (slide.key === 'examples') return <>{lesson.examples.map((ex, n) => <Example key={n} ex={ex} n={n + 1} />)}</>;
  if (slide.key === 'together')
    return (
      <>
        <Notice icon="🤝" text={t('course.togetherHint')} />
        {lesson.together.map((q, n) => (
          <Practice key={n} q={q} id={`together-${n}`} />
        ))}
      </>
    );
  if (slide.key === 'practice')
    return (
      <>
        <Notice icon="🙋" text={t('course.practiceHint')} />
        {lesson.practice.map((q, n) => (
          <Practice key={n} q={q} id={`p-${n}`} label={t('course.questionN', { n: n + 1 })} onAnswer={(ok) => onPractice(n, ok)} />
        ))}
      </>
    );
  return (
    <>
      <Board title={`📌 ${t('course.remember')}`} lines={lesson.remember} testID="lesson-remember" />
      {lesson.activity ? (
        <Card tint={colors.tealSoft} testID="lesson-activity">
          <Txt variant="h3">🧪 {lesson.activity.title}</Txt>
          <Txt variant="label">{t('course.youNeed')}</Txt>
          <Txt>{lesson.activity.materials.join(', ')}</Txt>
          {lesson.activity.steps.map((s, n) => (
            <Txt key={n}>
              {n + 1}. {s}
            </Txt>
          ))}
          {lesson.activity.safety ? <Notice tone="warn" icon="⚠️" text={lesson.activity.safety} /> : null}
        </Card>
      ) : null}
    </>
  );
}
