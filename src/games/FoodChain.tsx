/** Food chains: tap living things in order from producer to top consumer; arrows show energy flowing. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Row, Txt } from '../ui/kit';
import { str, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type Habitat = 'garden' | 'ocean' | 'desert' | 'savanna';
type Name = 'leaves' | 'caterpillar' | 'blackbird' | 'hawk' | 'lettuce' | 'snail' | 'hedgehog' | 'seeds' | 'mouse' | 'owl' | 'algae' | 'krill' | 'whale' | 'seaweed' | 'fish' | 'seal' | 'shark' | 'shrimp' | 'octopus' | 'snake' | 'shrub' | 'grasshopper' | 'lizard' | 'fox' | 'grass' | 'hare' | 'zebra' | 'lion' | 'acacia' | 'giraffe' | 'eagle';
export const EMOJI: Record<Name, string> = { leaves: '🌿', caterpillar: '🐛', blackbird: '🐦', hawk: '🦅', lettuce: '🥬', snail: '🐌', hedgehog: '🦔', seeds: '🌾', mouse: '🐭', owl: '🦉', algae: '🦠', krill: '🦐', whale: '🐋', seaweed: '🌱', fish: '🐟', seal: '🦭', shark: '🦈', shrimp: '🦐', octopus: '🐙', snake: '🐍', shrub: '🌵', grasshopper: '🦗', lizard: '🦎', fox: '🦊', grass: '🌾', hare: '🐇', zebra: '🦓', lion: '🦁', acacia: '🌳', giraffe: '🦒', eagle: '🦅' };

/** Each chain runs producer first, top consumer last. */
export const CHAINS: Record<Habitat, Name[][]> = {
  garden: [['leaves', 'caterpillar', 'blackbird', 'hawk'], ['lettuce', 'snail', 'hedgehog'], ['seeds', 'mouse', 'owl']],
  ocean: [['algae', 'krill', 'whale'], ['seaweed', 'fish', 'seal', 'shark'], ['algae', 'shrimp', 'octopus', 'shark']],
  desert: [['seeds', 'mouse', 'snake', 'hawk'], ['shrub', 'grasshopper', 'lizard', 'fox'], ['grass', 'hare', 'fox']],
  savanna: [['grass', 'zebra', 'lion'], ['acacia', 'giraffe', 'lion'], ['grass', 'grasshopper', 'lizard', 'eagle']],
};

export const isCorrectChain = (picked: string[], chain: string[]) => picked.length === chain.length && picked.every((p, i) => p === chain[i]);

/** A fixed shuffle so the cards never start in the right order. */
export function shuffled<T>(xs: T[], seed: number): T[] {
  const out = [...xs];
  let r = seed + 7;
  for (let i = out.length - 1; i > 0; i--) {
    r = (r * 9301 + 49297) % 233280;
    const j = r % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.every((x, i) => x === xs[i])) out.push(out.shift() as T);
  return out;
}

const NAMES_EN: Record<Name, string> = { leaves: 'leaves', caterpillar: 'caterpillar', blackbird: 'blackbird', hawk: 'hawk', lettuce: 'lettuce', snail: 'snail', hedgehog: 'hedgehog', seeds: 'seeds', mouse: 'mouse', owl: 'owl', algae: 'tiny ocean plants (plankton)', krill: 'krill', whale: 'whale', seaweed: 'seaweed', fish: 'small fish', seal: 'seal', shark: 'shark', shrimp: 'shrimp', octopus: 'octopus', snake: 'snake', shrub: 'desert shrub', grasshopper: 'grasshopper', lizard: 'lizard', fox: 'fox', grass: 'grass', hare: 'hare', zebra: 'zebra', lion: 'lion', acacia: 'acacia tree', giraffe: 'giraffe', eagle: 'eagle' };
const TEXT = {
  en: { ...NAMES_EN, round: 'Food chain {a} of {b}', goal: 'Tap them in order: start with the producer, end with the top consumer.', chain: 'Your chain: {c}', empty: 'Your chain is empty.', undo: 'Undo', check: 'Check', yes: 'Yes! {c}. {p} is the producer: it makes its own food from sunlight. The {t} is the top consumer.', no: 'Not quite. The chain is {c}. The producer makes food from sunlight, and each living thing is eaten by the next one.', arrows: 'The arrows point the way energy flows: from the food to the one that eats it.', next: 'Next food chain', done: 'All done!' },
  hi: { leaves: 'पत्तियाँ', caterpillar: 'इल्ली', blackbird: 'काली चिड़िया', hawk: 'बाज़', lettuce: 'सलाद पत्ता', snail: 'घोंघा', hedgehog: 'झाऊ चूहा', seeds: 'बीज', mouse: 'चूहा', owl: 'उल्लू', algae: 'समुद्र के छोटे पौधे (प्लवक)', krill: 'क्रिल', whale: 'व्हेल', seaweed: 'समुद्री शैवाल', fish: 'छोटी मछली', seal: 'सील', shark: 'शार्क', shrimp: 'झींगा', octopus: 'ऑक्टोपस', snake: 'साँप', shrub: 'रेगिस्तानी झाड़ी', grasshopper: 'टिड्डा', lizard: 'छिपकली', fox: 'लोमड़ी', grass: 'घास', hare: 'ख़रगोश', zebra: 'ज़ेबरा', lion: 'शेर', acacia: 'बबूल का पेड़', giraffe: 'जिराफ़', eagle: 'उकाब', round: 'खाद्य शृंखला {a} / {b}', goal: 'क्रम से टैप करो: उत्पादक से शुरू करो, सबसे ऊपर वाले उपभोक्ता पर ख़त्म करो।', chain: 'तुम्हारी शृंखला: {c}', empty: 'तुम्हारी शृंखला ख़ाली है।', undo: 'वापस लो', check: 'जाँचो', yes: 'हाँ! {c}। {p} उत्पादक है: यह धूप से अपना खाना ख़ुद बनाता है। {t} सबसे ऊपर का उपभोक्ता है।', no: 'थोड़ा चूक गए। शृंखला है {c}। उत्पादक धूप से खाना बनाता है, और हर जीव को अगला जीव खाता है।', arrows: 'तीर ऊर्जा के बहने की दिशा दिखाते हैं: खाने से उसे खाने वाले की ओर।', next: 'अगली खाद्य शृंखला', done: 'सब पूरा!' },
  gu: { leaves: 'પાંદડાં', caterpillar: 'ઇયળ', blackbird: 'કાળું પક્ષી', hawk: 'બાજ', lettuce: 'લેટસ', snail: 'ગોકળગાય', hedgehog: 'શેળો', seeds: 'બીજ', mouse: 'ઉંદર', owl: 'ઘુવડ', algae: 'દરિયાના નાના છોડ (પ્લવક)', krill: 'ક્રિલ', whale: 'વ્હેલ', seaweed: 'દરિયાઈ શેવાળ', fish: 'નાની માછલી', seal: 'સીલ', shark: 'શાર્ક', shrimp: 'ઝીંગા', octopus: 'ઑક્ટોપસ', snake: 'સાપ', shrub: 'રણનું ઝાડવું', grasshopper: 'તીતીઘોડો', lizard: 'ગરોળી', fox: 'શિયાળ', grass: 'ઘાસ', hare: 'સસલું', zebra: 'ઝીબ્રા', lion: 'સિંહ', acacia: 'બાવળનું ઝાડ', giraffe: 'જિરાફ', eagle: 'ગરુડ', round: 'આહાર શૃંખલા {a} / {b}', goal: 'ક્રમમાં ટેપ કરો: ઉત્પાદકથી શરૂ કરો, સૌથી ઉપરના ઉપભોક્તા પર પૂરું કરો.', chain: 'તમારી શૃંખલા: {c}', empty: 'તમારી શૃંખલા ખાલી છે.', undo: 'પાછું લો', check: 'તપાસો', yes: 'હા! {c}. {p} ઉત્પાદક છે: તે સૂર્યપ્રકાશથી પોતાનો ખોરાક જાતે બનાવે છે. {t} સૌથી ઉપરનો ઉપભોક્તા છે.', no: 'થોડું ચૂક્યા. શૃંખલા છે {c}. ઉત્પાદક સૂર્યપ્રકાશથી ખોરાક બનાવે છે, અને દરેક જીવને પછીનો જીવ ખાય છે.', arrows: 'તીર ઊર્જા વહેવાની દિશા બતાવે છે: ખોરાકથી તેને ખાનાર તરફ.', next: 'આગળની આહાર શૃંખલા', done: 'બધું પૂરું!' },
};

export default function FoodChain({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const raw = str(params.habitat, 'garden');
  const habitat: Habitat = raw === 'ocean' || raw === 'desert' || raw === 'savanna' ? raw : 'garden';
  const chains = CHAINS[habitat];
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<Name[]>([]);
  const [result, setResult] = useState<'yes' | 'no'>();
  const [first, setFirst] = useState(0);
  const chain = chains[round];
  const cards = useMemo(() => shuffled(chain, round * 13 + habitat.length), [chain, round, habitat]);
  const label = (n: Name) => `${EMOJI[n]} ${s(n)}`;
  const show = (xs: Name[]) => xs.map(label).join(' → ');
  const check = () => {
    const ok = isCorrectChain(picked, chain);
    setResult(ok ? 'yes' : 'no');
    if (ok) setFirst(first + 1);
  };
  const next = () => {
    if (round + 1 >= chains.length) return end({ score: first / chains.length, value: first });
    setRound(round + 1);
    setPicked([]);
    setResult(undefined);
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: chains.length })}</Txt>
      <Txt variant="h3">🌞 {s('goal')}</Txt>
      {!result ? (
        <Row wrap>
          {cards.map((n, i) => (
            <Button key={`${n}-${i}`} variant="ghost" testID={`fc-${n}`} label={label(n)} disabled={picked.includes(n)} onPress={() => setPicked([...picked, n])} />
          ))}
        </Row>
      ) : null}
      <Txt accessibilityLiveRegion="polite" testID="fc-chain" bold>
        {picked.length ? s('chain', { c: show(picked) }) : s('empty')}
      </Txt>
      {!result ? (
        <Row wrap>
          <Button small variant="ghost" label={s('undo')} disabled={!picked.length} onPress={() => setPicked(picked.slice(0, -1))} />
          <Button testID="fc-check" label={s('check')} disabled={picked.length !== chain.length} onPress={check} />
        </Row>
      ) : (
        <View style={{ gap: 6 }}>
          <Txt accessibilityLiveRegion="polite">{result === 'yes' ? s('yes', { c: show(chain), p: label(chain[0]), t: s(chain[chain.length - 1]) }) : s('no', { c: show(chain) })}</Txt>
          <Txt variant="small">➡️ {s('arrows')}</Txt>
          <Button testID="fc-next" label={round + 1 >= chains.length ? s('done') : s('next')} onPress={next} />
        </View>
      )}
    </View>
  );
}
