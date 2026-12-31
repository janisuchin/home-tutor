/** States of matter: warm or cool a substance and watch its particles; solid, liquid or gas? */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { str, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type Substance = 'water' | 'chocolate' | 'wax';
export type State = 'solid' | 'liquid' | 'gas';
/** Melting and boiling points in C. Chocolate and wax burn or catch fire long before they could boil, so no gas here. */
export const SUBSTANCES: Record<Substance, { melt: number; boil: number | null }> = {
  water: { melt: 0, boil: 100 },
  chocolate: { melt: 34, boil: null },
  wax: { melt: 60, boil: null },
};
export const TEMPS = [-20, 0, 20, 40, 60, 80, 100, 120];

export function stateAt(sub: Substance, temp: number): State {
  const { melt, boil } = SUBSTANCES[sub];
  if (temp < melt) return 'solid';
  if (boil !== null && temp >= boil) return 'gas';
  return 'liquid';
}

/** Three end questions: one temperature in each state the substance can reach in -20..120 C. */
export function questionTemps(sub: Substance): number[] {
  const { melt, boil } = SUBSTANCES[sub];
  return boil !== null ? [melt - 10, Math.round((melt + boil) / 2), boil + 10] : [melt - 15, melt + 20, -10];
}

const TEXT = {
  en: { water: 'water', chocolate: 'chocolate', wax: 'candle wax', temp: 'Temperature: {t} °C', now: 'At {t} °C, {sub} is a {state}.', solid: 'solid', liquid: 'liquid', gas: 'gas', solidD: 'The particles are packed tight and only wiggle in place, so it keeps its shape.', liquidD: 'The particles slide past each other, so it flows and takes the shape of its container.', gasD: 'The particles are far apart and zoom about, so it spreads out to fill the space.', points: 'Melting point: {m} °C. Boiling point: {b}.', noBoil: 'far hotter than this, and it would burn first', warmer: 'Warmer +10', cooler: 'Cooler -10', ready: 'I am ready for questions', explore: 'Try at least 3 temperatures first.', q: 'Question {a} of {b}: at {t} °C, is {sub} a solid, liquid or gas?', yes: 'Yes! {why}', no: 'Not quite: it is a {state}. {why}', next: 'Next', done: 'All done!' },
  hi: { water: 'पानी', chocolate: 'चॉकलेट', wax: 'मोमबत्ती का मोम', temp: 'तापमान: {t} °C', now: '{t} °C पर {sub} {state} है।', solid: 'ठोस', liquid: 'तरल', gas: 'गैस', solidD: 'कण पास-पास कसे हैं और बस अपनी जगह हिलते हैं, इसलिए आकार बना रहता है।', liquidD: 'कण एक-दूसरे के पास से फिसलते हैं, इसलिए यह बहता है और बर्तन का आकार ले लेता है।', gasD: 'कण दूर-दूर हैं और तेज़ घूमते हैं, इसलिए यह पूरी जगह में फैल जाता है।', points: 'गलनांक: {m} °C। क्वथनांक: {b}।', noBoil: 'इससे बहुत ज़्यादा, और उससे पहले यह जल जाएगा', warmer: 'गर्म +10', cooler: 'ठंडा -10', ready: 'मैं सवालों के लिए तैयार हूँ', explore: 'पहले कम से कम 3 तापमान आज़माओ।', q: 'सवाल {a} / {b}: {t} °C पर {sub} ठोस, तरल या गैस है?', yes: 'हाँ! {why}', no: 'थोड़ा चूक गए: यह {state} है। {why}', next: 'आगे', done: 'सब पूरा!' },
  gu: { water: 'પાણી', chocolate: 'ચૉકલેટ', wax: 'મીણબત્તીનું મીણ', temp: 'તાપમાન: {t} °C', now: '{t} °C પર {sub} {state} છે.', solid: 'ઘન', liquid: 'પ્રવાહી', gas: 'વાયુ', solidD: 'કણો એકદમ પાસે પાસે છે અને ફક્ત જગ્યાએ ધ્રૂજે છે, તેથી આકાર જળવાય છે.', liquidD: 'કણો એકબીજા પાસેથી સરકે છે, તેથી તે વહે છે અને વાસણનો આકાર લે છે.', gasD: 'કણો દૂર દૂર છે અને ઝડપથી ફરે છે, તેથી તે આખી જગ્યામાં ફેલાય છે.', points: 'ગલનબિંદુ: {m} °C. ઉત્કલનબિંદુ: {b}.', noBoil: 'આનાથી ઘણું વધારે, અને તે પહેલાં તે બળી જાય', warmer: 'ગરમ +10', cooler: 'ઠંડું -10', ready: 'હું પ્રશ્નો માટે તૈયાર છું', explore: 'પહેલાં ઓછામાં ઓછાં 3 તાપમાન અજમાવો.', q: 'પ્રશ્ન {a} / {b}: {t} °C પર {sub} ઘન, પ્રવાહી કે વાયુ છે?', yes: 'હા! {why}', no: 'થોડું ચૂક્યા: તે {state} છે. {why}', next: 'આગળ', done: 'બધું પૂરું!' },
};
const ICON: Record<Substance, string> = { water: '💧', chocolate: '🍫', wax: '🕯️' };

export default function StatesSlider({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const raw = str(params.substance, 'water');
  const sub: Substance = raw === 'chocolate' || raw === 'wax' ? raw : 'water';
  const { melt, boil } = SUBSTANCES[sub];
  const [temp, setTemp] = useState(20);
  const [seen, setSeen] = useState<number[]>([20]);
  const [tick, setTick] = useState(0);
  const [phase, setPhase] = useState<'explore' | 'quiz'>('explore');
  const [q, setQ] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [msg, setMsg] = useState('');
  const qs = useMemo(() => questionTemps(sub), [sub]);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 350);
    return () => clearInterval(id);
  }, []);
  const shown = phase === 'quiz' ? qs[q] : temp;
  const st = stateAt(sub, shown);
  const setT = (t: number) => {
    const v = Math.max(-20, Math.min(120, t));
    setTemp(v);
    if (!seen.includes(v)) setSeen([...seen, v]);
  };
  const desc = (x: State) => s(x === 'solid' ? 'solidD' : x === 'liquid' ? 'liquidD' : 'gasD');
  const answer = (a: State) => {
    setAnswered(true);
    if (a === st) {
      setRight(right + 1);
      setMsg(s('yes', { why: desc(st) }));
    } else setMsg(s('no', { state: s(st), why: desc(st) }));
  };
  const next = () => {
    if (q + 1 >= qs.length) return end({ score: right / qs.length, value: right });
    setQ(q + 1);
    setAnswered(false);
    setMsg('');
  };
  // 4 x 4 particles: tight lattice when solid, looser when liquid, spread out when gas; jiggle grows with temperature
  const amp = 1 + ((shown + 20) / 140) * 4;
  const dots = Array.from({ length: 16 }, (_, i) => {
    const gx = i % 4;
    const gy = Math.floor(i / 4);
    const j = Math.sin(tick * 1.7 + i * 2.3) * amp;
    const k = Math.cos(tick * 1.3 + i * 1.1) * amp;
    if (st === 'solid') return { x: 120 + gx * 18 + j * 0.5, y: 70 + gy * 18 + k * 0.5 };
    if (st === 'liquid') return { x: 95 + gx * 32 + ((i * 7) % 11) + j * 2, y: 92 + gy * 14 + k * 1.5 };
    return { x: 30 + ((i * 53 + tick * (5 + (i % 3) * 4)) % 260), y: 20 + ((i * 37 + tick * (3 + (i % 4) * 3)) % 120) };
  });
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="h3">
        {ICON[sub]} {phase === 'quiz' ? s('q', { a: q + 1, b: qs.length, t: shown, sub: s(sub) }) : s('temp', { t: temp })}
      </Txt>
      <Svg width="100%" height={160} viewBox="0 0 320 160" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Rect x={10} y={10} width={300} height={140} fill={colors.surface} stroke={colors.border} strokeWidth={2} rx={8} />
        {dots.map((d, i) => (
          <Circle key={i} cx={d.x} cy={d.y} r={7} fill={st === 'gas' ? colors.sky : st === 'liquid' ? colors.teal : colors.purple} />
        ))}
      </Svg>
      {phase === 'explore' ? (
        <>
          <Txt accessibilityLiveRegion="polite" testID="ss-state">
            {s('now', { t: temp, sub: s(sub), state: s(st) })} {desc(st)}
          </Txt>
          <Row wrap>
            <Button small variant="ghost" label={s('cooler')} testID="ss-cool" disabled={temp <= -20} onPress={() => setT(temp - 10)} />
            <Button small label={s('warmer')} testID="ss-warm" disabled={temp >= 120} onPress={() => setT(temp + 10)} />
          </Row>
          <Row wrap>
            {TEMPS.map((t) => (
              <Button key={t} small variant={t === temp ? 'secondary' : 'ghost'} label={`${t}°`} accessibilityLabel={`${t} °C`} onPress={() => setT(t)} />
            ))}
          </Row>
          <Txt variant="small">{s('points', { m: melt, b: boil !== null ? `${boil} °C` : s('noBoil') })}</Txt>
          {seen.length >= 3 ? <Button testID="ss-ready" label={s('ready')} onPress={() => setPhase('quiz')} /> : <Txt variant="small">{s('explore')}</Txt>}
        </>
      ) : (
        <>
          {!answered ? (
            <Row wrap>
              {(['solid', 'liquid', 'gas'] as State[]).map((v) => (
                <Button key={v} testID={`ss-${v}`} label={s(v)} onPress={() => answer(v)} />
              ))}
            </Row>
          ) : (
            <Button testID="ss-next" label={q + 1 >= qs.length ? s('done') : s('next')} onPress={next} />
          )}
          <Txt accessibilityLiveRegion="polite">{msg}</Txt>
        </>
      )}
    </View>
  );
}
