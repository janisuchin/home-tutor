/** Chance spinner: say how likely each colour is, then spin lots of times and compare with your prediction. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type Colour = 'red' | 'blue' | 'orange' | 'green';
export const COLOURS: Colour[] = ['red', 'blue', 'orange', 'green'];
export type Word = 'impossible' | 'unlikely' | 'even' | 'likely' | 'certain';
export const WORDS: Word[] = ['impossible', 'unlikely', 'even', 'likely', 'certain'];

/** Sections: about half red, most of the rest blue, one orange, no green. */
export function spinnerLayout(n: number): Colour[] {
  const k = Math.max(4, Math.min(8, Math.round(n)));
  const red = Math.ceil(k / 2);
  return [...Array(red).fill('red'), ...Array(k - red - 1).fill('blue'), 'orange'] as Colour[];
}
export const countOf = (layout: Colour[], c: Colour) => layout.filter((x) => x === c).length;
export function likelihoodWord(k: number, n: number): Word {
  if (k <= 0) return 'impossible';
  if (k >= n) return 'certain';
  if (2 * k === n) return 'even';
  return 2 * k < n ? 'unlikely' : 'likely';
}
export const mostLikely = (layout: Colour[]) => COLOURS.reduce((best, c) => (countOf(layout, c) > countOf(layout, best) ? c : best), COLOURS[0]);
/** Seeded spins, so a test can repeat them. */
export function spinMany(layout: Colour[], times: number, seed: number): { tally: Record<Colour, number>; last: number } {
  const tally: Record<Colour, number> = { red: 0, blue: 0, orange: 0, green: 0 };
  let s = seed % 233280;
  let last = 0;
  for (let i = 0; i < times; i++) {
    s = (s * 9301 + 49297) % 233280;
    last = Math.floor((s / 233280) * layout.length);
    tally[layout[last]]++;
  }
  return { tally, last };
}

const TEXT = {
  en: { red: 'red', blue: 'blue', orange: 'orange', green: 'green', impossible: 'impossible', unlikely: 'unlikely', even: 'even chance', likely: 'likely', certain: 'certain', has: 'The spinner has {n} equal parts: {list}.', q: 'Question {a} of {b}', most: 'Which colour is the spinner most likely to land on?', how: 'How likely is it to land on {c}?', yes: 'Yes! {why}', no: 'Not quite: it is {w}. {why}', whyMost: '{c} has the most parts ({k} of {n}).', whyHow: '{c} has {k} of {n} parts.', next: 'Next', spinQ: 'Now test it! How many spins?', spins: '{n} spins', results: 'Results: {list}.', compare: '{c} came up most. You predicted {p}. With more spins the results usually get closer to what the parts tell us.', compareOdd: '{c} came up most this time, though {p} has the most parts. Chance can surprise us in a small number of spins. Try more spins!', again: 'Spin again', finish: 'Finish' },
  hi: { red: 'लाल', blue: 'नीला', orange: 'नारंगी', green: 'हरा', impossible: 'असंभव', unlikely: 'कम संभावना', even: 'बराबर संभावना', likely: 'ज़्यादा संभावना', certain: 'निश्चित', has: 'स्पिनर में {n} बराबर हिस्से हैं: {list}।', q: 'सवाल {a} / {b}', most: 'स्पिनर के किस रंग पर रुकने की संभावना सबसे ज़्यादा है?', how: '{c} पर रुकने की कितनी संभावना है?', yes: 'हाँ! {why}', no: 'थोड़ा चूक गए: यह {w} है। {why}', whyMost: '{c} के सबसे ज़्यादा हिस्से हैं ({n} में से {k})।', whyHow: '{c} के {n} में से {k} हिस्से हैं।', next: 'आगे', spinQ: 'अब जाँचो! कितनी बार घुमाना है?', spins: '{n} बार', results: 'नतीजे: {list}।', compare: '{c} सबसे ज़्यादा आया। तुमने {p} सोचा था। ज़्यादा बार घुमाने पर नतीजे अक्सर हिस्सों के हिसाब के क़रीब आते हैं।', compareOdd: 'इस बार {c} सबसे ज़्यादा आया, जबकि {p} के सबसे ज़्यादा हिस्से हैं। कम बार घुमाने पर संयोग हैरान कर सकता है। ज़्यादा बार घुमाओ!', again: 'फिर घुमाओ', finish: 'ख़त्म करो' },
  gu: { red: 'લાલ', blue: 'વાદળી', orange: 'નારંગી', green: 'લીલો', impossible: 'અશક્ય', unlikely: 'ઓછી શક્યતા', even: 'સરખી શક્યતા', likely: 'વધુ શક્યતા', certain: 'ચોક્કસ', has: 'સ્પિનરમાં {n} સરખા ભાગ છે: {list}.', q: 'પ્રશ્ન {a} / {b}', most: 'સ્પિનર કયા રંગ પર અટકે તેની શક્યતા સૌથી વધુ છે?', how: '{c} પર અટકવાની કેટલી શક્યતા છે?', yes: 'હા! {why}', no: 'થોડું ચૂક્યા: તે {w} છે. {why}', whyMost: '{c}ના સૌથી વધુ ભાગ છે ({n}માંથી {k}).', whyHow: '{c}ના {n}માંથી {k} ભાગ છે.', next: 'આગળ', spinQ: 'હવે તપાસો! કેટલી વાર ફેરવવું છે?', spins: '{n} વાર', results: 'પરિણામ: {list}.', compare: '{c} સૌથી વધુ આવ્યો. તમે {p} ધાર્યો હતો. વધુ વાર ફેરવવાથી પરિણામ મોટે ભાગે ભાગોના હિસાબની નજીક આવે છે.', compareOdd: 'આ વખતે {c} સૌથી વધુ આવ્યો, જોકે {p}ના સૌથી વધુ ભાગ છે. ઓછી વાર ફેરવવામાં નસીબ નવાઈ પમાડી શકે. વધુ વાર ફેરવો!', again: 'ફરી ફેરવો', finish: 'પૂરું કરો' },
};

function wedge(i: number, n: number, r = 70, c = 80) {
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
  const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  return `M${c},${c} L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)} A${r},${r} 0 0 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} Z`;
}

export default function Spinner({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const layout = useMemo(() => spinnerLayout(num(params.sections, 6)), [params.sections]);
  const n = layout.length;
  const qs: (Colour | 'most')[] = ['most', 'green', 'orange', 'red'];
  const [q, setQ] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [msg, setMsg] = useState('');
  const [prediction, setPrediction] = useState<Colour>('red');
  const [tally, setTally] = useState<Record<Colour, number>>();
  const [arrow, setArrow] = useState(0);
  const fill = (c: Colour) => ({ red: colors.red, blue: colors.sky, orange: colors.amber, green: colors.green })[c];
  const present = COLOURS.filter((c) => countOf(layout, c) > 0);
  const cur = qs[q];
  const answer = (v: string) => {
    setAnswered(true);
    if (cur === 'most') {
      const best = mostLikely(layout);
      setPrediction(v as Colour);
      const why = s('whyMost', { c: s(best), k: countOf(layout, best), n });
      if (v === best) setRight(right + 1);
      setMsg(v === best ? s('yes', { why }) : s('no', { w: s(best), why }));
    } else {
      const k = countOf(layout, cur);
      const w = likelihoodWord(k, n);
      const why = s('whyHow', { c: s(cur), k, n });
      if (v === w) setRight(right + 1);
      setMsg(v === w ? s('yes', { why }) : s('no', { w: s(w), why }));
    }
  };
  const spin = (times: number) => {
    const r = spinMany(layout, times, Date.now());
    setTally(r.tally);
    setArrow(r.last);
  };
  const top = tally ? COLOURS.reduce((b, c) => (tally[c] > tally[b] ? c : b), COLOURS[0]) : 'red';
  const maxT = tally ? Math.max(1, ...COLOURS.map((c) => tally[c])) : 1;
  const ang = ((arrow + 0.5) / n) * 2 * Math.PI - Math.PI / 2;
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('has', { n, list: present.map((c) => `${countOf(layout, c)} ${s(c)}`).join(', ') })}</Txt>
      <View style={{ alignItems: 'center' }}>
        <Svg width={160} height={160} viewBox="0 0 160 160" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {layout.map((c, i) => (
            <Path key={i} d={wedge(i, n)} fill={fill(c)} stroke={colors.surface} strokeWidth={2} />
          ))}
          <Line x1={80} y1={80} x2={80 + 55 * Math.cos(ang)} y2={80 + 55 * Math.sin(ang)} stroke={colors.text} strokeWidth={5} strokeLinecap="round" />
        </Svg>
      </View>
      {q < qs.length ? (
        <View style={{ gap: 6 }}>
          <Txt variant="small">{s('q', { a: q + 1, b: qs.length })}</Txt>
          <Txt variant="h3">🎡 {cur === 'most' ? s('most') : s('how', { c: s(cur) })}</Txt>
          {!answered ? (
            <Row wrap>
              {(cur === 'most' ? COLOURS : WORDS).map((v) => (
                <Button key={v} small variant="ghost" testID={`sp-${v}`} label={s(v)} onPress={() => answer(v)} />
              ))}
            </Row>
          ) : (
            <Button testID="sp-next" label={s('next')} onPress={() => (setQ(q + 1), setAnswered(false), setMsg(''))} />
          )}
          <Txt accessibilityLiveRegion="polite">{msg}</Txt>
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <Txt bold>{s('spinQ')}</Txt>
          <Row wrap>
            {[10, 30, 100].map((t) => (
              <Button key={t} small testID={`sp-spin-${t}`} label={s('spins', { n: t })} onPress={() => spin(t)} />
            ))}
          </Row>
          {tally ? (
            <>
              <Svg width="100%" height={120} viewBox="0 0 320 120" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {COLOURS.map((c, i) => (
                  <React.Fragment key={c}>
                    <Rect x={20 + i * 75} y={100 - (tally[c] / maxT) * 85} width={50} height={(tally[c] / maxT) * 85} fill={fill(c)} />
                    <SvgText x={45 + i * 75} y={114} fontSize={12} fill={colors.text} textAnchor="middle">{String(tally[c])}</SvgText>
                  </React.Fragment>
                ))}
              </Svg>
              <Txt accessibilityLiveRegion="polite" testID="sp-results">
                {s('results', { list: COLOURS.map((c) => `${s(c)} ${tally[c]}`).join(', ') })} {top === mostLikely(layout) ? s('compare', { c: s(top), p: s(prediction) }) : s('compareOdd', { c: s(top), p: s(mostLikely(layout)) })}
              </Txt>
              <Button testID="sp-finish" label={s('finish')} onPress={() => end({ score: right / qs.length, value: right })} />
            </>
          ) : null}
        </View>
      )}
    </View>
  );
}
