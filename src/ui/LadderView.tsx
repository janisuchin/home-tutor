/**
 * The ladder of one subject (round 5, D-072). The child sees done, learning now, ready and later;
 * the parent and the tutor also see the idea, how to teach it, common mistakes and what to say.
 */
import React from 'react';
import { View } from 'react-native';
import type { Ladder, LadderStep } from '../core/content-types';
import type { LadderStatus, StepState } from '../core/engine/ladder';
import { Button, Card, Notice, Pill, Row, Section, Txt } from './kit';
import { SmallThingsNote } from './SmallThings';
import { colors } from './theme';
import { useT } from '../i18n';
import { useStepFields, useStepTeach } from '../i18n/steps';

const ICON: Record<StepState, string> = { done: '✅', now: '👉', ready: '🔓', later: '🔒' };

export function LadderView({
  ladder,
  status,
  adult,
  onOpen,
}: {
  ladder: Ladder;
  status: LadderStatus;
  adult?: boolean;
  onOpen?: (step: LadderStep) => void;
}) {
  const t = useT();
  // Round 16 (D-139): the key words, mistakes and things to say in the UI language (adults only).
  const fields = useStepFields(adult ? ladder.subject : undefined);
  // Round 17 (D-141): the idea (the adult's, and the child's on the step they are on) and how to teach it.
  const teach = useStepTeach(ladder.subject);
  const done = ladder.steps.filter((s) => status.states.get(s.id) === 'done').length;
  return (
    <View style={{ gap: 12 }} testID="ladder">
      <Card tint={colors.primarySoft} testID="ladder-now">
        {status.next ? (
          <>
            <Txt variant="label">👉 {t('ladder.now')}</Txt>
            <Txt variant="h2">{status.next.title}</Txt>
            {status.backFrom ? <Notice icon="🔄" text={t('ladder.back', { step: status.backFrom.title })} /> : null}
          </>
        ) : (
          <Txt variant="h3">🏁 {t('ladder.allDone')}</Txt>
        )}
        <Row wrap>
          <Pill text={t('ladder.count', { a: done, b: ladder.steps.length })} />
          {!status.placed && status.assumed.size ? <Pill text={t('ladder.assumed', { n: status.assumed.size })} bg={colors.amberSoft} /> : null}
        </Row>
      </Card>
      <Section title={`🪜 ${t('ladder.steps')}`}>
        {ladder.steps.map((s, i) => {
          const st = status.states.get(s.id) ?? 'later';
          const tint = st === 'now' ? colors.primarySoft : st === 'done' ? colors.greenSoft : st === 'ready' ? colors.surface : colors.surfaceAlt;
          return (
            <Card key={s.id} tint={tint} testID={`step-${s.id}`} onPress={onOpen && st !== 'later' ? () => onOpen(s) : undefined} accessibilityLabel={`${i + 1}. ${s.title}: ${t(`ladder.state.${st}`)}`}>
              <Row>
                <Txt variant="h3">{ICON[st]}</Txt>
                <View style={{ flex: 1 }}>
                  <Txt bold color={st === 'later' ? colors.muted : colors.text}>
                    {i + 1}. {s.title}
                  </Txt>
                  <Txt variant="small" color={colors.muted}>
                    {t(`ladder.state.${st}`)}
                    {status.assumed.has(s.id) ? ` · ${t('ladder.assumedOne')}` : ''}
                  </Txt>
                </View>
              </Row>
              {adult || st === 'now' ? <Txt variant="small">{teach(s).idea}</Txt> : null}
              {adult ? <AdultNotes step={s} fields={fields(s)} teach={teach(s).teach} /> : null}
            </Card>
          );
        })}
      </Section>
    </View>
  );
}

function AdultNotes({ step, fields, teach }: { step: LadderStep; fields: Pick<LadderStep, 'words' | 'mistakes' | 'say'>; teach: string }) {
  const t = useT();
  return (
    <View style={{ gap: 4 }} testID={`teach-${step.id}`}>
      <Txt variant="label">🧑‍🏫 {t('ladder.howToTeach')}</Txt>
      <Txt variant="small">{teach}</Txt>
      <SmallThingsNote kind={step.smallThings} />
      <Txt variant="label">💬 {t('ladder.whatToSay')}</Txt>
      {fields.say.map((x, i) => (
        <Txt key={i} variant="small">
          • {x}
        </Txt>
      ))}
      <Txt variant="label">⚠️ {t('ladder.mistakes')}</Txt>
      {fields.mistakes.map((x, i) => (
        <Txt key={i} variant="small">
          • {x}
        </Txt>
      ))}
      <Txt variant="label">🔤 {t('ladder.words')}</Txt>
      <Row wrap>
        {fields.words.map((w, i) => (
          <Pill key={i} text={w} />
        ))}
      </Row>
      {step.needs.length ? <Txt variant="small">{t('ladder.needs', { n: step.needs.length })}</Txt> : null}
    </View>
  );
}

/** Buttons shared by the subject page and the ladder screens. */
export function LadderActions({ onStart, onBeginning, onLadder }: { onStart: () => void; onBeginning: () => void; onLadder?: () => void }) {
  const t = useT();
  return (
    <Row wrap>
      {onLadder ? <Button small variant="soft" icon="🪜" testID="see-ladder" label={t('ladder.open')} onPress={onLadder} /> : null}
      <Button small variant="secondary" icon="🧭" testID="start-check" label={t('start.title')} onPress={onStart} />
      <Button small variant="ghost" icon="⏮️" testID="start-beginning" label={t('ladder.beginning')} onPress={onBeginning} />
    </Row>
  );
}
