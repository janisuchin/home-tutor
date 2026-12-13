/** Timeline sort: move cards up and down to put events in time order, then check. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { str, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type SetId = 'my-day' | 'growing-up' | 'inventions' | 'world' | 'IN' | 'AE';
export interface Card {
  key: Key;
  at: number;
  when: string;
}
type Key = keyof (typeof TEXT)['en'];
const c = (key: Key, at: number, when = ''): Card => ({ key, at, when });
/** Years are negative before year 1 (BCE); "when" is shown after checking. */
export const timelineSets: Record<SetId, Card[]> = {
  'my-day': [c('wake', 7, '7:00'), c('breakfast', 7.5, '7:30'), c('lessons', 9, '9:00'), c('lunch', 12.5, '12:30'), c('play', 16, '16:00'), c('bed', 20, '20:00')],
  'growing-up': [c('baby', 0, '0'), c('walk', 1, '1'), c('school', 5, '5'), c('teen', 13, '13'), c('adult', 18, '18'), c('grand', 65, '65')],
  inventions: [c('paper', 105), c('compass', 1100), c('train', 1804, '1804'), c('bulb', 1879, '1879'), c('tv', 1926, '1926'), c('phone', 2007, '2007')],
  world: [c('wheel', -3500), c('writing', -3200), c('press', 1440, '1440'), c('telephone', 1876, '1876'), c('flight', 1903, '1903'), c('moon', 1969, '1969'), c('web', 1989, '1989-91')],
  IN: [c('indus', -2500), c('ashoka', -268), c('taj', 1632, '1632-53'), c('indep', 1947, '15 August 1947'), c('republic', 1950, '26 January 1950'), c('chandra', 2023, '23 August 2023')],
  AE: [c('umm', -2500), c('pearl', 1900, '1800s-1930s'), c('oil', 1962, '1962'), c('uae', 1971, '2 December 1971'), c('tower', 2010, '2010'), c('hope', 2021, 'February 2021')],
};

export const isInOrder = (cards: Card[]) => cards.every((x, i) => i === 0 || cards[i - 1].at <= x.at);
export function moveItem<T>(xs: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= xs.length) return xs;
  const out = [...xs];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
/** Round 1: the first 4, round 2: the last 4, round 3: up to 6 together. */
export const roundCards = (set: Card[], r: number) => (r === 0 ? set.slice(0, 4) : r === 1 ? set.slice(-4) : set.slice(-6));
/** A fixed mix-up that is never already in order. */
export function mixUp(cards: Card[], seed: number): Card[] {
  const out = [...cards];
  for (let i = 0; i < out.length; i++) {
    const j = (i * 3 + seed) % out.length;
    [out[i], out[j]] = [out[j], out[i]];
  }
  return isInOrder(out) ? [...out].reverse() : out;
}
export const yearsAgo = (year: number, now = 2026) => Math.round((now - year) / 100) * 100;

const TEXT = {
  en: { wake: 'Wake up', breakfast: 'Eat breakfast', lessons: 'Morning lessons', lunch: 'Lunch', play: 'Play outside', bed: 'Bedtime', baby: 'A newborn baby', walk: 'Learns to walk', school: 'Starts school', teen: 'Becomes a teenager', adult: 'Grown up', grand: 'Becomes a grandparent', paper: 'Paper is invented in China', compass: 'Sailors use magnetic compasses', train: 'The first steam railway engine', bulb: 'Electric light bulbs light homes', tv: 'The first television pictures', phone: 'Touch-screen smartphones', wheel: 'The wheel is invented', writing: 'People start writing', press: 'Printing press with movable type in Europe', telephone: 'The telephone', flight: 'The first powered aeroplane flight', moon: 'People walk on the Moon', web: 'The World Wide Web', indus: 'Cities of the Indus valley', ashoka: "Emperor Ashoka's reign", taj: 'The Taj Mahal is built', indep: 'India becomes independent', republic: 'India becomes a republic', chandra: "Chandrayaan-3 lands near the Moon's south pole", umm: 'The Umm an-Nar culture', pearl: 'The pearling era', oil: 'Oil is first exported from Abu Dhabi', uae: 'The UAE is formed', tower: "The world's tallest building opens in Dubai", hope: 'The Hope probe reaches Mars', round: 'Timeline {a} of {b}', goal: 'Put these in order, earliest at the top.', up: 'Move "{x}" up', down: 'Move "{x}" down', check: 'Check', yes: 'Yes! All in order. Here are the times:', no: '{n} of {t} cards are in the right place (marked ✓). Keep moving the others!', ago: 'about {n} years ago', age: 'age {n}', next: 'Next timeline', done: 'All done!' },
  hi: { wake: 'उठना', breakfast: 'नाश्ता करना', lessons: 'सुबह की पढ़ाई', lunch: 'दोपहर का खाना', play: 'बाहर खेलना', bed: 'सोने का समय', baby: 'नवजात शिशु', walk: 'चलना सीखता है', school: 'स्कूल शुरू करता है', teen: 'किशोर बनता है', adult: 'बड़ा हो जाता है', grand: 'दादा-दादी या नाना-नानी बनता है', paper: 'चीन में काग़ज़ का आविष्कार', compass: 'नाविक चुंबकीय कम्पास का उपयोग करते हैं', train: 'पहला भाप रेल इंजन', bulb: 'बिजली के बल्ब घरों को रोशन करते हैं', tv: 'पहली टेलीविज़न तस्वीरें', phone: 'टच-स्क्रीन स्मार्टफ़ोन', wheel: 'पहिये का आविष्कार', writing: 'लोग लिखना शुरू करते हैं', press: 'यूरोप में छापाख़ाना', telephone: 'टेलीफ़ोन', flight: 'पहली इंजन वाली हवाई जहाज़ उड़ान', moon: 'लोग चाँद पर चलते हैं', web: 'वर्ल्ड वाइड वेब', indus: 'सिंधु घाटी के नगर', ashoka: 'सम्राट अशोक का शासन', taj: 'ताजमहल बना', indep: 'भारत आज़ाद हुआ', republic: 'भारत गणतंत्र बना', chandra: 'चंद्रयान-3 चाँद के दक्षिणी ध्रुव के पास उतरा', umm: 'उम्म अन-नार संस्कृति', pearl: 'मोती निकालने का युग', oil: 'अबू धाबी से पहली बार तेल निर्यात', uae: 'यूएई बना', tower: 'दुबई में दुनिया की सबसे ऊँची इमारत खुली', hope: 'होप यान मंगल पहुँचा', round: 'समयरेखा {a} / {b}', goal: 'इन्हें क्रम में लगाओ, सबसे पुराना ऊपर।', up: '"{x}" ऊपर करो', down: '"{x}" नीचे करो', check: 'जाँचो', yes: 'हाँ! सब क्रम में है। ये रहे समय:', no: '{t} में से {n} कार्ड सही जगह पर हैं (✓ लगे)। बाक़ी को हिलाते रहो!', ago: 'लगभग {n} साल पहले', age: 'उम्र {n}', next: 'अगली समयरेखा', done: 'सब पूरा!' },
  gu: { wake: 'ઊઠવું', breakfast: 'નાસ્તો કરવો', lessons: 'સવારનો અભ્યાસ', lunch: 'બપોરનું ભોજન', play: 'બહાર રમવું', bed: 'સૂવાનો સમય', baby: 'નવજાત બાળક', walk: 'ચાલતાં શીખે છે', school: 'શાળા શરૂ કરે છે', teen: 'કિશોર બને છે', adult: 'મોટું થાય છે', grand: 'દાદા-દાદી કે નાના-નાની બને છે', paper: 'ચીનમાં કાગળની શોધ', compass: 'નાવિકો ચુંબકીય હોકાયંત્ર વાપરે છે', train: 'પહેલું વરાળ રેલ એન્જિન', bulb: 'વીજળીના બલ્બ ઘરોમાં પ્રકાશ આપે છે', tv: 'પહેલાં ટેલિવિઝન ચિત્રો', phone: 'ટચ-સ્ક્રીન સ્માર્ટફોન', wheel: 'પૈડાની શોધ', writing: 'લોકો લખવાનું શરૂ કરે છે', press: 'યુરોપમાં છાપખાનું', telephone: 'ટેલિફોન', flight: 'પહેલી એન્જિનવાળી વિમાન ઉડાન', moon: 'લોકો ચંદ્ર પર ચાલે છે', web: 'વર્લ્ડ વાઇડ વેબ', indus: 'સિંધુ ખીણનાં નગરો', ashoka: 'સમ્રાટ અશોકનું શાસન', taj: 'તાજમહેલ બંધાયો', indep: 'ભારત આઝાદ થયું', republic: 'ભારત પ્રજાસત્તાક બન્યું', chandra: 'ચંદ્રયાન-3 ચંદ્રના દક્ષિણ ધ્રુવ પાસે ઊતર્યું', umm: 'ઉમ્મ અન-નાર સંસ્કૃતિ', pearl: 'મોતી કાઢવાનો યુગ', oil: 'અબુ ધાબીથી પહેલી વાર તેલની નિકાસ', uae: 'યુએઈ બન્યું', tower: 'દુબઈમાં દુનિયાની સૌથી ઊંચી ઇમારત ખૂલી', hope: 'હોપ યાન મંગળ પહોંચ્યું', round: 'સમયરેખા {a} / {b}', goal: 'આને ક્રમમાં ગોઠવો, સૌથી જૂનું ઉપર.', up: '"{x}" ઉપર ખસેડો', down: '"{x}" નીચે ખસેડો', check: 'તપાસો', yes: 'હા! બધું ક્રમમાં છે. આ રહ્યા સમય:', no: '{t}માંથી {n} કાર્ડ સાચી જગ્યાએ છે (✓ વાળાં). બાકીનાંને ખસેડતા રહો!', ago: 'આશરે {n} વર્ષ પહેલાં', age: 'ઉંમર {n}', next: 'આગળની સમયરેખા', done: 'બધું પૂરું!' },
};
const ROUNDS = 3;
const SETS: SetId[] = ['my-day', 'growing-up', 'inventions', 'world', 'IN', 'AE'];

export default function TimelineSort({ params, country, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const fallback: SetId = country === 'IN' ? 'IN' : country === 'AE' ? 'AE' : 'world';
  const raw = str(params.set, fallback);
  const setId: SetId = (SETS as string[]).includes(raw) ? (raw as SetId) : fallback;
  const set = timelineSets[setId];
  const [round, setRound] = useState(0);
  const [cards, setCards] = useState<Card[]>(() => mixUp(roundCards(set, 0), set.length));
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const sorted = [...cards].sort((a, b) => a.at - b.at);
  const when = (x: Card) => (setId === 'growing-up' ? s('age', { n: x.when }) : x.when || s('ago', { n: String(yearsAgo(x.at)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }));
  const check = () => {
    setTries(tries + 1);
    setChecked(true);
    if (isInOrder(cards)) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
      setMsg(s('yes'));
    } else setMsg(s('no', { n: cards.filter((x, i) => sorted[i].at === x.at).length, t: cards.length }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    const nr = round + 1;
    setRound(nr);
    setCards(mixUp(roundCards(set, nr), nr + set.length));
    setChecked(false);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h3">🗓️ {s('goal')}</Txt>
      {cards.map((x, i) => (
        <Row key={x.key} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 6, backgroundColor: colors.surface }}>
          <Txt bold style={{ width: 24 }}>
            {checked && sorted[i].at === x.at ? '✓' : `${i + 1}.`}
          </Txt>
          <View style={{ flex: 1 }}>
            <Txt>{s(x.key)}</Txt>
            {ok ? <Txt variant="small">{when(x)}</Txt> : null}
          </View>
          {!ok ? (
            <>
              <Button small variant="ghost" label="↑" testID={`ts-up-${x.key}`} accessibilityLabel={s('up', { x: s(x.key) })} disabled={i === 0} onPress={() => (setCards(moveItem(cards, i, -1)), setChecked(false))} />
              <Button small variant="ghost" label="↓" testID={`ts-down-${x.key}`} accessibilityLabel={s('down', { x: s(x.key) })} disabled={i === cards.length - 1} onPress={() => (setCards(moveItem(cards, i, 1)), setChecked(false))} />
            </>
          ) : null}
        </Row>
      ))}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
      {!ok ? <Button testID="ts-check" label={s('check')} onPress={check} /> : <Button testID="ts-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} />}
    </View>
  );
}
