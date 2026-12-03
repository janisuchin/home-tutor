/** Light and shadows: predict what the shadow will do, then move the torch to check (seen from above). */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

const WALL = 20;
const OBJ = { x: 160, y: 100, w: 30 };
export type Torch = { d: number; o: number };
export type Action = 'closer' | 'further' | 'left' | 'right';
export type Effect = 'bigger' | 'smaller' | 'same' | 'movesLeft' | 'movesRight';

export const torchPos = (t: Torch) => ({ x: OBJ.x + t.o * 30, y: OBJ.y + t.d * 25 });

/** Light travels in straight lines: follow the rays past the object's edges to the wall. */
export function shadowOnWall(tx: number, ty: number, objX = OBJ.x, objW = OBJ.w, objY = OBJ.y, wallY = WALL) {
  const at = (e: number) => tx + ((e - tx) * (ty - wallY)) / (ty - objY);
  const left = at(objX - objW / 2);
  const right = at(objX + objW / 2);
  return { left, right, width: right - left, centre: (left + right) / 2 };
}

export function applyAction(t: Torch, a: Action): Torch {
  if (a === 'closer') return { ...t, d: Math.max(1, t.d - 1) };
  if (a === 'further') return { ...t, d: Math.min(4, t.d + 1) };
  return { ...t, o: Math.max(-2, Math.min(2, t.o + (a === 'left' ? -1 : 1))) };
}

/** What the shadow does when the torch makes this move. */
export function effectOf(t: Torch, a: Action): Effect {
  const p0 = torchPos(t);
  const p1 = torchPos(applyAction(t, a));
  const s0 = shadowOnWall(p0.x, p0.y);
  const s1 = shadowOnWall(p1.x, p1.y);
  if (a === 'left' || a === 'right') return Math.abs(s1.centre - s0.centre) < 0.5 ? 'same' : s1.centre < s0.centre ? 'movesLeft' : 'movesRight';
  return Math.abs(s1.width - s0.width) < 0.5 ? 'same' : s1.width > s0.width ? 'bigger' : 'smaller';
}

export const ROUNDS: { start: Torch; action: Action }[] = [
  { start: { d: 3, o: 0 }, action: 'closer' },
  { start: { d: 1, o: 0 }, action: 'further' },
  { start: { d: 2, o: 0 }, action: 'left' },
  { start: { d: 2, o: -1 }, action: 'right' },
];

const TEXT = {
  en: { round: 'Experiment {a} of {b}', closer: 'Move the torch closer to the ball', further: 'Move the torch further from the ball', left: 'Move the torch left', right: 'Move the torch right', predict: 'Predict: what will the shadow on the wall do?', bigger: 'Get bigger', smaller: 'Get smaller', same: 'Stay the same', movesLeft: 'Move left', movesRight: 'Move right', now: 'Now do it and check!', saw: 'The shadow is {w} squares wide.', yes: 'Your prediction was right! {why}', no: 'Interesting! It did: {e}. {why}', whyBig: 'Closer to the torch, the ball blocks more of the light, so the shadow grows.', whySmall: 'Further from the torch, the ball blocks less of the light, so the shadow shrinks.', whySide: 'Light travels in straight lines, so the shadow is always on the opposite side of the ball from the torch.', next: 'Next experiment', done: 'All done!' },
  hi: { round: 'प्रयोग {a} / {b}', closer: 'टॉर्च को गेंद के पास लाओ', further: 'टॉर्च को गेंद से दूर ले जाओ', left: 'टॉर्च बाईं ओर ले जाओ', right: 'टॉर्च दाईं ओर ले जाओ', predict: 'अंदाज़ा लगाओ: दीवार पर परछाईं क्या करेगी?', bigger: 'बड़ी होगी', smaller: 'छोटी होगी', same: 'वैसी ही रहेगी', movesLeft: 'बाईं ओर जाएगी', movesRight: 'दाईं ओर जाएगी', now: 'अब करके देखो!', saw: 'परछाईं {w} खाने चौड़ी है।', yes: 'तुम्हारा अंदाज़ा सही था! {why}', no: 'दिलचस्प! यह हुआ: {e}। {why}', whyBig: 'टॉर्च के पास होने पर गेंद ज़्यादा रोशनी रोकती है, इसलिए परछाईं बड़ी होती है।', whySmall: 'टॉर्च से दूर होने पर गेंद कम रोशनी रोकती है, इसलिए परछाईं छोटी होती है।', whySide: 'रोशनी सीधी रेखा में चलती है, इसलिए परछाईं हमेशा गेंद के उस तरफ़ होती है जो टॉर्च से उलटी है।', next: 'अगला प्रयोग', done: 'सब पूरा!' },
  gu: { round: 'પ્રયોગ {a} / {b}', closer: 'ટોર્ચને દડાની નજીક લાવો', further: 'ટોર્ચને દડાથી દૂર લઈ જાઓ', left: 'ટોર્ચ ડાબી બાજુ ખસેડો', right: 'ટોર્ચ જમણી બાજુ ખસેડો', predict: 'અનુમાન કરો: દીવાલ પરનો પડછાયો શું કરશે?', bigger: 'મોટો થશે', smaller: 'નાનો થશે', same: 'એવો જ રહેશે', movesLeft: 'ડાબી બાજુ જશે', movesRight: 'જમણી બાજુ જશે', now: 'હવે કરીને તપાસો!', saw: 'પડછાયો {w} ખાના પહોળો છે.', yes: 'તમારું અનુમાન સાચું હતું! {why}', no: 'રસપ્રદ! આવું થયું: {e}. {why}', whyBig: 'ટોર્ચની નજીક દડો વધુ પ્રકાશ રોકે છે, તેથી પડછાયો મોટો થાય છે.', whySmall: 'ટોર્ચથી દૂર દડો ઓછો પ્રકાશ રોકે છે, તેથી પડછાયો નાનો થાય છે.', whySide: 'પ્રકાશ સીધી રેખામાં ચાલે છે, તેથી પડછાયો હંમેશાં દડાની ટોર્ચથી ઊલટી બાજુ પડે છે.', next: 'આગળનો પ્રયોગ', done: 'બધું પૂરું!' },
};
const SIZE: Effect[] = ['bigger', 'smaller', 'same'];
const SIDE: Effect[] = ['movesLeft', 'movesRight', 'same'];

export default function LightShadows({ onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const [round, setRound] = useState(0);
  const [torch, setTorch] = useState<Torch>(ROUNDS[0].start);
  const [guess, setGuess] = useState<Effect>();
  const [moved, setMoved] = useState(false);
  const [right, setRight] = useState(0);
  const [msg, setMsg] = useState('');
  const r = ROUNDS[round];
  const p = torchPos(torch);
  const sh = shadowOnWall(p.x, p.y);
  const isSide = r.action === 'left' || r.action === 'right';
  const act = () => {
    const e = effectOf(torch, r.action);
    const why = isSide ? s('whySide') : e === 'bigger' ? s('whyBig') : s('whySmall');
    setTorch(applyAction(torch, r.action));
    setMoved(true);
    if (guess === e) {
      setRight(right + 1);
      setMsg(s('yes', { why }));
    } else setMsg(s('no', { e: s(e), why }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS.length) return end({ score: right / ROUNDS.length, value: right });
    setRound(round + 1);
    setTorch(ROUNDS[round + 1].start);
    setGuess(undefined);
    setMoved(false);
    setMsg('');
  };
  const cl = (x: number) => Math.max(0, Math.min(320, x));
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS.length })}</Txt>
      <Txt variant="h3">🔦 {s(r.action)}</Txt>
      <Svg width="100%" height={220} viewBox="0 0 320 220" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Rect x={0} y={0} width={320} height={WALL} fill={colors.surfaceAlt} />
        <Polygon points={`${p.x},${p.y} ${cl(sh.left - 200)},${WALL} ${cl(sh.right + 200)},${WALL}`} fill={colors.amberSoft} opacity={0.7} />
        <Rect x={cl(sh.left)} y={WALL - 8} width={cl(sh.right) - cl(sh.left)} height={10} fill={colors.text} />
        <Line x1={p.x} y1={p.y} x2={sh.left} y2={WALL} stroke={colors.amber} strokeWidth={1} strokeDasharray="4,3" />
        <Line x1={p.x} y1={p.y} x2={sh.right} y2={WALL} stroke={colors.amber} strokeWidth={1} strokeDasharray="4,3" />
        <Circle cx={OBJ.x} cy={OBJ.y} r={OBJ.w / 2} fill={colors.pink} />
        <SvgText x={p.x} y={p.y + 14} fontSize={22} textAnchor="middle">
          🔦
        </SvgText>
      </Svg>
      <Txt variant="small" accessibilityLiveRegion="polite" testID="ls-width">
        {s('saw', { w: Math.round(sh.width / 10) })}
      </Txt>
      {!guess ? (
        <View style={{ gap: 6 }}>
          <Txt bold>{s('predict')}</Txt>
          <Row wrap>
            {(isSide ? SIDE : SIZE).map((e) => (
              <Button key={e} small variant="ghost" testID={`ls-${e}`} label={s(e)} onPress={() => setGuess(e)} />
            ))}
          </Row>
        </View>
      ) : !moved ? (
        <View style={{ gap: 6 }}>
          <Txt bold>{s('now')}</Txt>
          <Button testID="ls-act" label={s(r.action)} onPress={act} />
        </View>
      ) : (
        <Button testID="ls-next" label={round + 1 >= ROUNDS.length ? s('done') : s('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
