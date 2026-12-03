/**
 * Teach together, the adult's screen (D-067). The adult starts a lesson from a signed-in session,
 * shows a QR code or the 6-character code, pairs each child's device that joins, and walks through
 * the steps. Only the adult's screen shows adult notes, safety notes and the answer key. Progress is
 * written to each paired child's record on this device, so it syncs the normal way.
 * Without an account (or offline) the same-device mode stays: open the lesson on this screen.
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { QR } from "../ui/QR";
import { router, useLocalSearchParams } from "expo-router";
import {
  Button,
  Card,
  Field,
  Notice,
  Pill,
  Row,
  SafetyBadge,
  Screen,
  Section,
  Txt,
} from "../ui/kit";
import { colors } from "../ui/theme";
import { ParentGate } from "../ui/ParentGate";
import { themeForChild } from "../ui/looks";
import { useT } from "../i18n";
import { useChildren, useItem } from "../data/hooks";
import { addEvent, useAppState } from "../data/store";
import { publicBase } from "../data/api";
import { LiveError } from "../data/live-class";
import {
  follow,
  lesson,
  type HostLessonView,
  type LinkMode,
} from "../data/lesson";
import { checkScore, childView, lessonSteps } from "../core/lesson-plan";
import { localise, learnerCountries } from "../core/places";

const SESSION_KEY = "home-tutor:teach";

export default function TeachScreen() {
  const t = useT();
  return (
    <ParentGate title={t("teach.title")} optional>
      <Teach />
    </ParentGate>
  );
}

function Teach() {
  const t = useT();
  const params = useLocalSearchParams<{ item?: string; child?: string }>();
  const account = useAppState((s) => s.account);
  const family = useAppState((s) => s.family);
  const kids = useChildren();
  const { item: raw, loading } = useItem(params.item);
  const country = learnerCountries(
    kids.find((k) => k.id === params.child)?.country,
    family?.country,
    family?.heritageCountry,
  ).home;
  const item = useMemo(
    () => (raw ? localise(raw, country) : undefined),
    [raw, country],
  );
  const steps = useMemo(() => (item ? lessonSteps(item) : []), [item]);

  const [room, setRoom] = useState<{ code: string; hostKey: string }>();
  const [host, setHost] = useState<HostLessonView>();
  const [mode, setMode] = useState<LinkMode>();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const answersSeen = useRef(new Map<string, Map<number, number>>()); // device -> q -> option

  // Keep a started lesson across a reload of this screen (same tab only).
  useEffect(() => {
    try {
      const s = JSON.parse(
        globalThis.sessionStorage?.getItem(SESSION_KEY) ?? "null",
      );
      if (s?.item === params.item && s.code && s.hostKey) {
        setRoom({ code: s.code, hostKey: s.hostKey });
        setI(s.i ?? 0);
      }
    } catch {
      /* none */
    }
  }, [params.item]);
  useEffect(() => {
    if (!room) return;
    try {
      globalThis.sessionStorage?.setItem(
        SESSION_KEY,
        JSON.stringify({ ...room, item: params.item, i }),
      );
    } catch {
      /* private mode */
    }
  }, [room, i, params.item]);

  useEffect(() => {
    if (!room) return;
    return follow<HostLessonView>({
      code: room.code,
      hostKey: room.hostKey,
      fetchView: () => lesson.host(room.code, room.hostKey),
      onState: (v) => {
        setHost(v);
        for (const a of v.answers) {
          const m = answersSeen.current.get(a.device) ?? new Map();
          m.set(a.q, a.option);
          answersSeen.current.set(a.device, m);
        }
      },
      onMode: setMode,
      onError: (e) => {
        if (e instanceof LiveError && e.status === 404) {
          setRoom(undefined);
          setHost(undefined);
          setError(t("teach.ended"));
        }
      },
    });
  }, [room]);

  // Publish the child view whenever the step or pause changes.
  useEffect(() => {
    if (!room || !item || !steps.length) return;
    lesson
      .setView(room.code, room.hostKey, childView(item, steps, i, { paused }))
      .catch(() => setError(t("teach.offline")));
  }, [room, item, steps, i, paused]);

  if (loading || !item)
    return (
      <Screen back="/parent" title={t("teach.title")}>
        {loading ? (
          <Txt>{t("common.loading")}</Txt>
        ) : (
          <Notice tone="warn" text={t("teach.noItem")} />
        )}
      </Screen>
    );

  const sameDevice = params.child
    ? () => router.push(`/learn/${params.child}/item/${item.id}`)
    : undefined;
  const start = async () => {
    if (!account) return;
    setError("");
    try {
      const r = await lesson.create(account.token);
      answersSeen.current.clear();
      setI(0);
      setPaused(false);
      setRoom(r);
    } catch (e) {
      setError(
        e instanceof LiveError && e.status === 401
          ? t("teach.signIn")
          : t("teach.offline"),
      );
    }
  };

  if (!room) {
    return (
      <Screen
        back={
          params.child ? `/learn/${params.child}/item/${item.id}` : "/parent"
        }
        title={t("teach.title")}
        testID="teach-start"
      >
        <Card>
          <Txt variant="h2">
            {item.emoji} {item.title}
          </Txt>
          <Txt>{t("teach.intro")}</Txt>
        </Card>
        {error ? <Notice tone="warn" text={error} /> : null}
        {account ? (
          <Button
            testID="teach-begin"
            icon="📲"
            label={t("teach.begin")}
            onPress={start}
          />
        ) : (
          <>
            <Notice text={t("teach.needAccount")} />
            <Button
              variant="secondary"
              label={t("teach.toAccount")}
              onPress={() => router.push("/account")}
            />
          </>
        )}
        {sameDevice ? (
          <Button
            testID="teach-same-device"
            variant="ghost"
            icon="📱"
            label={t("teach.sameDevice")}
            onPress={sameDevice}
          />
        ) : null}
      </Screen>
    );
  }

  const s = steps[i];
  const link = `${publicBase()}/join?code=${room.code}`;
  const devices = host?.devices ?? [];
  const paired = devices.filter((d) => d.paired);
  const answersHere = (host?.answers ?? []).filter((a) => a.step === i);
  const kidById = (ref?: string) => kids.find((k) => k.id === ref);

  const pair = (device: string, childId: string) => {
    const k = kids.find((x) => x.id === childId);
    if (!k) return;
    lesson
      .pair(room.code, room.hostKey, device, {
        label: k.name,
        avatar: k.avatar,
        theme: themeForChild(k).id,
        childRef: k.id,
      })
      .catch(() => setError(t("teach.offline")));
  };
  const confirm = () => {
    // Saved on this device for each paired child: the lesson, and the check score from their answers.
    const done: string[] = [];
    for (const d of paired) {
      const k = kidById(d.childRef);
      if (!k) continue;
      addEvent({
        childId: k.id,
        type: "completed",
        itemId: item.id,
        by: "parent",
      });
      const score = checkScore(
        steps,
        answersSeen.current.get(d.id) ?? new Map(),
      );
      if (score !== undefined)
        addEvent({
          childId: k.id,
          type: "check",
          itemId: item.id,
          score,
          by: "parent",
        });
      for (const c of item.competencies.slice(0, 2))
        addEvent({
          childId: k.id,
          type: "stage",
          competencyId: c,
          stage: "can-demonstrate",
          itemId: item.id,
          by: "parent",
        });
      done.push(k.name);
    }
    setSaved(done);
  };
  const end = () => {
    lesson.end(room.code, room.hostKey).catch(() => {});
    try {
      globalThis.sessionStorage?.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setRoom(undefined);
    setHost(undefined);
  };

  return (
    <Screen
      back={params.child ? `/learn/${params.child}/item/${item.id}` : "/parent"}
      title={t("teach.title")}
      testID="teach-room"
    >
      <Card tint={colors.primarySoft}>
        <Row wrap>
          <View style={{ flex: 1, minWidth: 200, gap: 6 }}>
            <Txt variant="small">
              {t("teach.joinAt", { url: `${publicBase()}/join` })}
            </Txt>
            <View
              accessible
              accessibilityLabel={t("teach.codeLabel", {
                code: room.code.split("").join(" "),
              })}
            >
              <Txt variant="display" testID="teach-code">
                {room.code}
              </Txt>
            </View>
            <Txt variant="small">
              {mode === "socket"
                ? `⚡ ${t("teach.live")}`
                : mode === "polling"
                  ? `🔄 ${t("teach.polling")}`
                  : ""}
            </Txt>
          </View>
          <View
            testID="teach-qr"
            accessible
            accessibilityLabel={t("teach.qr")}
            style={{ backgroundColor: "#FFFFFF", padding: 8, borderRadius: 8 }}
          >
            <QR value={link} size={140} />
          </View>
        </Row>
      </Card>
      {error ? <Notice tone="warn" text={error} /> : null}

      <Section title={`📱 ${t("teach.devices")}`} testID="teach-devices">
        {!devices.length ? (
          <Txt testID="teach-no-devices">{t("teach.waiting")}</Txt>
        ) : null}
        {devices.map((d, di) => {
          const a = answersHere.find((x) => x.device === d.id);
          return (
            <Card key={d.id} testID={`teach-device-${di}`}>
              {d.paired ? (
                <Row wrap>
                  <Txt variant="h3" style={{ flex: 1 }}>
                    {d.avatar ?? "🙂"}{" "}
                    {d.label ?? t("teach.device", { n: di + 1 })}
                  </Txt>
                  {d.help ? (
                    <Pill
                      text={`✋ ${t("teach.needsHelp")}`}
                      bg={colors.amberSoft}
                    />
                  ) : null}
                  {d.doneStep === i ? (
                    <Pill
                      text={`✓ ${t("teach.stepDone")}`}
                      bg={colors.greenSoft}
                    />
                  ) : null}
                  {a && s?.options ? (
                    <Pill
                      text={`${a.option === s.answer ? "✅" : "🤔"} ${s.options[a.option]}`}
                      bg={
                        a.option === s.answer
                          ? colors.greenSoft
                          : colors.amberSoft
                      }
                    />
                  ) : null}
                  <Button
                    small
                    variant="ghost"
                    label={t("teach.praise")}
                    testID={`teach-praise-${di}`}
                    onPress={() =>
                      lesson
                        .praise(
                          room.code,
                          room.hostKey,
                          t("teach.praiseText"),
                          d.id,
                        )
                        .catch(() => {})
                    }
                  />
                  <Button
                    small
                    variant="ghost"
                    label={t("teach.unpair")}
                    onPress={() =>
                      lesson
                        .unpair(room.code, room.hostKey, d.id)
                        .catch(() => {})
                    }
                  />
                </Row>
              ) : (
                <>
                  <Txt>{t("teach.newDevice", { n: di + 1 })}</Txt>
                  <Row wrap>
                    {kids.map((c) => (
                      <Button
                        key={c.id}
                        small
                        testID={`teach-pair-${di}-${c.id}`}
                        icon={c.avatar}
                        label={t("teach.pairWith", { name: c.name })}
                        onPress={() => pair(d.id, c.id)}
                      />
                    ))}
                    <Button
                      small
                      variant="ghost"
                      label={t("teach.remove")}
                      onPress={() =>
                        lesson
                          .unpair(room.code, room.hostKey, d.id)
                          .catch(() => {})
                      }
                    />
                  </Row>
                </>
              )}
            </Card>
          );
        })}
      </Section>

      <Section
        title={t("teach.stepOf", { a: i + 1, b: steps.length })}
        testID="teach-step"
      >
        <Card>
          <Txt variant="h2">
            {item.emoji} {item.title}
          </Txt>
          {s?.kind === "hook" ? <Pill text={`✨ ${t("teach.hook")}`} /> : null}
          {s?.kind === "game" ? <Pill text={`🎮 ${t("game.title")}`} /> : null}
          <Txt testID="teach-step-text">{s?.text}</Txt>
          {s?.kind === "question" && s.options ? (
            <Card tint={colors.greenSoft} testID="teach-answer-key">
              <Txt variant="h3">🔑 {t("teach.answerKey")}</Txt>
              <Txt>{s.options[s.answer ?? 0]}</Txt>
              {s.explain ? <Txt variant="small">{s.explain}</Txt> : null}
            </Card>
          ) : null}
        </Card>
        {item.adultNote ? (
          <Card tint={colors.surfaceAlt} testID="teach-adult-note">
            <Txt variant="h3">🧑‍🏫 {t("item.forAdults")}</Txt>
            <Txt variant="small">{item.adultNote}</Txt>
          </Card>
        ) : null}
        {item.safety ? (
          <Card
            tint={
              item.safety.rating === "red"
                ? colors.redSoft
                : item.safety.rating === "amber"
                  ? colors.amberSoft
                  : colors.greenSoft
            }
            testID="teach-safety"
          >
            <SafetyBadge rating={item.safety.rating} long />
            <Txt variant="small">{item.safety.notes}</Txt>
          </Card>
        ) : null}
        {item.homeObjects?.length ? (
          <Txt variant="small">🏠 {item.homeObjects.join(", ")}</Txt>
        ) : null}
        <Row wrap>
          <Button
            small
            variant="secondary"
            label={`◀ ${t("teach.back")}`}
            disabled={i === 0}
            onPress={() => setI(i - 1)}
            testID="teach-prev"
          />
          <Button
            small
            label={`${t("teach.next")} ▶`}
            disabled={i >= steps.length - 1}
            onPress={() => setI(i + 1)}
            testID="teach-next"
          />
          <Button
            small
            variant="secondary"
            label={paused ? `▶ ${t("teach.resume")}` : `⏸ ${t("teach.pause")}`}
            onPress={() => setPaused(!paused)}
            testID="teach-pause"
          />
          <Button
            small
            variant="secondary"
            label={`👏 ${t("teach.praiseAll")}`}
            onPress={() =>
              lesson
                .praise(room.code, room.hostKey, t("teach.praiseText"))
                .catch(() => {})
            }
            testID="teach-praise-all"
          />
        </Row>
        <Field
          testID="teach-hint-text"
          label={t("teach.hintLabel")}
          value={hint}
          onChangeText={(v) => setHint(v.slice(0, 300))}
        />
        <Button
          small
          variant="secondary"
          icon="💡"
          label={t("teach.sendHint")}
          disabled={!hint.trim()}
          testID="teach-hint"
          onPress={() =>
            lesson
              .hint(room.code, room.hostKey, hint.trim())
              .then(() => setHint(""))
              .catch(() => setError(t("teach.offline")))
          }
        />
      </Section>

      <Section title={`✅ ${t("teach.finish")}`}>
        <Txt variant="small">{t("teach.confirmHint")}</Txt>
        <Button
          testID="teach-confirm"
          icon="🌟"
          label={t("teach.confirm")}
          disabled={!paired.length}
          onPress={confirm}
        />
        {saved.length ? (
          <Notice
            tone="ok"
            text={t("teach.saved", { names: saved.join(", ") })}
          />
        ) : null}
        <Button
          testID="teach-end"
          variant="ghost"
          label={t("teach.end")}
          onPress={end}
        />
      </Section>
    </Screen>
  );
}
