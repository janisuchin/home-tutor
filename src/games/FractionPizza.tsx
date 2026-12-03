/** Fraction pizza: tap slices to show the fraction asked for (works with a real roti or paper circle too). */
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { str, type GameProps } from './types';
import { useGameText } from './text';

const TEXT = {
  en: { show: 'Make the pizza show {f}', slices: 'This pizza has {n} equal slices. Tap a slice to add topping.', check: 'Check', yes: 'Yes! {k} of {n} slices is {f}.', no: 'You coloured {k} of {n}. {f} means {t} of {n} slices. Try again!', slice: 'Slice {i}, {state}', on: 'with topping', off: 'plain', round: 'Pizza {a} of {b}', next: 'Next pizza' },
  hi: { show: 'पिज़्ज़ा पर {f} दिखाओ', slices: 'इस पिज़्ज़ा में {n} बराबर टुकड़े हैं। टॉपिंग लगाने के लिए टुकड़े पर टैप करो।', check: 'जाँचो', yes: 'हाँ! {n} में से {k} टुकड़े {f} हैं।', no: 'तुमने {n} में से {k} रंगे। {f} का मतलब {n} में से {t} टुकड़े। फिर से कोशिश करो!', slice: 'टुकड़ा {i}, {state}', on: 'टॉपिंग के साथ', off: 'सादा', round: 'पिज़्ज़ा {a} / {b}', next: 'अगला पिज़्ज़ा' },
  gu: { show: 'પિઝા પર {f} બતાવો', slices: 'આ પિઝામાં {n} સરખા ટુકડા છે. ટોપિંગ મૂકવા ટુકડા પર ટેપ કરો.', check: 'તપાસો', yes: 'હા! {n}માંથી {k} ટુકડા {f} છે.', no: 'તમે {n}માંથી {k} રંગ્યા. {f} એટલે {n}માંથી {t} ટુકડા. ફરી પ્રયત્ન કરો!', slice: 'ટુકડો {i}, {state}', on: 'ટોપિંગ સાથે', off: 'સાદો', round: 'પિઝા {a} / {b}', next: 'આગળનો પિઝા' },
};
const ROUNDS = 4;

function slicePath(i: number, n: number, r = 70, c = 80) {
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
  const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${c},${c} L${c + r * Math.cos(a0)},${c + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} Z`;
}

export default function FractionPizza({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const dens = useMemo(() => str(params.denominators, '2,3,4,8').split(',').map((x) => parseInt(x, 10)).filter((x) => x >= 2 && x <= 12), [params.denominators]);
  const rounds = useMemo(() => Array.from({ length: ROUNDS }, (_, i) => {
    const n = dens[i % dens.length] ?? 4;
    const t = 1 + ((i * 3 + n) % (n - 1 || 1));
    return { n, t };
  }), [dens]);
  const [round, setRound] = useState(0);
  const [on, setOn] = useState<boolean[]>(() => Array(rounds[0].n).fill(false));
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [tries, setTries] = useState(0);
  const { n, t } = rounds[round];
  const f = `${t}/${n}`;
  const k = on.filter(Boolean).length;
  const check = () => {
    setTries(tries + 1);
    if (k === t) {
      setOk(true);
      if (tries === 0) setFirstTry(firstTry + 1);
      setMsg(s('yes', { k, n, f }));
    } else setMsg(s('no', { k, n, f, t }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return onFinish({ score: firstTry / ROUNDS, value: firstTry });
    const nr = round + 1;
    setRound(nr);
    setOn(Array(rounds[nr].n).fill(false));
    setOk(false);
    setMsg('');
    setTries(0);
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h2">🍕 {s('show', { f })}</Txt>
      <Txt variant="small">{s('slices', { n })}</Txt>
      <View style={{ alignItems: 'center' }}>
        <Svg width={160} height={160} viewBox="0 0 160 160">
          <Circle cx={80} cy={80} r={76} fill="#E8B46A" />
          {on.map((v, i) => (
            <Path
              key={i}
              d={slicePath(i, n)}
              fill={v ? '#C2410C' : '#FCD9A0'}
              stroke={colors.text}
              strokeWidth={2}
              onPress={() => !ok && setOn(on.map((x, j) => (j === i ? !x : x)))}
            />
          ))}
        </Svg>
      </View>
      <Row wrap style={{ justifyContent: 'center' }}>
        {on.map((v, i) => (
          <Button
            key={i}
            small
            variant={v ? 'primary' : 'ghost'}
            label={String(i + 1)}
            testID={`fp-slice-${i}`}
            accessibilityLabel={s('slice', { i: i + 1, state: v ? s('on') : s('off') })}
            disabled={ok}
            onPress={() => setOn(on.map((x, j) => (j === i ? !x : x)))}
          />
        ))}
      </Row>
      {!ok ? <Button testID="fp-check" label={s('check')} onPress={check} /> : <Button testID="fp-next" label={s('next')} onPress={next} />}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
