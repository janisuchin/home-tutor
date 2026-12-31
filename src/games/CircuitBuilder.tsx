/** Circuit builder: put a cell, switch and something in the gap into a loop. Does the bulb light? */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Choice, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

export type Gap = 'empty' | 'wire' | 'spoon' | 'coin' | 'rubber' | 'ruler';
export const CONDUCTORS: Gap[] = ['wire', 'spoon', 'coin'];
export interface Circuit {
  cell: boolean;
  closed: boolean;
  gap: Gap;
}
export type Reason = 'lit' | 'noCell' | 'open' | 'empty' | 'insulator';

/** A bulb lights only when a cell pushes electricity round a complete loop of conductors. */
export function checkCircuit(c: Circuit): { lit: boolean; reason: Reason } {
  if (!c.cell) return { lit: false, reason: 'noCell' };
  if (!c.closed) return { lit: false, reason: 'open' };
  if (c.gap === 'empty') return { lit: false, reason: 'empty' };
  if (!CONDUCTORS.includes(c.gap)) return { lit: false, reason: 'insulator' };
  return { lit: true, reason: 'lit' };
}

/** Each challenge: a starting circuit and the goal it must meet. */
export const CHALLENGES: { start: Circuit; goal: (c: Circuit) => boolean; key: 'c1' | 'c2' | 'c3' | 'c4' }[] = [
  { key: 'c1', start: { cell: false, closed: false, gap: 'wire' }, goal: (c) => checkCircuit(c).lit },
  { key: 'c2', start: { cell: true, closed: true, gap: 'empty' }, goal: (c) => checkCircuit(c).lit && c.gap !== 'wire' },
  { key: 'c3', start: { cell: true, closed: true, gap: 'coin' }, goal: (c) => c.cell && CONDUCTORS.includes(c.gap) && !c.closed },
  { key: 'c4', start: { cell: true, closed: true, gap: 'spoon' }, goal: (c) => c.cell && c.closed && checkCircuit(c).reason === 'insulator' },
];

const TEXT = {
  en: { round: 'Challenge {a} of {b}', c1: 'Make the bulb light up.', c2: 'Fill the gap with something from the kitchen drawer so the bulb lights.', c3: 'Make the bulb go off without taking anything out.', c4: 'Find something that stops the bulb lighting, even with the switch closed.', cell: 'Cell (battery)', in: 'in', out: 'out', sw: 'Switch', open: 'open', closed: 'closed', gapQ: 'What is in the gap?', empty: 'nothing (a gap)', wire: 'wire', spoon: 'metal spoon', coin: 'coin', rubber: 'rubber band', ruler: 'plastic ruler', test: 'Test it', lit: 'The bulb lights! The loop is closed and every part lets electricity through.', noCell: 'The bulb is dark: there is no cell to push the electricity.', openR: 'The bulb is dark: the switch is open, so the loop has a break. That is an open circuit.', emptyR: 'The bulb is dark: the gap breaks the loop. Electricity cannot jump across air.', insulator: 'The bulb is dark: {g} is an insulator, so electricity cannot flow through it.', yes: 'Challenge done! Great experimenting.', notYet: 'Not yet. Look at the clue and try a change.', next: 'Next challenge', done: 'All done!', state: 'Cell {cell}, switch {sw}, gap: {gap}.' },
  hi: { round: 'चुनौती {a} / {b}', c1: 'बल्ब जलाओ।', c2: 'रसोई की दराज़ से कोई चीज़ ख़ाली जगह में लगाओ ताकि बल्ब जले।', c3: 'कुछ भी निकाले बिना बल्ब बुझाओ।', c4: 'ऐसी चीज़ ढूँढो जो स्विच बंद (ऑन) होने पर भी बल्ब न जलने दे।', cell: 'सेल (बैटरी)', in: 'लगा है', out: 'निकला है', sw: 'स्विच', open: 'खुला', closed: 'बंद (ऑन)', gapQ: 'ख़ाली जगह में क्या है?', empty: 'कुछ नहीं (ख़ाली)', wire: 'तार', spoon: 'धातु का चम्मच', coin: 'सिक्का', rubber: 'रबर बैंड', ruler: 'प्लास्टिक का स्केल', test: 'जाँचो', lit: 'बल्ब जल गया! घेरा पूरा है और हर हिस्सा बिजली को जाने देता है।', noCell: 'बल्ब बुझा है: बिजली धकेलने के लिए सेल नहीं है।', openR: 'बल्ब बुझा है: स्विच खुला है, घेरा टूटा है। इसे खुला परिपथ कहते हैं।', emptyR: 'बल्ब बुझा है: ख़ाली जगह घेरा तोड़ती है। बिजली हवा पार नहीं कर सकती।', insulator: 'बल्ब बुझा है: {g} कुचालक है, बिजली उसमें से नहीं बहती।', yes: 'चुनौती पूरी! बढ़िया प्रयोग।', notYet: 'अभी नहीं। सुराग देखो और कुछ बदलो।', next: 'अगली चुनौती', done: 'सब पूरा!', state: 'सेल {cell}, स्विच {sw}, ख़ाली जगह: {gap}।' },
  gu: { round: 'પડકાર {a} / {b}', c1: 'બલ્બ ચાલુ કરો.', c2: 'રસોડાના ખાનામાંથી કોઈ વસ્તુ ખાલી જગ્યામાં મૂકો જેથી બલ્બ ચાલુ થાય.', c3: 'કશું કાઢ્યા વગર બલ્બ બંધ કરો.', c4: 'એવી વસ્તુ શોધો જે સ્વિચ બંધ (જોડાયેલી) હોય તો પણ બલ્બ ચાલુ ન થવા દે.', cell: 'સેલ (બૅટરી)', in: 'લગાવેલો', out: 'કાઢેલો', sw: 'સ્વિચ', open: 'ખુલ્લી', closed: 'બંધ (જોડાયેલી)', gapQ: 'ખાલી જગ્યામાં શું છે?', empty: 'કંઈ નહીં (ખાલી)', wire: 'તાર', spoon: 'ધાતુની ચમચી', coin: 'સિક્કો', rubber: 'રબર બૅન્ડ', ruler: 'પ્લાસ્ટિકની ફૂટપટ્ટી', test: 'તપાસો', lit: 'બલ્બ ચાલુ થયો! બંધ માર્ગ પૂરો છે અને દરેક ભાગ વીજળીને જવા દે છે.', noCell: 'બલ્બ બંધ છે: વીજળી ધકેલવા સેલ નથી.', openR: 'બલ્બ બંધ છે: સ્વિચ ખુલ્લી છે, માર્ગ તૂટેલો છે. તેને ખુલ્લો પરિપથ કહેવાય.', emptyR: 'બલ્બ બંધ છે: ખાલી જગ્યા માર્ગ તોડે છે. વીજળી હવા પાર કરી શકતી નથી.', insulator: 'બલ્બ બંધ છે: {g} અવાહક છે, વીજળી તેમાંથી વહેતી નથી.', yes: 'પડકાર પૂરો! સરસ પ્રયોગ.', notYet: 'હજી નહીં. સંકેત જુઓ અને કંઈક બદલો.', next: 'આગળનો પડકાર', done: 'બધું પૂરું!', state: 'સેલ {cell}, સ્વિચ {sw}, ખાલી જગ્યા: {gap}.' },
};
const GAPS: Gap[] = ['empty', 'wire', 'spoon', 'coin', 'rubber', 'ruler'];
const ICON: Record<Gap, string> = { empty: '·', wire: '〰️', spoon: '🥄', coin: '🪙', rubber: '➰', ruler: '📏' };

export default function CircuitBuilder({ onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const [round, setRound] = useState(0);
  const [c, setC] = useState<Circuit>(CHALLENGES[0].start);
  const [msg, setMsg] = useState('');
  const [tested, setTested] = useState(false);
  const [done, setDone] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const ch = CHALLENGES[round];
  const res = checkCircuit(c);
  const showLit = tested && res.lit;
  const change = (n: Circuit) => {
    setC(n);
    setTested(false);
  };
  const explain = (r: Reason) => (r === 'lit' ? s('lit') : r === 'noCell' ? s('noCell') : r === 'open' ? s('openR') : r === 'empty' ? s('emptyR') : s('insulator', { g: s(c.gap) }));
  const test = () => {
    setTested(true);
    setTries(tries + 1);
    const ok = ch.goal(c);
    if (ok) {
      setDone(true);
      if (tries === 0) setFirst(first + 1);
    }
    setMsg(`${explain(res.reason)} ${ok ? s('yes') : s('notYet')}`);
  };
  const next = () => {
    if (round + 1 >= CHALLENGES.length) return end({ score: first / CHALLENGES.length, value: first });
    setRound(round + 1);
    setC(CHALLENGES[round + 1].start);
    setTested(false);
    setDone(false);
    setTries(0);
    setMsg('');
  };
  const wire = colors.text;
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: CHALLENGES.length })}</Txt>
      <Txt variant="h3">💡 {s(ch.key)}</Txt>
      <Svg width="100%" height={170} viewBox="0 0 320 170" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Line x1={40} y1={30} x2={130} y2={30} stroke={wire} strokeWidth={3} />
        <Line x1={190} y1={30} x2={280} y2={30} stroke={wire} strokeWidth={3} />
        <Line x1={280} y1={30} x2={280} y2={140} stroke={wire} strokeWidth={3} />
        <Line x1={40} y1={30} x2={40} y2={140} stroke={wire} strokeWidth={3} />
        <Line x1={40} y1={140} x2={120} y2={140} stroke={wire} strokeWidth={3} />
        <Line x1={200} y1={140} x2={230} y2={140} stroke={wire} strokeWidth={3} />
        {showLit ? <Circle cx={160} cy={30} r={30} fill={colors.amberSoft} /> : null}
        <Circle cx={160} cy={30} r={16} fill={showLit ? '#FDE047' : colors.surfaceAlt} stroke={wire} strokeWidth={2} />
        <Line x1={130} y1={30} x2={144} y2={30} stroke={wire} strokeWidth={3} />
        <Line x1={176} y1={30} x2={190} y2={30} stroke={wire} strokeWidth={3} />
        {c.cell ? (
          <>
            <Line x1={120} y1={124} x2={120} y2={156} stroke={wire} strokeWidth={3} />
            <Rect x={126} y={132} width={6} height={16} fill={wire} />
            <Line x1={132} y1={140} x2={140} y2={140} stroke={wire} strokeWidth={3} />
          </>
        ) : (
          <SvgText x={130} y={145} fontSize={12} fill={colors.muted}>
            ?
          </SvgText>
        )}
        <Line x1={140} y1={140} x2={160} y2={140} stroke={wire} strokeWidth={3} />
        <Circle cx={160} cy={140} r={3} fill={wire} />
        <Line x1={160} y1={140} x2={196} y2={c.closed ? 140 : 118} stroke={wire} strokeWidth={3} />
        <Circle cx={200} cy={140} r={3} fill={wire} />
        <Rect x={230} y={126} width={50} height={28} fill="none" stroke={colors.border} strokeDasharray="4,3" />
        <SvgText x={255} y={146} fontSize={18} textAnchor="middle" fill={colors.text}>
          {ICON[c.gap]}
        </SvgText>
      </Svg>
      <Txt variant="small">{s('state', { cell: c.cell ? s('in') : s('out'), sw: c.closed ? s('closed') : s('open'), gap: s(c.gap) })}</Txt>
      {!done ? (
        <View style={{ gap: 6 }}>
          <Row wrap>
            <Button small variant="ghost" testID="cb-cell" label={`🔋 ${s('cell')}: ${c.cell ? s('in') : s('out')}`} onPress={() => change({ ...c, cell: !c.cell })} />
            <Button small variant="ghost" testID="cb-switch" label={`🔘 ${s('sw')}: ${c.closed ? s('closed') : s('open')}`} onPress={() => change({ ...c, closed: !c.closed })} />
          </Row>
          <Txt bold>{s('gapQ')}</Txt>
          <Choice testID="cb-gap" value={c.gap} onChange={(g) => change({ ...c, gap: g })} options={GAPS.map((g) => ({ value: g, label: s(g), icon: ICON[g] }))} />
          <Button testID="cb-test" label={s('test')} onPress={test} />
        </View>
      ) : (
        <Button testID="cb-next" label={round + 1 >= CHALLENGES.length ? s('done') : s('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
