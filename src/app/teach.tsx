/**
 * Teach together, the adult's screen (D-067). The adult starts a lesson from a signed-in session,
 * shows a QR code or the 6-character code, pairs each child's device that joins, and walks through
 * the steps. Only the adult's screen shows adult notes, safety notes and the answer key. Progress is
 * written to each paired child's record on this device, so it syncs the normal way.
 * Without an account (or offline) the same-device mode stays: open the lesson on this screen.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { QR } from '../ui/QR';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Field, Notice, Pill, Row, SafetyBadge, Screen, Section, Txt } from '../ui/kit';
import { SmallThingsNote } from '../ui/SmallThings';
import { StepTimer } from '../ui/StepTimer';
import { colors } from '../ui/theme';
import { ParentGate } from '../ui/ParentGate';
import { themeForChild } from '../ui/looks';
import { useT } from '../i18n';
import { useItemText } from '../i18n/items';
import { lessonTextLang, useLessonText } from '../i18n/lessons';
import { useChildren, useItem } from '../data/hooks';
import { addEvent, saveClassNote, useAppState } from '../data/store';
import { publicBase } from '../data/api';
import { LiveError } from '../data/live-class';
import { follow, lesson, newDeviceJoined, type HostLessonView, type LinkMode, type QuestionTally } from '../data/lesson';
import { ClassSummary } from '../ui/ClassSummary';
import { checkScore, childView, inFraming, lessonSteps, summaryRows } from '../core/lesson-plan';
import { makeClassNote } from '../core/class-notes';
import { randomId } from '../core/crypto';
import { dayKey } from '../core/screen-time';
import { localise, learnerCountries } from '../core/places';

const SESSION_KEY = 'home-tutor:teach';

export default function TeachScreen() {
  const t = useT();
  return (
    <ParentGate title={t('teach.title')} optional>
      <Teach />
    </ParentGate>
  );
}

function Teach() {
  const t = useT();
  const params = useLocalSearchParams<{ item?: string; child?: string; mode?: string; group?: string }>();
  const account = useAppState((s) => s.account);
  const family = useAppState((s) => s.family);
  const kids = useChildren();
  const { item: english, loading } = useItem(params.item);
  // Round 47 (D-269): the lesson and its note for the adult in the family's language, where they exist. The steps stay those of the young framing.
  const raw = useLessonText(english);
  const tx = useItemText();
  const lang = raw ? lessonTextLang(raw) : undefined; // Round 48 (D-276): the voice a child's device reads with.
  const country = learnerCountries(kids.find((k) => k.id === params.child)?.country, family?.country, family?.heritageCountry).home;
  const item = useMemo(() => (raw ? localise(raw.learn ? inFraming(raw, 'young') : tx(raw), country) : undefined), [raw, tx, country]);
  const steps = useMemo(() => (item ? lessonSteps(item) : []), [item]);

  const [room, setRoom] = useState<{ code: string; hostKey: string }>();
  const [host, setHost] = useState<HostLessonView>();
  const [mode, setMode] = useState<LinkMode>();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<string[]>([]);
  // Round 5 (D-077): class mode (up to 30 anonymous devices) and the step timer.
  const [cls, setCls] = useState(params.mode === 'class');
  const [timer, setTimer] = useState<number>();
  const [showTimer, setShowTimer] = useState(true);
  // Round 6: the class summary shown after a class lesson ends (answer charts, no names).
  const [summary, setSummary] = useState<QuestionTally[]>();
  // Round 7 (D-094): the summary can be saved once as a dated class note (counts only).
  const [noteId, setNoteId] = useState<string>();
  // Round 8 (D-102): opened from the class ladder overview, the group is chosen for the class note already.
  const [noteGroup, setNoteGroup] = useState<string | undefined>(params.group);
  const groupsMap = useAppState((s) => s.groups);
  const classGroups = useMemo(() => Object.values(groupsMap).filter((g) => !g.deleted), [groupsMap]);
  const answersSeen = useRef(new Map<string, Map<number, number>>()); // device -> q -> option

  // Keep a started lesson across a reload of this screen (same tab only).
  useEffect(() => {
    try {
      const s = JSON.parse(globalThis.sessionStorage?.getItem(SESSION_KEY) ?? 'null');
      if (s?.item === params.item && s.code && s.hostKey) {
        setRoom({ code: s.code, hostKey: s.hostKey });
        setI(s.i ?? 0);
        setCls(!!s.cls);
      }
    } catch {
      /* none */
    }
  }, [params.item]);
  useEffect(() => {
    if (!room) return;
    try {
      globalThis.sessionStorage?.setItem(SESSION_KEY, JSON.stringify({ ...room, item: params.item, i, cls }));
    } catch {
      /* private mode */
    }
  }, [room, i, params.item, cls]);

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
      // Round 15 (D-133): a device that just joined is read once more shortly after, so its pairing
      // buttons and later state never wait on a single push.
      recheck: newDeviceJoined,
      onError: (e) => {
        if (e instanceof LiveError && e.status === 404) {
          setRoom(undefined);
          setHost(undefined);
          setError(t('teach.ended'));
        }
      },
    });
  }, [room]);

  // Publish the child view whenever the step or pause changes.
  useEffect(() => {
    if (!room || !item || !steps.length) return;
    const v = childView(item, steps, i, { paused, lang });
    lesson.setView(room.code, room.hostKey, timer && showTimer ? { ...v, timer: { endsAt: timer } } : v).catch(() => setError(t('teach.offline')));
  }, [room, item, steps, i, paused, timer, showTimer, lang]);

  if (loading || !item) return <Screen back="/parent" title={t('teach.title')}>{loading ? <Txt>{t('common.loading')}</Txt> : <Notice tone="warn" text={t('teach.noItem')} />}</Screen>;

  const sameDevice = params.child ? () => router.push(`/learn/${params.child}/item/${item.id}`) : undefined;
  const start = async (asClass = false) => {
    if (!account) return;
    setError('');
    try {
      const r = await lesson.create(account.token);
      if (asClass) await lesson.mode(r.code, r.hostKey, 'class');
      answersSeen.current.clear();
      setI(0);
      setPaused(false);
      setTimer(undefined);
      setCls(asClass);
      setSummary(undefined);
      setNoteId(undefined);
      setRoom(r);
    } catch (e) {
      setError(e instanceof LiveError && e.status === 401 ? t('teach.signIn') : t('teach.offline'));
    }
  };

  if (!room && summary) {
    return (
      <Screen back={params.child ? `/learn/${params.child}/item/${item.id}` : params.group ? `/classroom/ladder?group=${params.group}` : '/parent'} title={t('classSummary.title')} bg={colors.white} testID="class-summary">
        <ClassSummary title={`${item.emoji} ${item.title}`} tallies={summary} steps={steps} />
        <View style={{ gap: 8 }} {...({ dataSet: { noprint: '1' } } as object)}>
          {noteId ? (
            <View testID="class-note-saved">
              <Notice tone="ok" text={t('classSummary.saved', { date: dayKey() })} />
            </View>
          ) : summary.length ? (
            <Card>
              {classGroups.length ? (
                <>
                  <Txt variant="label">{t('classSummary.forGroup')}</Txt>
                  <Row wrap>
                    <Chip label={t('classSummary.noGroup')} selected={!noteGroup} onPress={() => setNoteGroup(undefined)} />
                    {classGroups.map((g) => (
                      <Chip key={g.id} testID={`class-note-group-${g.name}`} label={g.name} selected={noteGroup === g.id} onPress={() => setNoteGroup(g.id)} />
                    ))}
                  </Row>
                </>
              ) : null}
              <Button
                icon="📝"
                testID="class-note-save"
                label={t('classSummary.save')}
                onPress={() => {
                  const id = randomId();
                  saveClassNote(makeClassNote(summaryRows(summary, steps), { id, itemId: item.id, title: `${item.emoji} ${item.title}`, day: dayKey(), groupId: classGroups.some((g) => g.id === noteGroup) ? noteGroup : undefined, now: Date.now() }));
                  setNoteId(id);
                }}
              />
            </Card>
          ) : null}
          {Platform.OS === 'web' ? <Button icon="🖨️" label={t('print.button')} testID="class-summary-print" onPress={() => window.print()} /> : null}
          <Button variant="ghost" label={t('classSummary.close')} testID="class-summary-close" onPress={() => setSummary(undefined)} />
        </View>
      </Screen>
    );
  }

  if (!room) {
    return (
      <Screen back={params.child ? `/learn/${params.child}/item/${item.id}` : params.group ? `/classroom/ladder?group=${params.group}` : '/parent'} title={t('teach.title')} testID="teach-start">
        <Card>
          <Txt variant="h2">
            {item.emoji} {item.title}
          </Txt>
          <Txt>{t('teach.intro')}</Txt>
        </Card>
        {error ? <Notice tone="warn" text={error} /> : null}
        {account ? (
          <>
            <Button testID="teach-begin" icon="📲" label={t('teach.begin')} onPress={() => start(cls)} />
            <Card>
              <Txt variant="h3">🏫 {t('teach.classTitle')}</Txt>
              <Txt variant="small">{t('teach.classIntro')}</Txt>
              <Button testID="teach-begin-class" variant="secondary" icon="🏫" label={t('teach.beginClass')} onPress={() => start(true)} />
            </Card>
          </>
        ) : (
          <>
            <Notice text={t('teach.needAccount')} />
            <Button variant="secondary" label={t('teach.toAccount')} onPress={() => router.push('/account')} />
          </>
        )}
        {sameDevice ? <Button testID="teach-same-device" variant="ghost" icon="📱" label={t('teach.sameDevice')} onPress={sameDevice} /> : null}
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
    lesson.pair(room.code, room.hostKey, device, { label: k.name, avatar: k.avatar, theme: themeForChild(k).id, childRef: k.id }).catch(() => setError(t('teach.offline')));
  };
  const confirm = () => {
    // Saved on this device for each paired child: the lesson, and the check score from their answers.
    const done: string[] = [];
    for (const d of paired) {
      const k = kidById(d.childRef);
      if (!k) continue;
      addEvent({ childId: k.id, type: 'completed', itemId: item.id, by: 'parent' });
      const score = checkScore(steps, answersSeen.current.get(d.id) ?? new Map());
      if (score !== undefined) addEvent({ childId: k.id, type: 'check', itemId: item.id, score, by: 'parent' });
      for (const c of item.competencies.slice(0, 2)) addEvent({ childId: k.id, type: 'stage', competencyId: c, stage: 'can-demonstrate', itemId: item.id, by: 'parent' });
      done.push(k.name);
    }
    setSaved(done);
  };
  const end = async () => {
    // A class lesson ends with its summary: fetch the latest charts before the room is deleted.
    if (cls) {
      const last = await lesson.host(room.code, room.hostKey).catch(() => host);
      setSummary(last?.summary ?? host?.summary ?? []);
    }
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
    <Screen back={params.child ? `/learn/${params.child}/item/${item.id}` : params.group ? `/classroom/ladder?group=${params.group}` : '/parent'} title={t('teach.title')} testID="teach-room">
      <Card tint={colors.primarySoft}>
        <Row wrap>
          <View style={{ flex: 1, minWidth: 200, gap: 6 }}>
            <Txt variant="small">{t('teach.joinAt', { url: `${publicBase()}/join` })}</Txt>
            <View accessible accessibilityLabel={t('teach.codeLabel', { code: room.code.split('').join(' ') })}>
              <Txt variant="display" testID="teach-code">
                {room.code}
              </Txt>
            </View>
            <Txt variant="small">{mode === 'socket' ? `⚡ ${t('teach.live')}` : mode === 'polling' ? `🔄 ${t('teach.polling')}` : ''}</Txt>
          </View>
          <View testID="teach-qr" accessible accessibilityLabel={t('teach.qr')} style={{ backgroundColor: '#FFFFFF', padding: 8, borderRadius: 8 }}>
            <QR value={link} size={140} />
          </View>
        </Row>
      </Card>
      {error ? <Notice tone="warn" text={error} /> : null}

      {cls ? (
        <Section title={`🏫 ${t('teach.classDevices', { n: devices.length })}`} testID="teach-class">
          {!devices.length ? <Txt testID="teach-no-devices">{t('teach.waiting')}</Txt> : null}
          <Row wrap>
            {devices.map((d) => (
              <Pill key={d.id} text={`${d.label ?? ''}${d.help ? ' ✋' : ''}${d.doneStep === i ? ' ✓' : ''}`} bg={d.help ? colors.amberSoft : d.doneStep === i ? colors.greenSoft : undefined} />
            ))}
          </Row>
          {devices.some((d) => d.help) ? <Txt variant="small">✋ {t('teach.classHelp', { n: devices.filter((d) => d.help).length })}</Txt> : null}
          {s?.kind === 'question' && s.options && host?.chart ? (
            <Card testID="teach-chart" accessibilityLabel={s.options.map((o, oi) => `${o}: ${host.chart![oi] ?? 0}`).join(', ')}>
              <Txt variant="h3">📊 {t('teach.chart', { n: host.chart.reduce((a, b) => a + b, 0), m: devices.length })}</Txt>
              {s.options.map((o, oi) => {
                const n = host.chart![oi] ?? 0;
                const max = Math.max(1, ...host.chart!);
                return (
                  <View key={oi} testID={`teach-chart-${oi}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Txt style={{ width: 110 }}>{oi === s.answer ? '✅ ' : ''}{o}</Txt>
                    <View style={{ flex: 1, height: 18, backgroundColor: colors.surfaceAlt, borderRadius: 6 }}>
                      <View style={{ width: `${(n / max) * 100}%`, height: 18, backgroundColor: oi === s.answer ? colors.green : colors.primary, borderRadius: 6 }} />
                    </View>
                    <Txt style={{ width: 32, textAlign: 'right' }}>{n}</Txt>
                  </View>
                );
              })}
            </Card>
          ) : null}
        </Section>
      ) : (
      <Section title={`📱 ${t('teach.devices')}`} testID="teach-devices">
        {!devices.length ? <Txt testID="teach-no-devices">{t('teach.waiting')}</Txt> : null}
        {devices.map((d, di) => {
          const a = answersHere.find((x) => x.device === d.id);
          return (
            <Card key={d.id} testID={`teach-device-${di}`}>
              {d.paired ? (
                <Row wrap>
                  <Txt variant="h3" style={{ flex: 1 }}>
                    {d.avatar ?? '🙂'} {d.label ?? t('teach.device', { n: di + 1 })}
                  </Txt>
                  {d.help ? <Pill text={`✋ ${t('teach.needsHelp')}`} bg={colors.amberSoft} /> : null}
                  {d.doneStep === i ? <Pill text={`✓ ${t('teach.stepDone')}`} bg={colors.greenSoft} /> : null}
                  {a && s?.options ? (
                    <Pill text={`${a.option === s.answer ? '✅' : '🤔'} ${s.options[a.option]}`} bg={a.option === s.answer ? colors.greenSoft : colors.amberSoft} />
                  ) : null}
                  <Button small variant="ghost" label={t('teach.praise')} testID={`teach-praise-${di}`} onPress={() => lesson.praise(room.code, room.hostKey, t('teach.praiseText'), d.id).catch(() => {})} />
                  <Button small variant="ghost" label={t('teach.unpair')} onPress={() => lesson.unpair(room.code, room.hostKey, d.id).catch(() => {})} />
                </Row>
              ) : (
                <>
                  <Txt>{t('teach.newDevice', { n: di + 1 })}</Txt>
                  <Row wrap>
                    {kids.map((c) => (
                      <Button key={c.id} small testID={`teach-pair-${di}-${c.id}`} icon={c.avatar} label={t('teach.pairWith', { name: c.name })} onPress={() => pair(d.id, c.id)} />
                    ))}
                    <Button small variant="ghost" label={t('teach.remove')} onPress={() => lesson.unpair(room.code, room.hostKey, d.id).catch(() => {})} />
                  </Row>
                </>
              )}
            </Card>
          );
        })}
      </Section>
      )}

      <Section title={t('teach.stepOf', { a: i + 1, b: steps.length })} testID="teach-step">
        <Card>
          <Txt variant="h2">
            {item.emoji} {item.title}
          </Txt>
          {s?.kind === 'hook' ? <Pill text={`✨ ${t('teach.hook')}`} /> : null}
          {s?.kind === 'game' ? <Pill text={`🎮 ${t('game.title')}`} /> : null}
          <Txt testID="teach-step-text">{s?.text}</Txt>
          {s?.kind === 'question' && s.options ? (
            <Card tint={colors.greenSoft} testID="teach-answer-key">
              <Txt variant="h3">🔑 {t('teach.answerKey')}</Txt>
              <Txt>{s.options[s.answer ?? 0]}</Txt>
              {s.explain ? <Txt variant="small">{s.explain}</Txt> : null}
            </Card>
          ) : null}
        </Card>
        {item.adultNote || item.smallThings ? (
          <Card tint={colors.surfaceAlt} testID="teach-adult-note">
            <Txt variant="h3">🧑‍🏫 {t('item.forAdults')}</Txt>
            <SmallThingsNote kind={item.smallThings} />
            {item.adultNote ? <Txt variant="small">{item.adultNote}</Txt> : null}
          </Card>
        ) : null}
        {item.safety ? (
          <Card tint={item.safety.rating === 'red' ? colors.redSoft : item.safety.rating === 'amber' ? colors.amberSoft : colors.greenSoft} testID="teach-safety">
            <SafetyBadge rating={item.safety.rating} long />
            <Txt variant="small">{item.safety.notes}</Txt>
          </Card>
        ) : null}
        {item.homeObjects?.length ? <Txt variant="small">🏠 {item.homeObjects.join(', ')}</Txt> : null}
        <Row wrap>
          <Button small variant="secondary" label={`◀ ${t('teach.back')}`} disabled={i === 0} onPress={() => setI(i - 1)} testID="teach-prev" />
          <Button small label={`${t('teach.next')} ▶`} disabled={i >= steps.length - 1} onPress={() => setI(i + 1)} testID="teach-next" />
          <Button small variant="secondary" label={paused ? `▶ ${t('teach.resume')}` : `⏸ ${t('teach.pause')}`} onPress={() => setPaused(!paused)} testID="teach-pause" />
          <Button small variant="secondary" label={`👏 ${t('teach.praiseAll')}`} onPress={() => lesson.praise(room.code, room.hostKey, t('teach.praiseText')).catch(() => {})} testID="teach-praise-all" />
        </Row>
        <Card testID="teach-timer">
          <Txt variant="h3">⏱ {t('timer.title')}</Txt>
          {timer ? <StepTimer endsAt={timer} testID="teach-timer-left" /> : null}
          <Row wrap>
            {[1, 2, 5].map((m) => (
              <Button key={m} small variant="secondary" testID={`teach-timer-${m}`} label={t('timer.minutes', { n: m })} onPress={() => setTimer(Date.now() + m * 60_000)} />
            ))}
            {timer ? <Button small variant="ghost" testID="teach-timer-stop" label={t('timer.stop')} onPress={() => setTimer(undefined)} /> : null}
            <Button small variant="ghost" testID="teach-timer-show" label={showTimer ? t('timer.hide') : t('timer.show')} onPress={() => setShowTimer(!showTimer)} />
          </Row>
          <Txt variant="small">{showTimer ? t('timer.shown') : t('timer.hidden')}</Txt>
        </Card>
        <Field testID="teach-hint-text" label={t('teach.hintLabel')} value={hint} onChangeText={(v) => setHint(v.slice(0, 300))} />
        <Button
          small
          variant="secondary"
          icon="💡"
          label={t('teach.sendHint')}
          disabled={!hint.trim()}
          testID="teach-hint"
          onPress={() =>
            lesson
              .hint(room.code, room.hostKey, hint.trim())
              .then(() => setHint(''))
              .catch(() => setError(t('teach.offline')))
          }
        />
      </Section>

      <Section title={`✅ ${t('teach.finish')}`}>
        {cls ? (
          <Txt variant="small">{t('teach.classNoRecords')}</Txt>
        ) : (
          <>
            <Txt variant="small">{t('teach.confirmHint')}</Txt>
            <Button testID="teach-confirm" icon="🌟" label={t('teach.confirm')} disabled={!paired.length} onPress={confirm} />
          </>
        )}
        {saved.length ? <Notice tone="ok" text={t('teach.saved', { names: saved.join(', ') })} /> : null}
        <Button testID="teach-end" variant="ghost" label={t(cls ? 'classSummary.endClass' : 'teach.end')} onPress={() => void end()} />
      </Section>
    </Screen>
  );
}
