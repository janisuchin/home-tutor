/**
 * Teach together, the child's screen (D-067). It shows only what the adult publishes: the step,
 * the activity and answer buttons. Never answers, adult notes or settings. It takes the child's
 * own look (theme) from the pairing and follows the adult's step.
 */
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import {
  Button,
  Card,
  Notice,
  Pill,
  Row,
  Screen,
  SpeakButton,
  Txt,
} from "./kit";
import { Mascot } from "./Mascot";
import { colors } from "./theme";
import { setLookOverride } from "./look-override";
import { useT } from "../i18n";
import { LiveError } from "../data/live-class";
import { follow, lesson, type DeviceLessonView } from "../data/lesson";
const GameHost = React.lazy(() =>
  import("../games/GameHost").then((m) => ({ default: m.GameHost })),
);
import { GAME_IDS, type GameId } from "../core/content-types";
import { LOOK_STAGES, type ThemeId } from "../core/model";

const THEMES: string[] = [...LOOK_STAGES, "chalkboard", "notebook"];

export function LessonChild({
  code,
  first,
  onEnded,
}: {
  code: string;
  first: DeviceLessonView;
  onEnded: () => void;
}) {
  const t = useT();
  const [v, setV] = useState<DeviceLessonView>(first);
  const [error, setError] = useState("");

  useEffect(() => {
    lesson.join(code).catch(() => setError(t("join.offline")));
    const stop = follow<DeviceLessonView>({
      code,
      fetchView: () => lesson.view(code) as Promise<DeviceLessonView>,
      onState: setV,
      onError: (e) => {
        if (e instanceof LiveError && e.status === 404) onEnded();
      },
    });
    return () => {
      stop();
      setLookOverride(undefined);
    };
  }, [code]);
  useEffect(() => {
    setLookOverride(
      v.theme && THEMES.includes(v.theme) ? (v.theme as ThemeId) : undefined,
    );
  }, [v.theme]);

  if (!v.paired) {
    return (
      <Screen title={t("join.inRoom", { code })} testID="lesson-waiting">
        <Mascot size={100} mood="wave" />
        <Txt variant="h2">{t("lessonChild.waiting")}</Txt>
        <Txt>{t("lessonChild.waitingHint")}</Txt>
        {error ? <Notice tone="warn" text={error} /> : null}
      </Screen>
    );
  }
  const view = v.view;
  const err = (e: unknown) =>
    setError(
      e instanceof LiveError ? t("lessonChild.tryAgain") : t("join.offline"),
    );
  const game =
    view?.game && (GAME_IDS as readonly string[]).includes(view.game.id)
      ? { id: view.game.id as GameId, params: view.game.params }
      : undefined;
  return (
    <Screen
      title={`${v.avatar ?? "🙂"} ${v.label ?? ""}`}
      testID="lesson-child"
    >
      {!view ? (
        <Txt testID="lesson-ready">{t("lessonChild.ready")}</Txt>
      ) : (
        <>
          <Card tint={colors.primarySoft}>
            <Row>
              <Txt variant="display">{view.emoji}</Txt>
              <View style={{ flex: 1, gap: 4 }}>
                <Txt variant="h2">{view.title}</Txt>
                <Txt variant="small" testID="lesson-step-count">
                  {t("teach.stepOf", { a: view.step + 1, b: view.steps })}
                </Txt>
              </View>
              <SpeakButton
                text={[
                  view.title,
                  view.text,
                  view.question?.text,
                  ...(view.question?.options ?? []),
                ]
                  .filter(Boolean)
                  .join(". ")}
              />
            </Row>
          </Card>
          {view.paused ? (
            <Notice text={t("lessonChild.paused")} icon="⏸" />
          ) : null}
          {v.praise && Date.now() - v.praise.at < 60_000 ? (
            <Card tint={colors.greenSoft} testID="lesson-praise">
              <Txt variant="h3" accessibilityLiveRegion="polite">
                🌟 {v.praise.text}
              </Txt>
            </Card>
          ) : null}
          {view.text ? (
            <Card testID="lesson-step">
              <Txt variant="h3">{view.text}</Txt>
            </Card>
          ) : null}
          {view.question ? (
            <Card testID="lesson-question">
              <Txt variant="h2">{view.question.text}</Txt>
              {view.question.options.map((o, i) => (
                <Button
                  key={i}
                  testID={`lesson-opt-${i}`}
                  disabled={view.paused}
                  variant={v.myAnswer === i ? "primary" : "secondary"}
                  label={`${v.myAnswer === i ? "✓ " : ""}${o}`}
                  onPress={() =>
                    lesson
                      .answer(code, view.question!.q, i)
                      .then(() => setV({ ...v, myAnswer: i }))
                      .catch(err)
                  }
                />
              ))}
              {v.myAnswer !== undefined ? (
                <Txt testID="lesson-answered">{t("lessonChild.answered")}</Txt>
              ) : null}
            </Card>
          ) : null}
          {game && !view.paused ? (
            <React.Suspense fallback={null}>
              <GameHost
                game={game}
                onResult={() => lesson.signal(code, "done").catch(() => {})}
              />
            </React.Suspense>
          ) : null}
          {v.hint ? (
            <Card tint={colors.skySoft} testID="lesson-hint">
              <Txt accessibilityLiveRegion="polite">💡 {v.hint}</Txt>
            </Card>
          ) : null}
          <Row wrap>
            <Button
              testID="lesson-help"
              variant="secondary"
              icon="✋"
              label={v.help ? t("lessonChild.helpSent") : t("lessonChild.help")}
              onPress={() =>
                lesson
                  .signal(code, "help")
                  .then(() => setV({ ...v, help: true }))
                  .catch(err)
              }
            />
            <Button
              testID="lesson-done"
              icon="✓"
              label={
                v.doneStep === view.step
                  ? t("lessonChild.doneSent")
                  : t("lessonChild.done")
              }
              onPress={() =>
                lesson
                  .signal(code, "done")
                  .then(() => setV({ ...v, help: false, doneStep: view.step }))
                  .catch(err)
              }
            />
          </Row>
          {v.doneStep === view.step ? (
            <Pill text={`✓ ${t("lessonChild.doneSent")}`} />
          ) : null}
        </>
      )}
      {error ? <Notice tone="warn" text={error} /> : null}
    </Screen>
  );
}
