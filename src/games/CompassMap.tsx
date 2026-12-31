/** Compass map: follow N, E, S, W directions on a treasure map with grid references, then give directions yourself. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

export type Dir = 'N' | 'E' | 'S' | 'W';
export type Pos = { x: number; y: number }; // x: column A.. (west to east), y: row 1.. (south to north), both from 0
export const SIZE = 5;
const COLS = 'ABCDE';
export const gridRef = (p: Pos) => `${COLS[p.x]}${p.y + 1}`;
export const parseRef = (r: string): Pos => ({ x: COLS.indexOf(r[0].toUpperCase()), y: parseInt(r.slice(1), 10) - 1 });
export function move(p: Pos, d: Dir, size = SIZE): Pos {
  const n = { x: p.x + (d === 'E' ? 1 : d === 'W' ? -1 : 0), y: p.y + (d === 'N' ? 1 : d === 'S' ? -1 : 0) };
  return n.x < 0 || n.y < 0 || n.x >= size || n.y >= size ? p : n;
}
export const followDirections = (start: Pos, steps: [Dir, number][]) => steps.reduce((p, [d, k]) => Array.from({ length: k }).reduce<Pos>((q) => move(q, d), p), start);
/** Squash single steps into runs: E,E,N -> [[E,2],[N,1]]. */
export function describeMoves(ds: Dir[]): [Dir, number][] {
  const out: [Dir, number][] = [];
  for (const d of ds) {
    const last = out[out.length - 1];
    if (last && last[0] === d) last[1]++;
    else out.push([d, 1]);
  }
  return out;
}

type Feature = 'hut' | 'tree' | 'rock' | 'pond' | 'palm' | 'treasure';
export const FEATURES: Record<Feature, { ref: string; icon: string }> = { hut: { ref: 'A1', icon: '🛖' }, tree: { ref: 'B4', icon: '🌳' }, rock: { ref: 'D2', icon: '🪨' }, pond: { ref: 'C3', icon: '🦆' }, palm: { ref: 'E5', icon: '🌴' }, treasure: { ref: 'D1', icon: '💰' } };
type Round = { kind: 'follow'; from: Feature; steps: [Dir, number][] } | { kind: 'what'; ref: string } | { kind: 'guide'; from: Feature; to: Feature };
export const ROUNDS: Round[] = [
  { kind: 'follow', from: 'hut', steps: [['E', 2], ['N', 3]] },
  { kind: 'what', ref: 'D2' },
  { kind: 'follow', from: 'palm', steps: [['W', 3], ['S', 2]] },
  { kind: 'guide', from: 'tree', to: 'treasure' },
];

const TEXT = {
  en: { hut: 'hut', tree: 'tree', rock: 'rock', pond: 'duck pond', palm: 'palm tree', treasure: 'treasure', N: 'North', E: 'East', S: 'South', W: 'West', round: 'Map task {a} of {b}', north: 'North is at the top of the map. Columns are letters, rows are numbers.', follow: 'Start at the {f} ({r}). {steps}. Move the explorer, then tap "I am here".', step: 'go {n} squares {d}', what: 'What is at {r}?', guide: 'Guide the explorer from the {f} ({a}) to the {t} ({b}).', at: 'The explorer is on {r}.', here: 'I am here', yes: 'Yes! You are on {r}. {why}', no: 'Not quite: you are on {r}, and the place is {t}. {why} Try again!', whyFollow: 'From {a}: {steps} lands on {t}.', wyes: 'Yes! The {f} is at {r}: go along to column {c}, then up to row {n}.', wno: 'Not quite: at {r} there is the {f}. Find column {c}, then go up to row {n}.', gyes: 'You reached the {t}! Your directions: {dirs}.', short: 'That is the shortest way!', long: 'You got there! The shortest way takes {n} moves.', next: 'Next task', done: 'All done!' },
  hi: { hut: 'झोंपड़ी', tree: 'पेड़', rock: 'चट्टान', pond: 'बत्तख का तालाब', palm: 'ताड़ का पेड़', treasure: 'ख़ज़ाना', N: 'उत्तर', E: 'पूर्व', S: 'दक्षिण', W: 'पश्चिम', round: 'नक्शा काम {a} / {b}', north: 'नक्शे में उत्तर ऊपर है। कॉलम अक्षर हैं, पंक्तियाँ संख्याएँ।', follow: '{f} ({r}) से शुरू करो। {steps}। खोजी को चलाओ, फिर "मैं यहाँ हूँ" दबाओ।', step: '{d} की ओर {n} खाने जाओ', what: '{r} पर क्या है?', guide: 'खोजी को {f} ({a}) से {t} ({b}) तक ले जाओ।', at: 'खोजी {r} पर है।', here: 'मैं यहाँ हूँ', yes: 'हाँ! तुम {r} पर हो। {why}', no: 'थोड़ा चूक गए: तुम {r} पर हो, और जगह {t} है। {why} फिर कोशिश करो!', whyFollow: '{a} से: {steps} करने पर {t} आता है।', wyes: 'हाँ! {f} {r} पर है: कॉलम {c} तक जाओ, फिर पंक्ति {n} तक ऊपर।', wno: 'थोड़ा चूक गए: {r} पर {f} है। कॉलम {c} ढूँढो, फिर पंक्ति {n} तक ऊपर जाओ।', gyes: 'तुम {t} तक पहुँच गए! तुम्हारे निर्देश: {dirs}।', short: 'यही सबसे छोटा रास्ता है!', long: 'तुम पहुँच गए! सबसे छोटे रास्ते में {n} कदम लगते हैं।', next: 'अगला काम', done: 'सब पूरा!' },
  gu: { hut: 'ઝૂંપડી', tree: 'ઝાડ', rock: 'ખડક', pond: 'બતકનું તળાવ', palm: 'તાડનું ઝાડ', treasure: 'ખજાનો', N: 'ઉત્તર', E: 'પૂર્વ', S: 'દક્ષિણ', W: 'પશ્ચિમ', round: 'નકશા કામ {a} / {b}', north: 'નકશામાં ઉત્તર ઉપર છે. સ્તંભ અક્ષરો છે, હાર સંખ્યાઓ.', follow: '{f} ({r})થી શરૂ કરો. {steps}. શોધકને ચલાવો, પછી "હું અહીં છું" દબાવો.', step: '{d} તરફ {n} ખાના જાઓ', what: '{r} પર શું છે?', guide: 'શોધકને {f} ({a})થી {t} ({b}) સુધી લઈ જાઓ.', at: 'શોધક {r} પર છે.', here: 'હું અહીં છું', yes: 'હા! તમે {r} પર છો. {why}', no: 'થોડું ચૂક્યા: તમે {r} પર છો, અને જગ્યા {t} છે. {why} ફરી પ્રયત્ન કરો!', whyFollow: '{a}થી: {steps} કરતાં {t} આવે.', wyes: 'હા! {f} {r} પર છે: સ્તંભ {c} સુધી જાઓ, પછી હાર {n} સુધી ઉપર.', wno: 'થોડું ચૂક્યા: {r} પર {f} છે. સ્તંભ {c} શોધો, પછી હાર {n} સુધી ઉપર જાઓ.', gyes: 'તમે {t} સુધી પહોંચી ગયા! તમારી સૂચનાઓ: {dirs}.', short: 'આ જ સૌથી ટૂંકો રસ્તો છે!', long: 'તમે પહોંચી ગયા! સૌથી ટૂંકા રસ્તામાં {n} પગલાં થાય.', next: 'આગળનું કામ', done: 'બધું પૂરું!' },
};
const DIRS: Dir[] = ['N', 'W', 'E', 'S'];
const ICONS: Record<Dir, string> = { N: '⬆️', E: '➡️', S: '⬇️', W: '⬅️' };

export default function CompassMap({ onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const [round, setRound] = useState(0);
  const r = ROUNDS[round];
  const startOf = (x: Round) => parseRef(x.kind === 'what' ? 'A1' : FEATURES[x.from].ref);
  const [pos, setPos] = useState<Pos>(startOf(ROUNDS[0]));
  const [moves, setMoves] = useState<Dir[]>([]);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const stepsText = (st: [Dir, number][]) => st.map(([d, n]) => s('step', { n, d: s(d) })).join(', ');
  const win = (text: string, good: boolean) => {
    setTries(tries + 1);
    if (good) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
    }
    setMsg(text);
  };
  const go = (d: Dir) => {
    const p = move(pos, d);
    setPos(p);
    setMoves([...moves, d]);
    if (r.kind === 'guide' && gridRef(p) === FEATURES[r.to].ref) {
      const a = parseRef(FEATURES[r.from].ref);
      const shortest = Math.abs(p.x - a.x) + Math.abs(p.y - a.y);
      const all = [...moves, d];
      setOk(true);
      if (all.length <= shortest) setFirst(first + 1);
      setMsg(`${s('gyes', { t: s(r.to), dirs: stepsText(describeMoves(all)) })} ${all.length <= shortest ? s('short') : s('long', { n: shortest })}`);
    }
  };
  const here = () => {
    if (r.kind !== 'follow') return;
    const start = startOf(r);
    const target = gridRef(followDirections(start, r.steps));
    const why = s('whyFollow', { a: gridRef(start), steps: stepsText(r.steps), t: target });
    if (gridRef(pos) === target) win(s('yes', { r: target, why }), true);
    else {
      win(s('no', { r: gridRef(pos), t: target, why }), false);
      setPos(start);
    }
  };
  const answer = (f: Feature) => {
    if (r.kind !== 'what') return;
    const ref = FEATURES[f].ref;
    const right = (Object.keys(FEATURES) as Feature[]).find((k) => FEATURES[k].ref === r.ref) ?? 'rock';
    win(f === right ? s('wyes', { f: s(f), r: ref, c: ref[0], n: ref.slice(1) }) : s('wno', { r: r.ref, f: s(right), c: r.ref[0], n: r.ref.slice(1) }), f === right);
  };
  const next = () => {
    if (round + 1 >= ROUNDS.length) return end({ score: first / ROUNDS.length, value: first });
    setRound(round + 1);
    setPos(startOf(ROUNDS[round + 1]));
    setMoves([]);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  const C = 44;
  const X = (x: number) => 26 + x * C;
  const Y = (y: number) => 10 + (SIZE - 1 - y) * C;
  const prompt = r.kind === 'follow' ? s('follow', { f: s(r.from), r: FEATURES[r.from].ref, steps: stepsText(r.steps) }) : r.kind === 'what' ? s('what', { r: r.ref }) : s('guide', { f: s(r.from), a: FEATURES[r.from].ref, t: s(r.to), b: FEATURES[r.to].ref });
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS.length })}</Txt>
      <Txt variant="h3">🧭 {prompt}</Txt>
      <Svg width="100%" height={250} viewBox="0 0 280 250" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Rect x={X(0)} y={Y(SIZE - 1)} width={C * SIZE} height={C * SIZE} fill={colors.greenSoft} />
        {Array.from({ length: SIZE + 1 }, (_, i) => (
          <React.Fragment key={i}>
            <Line x1={X(i)} y1={Y(SIZE - 1)} x2={X(i)} y2={Y(-1)} stroke={colors.border} strokeWidth={1} />
            <Line x1={X(0)} y1={Y(i - 1)} x2={X(SIZE)} y2={Y(i - 1)} stroke={colors.border} strokeWidth={1} />
          </React.Fragment>
        ))}
        {Array.from({ length: SIZE }, (_, i) => (
          <React.Fragment key={`l${i}`}>
            <SvgText x={X(i) + C / 2} y={Y(-1) + 16} fontSize={13} fill={colors.text} textAnchor="middle">{COLS[i]}</SvgText>
            <SvgText x={14} y={Y(i) + C / 2 + 5} fontSize={13} fill={colors.text} textAnchor="middle">{String(i + 1)}</SvgText>
          </React.Fragment>
        ))}
        {(Object.keys(FEATURES) as Feature[]).map((f) => {
          const p = parseRef(FEATURES[f].ref);
          return <SvgText key={f} x={X(p.x) + C / 2} y={Y(p.y) + C / 2 + 8} fontSize={22} textAnchor="middle">{FEATURES[f].icon}</SvgText>;
        })}
        {r.kind !== 'what' ? <SvgText x={X(pos.x) + C - 8} y={Y(pos.y) + 16} fontSize={16} textAnchor="middle">🧒</SvgText> : null}
        <SvgText x={262} y={22} fontSize={14} fill={colors.text} textAnchor="middle">N ↑</SvgText>
      </Svg>
      <Txt variant="small">{s('north')}</Txt>
      {r.kind !== 'what' ? <Txt accessibilityLiveRegion="polite" testID="cm-at">{s('at', { r: gridRef(pos) })}</Txt> : null}
      {!ok && r.kind !== 'what' ? (
        <Row wrap>
          {DIRS.map((d) => (
            <Button key={d} small variant="ghost" icon={ICONS[d]} testID={`cm-${d}`} label={s(d)} onPress={() => go(d)} />
          ))}
          {r.kind === 'follow' ? <Button small testID="cm-here" label={s('here')} onPress={here} /> : null}
        </Row>
      ) : null}
      {!ok && r.kind === 'what' ? (
        <Row wrap>
          {(['tree', 'rock', 'pond', 'hut'] as Feature[]).map((f) => (
            <Button key={f} small variant="ghost" icon={FEATURES[f].icon} testID={`cm-f-${f}`} label={s(f)} onPress={() => answer(f)} />
          ))}
        </Row>
      ) : null}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
      {ok ? <Button testID="cm-next" label={round + 1 >= ROUNDS.length ? s('done') : s('next')} onPress={next} /> : null}
    </View>
  );
}
