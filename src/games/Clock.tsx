/** Clock: set an analogue clock to a time, and read the time from a clock. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

/** Degrees clockwise from 12. The hour hand creeps forward as the minutes pass. */
export const handAngles = (h: number, m: number) => ({ hour: ((h % 12) + m / 60) * 30, minute: (m % 60) * 6 });
export const formatTime = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;

export function makeTimes(step: number, count: number): [number, number][] {
  const per = Math.max(1, Math.floor(60 / step));
  return Array.from({ length: count }, (_, i) => [1 + ((i * 5 + 2) % 12), ((i * 7 + 1) % per) * step] as [number, number]);
}

/** Choices for reading: the time, the hands swapped (a common mix-up), and one step later. */
export function readOptions(h: number, m: number, step: number): string[] {
  const set = new Set<string>([formatTime(h, m)]);
  const swapH = m === 0 ? 12 : m / 5;
  if (Number.isInteger(swapH) && swapH >= 1 && swapH <= 12) set.add(formatTime(swapH, (h % 12) * 5));
  set.add(formatTime(h, (m + step) % 60));
  set.add(formatTime((h % 12) + 1, m));
  return [...set].slice(0, 3).sort();
}

const TEXT = {
  en: { round: 'Clock {a} of {b}', set: 'Set the clock to {t}', read: 'What time does the clock show?', shows: 'The clock shows {t}.', hp: 'Hour +1', hm: 'Hour -1', mp: 'Minutes +{n}', mm: 'Minutes -{n}', check: 'Check', yes: 'Yes! It is {t}. The short hand shows the hour and the long hand shows the minutes.', no: 'Not quite: it is {t}. The short hand points to the hour, and the long hand counts minutes in fives round the face. Try again!', rno: 'Not quite: it is {t}. Look at the short hand for the hour first, then count the long hand in fives.', next: 'Next clock', done: 'All done!' },
  hi: { round: 'घड़ी {a} / {b}', set: 'घड़ी में {t} बजाओ', read: 'घड़ी में क्या समय है?', shows: 'घड़ी {t} दिखा रही है।', hp: 'घंटा +1', hm: 'घंटा -1', mp: 'मिनट +{n}', mm: 'मिनट -{n}', check: 'जाँचो', yes: 'हाँ! {t} बजे हैं। छोटी सुई घंटा और बड़ी सुई मिनट दिखाती है।', no: 'थोड़ा चूक गए: {t} बजे हैं। छोटी सुई घंटे की ओर इशारा करती है, और बड़ी सुई पाँच-पाँच करके मिनट गिनती है। फिर कोशिश करो!', rno: 'थोड़ा चूक गए: {t} बजे हैं। पहले छोटी सुई से घंटा देखो, फिर बड़ी सुई को पाँच-पाँच करके गिनो।', next: 'अगली घड़ी', done: 'सब पूरा!' },
  gu: { round: 'ઘડિયાળ {a} / {b}', set: 'ઘડિયાળમાં {t} વગાડો', read: 'ઘડિયાળમાં કેટલા વાગ્યા છે?', shows: 'ઘડિયાળ {t} બતાવે છે.', hp: 'કલાક +1', hm: 'કલાક -1', mp: 'મિનિટ +{n}', mm: 'મિનિટ -{n}', check: 'તપાસો', yes: 'હા! {t} વાગ્યા છે. નાનો કાંટો કલાક અને મોટો કાંટો મિનિટ બતાવે છે.', no: 'થોડું ચૂક્યા: {t} વાગ્યા છે. નાનો કાંટો કલાક તરફ, અને મોટો કાંટો પાંચ-પાંચ કરીને મિનિટ ગણે છે. ફરી પ્રયત્ન કરો!', rno: 'થોડું ચૂક્યા: {t} વાગ્યા છે. પહેલાં નાના કાંટાથી કલાક જુઓ, પછી મોટા કાંટાને પાંચ-પાંચ કરીને ગણો.', next: 'આગળની ઘડિયાળ', done: 'બધું પૂરું!' },
};
const ROUNDS = 4;

export default function Clock({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const raw = num(params.step, 15);
  const step = [5, 10, 15, 30, 60].includes(raw) ? raw : 15;
  const mStep = step === 60 ? 0 : step;
  const times = useMemo(() => makeTimes(step === 60 ? 60 : step, ROUNDS), [step]);
  const [round, setRound] = useState(0);
  const [h, setH] = useState(12);
  const [m, setM] = useState(0);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const [th, tm] = times[round];
  const target = formatTime(th, tm);
  const reading = round % 2 === 1;
  const [ch, cm] = reading ? [th, tm] : [h, m];
  const a = handAngles(ch, cm);
  const finishRound = (good: boolean, bad: string) => {
    setTries(tries + 1);
    if (good) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
      setMsg(s('yes', { t: target }));
    } else setMsg(bad);
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    setRound(round + 1);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  const hand = (deg: number, len: number, w: number, col: string) => {
    const r = (deg * Math.PI) / 180;
    return <Line x1={80} y1={80} x2={80 + len * Math.sin(r)} y2={80 - len * Math.cos(r)} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h2">🕰️ {reading ? s('read') : s('set', { t: target })}</Txt>
      <View style={{ alignItems: 'center' }}>
        <Svg width={160} height={160} viewBox="0 0 160 160" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Circle cx={80} cy={80} r={74} fill={colors.surface} stroke={colors.text} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => {
            const r = (((i + 1) * 30) * Math.PI) / 180;
            return (
              <SvgText key={i} x={80 + 60 * Math.sin(r)} y={85 - 60 * Math.cos(r)} fontSize={13} fill={colors.text} textAnchor="middle">
                {String(i + 1)}
              </SvgText>
            );
          })}
          {hand(a.hour, 36, 6, colors.text)}
          {hand(a.minute, 56, 3, colors.primary)}
          <Circle cx={80} cy={80} r={4} fill={colors.text} />
        </Svg>
      </View>
      {!reading ? (
        <Txt accessibilityLiveRegion="polite" testID="ck-time" center>
          {s('shows', { t: formatTime(h, m) })}
        </Txt>
      ) : null}
      {!ok && !reading ? (
        <View style={{ gap: 6 }}>
          <Row wrap>
            <Button small variant="ghost" label={s('hm')} testID="ck-hm" onPress={() => setH(h === 1 ? 12 : h - 1)} />
            <Button small label={s('hp')} testID="ck-hp" onPress={() => setH(h === 12 ? 1 : h + 1)} />
          </Row>
          {mStep ? (
            <Row wrap>
              <Button small variant="ghost" label={s('mm', { n: mStep })} testID="ck-mm" onPress={() => setM((m - mStep + 60) % 60)} />
              <Button small label={s('mp', { n: mStep })} testID="ck-mp" onPress={() => setM((m + mStep) % 60)} />
            </Row>
          ) : null}
          <Button testID="ck-check" label={s('check')} onPress={() => finishRound(h === th && m === tm, s('no', { t: target }))} />
        </View>
      ) : null}
      {!ok && reading ? (
        <Row wrap>
          {readOptions(th, tm, mStep || 60).map((o) => (
            <Button key={o} testID={`ck-opt-${o}`} label={o} onPress={() => finishRound(o === target, s('rno', { t: target }))} />
          ))}
        </Row>
      ) : null}
      {ok ? <Button testID="ck-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} /> : null}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
