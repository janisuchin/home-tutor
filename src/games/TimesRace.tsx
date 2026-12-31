/** Times-table race against your own best: 60 seconds (or calm mode with no timer). */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Choice, Row, Txt } from '../ui/kit';
import { num, type GameProps } from './types';
import { useGameText } from './text';

const TEXT = {
  en: { mode: 'How do you want to play?', race: 'Race (60 seconds)', calm: 'Calm (20 questions, no timer)', start: 'Start', left: '{n} seconds left', got: 'Correct: {n}', yes: 'Yes!', no: 'Not quite: {a} x {b} = {c}', best: 'Your best so far: {n}', finish: 'Finish' },
  hi: { mode: 'कैसे खेलना है?', race: 'रेस (60 सेकंड)', calm: 'आराम से (20 सवाल, बिना टाइमर)', start: 'शुरू करो', left: '{n} सेकंड बाक़ी', got: 'सही: {n}', yes: 'हाँ!', no: 'थोड़ा चूक गए: {a} x {b} = {c}', best: 'अब तक तुम्हारा सबसे अच्छा: {n}', finish: 'ख़त्म करो' },
  gu: { mode: 'કેવી રીતે રમવું છે?', race: 'રેસ (60 સેકન્ડ)', calm: 'શાંતિથી (20 પ્રશ્નો, ટાઇમર વગર)', start: 'શરૂ કરો', left: '{n} સેકન્ડ બાકી', got: 'સાચા: {n}', yes: 'હા!', no: 'થોડું ચૂક્યા: {a} x {b} = {c}', best: 'અત્યાર સુધીનું તમારું શ્રેષ્ઠ: {n}', finish: 'પૂરું કરો' },
};

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

export function makeQuestion(table: number, r: () => number) {
  const a = table > 0 ? table : 2 + Math.floor(r() * 11);
  const b = 1 + Math.floor(r() * 12);
  const c = a * b;
  const wrong = new Set<number>();
  for (const d of [a, -a, b, -b, 1, -1, 10]) if (c + d > 0 && wrong.size < 3) wrong.add(c + d);
  const options = [c, ...wrong].sort((x, y) => ((x * 7919) % 13) - ((y * 7919) % 13));
  return { a, b, c, options };
}

export default function TimesRace({ params, best, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const table = num(params.table, 0);
  const r = useMemo(() => rng(Date.now() % 233280), []);
  const [mode, setMode] = useState<'race' | 'calm'>('race');
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(60);
  const [q, setQ] = useState(() => makeQuestion(table, r));
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const [feedback, setFeedback] = useState('');
  const done = useRef(false);
  const end = (correct: number, total: number) => {
    if (done.current) return;
    done.current = true;
    onFinish({ score: total ? correct / total : 0, value: correct });
  };
  useEffect(() => {
    if (!started || mode !== 'race') return;
    const id = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(id);
  }, [started, mode]);
  useEffect(() => {
    if (started && mode === 'race' && left <= 0) end(right, asked);
  }, [left]);
  if (!started)
    return (
      <View style={{ gap: 8 }}>
        <Txt>{s('mode')}</Txt>
        <Choice testID="tr-mode" value={mode} onChange={setMode} options={[{ value: 'race', label: s('race'), icon: '⏱️' }, { value: 'calm', label: s('calm'), icon: '🌿' }]} />
        {best !== undefined ? <Txt variant="small">{s('best', { n: best })}</Txt> : null}
        <Button testID="tr-start" label={s('start')} onPress={() => setStarted(true)} />
      </View>
    );
  const answer = (v: number) => {
    const ok = v === q.c;
    const nr = right + (ok ? 1 : 0);
    const na = asked + 1;
    setRight(nr);
    setAsked(na);
    setFeedback(ok ? s('yes') : s('no', { a: q.a, b: q.b, c: q.c }));
    if (mode === 'calm' && na >= 20) return end(nr, na);
    setQ(makeQuestion(table, r));
  };
  return (
    <View style={{ gap: 8 }}>
      <Row>
        <Txt style={{ flex: 1 }}>{mode === 'race' ? s('left', { n: Math.max(0, left) }) : `${asked + 1} / 20`}</Txt>
        <Txt bold>{s('got', { n: right })}</Txt>
      </Row>
      <Txt variant="display" center testID="tr-question">
        {q.a} × {q.b}
      </Txt>
      <Row wrap style={{ justifyContent: 'center' }}>
        {q.options.map((o) => (
          <Button key={o} label={String(o)} testID={`tr-opt-${o}`} onPress={() => answer(o)} style={{ minWidth: 80 }} />
        ))}
      </Row>
      <Txt accessibilityLiveRegion="polite" center>
        {feedback}
      </Txt>
      {mode === 'race' ? <Button small variant="ghost" label={s('finish')} onPress={() => end(right, asked)} /> : null}
    </View>
  );
}
