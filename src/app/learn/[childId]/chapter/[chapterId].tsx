/**
 * Round 23 (D-166): one chapter of a class book: the big idea on the board, what the child will
 * learn, the key words, the lessons in order, the chapter test and a note for the tutor. A planned
 * chapter shows its plan and the ladder steps that already teach part of it.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Notice, Row, Screen, Section, Txt } from '../../../../ui/kit';
import { colors } from '../../../../ui/theme';
import { useT } from '../../../../i18n';
import { useCatalog, useChild, useProgress } from '../../../../data/hooks';
import { useAppState } from '../../../../data/store';
import { learnerCountries } from '../../../../core/places';
import { coreSubjectOf } from '../../../../core/subjects';
import { useItemText } from '../../../../i18n/items';
import { addEvent } from '../../../../data/store';
import { useCourseBook } from '../../../../data/course';
import { chapterProgress, countryItems, hasFullText, isWritten, lessonOutlines, parseChapterId, testIdOf } from '../../../../core/course';
import type { LadderStep } from '../../../../core/content-types';
import { loadLadders } from '../../../../content/loader';
import { keepTrying } from '../../../../core/keep-trying';
import { stepTitle } from '../../../../i18n/steps';
import { Board, CourseLanguageNotice, Quiz, StatusPill } from '../../../../ui/Course';

export default function ChapterScreen() {
  const t = useT();
  const { childId, chapterId, test } = useLocalSearchParams<{ childId: string; chapterId: string; test?: string }>();
  const child = useChild(childId)!;
  const parsed = parseChapterId(chapterId);
  // Round 25 (D-174): the chapter's lessons and test load with it (the book is served split).
  const { book, loading, notice } = useCourseBook(parsed?.subject, parsed?.band, child.country, chapterId);
  const progress = useProgress(child);
  const chapter = book?.chapters.find((c) => c.id === chapterId);
  const cp = useMemo(() => (chapter && progress ? chapterProgress(chapter, progress.completed, progress.checkScores) : undefined), [chapter, progress]);
  const [steps, setSteps] = useState<LadderStep[]>([]);
  const [testing, setTesting] = useState(test === '1');
  const catalog = useCatalog();
  const family = useAppState((s) => s.family);
  const tx = useItemText();
  // "Your country" chapters (history, geography): the family's own country items for this band.
  const native = useMemo(
    () =>
      chapter?.country && catalog && parsed
        ? countryItems(catalog.items, coreSubjectOf, parsed.subject, parsed.band, learnerCountries(child.country, family?.country, family?.heritageCountry)).slice(0, 12)
        : [],
    [chapter?.id, catalog, parsed?.subject, parsed?.band, child.country, family?.country, family?.heritageCountry],
  );
  useEffect(() => {
    if (!chapter?.steps.length) return;
    return keepTrying(loadLadders, (ls) => {
      const all = new Map(ls.flatMap((l) => l.steps).map((s) => [s.id, s]));
      setSteps(chapter.steps.map((id) => all.get(id)).filter((s): s is LadderStep => !!s));
    });
  }, [chapter?.id]);

  const backTo = parsed ? `/learn/${childId}/book/${parsed.subject}?band=${parsed.band}` : `/learn/${childId}`;
  if (!chapter || !parsed) {
    return (
      <Screen title={loading ? t('common.loading') : t('course.notFound')} back={backTo} testID="course-chapter-missing">
        {!loading ? <Notice tone="warn" text={t('course.missing')} /> : null}
      </Screen>
    );
  }
  // Round 25 (D-174): written from the contents' outline; the lessons and test come with the chapter's part.
  const written = isWritten(chapter);
  return (
    <Screen title={`${t('course.chapterN', { n: chapter.n })}: ${chapter.title}`} back={backTo} testID="course-chapter">
      <CourseLanguageNotice notice={notice(chapter.id)} />
      <Row>
        <Txt variant="label" style={{ flex: 1 }}>
          {t('course.yearOf', { band: parsed.band, subject: t(`subject.${parsed.subject}`) })}
        </Txt>
        {cp ? <StatusPill status={cp.status} testID="chapter-status" /> : null}
      </Row>
      <Board title={t('course.bigIdea')} lines={[chapter.bigIdea]} testID="chapter-big-idea" />
      <Section title={`🎯 ${t('course.youWillLearn')}`} testID="chapter-learn">
        <View style={{ gap: 4 }}>
          {chapter.learn.map((l, i) => (
            <Txt key={i}>• {l}</Txt>
          ))}
        </View>
      </Section>
      {chapter.words.length ? (
        <Section title={`🔤 ${t('course.keyWords')}`} testID="chapter-words">
          <Card>
            {chapter.words.map((w, i) => (
              <Txt key={i}>
                <Txt bold>{w.word}</Txt>
                {w.meaning ? `: ${w.meaning}` : ''}
              </Txt>
            ))}
          </Card>
        </Section>
      ) : null}

      <Section title={`📚 ${t('course.lessons')}`} testID="chapter-lessons">
        {written ? (
          <View style={{ gap: 10 }}>
            {!hasFullText(chapter) && !loading ? <Notice tone="warn" testID="chapter-part-missing" text={t('course.partMissing')} /> : null}
            {lessonOutlines(chapter).map((l, i) => {
              const done = !!progress?.completed.has(l.id);
              return (
                <Card key={l.id} testID={`lesson-${l.id}`} tint={done ? colors.greenSoft : undefined} onPress={() => router.push(`/learn/${childId}/lesson/${l.id}`)} accessibilityLabel={`${t('course.lessonN', { n: i + 1 })}: ${l.title}`}>
                  <Row>
                    <Txt variant="label" style={{ flex: 1 }}>
                      {done ? '✔ ' : ''}
                      {t('course.lessonN', { n: i + 1 })} · {t('course.minutes', { n: l.minutes })}
                    </Txt>
                  </Row>
                  <Txt variant="h3">{l.title}</Txt>
                  <Txt variant="small">{l.goal}</Txt>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card testID="chapter-planned">
            <Notice icon="🛠️" text={t('course.plannedNotice')} />
            {chapter.plan.map((p, i) => (
              <Txt key={i}>
                {i + 1}. {p}
              </Txt>
            ))}
          </Card>
        )}
      </Section>

      {written && chapter.test?.length ? (
        <Section title={`📝 ${t('course.chapterTest')}`} testID="chapter-test">
          {cp?.testScore !== undefined ? <Txt variant="small">{t('course.bestTest', { n: Math.round(cp.testScore * 100) })}</Txt> : null}
          {testing ? (
            <Quiz
              questions={chapter.test}
              testID="chapter-quiz"
              onDone={(score) => addEvent({ childId, type: 'check', itemId: testIdOf(chapter.id), score, by: 'child' })}
            />
          ) : (
            <Row wrap>
              <Button testID="chapter-test-start" icon="📝" label={t('course.takeTest')} onPress={() => setTesting(true)} />
              <Txt variant="small">{t('course.testHint', { n: chapter.test.length })}</Txt>
            </Row>
          )}
        </Section>
      ) : null}

      {chapter.country ? (
        <Section title={`🏳️ ${t('course.yourCountry')}`} testID="chapter-country">
          {native.length ? (
            <View style={{ gap: 8 }}>
              {native.map((it) => (
                <Card key={it.id} testID={`chapter-country-${it.id}`} onPress={() => router.push(`/learn/${childId}/item/${it.id}`)}>
                  <Txt variant="h3">
                    {it.emoji} {tx(it).title}
                  </Txt>
                </Card>
              ))}
            </View>
          ) : (
            <Txt variant="small">{t('course.noCountry')}</Txt>
          )}
        </Section>
      ) : null}

      {steps.length ? (
        <Section title={`🪜 ${written ? t('course.morePractice') : t('course.meanwhile')}`} testID="chapter-steps">
          <View style={{ gap: 8 }}>
            {steps.map((s) => (
              <Card key={s.id} testID={`chapter-step-${s.id}`} onPress={() => router.push(`/learn/${childId}/item/${s.lessons[0]}`)}>
                <Txt variant="h3">{stepTitle(s)}</Txt>
                <Txt variant="small">{t('course.stepBand', { band: s.band })}</Txt>
              </Card>
            ))}
          </View>
        </Section>
      ) : null}

      <Card tint={colors.amberSoft} testID="chapter-tutor">
        <Txt variant="label">👩‍🏫 {t('course.forTutor')}</Txt>
        <Txt>
          <Txt bold>{t('course.hardPart')}: </Txt>
          {chapter.hardPart}
        </Txt>
        <Txt>
          <Txt bold>{t('course.teachTip')}: </Txt>
          {chapter.teachTip}
        </Txt>
      </Card>
      {chapter.boards.length ? (
        <Txt variant="small" testID="chapter-boards">
          {t('course.taughtIn')} {chapter.boards.map((b) => `${b.board} (${b.where})`).join(' · ')}
        </Txt>
      ) : null}
    </Screen>
  );
}
