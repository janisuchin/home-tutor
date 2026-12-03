/** Graph plotter: plot data points with x and y steppers, or (line mode) set m and c to match a target line. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { str, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type Pt = [number, number];
/** A sunflower's height (cm) at the end of each week. */
export const DATA: Pt[] = [[1, 2], [2, 3], [3, 5], [4, 8], [5, 9]];
/** Target lines y = mx + c, each shown as two points. */
export const LINES: { m: number; c: number }[] = [{ m: 1, c: 2 }, { m: 2, c: 1 }, { m: -1, c: 8 }, { m: 3, c: 0 }];
export const lineThrough = (a: Pt, b: Pt) => {
  const m = (b[1] - a[1]) / (b[0] - a[0]);
  return { m, c: a[1] - m * a[0] };
};
export const onLine = (m: number, c: number, p: Pt) => Math.abs(m * p[0] + c - p[1]) < 1e-9;
export const lineText = (m: number, c: number) => `y = ${m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`}${c === 0 ? (m === 0 ? '0' : '') : m === 0 ? c : c > 0 ? ` + ${c}` : ` - ${-c}`}`;

const TEXT = {
  en: { round: 'Round {a} of {b}', plot: 'Plot week {x}: the sunflower was {y} cm tall.', at: 'Your cross is at ({x}, {y}).', plotIt: 'Plot it', yes: 'Yes! Week {x} goes {x} across, and {y} cm goes {y} up.', no: 'Not quite yet. Go along the x axis to week {x} first, then up the y axis to {y}. Try again!', lineGoal: 'Make a line through both dots: ({a}, {b}) and ({c}, {d}).', yourLine: 'Your line: {l}', checkLine: 'Check my line', lyes: 'Yes! {l} goes through both dots. m is the steepness and c is where it crosses the y axis.', lno: 'Not yet. From one dot to the other, y changes by {dy} while x changes by {dx}, so m = {m}. Then c is where it crosses the y axis. Try again!', next: 'Next', done: 'All done!' },
  hi: { round: 'राउंड {a} / {b}', plot: 'हफ़्ता {x} बनाओ: सूरजमुखी {y} सेमी लंबा था।', at: 'तुम्हारा निशान ({x}, {y}) पर है।', plotIt: 'बिंदु लगाओ', yes: 'हाँ! हफ़्ता {x} यानी {x} आगे, और {y} सेमी यानी {y} ऊपर।', no: 'अभी नहीं। पहले x अक्ष पर हफ़्ता {x} तक जाओ, फिर y अक्ष पर {y} तक ऊपर। फिर कोशिश करो!', lineGoal: 'दोनों बिंदुओं से होकर रेखा बनाओ: ({a}, {b}) और ({c}, {d})।', yourLine: 'तुम्हारी रेखा: {l}', checkLine: 'मेरी रेखा जाँचो', lyes: 'हाँ! {l} दोनों बिंदुओं से गुज़रती है। m ढलान है और c वह जगह जहाँ रेखा y अक्ष को काटती है।', lno: 'अभी नहीं। एक बिंदु से दूसरे तक y {dy} बदलता है और x {dx}, तो m = {m}। फिर c वहाँ है जहाँ रेखा y अक्ष को काटती है। फिर कोशिश करो!', next: 'आगे', done: 'सब पूरा!' },
  gu: { round: 'રાઉન્ડ {a} / {b}', plot: 'અઠવાડિયું {x} મૂકો: સૂરજમુખી {y} સેમી ઊંચું હતું.', at: 'તમારું નિશાન ({x}, {y}) પર છે.', plotIt: 'બિંદુ મૂકો', yes: 'હા! અઠવાડિયું {x} એટલે {x} આગળ, અને {y} સેમી એટલે {y} ઉપર.', no: 'હજી નહીં. પહેલાં x અક્ષ પર અઠવાડિયા {x} સુધી જાઓ, પછી y અક્ષ પર {y} સુધી ઉપર. ફરી પ્રયત્ન કરો!', lineGoal: 'બંને બિંદુઓમાંથી પસાર થતી રેખા બનાવો: ({a}, {b}) અને ({c}, {d}).', yourLine: 'તમારી રેખા: {l}', checkLine: 'મારી રેખા તપાસો', lyes: 'હા! {l} બંને બિંદુઓમાંથી પસાર થાય છે. m ઢાળ છે અને c એ જગ્યા છે જ્યાં રેખા y અક્ષને કાપે છે.', lno: 'હજી નહીં. એક બિંદુથી બીજા સુધી y {dy} બદલાય છે અને x {dx}, તેથી m = {m}. પછી c એ છે જ્યાં રેખા y અક્ષને કાપે છે. ફરી પ્રયત્ન કરો!', next: 'આગળ', done: 'બધું પૂરું!' },
};
const XMAX = 6;
const YMAX = 12;

export default function GraphPlotter({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const mode = str(params.mode, 'points') === 'line' ? 'line' : 'points';
  const rounds = mode === 'line' ? LINES.length : DATA.length;
  const [round, setRound] = useState(0);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [m, setM] = useState(0);
  const [c, setC] = useState(0);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const L = LINES[round % LINES.length];
  const targets: Pt[] = mode === 'line' ? [[1, L.m + L.c], [3, 3 * L.m + L.c]] : [DATA[round]];
  const plotted = mode === 'points' ? DATA.slice(0, round + (ok ? 1 : 0)) : [];
  const check = () => {
    setTries(tries + 1);
    const good = mode === 'line' ? targets.every((p) => onLine(m, c, p)) : x === targets[0][0] && y === targets[0][1];
    if (good) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
    }
    const [a, b] = targets;
    if (mode === 'line') setMsg(good ? s('lyes', { l: lineText(m, c) }) : s('lno', { dy: b[1] - a[1], dx: b[0] - a[0], m: L.m }));
    else setMsg(s(good ? 'yes' : 'no', { x: a[0], y: a[1] }));
  };
  const next = () => {
    if (round + 1 >= rounds) return end({ score: first / rounds, value: first });
    setRound(round + 1);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  const W = 300;
  const H = 230;
  const px = (v: number) => 30 + (v / XMAX) * (W - 45);
  const py = (v: number) => H - 25 - (v / YMAX) * (H - 40);
  const stepper = (label: string, v: number, set: (n: number) => void, lo: number, hi: number, id: string) => (
    <Row>
      <Button small variant="ghost" label="-" accessibilityLabel={`${label} -1`} testID={`gp-${id}-m`} disabled={v <= lo} onPress={() => set(v - 1)} />
      <Txt bold style={{ minWidth: 56, textAlign: 'center' }}>
        {label} = {v}
      </Txt>
      <Button small variant="ghost" label="+" accessibilityLabel={`${label} +1`} testID={`gp-${id}-p`} disabled={v >= hi} onPress={() => set(v + 1)} />
    </Row>
  );
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: rounds })}</Txt>
      <Txt variant="h3">📈 {mode === 'line' ? s('lineGoal', { a: targets[0][0], b: targets[0][1], c: targets[1][0], d: targets[1][1] }) : s('plot', { x: targets[0][0], y: targets[0][1] })}</Txt>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: XMAX + 1 }, (_, i) => (
          <React.Fragment key={`x${i}`}>
            <Line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(YMAX)} stroke={colors.border} strokeWidth={1} />
            <SvgText x={px(i)} y={H - 8} fontSize={11} fill={colors.text} textAnchor="middle">{String(i)}</SvgText>
          </React.Fragment>
        ))}
        {Array.from({ length: YMAX / 2 + 1 }, (_, i) => (
          <React.Fragment key={`y${i}`}>
            <Line x1={px(0)} y1={py(i * 2)} x2={px(XMAX)} y2={py(i * 2)} stroke={colors.border} strokeWidth={1} />
            <SvgText x={18} y={py(i * 2) + 4} fontSize={11} fill={colors.text} textAnchor="middle">{String(i * 2)}</SvgText>
          </React.Fragment>
        ))}
        <Line x1={px(0)} y1={py(0)} x2={px(XMAX)} y2={py(0)} stroke={colors.text} strokeWidth={2} />
        <Line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(YMAX)} stroke={colors.text} strokeWidth={2} />
        {mode === 'line' ? <Line x1={px(0)} y1={py(c)} x2={px(XMAX)} y2={py(m * XMAX + c)} stroke={colors.teal} strokeWidth={3} /> : null}
        {(mode === 'line' ? targets : plotted).map((p, i) => (
          <Circle key={i} cx={px(p[0])} cy={py(p[1])} r={6} fill={colors.primary} />
        ))}
        {mode === 'points' && !ok ? (
          <>
            <Line x1={px(x) - 7} y1={py(y) - 7} x2={px(x) + 7} y2={py(y) + 7} stroke={colors.purple} strokeWidth={3} />
            <Line x1={px(x) - 7} y1={py(y) + 7} x2={px(x) + 7} y2={py(y) - 7} stroke={colors.purple} strokeWidth={3} />
          </>
        ) : null}
      </Svg>
      <Txt accessibilityLiveRegion="polite" testID="gp-state">
        {mode === 'line' ? s('yourLine', { l: lineText(m, c) }) : s('at', { x, y })}
      </Txt>
      {!ok ? (
        <View style={{ gap: 6 }}>
          {mode === 'line' ? (
            <Row wrap>
              {stepper('m', m, setM, -3, 3, 'm')}
              {stepper('c', c, setC, 0, 10, 'c')}
            </Row>
          ) : (
            <Row wrap>
              {stepper('x', x, setX, 0, XMAX, 'x')}
              {stepper('y', y, setY, 0, YMAX, 'y')}
            </Row>
          )}
          <Button testID="gp-check" label={mode === 'line' ? s('checkLine') : s('plotIt')} onPress={check} />
        </View>
      ) : (
        <Button testID="gp-next" label={round + 1 >= rounds ? s('done') : s('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
