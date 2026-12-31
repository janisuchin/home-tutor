/** Plant grow: give a seed water, light and warmth over 5 days and see what happens; then plan a fair test. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Ellipse, Line, Rect } from 'react-native-svg';
import { Button, Choice, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

export type Level = 0 | 1 | 2; // too little, just right, too much
export interface Care {
  water: Level;
  light: Level;
  warmth: Level;
}
export interface Plant {
  height: number;
  health: number; // 0..5
}
export type Note = 'dry' | 'soggy' | 'dark' | 'scorch' | 'cold' | 'hot' | 'sprout' | 'waits' | 'good';

/** One day of growing. Seeds need water and warmth to sprout (not light); after that plants need all three, not too much or too little. */
export function growDay(p: Plant, c: Care): { plant: Plant; notes: Note[] } {
  const notes: Note[] = [];
  if (c.water === 0) notes.push('dry');
  if (c.water === 2) notes.push('soggy');
  if (p.height > 0 && c.light === 0) notes.push('dark');
  if (p.height > 0 && c.light === 2) notes.push('scorch');
  if (c.warmth === 0) notes.push('cold');
  if (c.warmth === 2) notes.push('hot');
  if (p.height === 0) {
    const sprouts = c.water === 1 && c.warmth === 1;
    return { plant: { height: sprouts ? 1 : 0, health: p.health }, notes: sprouts ? ['sprout'] : [...notes, 'waits'] };
  }
  const problems = notes.length;
  const health = Math.max(0, Math.min(5, p.health + (problems ? -problems : 1)));
  return { plant: { height: p.height + Math.max(0, 2 - problems), health }, notes: problems ? notes : ['good'] };
}
export const isHealthy = (p: Plant) => p.health >= 3 && p.height >= 4;

const TEXT = {
  en: { day: 'Day {n} of 5', goal: 'Choose how much water, light and warmth to give, then go to the next day.', water: 'Water', light: 'Light', warmth: 'Warmth', w0: 'None', w1: 'A little each day', w2: 'Flooded', l0: 'Dark cupboard', l1: 'Bright window', l2: 'Blazing sun all day', t0: 'Freezing', t1: 'Warm room', t2: 'Very hot', nextDay: 'Next day', dry: 'The soil is dry: the leaves droop.', soggy: 'Too much water: the roots cannot get air.', dark: 'Too dark: the plant goes pale and thin, stretching for light.', scorch: 'Too much hot sun: the leaves get scorched.', cold: 'Too cold: growing stops.', hot: 'Too hot: the plant wilts.', sprout: 'The seed has sprouted! Seeds need water and warmth to start.', waits: 'The seed is waiting: it needs water and warmth to sprout.', good: 'Just right: it grows well!', status: 'Height {h} cm. Health {k} of 5.', q1: 'What does a plant need to grow well?', a1: 'Water, light and warmth, each in the right amount', b1: 'As much water as possible', c1: 'Only light', q2: 'A fair test: to find out if light matters, what should you do with two plants?', a2: 'Put one in the light and one in the dark, and keep water and warmth the same', b2: 'Change the light, water and warmth all at once', c2: 'Give both plants the same light', yes: 'Yes! {why}', no: 'Good try. The answer is: {a}. {why}', why1: 'Too little or too much of any of them causes problems.', why2: 'Change only one thing, so you know that thing made the difference.', next: 'Next', finish: 'Finish', grew: 'Your plant grew to {h} cm. Well looked after!', grew0: 'Your plant grew to {h} cm. Every gardener learns by trying!' },
  hi: { day: 'दिन {n} / 5', goal: 'कितना पानी, रोशनी और गर्माहट देनी है चुनो, फिर अगले दिन पर जाओ।', water: 'पानी', light: 'रोशनी', warmth: 'गर्माहट', w0: 'बिल्कुल नहीं', w1: 'रोज़ थोड़ा सा', w2: 'पानी से भरा', l0: 'अँधेरी अलमारी', l1: 'उजली खिड़की', l2: 'दिन भर तेज़ धूप', t0: 'जमा देने वाली ठंड', t1: 'गर्म कमरा', t2: 'बहुत गर्म', nextDay: 'अगला दिन', dry: 'मिट्टी सूखी है: पत्तियाँ झुक गईं।', soggy: 'बहुत ज़्यादा पानी: जड़ों को हवा नहीं मिलती।', dark: 'बहुत अँधेरा: पौधा पीला और पतला हो जाता है, रोशनी की ओर खिंचता है।', scorch: 'बहुत तेज़ धूप: पत्तियाँ झुलस जाती हैं।', cold: 'बहुत ठंड: बढ़ना रुक जाता है।', hot: 'बहुत गर्मी: पौधा मुरझा जाता है।', sprout: 'बीज अंकुरित हो गया! बीज को शुरू होने के लिए पानी और गर्माहट चाहिए।', waits: 'बीज इंतज़ार कर रहा है: अंकुरित होने के लिए पानी और गर्माहट चाहिए।', good: 'बिल्कुल सही: यह अच्छे से बढ़ रहा है!', status: 'ऊँचाई {h} सेमी। सेहत 5 में से {k}।', q1: 'पौधे को अच्छे से बढ़ने के लिए क्या चाहिए?', a1: 'पानी, रोशनी और गर्माहट, हर एक सही मात्रा में', b1: 'जितना हो सके उतना पानी', c1: 'सिर्फ़ रोशनी', q2: 'निष्पक्ष परीक्षण: रोशनी का असर जानने के लिए दो पौधों के साथ क्या करोगे?', a2: 'एक को रोशनी में और एक को अँधेरे में रखो, पानी और गर्माहट एक जैसी रखो', b2: 'रोशनी, पानी और गर्माहट सब एक साथ बदलो', c2: 'दोनों पौधों को एक जैसी रोशनी दो', yes: 'हाँ! {why}', no: 'अच्छी कोशिश। जवाब है: {a}। {why}', why1: 'किसी भी चीज़ का बहुत कम या बहुत ज़्यादा होना परेशानी करता है।', why2: 'सिर्फ़ एक चीज़ बदलो, ताकि पता चले कि फ़र्क़ उसी से पड़ा।', next: 'आगे', finish: 'ख़त्म करो', grew: 'तुम्हारा पौधा {h} सेमी बढ़ा। बढ़िया देखभाल!', grew0: 'तुम्हारा पौधा {h} सेमी बढ़ा। हर माली कोशिश करके सीखता है!' },
  gu: { day: 'દિવસ {n} / 5', goal: 'કેટલું પાણી, પ્રકાશ અને હૂંફ આપવી તે પસંદ કરો, પછી આગળના દિવસે જાઓ.', water: 'પાણી', light: 'પ્રકાશ', warmth: 'હૂંફ', w0: 'જરાય નહીં', w1: 'રોજ થોડું', w2: 'પાણીથી ભરેલું', l0: 'અંધારું કબાટ', l1: 'ઉજાસવાળી બારી', l2: 'આખો દિવસ આકરો તડકો', t0: 'થીજવતી ઠંડી', t1: 'હૂંફાળો ઓરડો', t2: 'ખૂબ ગરમ', nextDay: 'આગળનો દિવસ', dry: 'માટી સૂકી છે: પાંદડાં નમી ગયાં.', soggy: 'વધુ પડતું પાણી: મૂળને હવા મળતી નથી.', dark: 'ખૂબ અંધારું: છોડ ફિક્કો અને પાતળો થાય છે, પ્રકાશ તરફ ખેંચાય છે.', scorch: 'ખૂબ તડકો: પાંદડાં દાઝી જાય છે.', cold: 'ખૂબ ઠંડી: વધવાનું અટકી જાય છે.', hot: 'ખૂબ ગરમી: છોડ કરમાઈ જાય છે.', sprout: 'બીજ ફૂટ્યું! બીજને શરૂ થવા પાણી અને હૂંફ જોઈએ.', waits: 'બીજ રાહ જુએ છે: ફૂટવા માટે પાણી અને હૂંફ જોઈએ.', good: 'બરાબર: તે સરસ વધે છે!', status: 'ઊંચાઈ {h} સેમી. તંદુરસ્તી 5માંથી {k}.', q1: 'છોડને સારી રીતે વધવા શું જોઈએ?', a1: 'પાણી, પ્રકાશ અને હૂંફ, દરેક યોગ્ય માત્રામાં', b1: 'શક્ય એટલું વધુ પાણી', c1: 'ફક્ત પ્રકાશ', q2: 'ન્યાયી પરીક્ષણ: પ્રકાશની અસર જાણવા બે છોડ સાથે શું કરશો?', a2: 'એકને પ્રકાશમાં અને એકને અંધારામાં રાખો, પાણી અને હૂંફ સરખાં રાખો', b2: 'પ્રકાશ, પાણી અને હૂંફ બધું એકસાથે બદલો', c2: 'બંને છોડને સરખો પ્રકાશ આપો', yes: 'હા! {why}', no: 'સરસ પ્રયત્ન. જવાબ છે: {a}. {why}', why1: 'કોઈ પણ વસ્તુ બહુ ઓછી કે બહુ વધારે હોય તો તકલીફ થાય.', why2: 'ફક્ત એક જ વસ્તુ બદલો, જેથી ખબર પડે કે ફરક તેનાથી પડ્યો.', next: 'આગળ', finish: 'પૂરું કરો', grew: 'તમારો છોડ {h} સેમી વધ્યો. સરસ સંભાળ!', grew0: 'તમારો છોડ {h} સેમી વધ્યો. દરેક માળી પ્રયત્ન કરીને શીખે છે!' },
};
const DAYS = 5;
type Q = { q: 'q1' | 'q2'; opts: ('a1' | 'b1' | 'c1' | 'a2' | 'b2' | 'c2')[]; right: 'a1' | 'a2'; why: 'why1' | 'why2' };
const QS: Q[] = [
  { q: 'q1', opts: ['b1', 'a1', 'c1'], right: 'a1', why: 'why1' },
  { q: 'q2', opts: ['b2', 'c2', 'a2'], right: 'a2', why: 'why2' },
];

export default function PlantGrow({ onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const [day, setDay] = useState(1);
  const [care, setCare] = useState<Care>({ water: 1, light: 1, warmth: 1 });
  const [plant, setPlant] = useState<Plant>({ height: 0, health: 3 });
  const [log, setLog] = useState('');
  const [q, setQ] = useState(-1);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [msg, setMsg] = useState('');
  const nextDay = () => {
    const r = growDay(plant, care);
    setPlant(r.plant);
    setLog(r.notes.map((n) => s(n)).join(' '));
    if (day >= DAYS) setQ(0);
    else setDay(day + 1);
  };
  const answer = (o: Q['opts'][number]) => {
    const cur = QS[q];
    setAnswered(true);
    if (o === cur.right) setRight(right + 1);
    setMsg(o === cur.right ? s('yes', { why: s(cur.why) }) : s('no', { a: s(cur.right), why: s(cur.why) }));
  };
  const finish = () => end({ score: (right + (isHealthy(plant) ? 1 : 0)) / 3, value: plant.height });
  const lvl = (k: keyof Care, p: 'w' | 'l' | 't') => (
    <View style={{ gap: 4 }}>
      <Txt bold>{s(k)}</Txt>
      <Choice<string> testID={`pg-${k}`} value={String(care[k])} onChange={(v) => setCare({ ...care, [k]: +v as Level })} options={[0, 1, 2].map((v) => ({ value: String(v), label: s(`${p}${v}` as 'w0') }))} />
    </View>
  );
  const stemTop = 120 - Math.min(100, plant.height * 9);
  const leaf = plant.health >= 3 ? colors.green : plant.health >= 1 ? colors.amber : colors.muted;
  const droop = plant.health < 2 ? 8 : 0;
  return (
    <View style={{ gap: 8 }}>
      <Svg width="100%" height={150} viewBox="0 0 200 150" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Rect x={60} y={120} width={80} height={28} fill={colors.primary} rx={4} />
        <Ellipse cx={100} cy={121} rx={38} ry={5} fill={colors.text} opacity={0.5} />
        {plant.height > 0 ? (
          <>
            <Line x1={100} y1={120} x2={100} y2={stemTop} stroke={leaf} strokeWidth={4} />
            <Ellipse cx={88} cy={stemTop + 12 + droop} rx={12} ry={6} fill={leaf} />
            <Ellipse cx={112} cy={stemTop + 20 + droop} rx={12} ry={6} fill={leaf} />
          </>
        ) : (
          <Ellipse cx={100} cy={117} rx={6} ry={4} fill={colors.amber} />
        )}
      </Svg>
      <Txt accessibilityLiveRegion="polite" testID="pg-status" bold>
        {s('status', { h: plant.height, k: plant.health })}
      </Txt>
      {log ? <Txt accessibilityLiveRegion="polite">🌱 {log}</Txt> : null}
      {q < 0 ? (
        <View style={{ gap: 8 }}>
          <Txt variant="small">{s('day', { n: day })}</Txt>
          <Txt variant="h3">{s('goal')}</Txt>
          {lvl('water', 'w')}
          {lvl('light', 'l')}
          {lvl('warmth', 't')}
          <Button testID="pg-next-day" label={s('nextDay')} onPress={nextDay} />
        </View>
      ) : q < QS.length ? (
        <View style={{ gap: 6 }}>
          <Txt variant="h3">{s(QS[q].q)}</Txt>
          {!answered ? (
            QS[q].opts.map((o) => <Button key={o} variant="ghost" testID={`pg-${o}`} label={s(o)} onPress={() => answer(o)} />)
          ) : (
            <Button testID="pg-next" label={s('next')} onPress={() => (setQ(q + 1), setAnswered(false), setMsg(''))} />
          )}
          <Txt accessibilityLiveRegion="polite">{msg}</Txt>
        </View>
      ) : (
        <Row wrap>
          <Txt style={{ flex: 1 }}>{isHealthy(plant) ? s('grew', { h: plant.height }) : s('grew0', { h: plant.height })}</Txt>
          <Button testID="pg-finish" label={s('finish')} onPress={finish} />
        </Row>
      )}
    </View>
  );
}
