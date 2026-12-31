/** Place value: build a number with thousands, hundreds, tens and ones blocks; see its expanded form. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export const PLACES = [1000, 100, 10, 1];
export type Counts = number[]; // same order as PLACES

export const blocksValue = (c: Counts) => c.reduce((sum, n, i) => sum + n * PLACES[i], 0);

/** 3425 -> "3000 + 400 + 20 + 5" (zero places left out). */
export function expandedForm(n: number): string {
  const parts = String(Math.abs(Math.trunc(n)))
    .split('')
    .map((d, i, a) => +d * 10 ** (a.length - 1 - i))
    .filter((v) => v > 0);
  return parts.length ? parts.join(' + ') : '0';
}

/** Deterministic targets with the given number of digits (2 to 4). */
export function makeTargets(digits: number, count: number): number[] {
  const d = Math.max(2, Math.min(4, digits));
  const lo = 10 ** (d - 1);
  const out: number[] = [];
  let seed = d * 101 + 17;
  while (out.length < count) {
    seed = (seed * 9301 + 49297) % 233280;
    const v = lo + (seed % (lo * 9));
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

const TEXT = {
  en: { round: 'Number {a} of {b}', goal: 'Build {n}', thousands: 'thousands', hundreds: 'hundreds', tens: 'tens', ones: 'ones', have: 'You have {n}.', check: 'Check', yes: 'Yes! {n} = {e}.', swap: 'Yes, that makes {n}! Did you know you can swap 10 small blocks for 1 bigger one? Fewest blocks: {e}.', no: 'Not quite: you made {m}, and we need {n}. {n} = {e}. Count each place. Try again!', next: 'Next number', done: 'All done!', add: 'Add one of {p}', remove: 'Take away one of {p}' },
  hi: { round: 'संख्या {a} / {b}', goal: '{n} बनाओ', thousands: 'हज़ार', hundreds: 'सैकड़े', tens: 'दहाई', ones: 'इकाई', have: 'तुम्हारे पास {n} है।', check: 'जाँचो', yes: 'हाँ! {n} = {e}।', swap: 'हाँ, यह {n} बनता है! क्या तुम जानते हो कि 10 छोटे ब्लॉक को 1 बड़े से बदल सकते हैं? सबसे कम ब्लॉक: {e}।', no: 'थोड़ा चूक गए: तुमने {m} बनाया, और चाहिए {n}। {n} = {e}। हर स्थान गिनो। फिर कोशिश करो!', next: 'अगली संख्या', done: 'सब पूरा!', add: 'एक {p} जोड़ो', remove: 'एक {p} हटाओ' },
  gu: { round: 'સંખ્યા {a} / {b}', goal: '{n} બનાવો', thousands: 'હજાર', hundreds: 'સો', tens: 'દશક', ones: 'એકમ', have: 'તમારી પાસે {n} છે.', check: 'તપાસો', yes: 'હા! {n} = {e}.', swap: 'હા, આ {n} બને છે! શું તમને ખબર છે કે 10 નાના બ્લૉકને 1 મોટા સાથે બદલી શકાય? સૌથી ઓછા બ્લૉક: {e}.', no: 'થોડું ચૂક્યા: તમે {m} બનાવ્યું, અને જોઈએ {n}. {n} = {e}. દરેક સ્થાન ગણો. ફરી પ્રયત્ન કરો!', next: 'આગળની સંખ્યા', done: 'બધું પૂરું!', add: 'એક {p} ઉમેરો', remove: 'એક {p} કાઢો' },
};
const KEYS = ['thousands', 'hundreds', 'tens', 'ones'] as const;
const ROUNDS = 4;

export default function PlaceValue({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const digits = Math.max(2, Math.min(4, num(params.digits, 3)));
  const targets = useMemo(() => makeTargets(digits, ROUNDS), [digits]);
  const places = PLACES.map((_, i) => i).filter((i) => i >= 4 - digits);
  const [round, setRound] = useState(0);
  const [counts, setCounts] = useState<Counts>([0, 0, 0, 0]);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const n = targets[round];
  const have = blocksValue(counts);
  const bump = (i: number, d: number) => setCounts(counts.map((c, j) => (j === i ? Math.max(0, Math.min(19, c + d)) : c)));
  const check = () => {
    setTries(tries + 1);
    const e = expandedForm(n);
    if (have === n) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
      setMsg(counts.some((c) => c > 9) ? s('swap', { n, e }) : s('yes', { n, e }));
    } else setMsg(s('no', { m: have, n, e }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    setRound(round + 1);
    setCounts([0, 0, 0, 0]);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  // Blocks: thousand = big cube, hundred = flat, ten = rod, one = small cube
  const shapes: React.ReactNode[] = [];
  let x = 6;
  const fill = [colors.purple, colors.sky, colors.teal, colors.amber];
  counts.forEach((c, i) => {
    for (let k = 0; k < c; k++) {
      const w = [30, 22, 6, 6][i];
      const h = [30, 22, 44, 6][i];
      shapes.push(<Rect key={`${i}-${k}`} x={x} y={i === 3 ? 84 - (k % 5) * 8 : 90 - h} width={w} height={h} fill={fill[i]} stroke={colors.text} strokeWidth={1} />);
      if (i !== 3 || k % 5 === 4 || k === c - 1) x += w + 3;
    }
    if (c) x += 8;
  });
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h2">🧱 {s('goal', { n })}</Txt>
      <Svg width="100%" height={100} viewBox={`0 0 ${Math.max(320, x + 6)} 100`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Rect x={0} y={92} width={Math.max(320, x + 6)} height={4} fill={colors.border} />
        {shapes}
      </Svg>
      <Txt accessibilityLiveRegion="polite" testID="pv-have" bold>
        {s('have', { n: have })} {have > 0 ? `(${counts.map((c, i) => (c ? `${c} ${s(KEYS[i])}` : '')).filter(Boolean).join(', ')})` : ''}
      </Txt>
      {!ok ? (
        <View style={{ gap: 6 }}>
          {places.map((i) => (
            <Row key={i}>
              <Button small variant="ghost" label="-" testID={`pv-m-${i}`} accessibilityLabel={s('remove', { p: s(KEYS[i]) })} disabled={counts[i] === 0} onPress={() => bump(i, -1)} />
              <Txt style={{ minWidth: 120, textAlign: 'center' }}>
                {counts[i]} {s(KEYS[i])}
              </Txt>
              <Button small label="+" testID={`pv-p-${i}`} accessibilityLabel={s('add', { p: s(KEYS[i]) })} onPress={() => bump(i, 1)} />
            </Row>
          ))}
          <Button testID="pv-check" label={s('check')} onPress={check} />
        </View>
      ) : (
        <Button testID="pv-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
