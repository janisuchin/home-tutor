/**
 * Round 23 (D-166): pieces of the class book screens. The Board shows what a teacher would write on
 * the board (chalk on green, in every look), the tutor guide is the step-by-step script for a parent
 * who is not a teacher, and the Quiz is the chapter test (answers shown after the child hands it in).
 */
import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import type { CheckQuestion, CourseExample, TutorScript } from '../core/content-types';
import type { ChapterStatus } from '../core/course';
import { PASS_MARK, isAlignedLine, scoreTest } from '../core/course';
import { Button, Card, Notice, Pill, Row, SpeakButton, Txt } from './kit';
import { colors, radius, space, useTheme } from './theme';
import { useT } from '../i18n';
import { BOARD } from './looks';
import type { CourseTextNotice } from '../i18n/course-text';

/** Chalk on a green board with a wooden frame: high contrast in every look (WCAG AA well above 4.5:1). */
export { BOARD };

/** Column sums and grids line up only in an even-width font. */
const MONO = Platform.select({ web: 'ui-monospace, Menlo, Consolas, "Courier New", monospace', ios: 'Menlo', default: 'monospace' });

export function Board({ lines, title, testID }: { lines: string[]; title?: string; testID?: string }) {
  const th = useTheme();
  if (!lines.length) return null;
  return (
    <View
      testID={testID}
      accessibilityLabel={[title, ...lines].filter(Boolean).join('. ')}
      style={{ backgroundColor: BOARD.bg, borderColor: BOARD.frame, borderWidth: th.layout === 'phone' ? 5 : 8, borderRadius: Math.round(radius.sm * th.round), padding: space.lg, gap: 6 }}
    >
      {title ? (
        <Txt variant="label" color={BOARD.chalk}>
          {title}
        </Txt>
      ) : null}
      {lines.map((l, i) =>
        isAlignedLine(l) ? (
          <Txt key={i} variant="body" color={BOARD.text} style={{ fontFamily: MONO }}>
            {l}
          </Txt>
        ) : (
          <Txt key={i} variant="h3" color={BOARD.text} style={{ fontFamily: th.headingFont }}>
            {l}
          </Txt>
        ),
      )}
    </View>
  );
}

/**
 * Round 24 (D-170): what a Hindi or Gujarati family is told about the language of the class book: the
 * whole book still in English, some chapters still in English, or this chapter's lessons in English.
 */
export function CourseLanguageNotice({ notice }: { notice: CourseTextNotice }) {
  const t = useT();
  if (!notice) return null;
  const key = notice === 'book-english' ? 'course.inEnglish' : notice === 'some-english' ? 'course.someInEnglish' : 'course.chapterInEnglish';
  return <Notice icon="🔤" text={t(key)} testID={`course-${notice}`} />;
}

/** Round 24 (D-170): the small In English tag on a chapter whose lessons are not translated yet. */
export function EnglishTag({ testID }: { testID?: string }) {
  const t = useT();
  return (
    <View testID={testID}>
      <Pill text={`🔤 ${t('course.englishTag')}`} fg={colors.text} bg={colors.amberSoft} />
    </View>
  );
}

export function StatusPill({ status, testID }: { status: ChapterStatus; testID?: string }) {
  const t = useT();
  const map: Record<ChapterStatus, { icon: string; fg: string; bg: string }> = {
    done: { icon: '✔', fg: colors.green, bg: colors.greenSoft },
    started: { icon: '◐', fg: colors.sky, bg: colors.skySoft },
    todo: { icon: '○', fg: colors.text, bg: colors.surfaceAlt },
    planned: { icon: '…', fg: colors.muted, bg: colors.surfaceAlt },
  };
  const m = map[status];
  return (
    <View testID={testID}>
      <Pill text={`${m.icon} ${t(`course.status.${status}`)}`} fg={m.fg} bg={m.bg} />
    </View>
  );
}

/** The tutor's script for one lesson, folded away until the adult opens it. */
export function TutorGuide({ script, testID }: { script: TutorScript; testID?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <Card tint={colors.amberSoft} testID={testID}>
      <Row>
        <Txt variant="h3" style={{ flex: 1 }}>
          👩‍🏫 {t('course.tutorGuide')}
        </Txt>
        <Button small variant="ghost" testID={testID ? `${testID}-toggle` : undefined} label={open ? t('course.hide') : t('course.show')} onPress={() => setOpen(!open)} />
      </Row>
      {!open ? <Txt variant="small">{t('course.tutorGuideHint')}</Txt> : null}
      {open ? (
        <View style={{ gap: 8 }} testID={testID ? `${testID}-open` : undefined}>
          <Txt variant="label">{t('course.prepare')}</Txt>
          <Txt>{script.prepare}</Txt>
          <Txt variant="label">{t('course.steps')}</Txt>
          {script.steps.map((s, i) => (
            <Txt key={i}>
              {i + 1}. {s}
            </Txt>
          ))}
          <Txt variant="label">{t('course.mistakes')}</Txt>
          {script.mistakes.map((s, i) => (
            <Txt key={i}>• {s}</Txt>
          ))}
          <Txt variant="label">{t('course.ifStuck')}</Txt>
          <Txt>{script.ifStuck}</Txt>
          <Txt variant="label">{t('course.stretch')}</Txt>
          <Txt>{script.stretch}</Txt>
        </View>
      ) : null}
    </Card>
  );
}

export function Example({ ex, n }: { ex: CourseExample; n: number }) {
  const t = useT();
  return (
    <Card testID={`course-example-${n}`}>
      <Row>
        <Txt variant="label" style={{ flex: 1 }}>
          {t('course.exampleN', { n })}
        </Txt>
        <SpeakButton text={[ex.problem, ...ex.steps, ex.answer].join('. ')} />
      </Row>
      <Txt variant="h3">{ex.problem}</Txt>
      {ex.steps.map((s, i) => (
        <Txt key={i}>
          {i + 1}. {s}
        </Txt>
      ))}
      <Txt bold color={colors.green}>
        ➜ {ex.answer}
      </Txt>
    </Card>
  );
}

/** The chapter test: pick an answer for each question, hand it in, then see the score and every explanation. */
export function Quiz({ questions, onDone, testID }: { questions: CheckQuestion[]; onDone: (score: number) => void; testID?: string }) {
  const t = useT();
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const [score, setScore] = useState<number>();
  const all = answers.every((a) => a !== undefined);
  return (
    <View style={{ gap: space.md }} testID={testID}>
      {questions.map((q, qi) => {
        const picked = answers[qi];
        // The same fixed mix of the options as the practice questions, so the right answer is not always first.
        const order = q.options.map((_, i) => i).sort((a, b) => ((a * 7 + q.question.length) % 5) - ((b * 7 + q.question.length) % 5));
        return (
          <Card key={qi} testID={`test-q-${qi}`}>
            <Row>
              <Txt variant="h3" style={{ flex: 1 }}>
                {qi + 1}. {q.question}
              </Txt>
              <SpeakButton text={`${q.question}. ${q.options.join('. ')}`} />
            </Row>
            {order.map((oi) => {
              const o = q.options[oi];
              const chosen = picked === oi;
              const marked = score !== undefined;
              const right = oi === q.answer;
              return (
                <Button
                  key={oi}
                  testID={`test-q-${qi}-${oi}`}
                  disabled={marked}
                  variant={marked ? (right ? 'secondary' : chosen ? 'danger' : 'ghost') : chosen ? 'primary' : 'ghost'}
                  label={`${marked && right ? '✓ ' : marked && chosen ? '✗ ' : chosen ? '● ' : ''}${o}`}
                  onPress={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                />
              );
            })}
            {score !== undefined ? <Notice tone={picked === q.answer ? 'ok' : 'info'} text={q.explain} /> : null}
          </Card>
        );
      })}
      {score === undefined ? (
        <Button
          testID="test-submit"
          icon="📝"
          disabled={!all}
          label={all ? t('course.handIn') : t('course.answerAll')}
          onPress={() => {
            const s = scoreTest(answers, questions.map((q) => q.answer));
            setScore(s);
            onDone(s);
          }}
        />
      ) : (
        <Card tint={score >= PASS_MARK ? colors.greenSoft : colors.amberSoft} testID="test-result">
          <Txt variant="h2" accessibilityLiveRegion="polite">
            {score >= PASS_MARK ? '🎓 ' : '🔁 '}
            {t('course.testScore', { a: Math.round(score * questions.length), b: questions.length })}
          </Txt>
          <Txt>{score >= PASS_MARK ? t('course.testPassed') : t('course.testAgain')}</Txt>
          {score < PASS_MARK ? (
            <Button
              testID="test-retry"
              variant="secondary"
              label={t('course.tryAgain')}
              onPress={() => {
                setAnswers(questions.map(() => undefined));
                setScore(undefined);
              }}
            />
          ) : null}
        </Card>
      )}
    </View>
  );
}
