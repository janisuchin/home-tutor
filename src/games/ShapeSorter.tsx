/** Shape sorter: put each shape in the right group by sides, by corners, or 2D and 3D. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Polygon, Rect } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

export type Shape = 'triangle' | 'rightTriangle' | 'square' | 'rectangle' | 'rhombus' | 'kite' | 'pentagon' | 'hexagon' | 'octagon' | 'circle' | 'cube' | 'sphere' | 'cone' | 'cylinder';
export const SHAPES: Record<Shape, { sides: number; corners: number; dim: 2 | 3 }> = {
  triangle: { sides: 3, corners: 3, dim: 2 }, rightTriangle: { sides: 3, corners: 3, dim: 2 }, square: { sides: 4, corners: 4, dim: 2 }, rectangle: { sides: 4, corners: 4, dim: 2 },
  rhombus: { sides: 4, corners: 4, dim: 2 }, kite: { sides: 4, corners: 4, dim: 2 }, pentagon: { sides: 5, corners: 5, dim: 2 }, hexagon: { sides: 6, corners: 6, dim: 2 },
  octagon: { sides: 8, corners: 8, dim: 2 }, circle: { sides: 0, corners: 0, dim: 2 }, cube: { sides: 0, corners: 8, dim: 3 }, sphere: { sides: 0, corners: 0, dim: 3 }, cone: { sides: 0, corners: 0, dim: 3 }, cylinder: { sides: 0, corners: 0, dim: 3 },
};
export const shapeSides = (s: Shape) => SHAPES[s].sides;
export type Rule = 'sides' | 'corners' | 'dims';
/** 0 = first group, 1 = second group. */
export function groupOf(rule: Rule, s: Shape): 0 | 1 {
  if (rule === 'sides') return SHAPES[s].sides === 3 ? 0 : 1;
  if (rule === 'corners') return SHAPES[s].corners < 5 ? 0 : 1;
  return SHAPES[s].dim === 2 ? 0 : 1;
}
export const SORTS: { rule: Rule; shapes: Shape[] }[] = [
  { rule: 'sides', shapes: ['square', 'triangle', 'rhombus', 'rightTriangle', 'rectangle', 'kite'] },
  { rule: 'corners', shapes: ['pentagon', 'triangle', 'hexagon', 'square', 'octagon', 'circle'] },
  { rule: 'dims', shapes: ['cube', 'circle', 'sphere', 'square', 'cone', 'triangle'] },
];

const TEXT = {
  en: { triangle: 'triangle', rightTriangle: 'right-angled triangle', square: 'square', rectangle: 'rectangle', rhombus: 'rhombus', kite: 'kite', pentagon: 'pentagon', hexagon: 'hexagon', octagon: 'octagon', circle: 'circle', cube: 'cube', sphere: 'sphere', cone: 'cone', cylinder: 'cylinder', sides0: '3 sides', sides1: '4 sides', corners0: 'Fewer than 5 corners', corners1: '5 or more corners', dims0: 'Flat (2D)', dims1: 'Solid (3D)', round: 'Sort {a} of {b}', which: 'Which group does this {s} go in?', count: 'A {s} has {n} straight sides and {n} corners.', curved: 'A circle has one curved edge and no corners.', flat: 'A {s} is flat (2D): you can draw it on paper.', solid: 'A {s} is solid (3D): you can hold it, and it takes up space.', yes: 'Yes! {why}', no: 'Not quite: it goes in "{g}". {why}', next: 'Next', done: 'All done!', shape: 'Shape {a} of {b}' },
  hi: { triangle: 'त्रिभुज', rightTriangle: 'समकोण त्रिभुज', square: 'वर्ग', rectangle: 'आयत', rhombus: 'समचतुर्भुज', kite: 'पतंग आकार', pentagon: 'पंचभुज', hexagon: 'षट्भुज', octagon: 'अष्टभुज', circle: 'वृत्त', cube: 'घन', sphere: 'गोला', cone: 'शंकु', cylinder: 'बेलन', sides0: '3 भुजाएँ', sides1: '4 भुजाएँ', corners0: '5 से कम कोने', corners1: '5 या ज़्यादा कोने', dims0: 'चपटा (2D)', dims1: 'ठोस (3D)', round: 'छँटाई {a} / {b}', which: 'यह {s} किस समूह में जाएगा?', count: '{s} में {n} सीधी भुजाएँ और {n} कोने होते हैं।', curved: 'वृत्त का एक घुमावदार किनारा होता है और कोई कोना नहीं।', flat: '{s} चपटा (2D) है: इसे काग़ज़ पर बना सकते हो।', solid: '{s} ठोस (3D) है: इसे हाथ में पकड़ सकते हो और यह जगह घेरता है।', yes: 'हाँ! {why}', no: 'थोड़ा चूक गए: यह "{g}" में जाएगा। {why}', next: 'आगे', done: 'सब पूरा!', shape: 'आकार {a} / {b}' },
  gu: { triangle: 'ત્રિકોણ', rightTriangle: 'કાટકોણ ત્રિકોણ', square: 'ચોરસ', rectangle: 'લંબચોરસ', rhombus: 'સમબાજુ ચતુષ્કોણ', kite: 'પતંગ આકાર', pentagon: 'પંચકોણ', hexagon: 'ષટ્કોણ', octagon: 'અષ્ટકોણ', circle: 'વર્તુળ', cube: 'સમઘન', sphere: 'ગોળો', cone: 'શંકુ', cylinder: 'નળાકાર', sides0: '3 બાજુ', sides1: '4 બાજુ', corners0: '5 થી ઓછા ખૂણા', corners1: '5 કે વધુ ખૂણા', dims0: 'સપાટ (2D)', dims1: 'ઘન (3D)', round: 'વર્ગીકરણ {a} / {b}', which: 'આ {s} કયા જૂથમાં જશે?', count: '{s}ને {n} સીધી બાજુ અને {n} ખૂણા હોય છે.', curved: 'વર્તુળને એક વળાંકવાળી કિનારી હોય છે અને કોઈ ખૂણો નથી.', flat: '{s} સપાટ (2D) છે: તેને કાગળ પર દોરી શકાય.', solid: '{s} ઘન (3D) છે: તેને હાથમાં પકડી શકાય અને તે જગ્યા રોકે છે.', yes: 'હા! {why}', no: 'થોડું ચૂક્યા: તે "{g}"માં જશે. {why}', next: 'આગળ', done: 'બધું પૂરું!', shape: 'આકાર {a} / {b}' },
};

function Drawing({ s }: { s: Shape }) {
  const f = colors.skySoft;
  const st = colors.sky;
  const p = { fill: f, stroke: st, strokeWidth: 3 };
  const poly = (n: number, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => `${60 + 40 * Math.cos(rot + (i * 2 * Math.PI) / n)},${60 + 40 * Math.sin(rot + (i * 2 * Math.PI) / n)}`).join(' ');
  const body: Record<Shape, React.ReactNode> = {
    triangle: <Polygon points={poly(3)} {...p} />,
    rightTriangle: <Polygon points="25,95 25,25 95,95" {...p} />,
    square: <Rect x={25} y={25} width={70} height={70} {...p} />,
    rectangle: <Rect x={10} y={35} width={100} height={50} {...p} />,
    rhombus: <Polygon points="60,15 100,60 60,105 20,60" {...p} />,
    kite: <Polygon points="60,10 95,45 60,110 25,45" {...p} />,
    pentagon: <Polygon points={poly(5)} {...p} />,
    hexagon: <Polygon points={poly(6, 0)} {...p} />,
    octagon: <Polygon points={poly(8, Math.PI / 8)} {...p} />,
    circle: <Circle cx={60} cy={60} r={42} {...p} />,
    cube: (
      <>
        <Rect x={20} y={40} width={55} height={55} {...p} />
        <Polygon points="20,40 45,15 100,15 75,40" {...p} />
        <Polygon points="75,40 100,15 100,70 75,95" {...p} />
      </>
    ),
    sphere: (
      <>
        <Circle cx={60} cy={60} r={42} {...p} />
        <Ellipse cx={60} cy={60} rx={42} ry={12} fill="none" stroke={st} strokeWidth={2} strokeDasharray="4,3" />
      </>
    ),
    cone: (
      <>
        <Polygon points="60,12 22,92 98,92" {...p} />
        <Ellipse cx={60} cy={92} rx={38} ry={10} {...p} />
      </>
    ),
    cylinder: (
      <>
        <Rect x={25} y={25} width={70} height={70} fill={f} />
        <Line x1={25} y1={25} x2={25} y2={95} stroke={st} strokeWidth={3} />
        <Line x1={95} y1={25} x2={95} y2={95} stroke={st} strokeWidth={3} />
        <Ellipse cx={60} cy={95} rx={35} ry={10} {...p} />
        <Ellipse cx={60} cy={25} rx={35} ry={10} {...p} />
      </>
    ),
  };
  return (
    <Svg width={120} height={120} viewBox="0 0 120 120" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {body[s]}
    </Svg>
  );
}

export default function ShapeSorter({ onFinish }: GameProps) {
  const t = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const total = SORTS.reduce((n, x) => n + x.shapes.length, 0);
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [msg, setMsg] = useState('');
  const sort = SORTS[round];
  const shape = sort.shapes[i];
  const g = (k: 0 | 1) => t(`${sort.rule}${k}` as 'sides0');
  const why = () => {
    const name = t(shape);
    if (sort.rule === 'dims') return t(SHAPES[shape].dim === 2 ? 'flat' : 'solid', { s: name });
    return shape === 'circle' ? t('curved') : t('count', { s: name, n: SHAPES[shape].sides });
  };
  const pick = (k: 0 | 1) => {
    const ok = groupOf(sort.rule, shape) === k;
    if (ok) setRight(right + 1);
    setAnswered(true);
    setMsg(ok ? t('yes', { why: why() }) : t('no', { g: g(groupOf(sort.rule, shape)), why: why() }));
  };
  const next = () => {
    setAnswered(false);
    setMsg('');
    if (i + 1 < sort.shapes.length) return setI(i + 1);
    if (round + 1 >= SORTS.length) return end({ score: right / total, value: right });
    setRound(round + 1);
    setI(0);
  };
  const last = round + 1 >= SORTS.length && i + 1 >= sort.shapes.length;
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">
        {t('round', { a: round + 1, b: SORTS.length })} · {t('shape', { a: i + 1, b: sort.shapes.length })}
      </Txt>
      <Txt variant="h3">🔷 {t('which', { s: t(shape) })}</Txt>
      <View style={{ alignItems: 'center' }}>
        <Drawing s={shape} />
      </View>
      {!answered ? (
        <Row wrap style={{ justifyContent: 'center' }}>
          <Button testID="sh-group-0" label={g(0)} onPress={() => pick(0)} />
          <Button testID="sh-group-1" variant="secondary" label={g(1)} onPress={() => pick(1)} />
        </Row>
      ) : (
        <Button testID="sh-next" label={last ? t('done') : t('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
