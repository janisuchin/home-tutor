/**
 * A practice question (LEARN IT, round 5; the class book, round 23): the answer and its explanation
 * show at once; nothing is recorded unless the caller listens to onAnswer (the class book counts
 * first tries for the lesson's practice score).
 */
import React, { useMemo, useState } from 'react';
import type { CheckQuestion } from '../core/content-types';
import { Button, Card, Notice, Row, SpeakButton, Txt } from './kit';

export function Practice({ q, id, onAnswer, label }: { q: CheckQuestion; id: string; onAnswer?: (right: boolean) => void; label?: string }) {
  const [picked, setPicked] = useState<number>();
  const order = useMemo(() => q.options.map((_, i) => i).sort((a, b) => ((a * 7 + q.question.length) % 5) - ((b * 7 + q.question.length) % 5)), [q]);
  return (
    <Card>
      {label ? <Txt variant="label">{label}</Txt> : null}
      <Row>
        <Txt variant="h3" style={{ flex: 1 }}>
          {q.question}
        </Txt>
        <SpeakButton text={`${q.question}. ${q.options.join('. ')}`} />
      </Row>
      {order.map((oi) => {
        const chosen = picked === oi;
        const right = oi === q.answer;
        return (
          <Button
            key={oi}
            testID={`practice-${id}-${oi}`}
            variant={chosen ? (right ? 'secondary' : 'danger') : 'ghost'}
            label={`${chosen ? (right ? '✓ ' : '✗ ') : ''}${q.options[oi]}`}
            onPress={() => {
              if (picked === undefined) onAnswer?.(oi === q.answer);
              setPicked(oi);
            }}
          />
        );
      })}
      {picked !== undefined ? <Notice tone={picked === q.answer ? 'ok' : 'info'} text={q.explain} /> : null}
    </Card>
  );
}
