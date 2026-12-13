/**
 * LEARN IT (round 5, D-072): teaches one ladder step from zero. See it with real things, draw it,
 * write it, a worked example, a try together and a try alone; the mastery check follows in the
 * lesson player. Lazy-loaded by the item screen only for LEARN IT lessons.
 */
import React from 'react';
import { View } from 'react-native';
import type { LearnFraming } from '../core/content-types';
import { Card, Notice, Row, Section, SpeakButton, Txt } from './kit';
import { Practice } from './Practice';
import { colors } from './theme';
import { useT } from '../i18n';

export function LearnIt({ framing, another, retry }: { framing: LearnFraming; another: string; retry: boolean }) {
  const t = useT();
  const parts: { key: string; icon: string; text: string; tint: string }[] = [
    { key: 'see', icon: '👀', text: framing.see, tint: colors.skySoft },
    { key: 'draw', icon: '✏️', text: framing.draw, tint: colors.amberSoft },
    { key: 'write', icon: '🔢', text: framing.write, tint: colors.tealSoft },
  ];
  return (
    <View style={{ gap: 12 }} testID="learn-it">
      {retry ? <Notice tone="info" icon="🔄" text={`${t('learn.another')} ${another}`} /> : null}
      <Section title={`💡 ${t('learn.title')}`}>
        {parts.map((p, i) => (
          <Card key={p.key} tint={p.tint} testID={`learn-${p.key}`}>
            <Row>
              <Txt variant="h3">{p.icon}</Txt>
              <Txt variant="label" style={{ flex: 1 }}>
                {i + 1}. {t(`learn.${p.key}`)}
              </Txt>
              <SpeakButton text={p.text} />
            </Row>
            <Txt>{p.text}</Txt>
          </Card>
        ))}
      </Section>
      <Section title={`🧮 ${t('learn.example')}`} testID="learn-example">
        <Card>
          <Txt variant="h3">{framing.example.problem}</Txt>
          {framing.example.steps.map((s, i) => (
            <Txt key={i}>
              {i + 1}. {s}
            </Txt>
          ))}
          <Txt bold color={colors.green}>
            = {framing.example.answer}
          </Txt>
        </Card>
      </Section>
      <Section title={`🤝 ${t('learn.together')}`} testID="learn-together">
        <Practice q={framing.together} id="together" />
      </Section>
      <Section title={`🙋 ${t('learn.alone')}`} testID="learn-alone">
        {framing.alone.map((q, i) => (
          <Practice key={i} q={q} id={`alone-${i}`} />
        ))}
      </Section>
    </View>
  );
}
