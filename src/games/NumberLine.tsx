/** Number-line jumps: hop the frog to the target with +1, -1, +10 and -10 jumps (fewest jumps wins a star). */
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps } from './types';
import { useGameText } from './text';

const TEXT = {
  en: { goal: 'Hop to {target}!', at: 'The frog is on {n}.', jumps: 'Jumps: {n}', star: 'You got there in the fewest jumps!', there: 'You made it! Can you do it in fewer jumps next time?', next: 'Next target', round: 'Round {a} of {b}', done: 'All done!' },
  hi: { goal: '{target} तक कूदो!', at: 'मेंढक {n} पर है।', jumps: 'छलांगें: {n}', star: 'सबसे कम छलांगों में पहुँच गए!', there: 'पहुँच गए! अगली बार कम छलांगों में कर सकते हो?', next: 'अगला लक्ष्य', round: 'राउंड {a} / {b}', done: 'सब पूरा!' },
  gu: { goal: '{target} સુધી કૂદો!', at: 'દેડકો {n} પર છે.', jumps: 'કૂદકા: {n}', star: 'સૌથી ઓછા કૂદકામાં પહોંચી ગયા!', there: 'પહોંચી ગયા! આવતી વખતે ઓછા કૂદકામાં કરી શકશો?', next: 'આગળનું લક્ષ્ય', round: 'રાઉન્ડ {a} / {b}', done: 'બધું પૂરું!' },
};
const ROUNDS = 5;

/** Fewest +-1 / +-10 jumps between two numbers. */
export function fewestJumps(from: number, to: number, tens: boolean): number {
  const d = Math.abs(to - from);
  if (!tens) return d;
  const t = Math.floor(d / 10);
  const r = d % 10;
  return Math.min(t + r, t + 1 + (10 - r));
}

export default function NumberLine({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const min = num(params.min, 0);
  const max = Math.max(min + 5, num(params.max, 20));
  const tens = max - min > 20;
  const targets = useMemo(() => {
    const out = [num(params.target, Math.round((min + max) / 2))];
    let seed = max * 7 + min;
    while (out.length < ROUNDS) {
      seed = (seed * 9301 + 49297) % 233280;
      const v = min + (seed % (max - min + 1));
      if (!out.includes(v)) out.push(v);
    }
    return out;
  }, [min, max, params.target]);
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(num(params.start, min));
  const [startPos, setStartPos] = useState(num(params.start, min));
  const [jumps, setJumps] = useState(0);
  const [stars, setStars] = useState(0);
  const target = targets[round];
  const arrived = pos === target;
  const best = fewestJumps(startPos, target, tens);
  const W = 320;
  const x = (v: number) => 16 + ((v - min) / (max - min)) * (W - 32);
  const step = max - min <= 20 ? 1 : max - min <= 100 ? 10 : Math.ceil((max - min) / 10);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  const jump = (d: number) => {
    if (arrived) return;
    const v = Math.max(min, Math.min(max, pos + d));
    setPos(v);
    setJumps(jumps + 1);
    if (v === target && jumps + 1 <= best) setStars(stars + 1);
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return onFinish({ score: stars / ROUNDS, value: stars });
    setRound(round + 1);
    setStartPos(pos);
    setJumps(0);
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h2">{s('goal', { target })}</Txt>
      <Svg width="100%" height={70} viewBox={`0 0 ${W} 70`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Line x1={16} y1={45} x2={W - 16} y2={45} stroke={colors.text} strokeWidth={2} />
        {ticks.map((v) => (
          <React.Fragment key={v}>
            <Line x1={x(v)} y1={40} x2={x(v)} y2={50} stroke={colors.text} strokeWidth={1} />
            <SvgText x={x(v)} y={66} fontSize={10} fill={colors.text} textAnchor="middle">
              {String(v)}
            </SvgText>
          </React.Fragment>
        ))}
        <Circle cx={x(target)} cy={45} r={7} fill={colors.amber} />
        <SvgText x={x(pos)} y={32} fontSize={22} textAnchor="middle">
          🐸
        </SvgText>
      </Svg>
      <Txt accessibilityLiveRegion="polite" testID="nl-pos">
        {s('at', { n: pos })} {s('jumps', { n: jumps })}
      </Txt>
      {!arrived ? (
        <Row wrap>
          {tens ? <Button small variant="ghost" label="-10" testID="nl-m10" onPress={() => jump(-10)} /> : null}
          <Button small variant="ghost" label="-1" testID="nl-m1" onPress={() => jump(-1)} />
          <Button small label="+1" testID="nl-p1" onPress={() => jump(1)} />
          {tens ? <Button small label="+10" testID="nl-p10" onPress={() => jump(10)} /> : null}
        </Row>
      ) : (
        <View style={{ gap: 6 }}>
          <Txt bold>{jumps <= best ? `⭐ ${s('star')}` : s('there')}</Txt>
          <Button small testID="nl-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} />
        </View>
      )}
    </View>
  );
}
