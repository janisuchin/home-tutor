/** Balance scale: solve x + a = b (or 2x + a = b) by taking the same weight off both pans. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

const TEXT = {
  en: { round: 'Puzzle {a} of {b}', goal: 'The scale is balanced. How much is one mystery box (x)?', pans: 'Left pan: {left}. Right pan: {right}.', boxes: '{n} mystery box(es)', ones: '{n} one-weights', take: 'Take 1 off both pans', half: 'Halve both pans', still: 'Still balanced! What you do to one side, you do to the other.', tip: 'Tip: take the loose weights off both pans until the boxes are alone.', halfTip: 'Now there are 2 boxes and no loose weights. Halve both pans!', alone: 'One box is alone on the left. How much is it?', yes: 'Yes! x = {x}. Check: {check}.', no: 'Not quite. x = {x}, because {check}. Good thinking all the same!', next: 'Next puzzle', done: 'All done!' },
  hi: { round: 'पहेली {a} / {b}', goal: 'तराज़ू बराबर है। एक रहस्य डिब्बा (x) कितने का है?', pans: 'बायाँ पलड़ा: {left}। दायाँ पलड़ा: {right}।', boxes: '{n} रहस्य डिब्बे', ones: '{n} एक वाले बाट', take: 'दोनों पलड़ों से 1 हटाओ', half: 'दोनों पलड़े आधे करो', still: 'अब भी बराबर! एक तरफ़ जो करो, दूसरी तरफ़ भी वही करो।', tip: 'सुझाव: दोनों पलड़ों से खुले बाट तब तक हटाओ, जब तक डिब्बे अकेले न रह जाएँ।', halfTip: 'अब 2 डिब्बे हैं और कोई खुला बाट नहीं। दोनों पलड़े आधे करो!', alone: 'बाईं ओर एक डिब्बा अकेला है। वह कितने का है?', yes: 'हाँ! x = {x}। जाँच: {check}।', no: 'थोड़ा चूक गए। x = {x}, क्योंकि {check}। अच्छी सोच!', next: 'अगली पहेली', done: 'सब पूरा!' },
  gu: { round: 'કોયડો {a} / {b}', goal: 'ત્રાજવું સરખું છે. એક રહસ્ય ડબ્બો (x) કેટલાનો છે?', pans: 'ડાબું પલ્લું: {left}. જમણું પલ્લું: {right}.', boxes: '{n} રહસ્ય ડબ્બા', ones: '{n} એક વાળા વજન', take: 'બંને પલ્લાંમાંથી 1 કાઢો', half: 'બંને પલ્લાં અડધાં કરો', still: 'હજી સરખું! એક બાજુ જે કરો, બીજી બાજુ પણ એ જ કરો.', tip: 'સૂચન: ડબ્બા એકલા રહી જાય ત્યાં સુધી બંને પલ્લાંમાંથી છૂટાં વજન કાઢો.', halfTip: 'હવે 2 ડબ્બા છે અને છૂટું વજન નથી. બંને પલ્લાં અડધાં કરો!', alone: 'ડાબી બાજુ એક ડબ્બો એકલો છે. તે કેટલાનો છે?', yes: 'હા! x = {x}. તપાસ: {check}.', no: 'થોડું ચૂક્યા. x = {x}, કારણ કે {check}. સરસ વિચાર્યું!', next: 'આગળનો કોયડો', done: 'બધું પૂરું!' },
};
const ROUNDS = 4;

/** A puzzle k*x + a = b with whole-number x. */
export function makeEquation(i: number, max: number, twoStep: boolean) {
  const m = Math.max(2, max);
  const k = twoStep ? 2 : 1;
  const x = 1 + ((i * 7 + 3) % m);
  const a = 1 + ((i * 5 + 2) % Math.min(m, 9));
  return { k, x, a, b: k * x + a };
}

export const solveEquation = (k: number, a: number, b: number) => (b - a) / k;

/** The answer plus common slips (adding instead of taking away, forgetting to halve). */
export function answerOptions(k: number, a: number, b: number): number[] {
  const x = solveEquation(k, a, b);
  const set = new Set<number>([x]);
  for (const v of [b - a, b + a, x + 1, x + 2]) if (v >= 0 && set.size < 3) set.add(v);
  return [...set].sort((p, q) => p - q);
}

export const equationText = (k: number, u: number, r: number) => `${k === 2 ? '2x' : 'x'}${u ? ` + ${u}` : ''} = ${r}`;

export default function BalanceScale({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const max = Math.max(2, Math.min(20, num(params.max, 10)));
  const twoStep = params.twoStep === true || params.twoStep === 'true' || params.twoStep === 1;
  const eqs = useMemo(() => Array.from({ length: ROUNDS }, (_, i) => makeEquation(i, max, twoStep)), [max, twoStep]);
  const [round, setRound] = useState(0);
  const [pan, setPan] = useState({ k: eqs[0].k, u: eqs[0].a, r: eqs[0].b });
  const [msg, setMsg] = useState('');
  const [solved, setSolved] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const eq = eqs[round];
  const alone = pan.u === 0 && pan.k === 1;
  const canHalf = pan.u === 0 && pan.k === 2 && pan.r % 2 === 0;
  const check = `${eq.k === 2 ? `2 × ${eq.x}` : eq.x} + ${eq.a} = ${eq.b}`;
  const take = () => {
    if (pan.u <= 0 || pan.r <= 0) return;
    setPan({ ...pan, u: pan.u - 1, r: pan.r - 1 });
    setMsg(s('still'));
  };
  const half = () => {
    setPan({ k: 1, u: 0, r: pan.r / 2 });
    setMsg(s('still'));
  };
  const answer = (v: number) => {
    setTries(tries + 1);
    setSolved(true);
    if (v === eq.x) {
      if (tries === 0) setFirst(first + 1);
      setMsg(s('yes', { x: eq.x, check }));
    } else setMsg(s('no', { x: eq.x, check }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    const e = eqs[round + 1];
    setRound(round + 1);
    setPan({ k: e.k, u: e.a, r: e.b });
    setSolved(false);
    setTries(0);
    setMsg('');
  };
  const W = 320;
  const units = (n: number, x0: number) =>
    Array.from({ length: n }, (_, i) => <Rect key={`${x0}-${i}`} x={x0 + (i % 8) * 13} y={92 - Math.floor(i / 8) * 13} width={11} height={11} fill={colors.amber} stroke={colors.text} strokeWidth={1} />);
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h3">⚖️ {s('goal')}</Txt>
      <Svg width="100%" height={150} viewBox={`0 0 ${W} 150`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Polygon points="160,60 140,140 180,140" fill={colors.muted} />
        <Line x1={30} y1={60} x2={290} y2={60} stroke={colors.text} strokeWidth={4} />
        <Line x1={20} y1={106} x2={140} y2={106} stroke={colors.text} strokeWidth={3} />
        <Line x1={180} y1={106} x2={300} y2={106} stroke={colors.text} strokeWidth={3} />
        {Array.from({ length: pan.k }, (_, i) => (
          <React.Fragment key={i}>
            <Rect x={24 + i * 30} y={76} width={26} height={28} fill={colors.purple} rx={4} />
            <SvgText x={37 + i * 30} y={96} fontSize={16} fill={colors.white} textAnchor="middle">
              x
            </SvgText>
          </React.Fragment>
        ))}
        {units(pan.u, 24 + pan.k * 30)}
        {units(pan.r, 184)}
      </Svg>
      <Txt variant="h2" center testID="bs-eq" accessibilityLiveRegion="polite">
        {equationText(pan.k, pan.u, pan.r)}
      </Txt>
      <Txt variant="small">{s('pans', { left: `${s('boxes', { n: pan.k })} + ${s('ones', { n: pan.u })}`, right: s('ones', { n: pan.r }) })}</Txt>
      {!solved && !alone ? (
        <Row wrap>
          <Button small testID="bs-take" label={s('take')} disabled={pan.u === 0} onPress={take} />
          {twoStep ? <Button small variant="secondary" testID="bs-half" label={s('half')} disabled={!canHalf} onPress={half} /> : null}
        </Row>
      ) : null}
      {!solved && alone ? (
        <View style={{ gap: 6 }}>
          <Txt bold>{s('alone')}</Txt>
          <Row wrap>
            {answerOptions(eq.k, eq.a, eq.b).map((v) => (
              <Button key={v} testID={`bs-opt-${v}`} label={`x = ${v}`} onPress={() => answer(v)} />
            ))}
          </Row>
        </View>
      ) : null}
      <Txt accessibilityLiveRegion="polite">{msg || (canHalf ? s('halfTip') : alone ? '' : s('tip'))}</Txt>
      {solved ? <Button testID="bs-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} /> : null}
    </View>
  );
}
