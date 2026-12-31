/**
 * The lesson player. Every practical activity shows its Green/Amber/Red rating, the
 * Basic/Better/Advanced versions and material substitutions; health lessons show their source and
 * the "Awaiting review by a medical professional" label; first aid separates knowledge from
 * certified competency.
 */
import React, { useMemo, useState } from 'react';
import { View, Linking } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Button,
  Card,
  Choice,
  Grid,
  Notice,
  Pill,
  Row,
  SafetyBadge,
  Screen,
  Section,
  SpeakButton,
  Txt,
  say,
  duration,
} from '../../../../ui/kit';
import { SmallThingsNote } from '../../../../ui/SmallThings';
import { Mascot } from '../../../../ui/Mascot';
import { areaColors, colors, space, useTheme } from '../../../../ui/theme';
import { getLanguage, useT } from '../../../../i18n';
import { useChild, useItem, useProgress, useVocab } from '../../../../data/hooks';
import { addEvent, useAppState } from '../../../../data/store';
import { learnerCountries, localise } from '../../../../core/places';
import { lessonLanguage, useLessonText, type LessonLanguage } from '../../../../i18n/lessons';
const GameHost = React.lazy(() => import('../../../../games/GameHost').then((m) => ({ default: m.GameHost })));
const LearnIt = React.lazy(() => import('../../../../ui/LearnIt').then((m) => ({ default: m.LearnIt })));
import { framingFor, SECURE_SCORE } from '../../../../core/engine/ladder';
import { useLadderStatus } from '../../../../data/ladder-hooks';
import { coreSubjectOf } from '../../../../core/subjects';
import { ageFromBirth } from '../../../../core/model';
import type { ContentItem } from '../../../../core/content-types';
import { usePhotoData } from '../../../../data/photos';
import { photosFor } from '../../../../core/photos';
import { PictureOrCard } from '../../../../ui/CardText';
import { useItemText } from '../../../../i18n/items';

function pickPhoto<P extends { style?: string }>(list: P[], pictures: 'emoji' | 'photo' | 'photo-chart'): P | undefined {
  const want = pictures === 'photo-chart' ? ['diagram', 'chart', 'map'] : pictures === 'photo' ? ['diagram', 'photo'] : ['illustration', 'photo'];
  return list.find((p) => want.includes(p.style ?? 'photo')) ?? list[0];
}

const HOOK_ICON: Record<string, string> = { game: '🎮', story: '📖', puzzle: '🧩', challenge: '🏆', object: '🔍' };

export default function ItemScreen() {
  const t = useT();
  const { childId, itemId } = useLocalSearchParams<{ childId: string; itemId: string }>();
  const child = useChild(childId)!;
  const { item: english, loading } = useItem(itemId);
  const raw = useLessonText(english); // Hindi and Gujarati steps and checks where they exist (D-080)
  // Round 20 (D-156): whether those steps are in the UI language, and if not, why (shown on the page).
  const inLanguage = english ? lessonLanguage(english) : undefined;
  const family = useAppState((s) => s.family);
  // {cur}, {curName} and {country} become the family's own currency and country (D-063).
  const tx = useItemText(); // Hindi and Gujarati titles and summaries where they exist (D-071)
  // LEARN IT lessons (D-072): age picks the young or the older framing; the step stays the same.
  const framed = useMemo(() => {
    if (!raw?.learn) return raw;
    const f = raw.learn[framingFor(ageFromBirth(child.birth))];
    return { ...raw, title: f.title, summary: f.summary, check: f.check, steps: [f.see, f.draw, f.write], hook: raw.hook ? { ...raw.hook, text: f.why } : undefined };
  }, [raw, child.birth]);
  const item = useMemo(() => (framed ? localise(raw?.learn ? framed : tx(framed), learnerCountries(child.country, family?.country, family?.heritageCountry).home) : undefined), [framed, raw, tx, child.country, family?.country, family?.heritageCountry]);
  if (!item)
    return (
      <Screen title={loading ? t('common.loading') : t('item.notFound')}>
        <Mascot mood="think" />
      </Screen>
    );
  return <Player key={item.id} item={item} childId={child.id} inLanguage={inLanguage} />;
}

/** Round 20 (D-156): why a Hindi or Gujarati family sees this lesson's steps in English, if it does. */
function InEnglishNote({ state }: { state?: LessonLanguage }) {
  const t = useT();
  if (state !== 'medical' && state !== 'later' && state !== 'offline') return null;
  return <Notice tone="info" icon="🔤" text={t(`item.inEnglish.${state}`, { language: t(`langName.${getLanguage()}`) })} testID="lesson-in-english" />;
}

function Player({ item, childId, inLanguage }: { item: ContentItem; childId: string; inLanguage?: LessonLanguage }) {
  const t = useT();
  const th = useTheme();
  const child = useChild(childId)!;
  const progress = useProgress(child);
  const picture = th.look === 'picture';
  const [step, setStep] = useState(0);
  const [version, setVersion] = useState<'basic' | 'better' | 'advanced'>('basic');
  const [finished, setFinished] = useState(false);
  const [startedAt] = useState(Date.now());
  const ac = areaColors[item.area];
  const done = progress?.completed.has(item.id);
  const rating = item.safety?.rating;
  const guidance = item.healthModule ? child.health.guidance : undefined;
  const photoData = usePhotoData();
  // Health lessons use simple diagrams, never photos (owner rule).
  // Pictures mature with the look (goal 2d): emoji and illustrations first for 3-8, photos and
  // simple diagrams for 9-11, real photos, diagrams, charts and maps for 12-17.
  const photo = photoData && !item.healthModule ? pickPhoto(photosFor(photoData.index, [item.id, ...item.skills.map((s) => s.tree)], 4), th.pictures) : undefined;
  const photoFirst = th.pictures !== 'emoji';
  const learn = item.learn;
  const ladder = useLadderStatus(child, learn ? (coreSubjectOf(item) as any) : undefined);
  const retry = !!learn && (ladder.status?.backFrom?.id === learn.step || (ladder.status?.next?.id === learn.step && ladder.status.retry));
  const framing = learn ? learn[framingFor(ageFromBirth(child.birth))] : undefined;
  // Round 15 (D-134): a step or activity card is drawn in Hindi or Gujarati with the learner's framing.
  const family = useAppState((s) => s.family);
  const cardFraming = framingFor(ageFromBirth(child.birth));
  const cardCountry = learnerCountries(child.country, family?.country, family?.heritageCountry).home;

  const complete = () => {
    const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    addEvent({ childId, type: 'completed', itemId: item.id, by: 'child', minutes });
    addEvent({ childId, type: 'minutes', minutes: Math.min(minutes, item.minutes * 2), by: 'child' });
    setFinished(true);
    say(t('item.wellDone', { name: child.name }));
  };

  return (
    <Screen title={picture ? undefined : item.title} back={`/learn/${childId}`} testID="item">
      {photo && photoFirst ? <PictureOrCard photo={photo} maxHeight={th.pictures === 'photo-chart' ? 360 : 320} framing={cardFraming} country={cardCountry} /> : null}
      <Card tint={ac?.bg}>
        <Row>
          {th.pictures !== 'photo-chart' || !photo ? (
            <Txt variant="display" style={{ fontSize: th.fs(picture ? 72 : th.pictures === 'emoji' ? 56 : 36), lineHeight: th.fs(picture ? 84 : th.pictures === 'emoji' ? 66 : 44) }}>
              {item.emoji}
            </Txt>
          ) : null}
          <View style={{ flex: 1, gap: 6 }}>
            {picture ? <Txt variant="title">{item.title}</Txt> : null}
            <Txt>{item.summary}</Txt>
            <Row wrap>
              {rating ? <SafetyBadge rating={rating} /> : null}
              <Pill text={duration(t, item.minutes)} />
              {!picture ? <Pill text={t('common.level', { level: item.level })} /> : null}
              {done ? <Pill text={`✓ ${t('home.done')}`} fg={colors.green} bg={colors.greenSoft} /> : null}
            </Row>
          </View>
          <SpeakButton text={`${item.title}. ${item.summary}`} />
        </Row>
      </Card>

      {photo && !photoFirst ? <PictureOrCard photo={photo} maxHeight={picture ? 300 : 240} framing={cardFraming} country={cardCountry} /> : null}

      {item.reviewStatus === 'awaiting-medical-review' ? <Notice tone="warn" icon="🩺" text={t('item.awaitingReview')} /> : null}
      <InEnglishNote state={inLanguage} />
      {guidance === 'parent' ? <Notice text={t('item.guidance.parent')} icon="👪" /> : null}
      {guidance === 'tutor' ? <Notice text={t('item.guidance.tutor')} icon="🧑‍🏫" /> : null}
      {item.healthModule || item.area === 'health' ? <Notice text={t('item.medicalDisclaimer')} /> : null}

      {item.safety ? (
        <Card tint={rating === 'red' ? colors.redSoft : rating === 'amber' ? colors.amberSoft : colors.greenSoft} testID="safety">
          <SafetyBadge rating={item.safety.rating} long />
          <Txt>{item.safety.notes}</Txt>
          {item.safety.hazards.length ? <Txt variant="small">{t('item.hazards', { list: item.safety.hazards.join(', ') })}</Txt> : null}
        </Card>
      ) : null}
      {item.certificationNote ? <Notice tone="info" icon="🎓" text={item.certificationNote} /> : null}

      {item.hook ? (
        <Card tint={colors.primarySoft} testID="hook">
          <Row>
            <Txt variant="h2">{HOOK_ICON[item.hook.kind]}</Txt>
            <Txt variant={picture ? 'h2' : 'h3'} style={{ flex: 1 }}>
              {item.hook.text}
            </Txt>
            <SpeakButton text={item.hook.text} />
          </Row>
        </Card>
      ) : null}
      {item.homeObjects?.length ? (
        <Card testID="home-objects">
          <Txt variant="label">🏠 {t('item.homeObjects')}</Txt>
          <Row wrap>
            {item.homeObjects.map((o) => (
              <Pill key={o} text={o} />
            ))}
          </Row>
        </Card>
      ) : null}
      {item.game ? <React.Suspense fallback={null}><GameHost game={item.game} childId={childId} itemId={item.id} /></React.Suspense> : null}

      {learn && framing ? (
        <React.Suspense fallback={null}>
          <LearnIt framing={framing} another={learn.another} retry={retry} />
        </React.Suspense>
      ) : item.kind === 'simulation' && item.simulation ? (
        <Simulation item={item} childId={childId} onDone={complete} />
      ) : (
        <Section title={t('item.steps')}>
          {picture ? (
            <Card testID="step-card">
              <Txt variant="small">{t('item.stepOf', { n: step + 1, total: item.steps.length })}</Txt>
              <Row>
                <Txt variant="h2" style={{ flex: 1 }}>
                  {item.steps[step]}
                </Txt>
                <SpeakButton text={item.steps[step]} />
              </Row>
              <Row>
                <Button variant="ghost" label={`◀ ${t('common.back')}`} disabled={step === 0} onPress={() => setStep(step - 1)} />
                {step < item.steps.length - 1 ? (
                  <Button
                    testID="next-step"
                    label={`${t('common.next')} ▶`}
                    style={{ flex: 1 }}
                    onPress={() => {
                      setStep(step + 1);
                      if (child.readAloud) say(item.steps[step + 1]);
                    }}
                  />
                ) : null}
              </Row>
            </Card>
          ) : (
            <Card>
              {item.steps.map((s, i) => (
                <Row key={i} style={{ alignItems: 'flex-start' }}>
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <Txt color={colors.onPrimary} bold>
                      {i + 1}
                    </Txt>
                  </View>
                  <Txt style={{ flex: 1 }}>{s}</Txt>
                </Row>
              ))}
              <Row>
                <SpeakButton text={item.steps.join('. ')} label={t('item.readSteps')} />
              </Row>
            </Card>
          )}
        </Section>
      )}

      {item.versions ? (
        <Section title={t('item.versions')} testID="versions">
          <Choice
            value={version}
            onChange={setVersion}
            testID="version"
            options={[
              { value: 'basic', label: t('item.basic'), icon: '🆓' },
              { value: 'better', label: t('item.better'), icon: '🪙' },
              { value: 'advanced', label: t('item.advanced'), icon: '🧰' },
            ]}
          />
          <Card>
            <Row wrap>
              <Pill text={item.versions[version].cost} bg={colors.tealSoft} fg={colors.teal} />
            </Row>
            <Txt>{item.versions[version].description}</Txt>
            {item.versions[version].materials.length ? (
              <Txt variant="small">{t('item.materials', { list: item.versions[version].materials.join(', ') })}</Txt>
            ) : null}
          </Card>
        </Section>
      ) : null}

      {item.substitutions?.length ? (
        <Section title={t('item.substitutions')} testID="substitutions">
          <Card>
            {item.substitutions.map((s, i) => (
              <Txt key={i}>
                🔁 {t('item.insteadOf', { instead: s.instead, use: s.use })}
              </Txt>
            ))}
          </Card>
        </Section>
      ) : null}

      {child.studyLanguages.length && item.languageHooks?.length ? (
        <LanguageCorner hooks={item.languageHooks} languages={child.studyLanguages} />
      ) : null}

      {item.check?.length && item.kind !== 'simulation' ? <Check item={item} childId={childId} pass={learn ? SECURE_SCORE : 0.67} /> : null}
      {learn ? (
        <Button
          variant="soft"
          icon="🪜"
          testID="open-ladder"
          label={t('ladder.open')}
          onPress={() => router.push(`/learn/${childId}/ladder/${coreSubjectOf(item)}`)}
        />
      ) : null}

      {item.kind !== 'simulation' ? (
        finished ? (
          <Card tint={colors.greenSoft} testID="finished">
            <Row>
              <Mascot size={80} mood="cheer" color={child.color} />
              <View style={{ flex: 1 }}>
                <Txt variant="h2">{t('item.wellDone', { name: child.name })}</Txt>
                {item.practical ? <Txt>{t('item.showAdult')}</Txt> : null}
              </View>
            </Row>
            <Button label={t('item.backHome')} onPress={() => router.replace(`/learn/${childId}`)} />
          </Card>
        ) : (
          <Button testID="complete" label={picture ? t('item.iDidIt.picture') : t('item.iDidIt')} icon="✅" onPress={complete} speak={picture} />
        )
      ) : null}

      {item.practical && item.competencies.length ? (
        <Button
          variant="ghost"
          icon="🧑‍🏫"
          label={t('item.adultConfirm')}
          onPress={() => router.push(`/parent/confirm?child=${childId}&item=${item.id}`)}
        />
      ) : null}

      <Button
        variant="ghost"
        icon="📲"
        testID="teach-together"
        label={t('teach.open')}
        onPress={() => router.push(`/teach?child=${childId}&item=${item.id}`)}
      />

      {item.adultNote || item.smallThings ? (
        <Card tint={colors.surfaceAlt} testID="adult-note">
          <Txt variant="label">👪 {t('item.forAdults')}</Txt>
          <SmallThingsNote kind={item.smallThings} />
          {item.adultNote ? <Txt variant="small">{item.adultNote}</Txt> : null}
        </Card>
      ) : null}

      {item.sources?.length ? (
        <Section title={t('item.sources')} testID="sources">
          {item.sources.map((s, i) => (
            <Button
              key={i}
              small
              variant="ghost"
              label={`📎 ${s.publisher}: ${s.title}`}
              onPress={() => Linking.openURL(s.url)}
              accessibilityLabel={`${t('item.source')}: ${s.publisher}, ${s.title}`}
            />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

function LanguageCorner({ hooks, languages }: { hooks: string[]; languages: string[] }) {
  const t = useT();
  const [lang, setLang] = useState(languages[0]);
  const vocab = useVocab(lang);
  const words = useMemo(() => {
    if (!vocab) return [];
    return hooks.flatMap((h) => (vocab.concepts[h] ?? []).slice(0, 4)).slice(0, 8);
  }, [vocab, hooks]);
  if (!vocab || !words.length) return null;
  return (
    <Section title={`🌏 ${t('item.languageCorner', { language: vocab.name })}`} testID="language-corner">
      {languages.length > 1 ? (
        <Choice value={lang} onChange={setLang} options={languages.map((l) => ({ value: l, label: l.toUpperCase() }))} />
      ) : null}
      <Grid columns={2}>
        {words.map((w, i) => (
          <Card key={i} onPress={() => say(w.word, vocab.ttsLang)} accessibilityLabel={`${w.en}: ${w.romanised ?? w.word}`}>
            <Txt variant="h3" style={{ writingDirection: vocab.rtl ? 'rtl' : 'ltr' }}>
              {w.word} 🔊
            </Txt>
            {w.romanised ? <Txt variant="small">{w.romanised}</Txt> : null}
            <Txt variant="small">{w.en}</Txt>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}

function Check({ item, childId, pass }: { item: ContentItem; childId: string; pass: number }) {
  const t = useT();
  // Options are shuffled each time so children cannot learn that the first answer is right.
  const qs = useMemo(
    () =>
      item.check!.map((q) => {
        const order = shuffledIndexes(q.options.length);
        return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) };
      }),
    [item],
  );
  const [answers, setAnswers] = useState<(number | undefined)[]>(qs.map(() => undefined));
  const [missed, setMissed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const allAnswered = answers.every((a) => a !== undefined);
  const score = answers.filter((a, i) => a === qs[i].answer).length / qs.length;
  return (
    <Section title={`🧠 ${item.learn ? t('learn.check') : t('item.check')}`} testID="check">
      {qs.map((q, qi) => (
        <Card key={qi}>
          <Row>
            <Txt variant="h3" style={{ flex: 1 }}>
              {q.question}
            </Txt>
            <SpeakButton text={`${q.question}. ${q.options.join('. ')}`} />
          </Row>
          {q.options.map((o, oi) => {
            const chosen = answers[qi] === oi;
            const show = submitted && chosen;
            const right = oi === q.answer;
            return (
              <Button
                key={oi}
                testID={`check-${qi}-${oi}`}
                variant={show ? (right ? 'secondary' : 'danger') : chosen ? 'soft' : 'ghost'}
                label={`${show ? (right ? '✓ ' : '✗ ') : ''}${o}`}
                onPress={() => {
                  if (submitted) return;
                  const a = [...answers];
                  a[qi] = oi;
                  setAnswers(a);
                }}
              />
            );
          })}
          {submitted ? <Txt variant="small">{q.explain}</Txt> : null}
        </Card>
      ))}
      {!submitted ? (
        <Button
          testID="check-submit"
          label={t('item.checkAnswers')}
          disabled={!allAnswered}
          onPress={() => {
            setSubmitted(true);
            addEvent({ childId, type: 'check', itemId: item.id, score, by: 'child', retry: missed || undefined });
            say(score >= pass ? t('item.checkGreat') : t('item.checkTry'));
          }}
        />
      ) : (
        <Card tint={score >= pass ? colors.greenSoft : colors.amberSoft}>
          <Txt variant="h3">{score >= pass ? t('item.checkGreat') : t('item.checkTry')}</Txt>
          <Txt>{t('item.score', { a: Math.round(score * qs.length), b: qs.length })}</Txt>
          {score < 1 ? (
            <Button
              small
              variant="ghost"
              label={t('item.tryAgain')}
              onPress={() => {
                setMissed(true);
                setSubmitted(false);
                setAnswers(qs.map(() => undefined));
              }}
            />
          ) : null}
        </Card>
      )}
    </Section>
  );
}

function Simulation({ item, childId, onDone }: { item: ContentItem; childId: string; onDone: () => void }) {
  const t = useT();
  const sim = useMemo(
    () => ({ ...item.simulation!, steps: item.simulation!.steps.map((st) => ({ ...st, options: shuffledIndexes(st.options.length).map((k) => st.options[k]) })) }),
    [item],
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | undefined>();
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [end, setEnd] = useState(false);
  const step = sim.steps[i];
  const opt = picked !== undefined ? step.options[picked] : undefined;
  return (
    <Section title={`🎬 ${t('item.simulation')}`} testID="simulation">
      <Card tint={colors.skySoft}>
        <Row>
          <Txt variant="h3" style={{ flex: 1 }}>
            {sim.scenario}
          </Txt>
          <SpeakButton text={sim.scenario} />
        </Row>
      </Card>
      {!end ? (
        <Card>
          <Txt variant="small">{t('item.stepOf', { n: i + 1, total: sim.steps.length })}</Txt>
          <Row>
            <Txt variant="h3" style={{ flex: 1 }}>
              {step.prompt}
            </Txt>
            <SpeakButton text={`${step.prompt}. ${step.options.map((o) => o.text).join('. ')}`} />
          </Row>
          {step.options.map((o, oi) => (
            <Button
              key={oi}
              testID={`sim-${i}-${oi}`}
              variant={picked === oi ? (o.correct ? 'secondary' : 'danger') : 'ghost'}
              label={`${picked === oi ? (o.correct ? '✓ ' : '✗ ') : ''}${o.text}`}
              onPress={() => {
                if (opt?.correct) return;
                setPicked(oi);
                if (o.correct) setCorrect((c) => c + (picked === undefined ? 1 : 0));
                else setMistakes((m) => m + 1);
                say(o.feedback);
              }}
            />
          ))}
          {opt ? <Notice tone={opt.correct ? 'ok' : 'warn'} text={opt.feedback} /> : null}
          {opt?.correct ? (
            <Button
              testID="sim-next"
              label={i < sim.steps.length - 1 ? t('common.next') : t('item.finish')}
              onPress={() => {
                if (i < sim.steps.length - 1) {
                  setI(i + 1);
                  setPicked(undefined);
                } else {
                  setEnd(true);
                  const score = correct / sim.steps.length;
                  addEvent({ childId, type: 'simulation', itemId: item.id, score, by: 'child', retry: mistakes > 0 || undefined });
                  onDone();
                }
              }}
            />
          ) : null}
        </Card>
      ) : (
        <Card tint={colors.greenSoft} testID="sim-done">
          <Txt variant="h2">{t('item.simDone')}</Txt>
          <Txt>{t('item.simScore', { a: correct, b: sim.steps.length })}</Txt>
          <Button label={t('item.backHome')} onPress={() => router.replace(`/learn/${childId}`)} />
        </Card>
      )}
    </Section>
  );
}

function shuffledIndexes(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
