/** Word builder: tap the sounds in order to build the word in the picture, then hear it read aloud. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Row, Txt, say } from '../ui/kit';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export interface Word {
  word: string;
  emoji: string;
  sounds: string[];
}
export const WORDS: Record<1 | 2, Word[]> = {
  1: [
    { word: 'cat', emoji: '🐱', sounds: ['c', 'a', 't'] },
    { word: 'dog', emoji: '🐶', sounds: ['d', 'o', 'g'] },
    { word: 'sun', emoji: '☀️', sounds: ['s', 'u', 'n'] },
    { word: 'pig', emoji: '🐷', sounds: ['p', 'i', 'g'] },
    { word: 'bus', emoji: '🚌', sounds: ['b', 'u', 's'] },
    { word: 'hen', emoji: '🐔', sounds: ['h', 'e', 'n'] },
  ],
  2: [
    { word: 'ship', emoji: '🚢', sounds: ['sh', 'i', 'p'] },
    { word: 'fish', emoji: '🐟', sounds: ['f', 'i', 'sh'] },
    { word: 'chick', emoji: '🐥', sounds: ['ch', 'i', 'ck'] },
    { word: 'frog', emoji: '🐸', sounds: ['f', 'r', 'o', 'g'] },
    { word: 'stop', emoji: '🛑', sounds: ['s', 't', 'o', 'p'] },
    { word: 'crab', emoji: '🦀', sounds: ['c', 'r', 'a', 'b'] },
    { word: 'moon', emoji: '🌙', sounds: ['m', 'oo', 'n'] },
  ],
};
const EXTRA: Record<1 | 2, string[]> = { 1: ['m', 'e', 'r', 'b', 'o', 'l'], 2: ['th', 'ch', 'ee', 'e', 'l', 'sh', 'n'] };

export const isBuilt = (attempt: string[], sounds: string[]) => attempt.join('') === sounds.join('') && attempt.length === sounds.length;

/** The word's sounds plus up to 3 others, in a fixed mixed-up order. */
export function makeTiles(sounds: string[], extra: string[], seed: number): string[] {
  const pool = [...new Set([...sounds, ...extra.filter((e) => !sounds.includes(e)).slice(seed % 3, (seed % 3) + 3)])];
  let r = seed + 11;
  for (let i = pool.length - 1; i > 0; i--) {
    r = (r * 9301 + 49297) % 233280;
    const j = r % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

const TEXT = {
  en: { round: 'Word {a} of {b}', goal: 'Build the word for this picture. Tap the sounds in order.', so: 'So far: {w}', empty: 'Tap the first sound.', hear: 'Hear the word', undo: 'Undo', yes: 'Yes! {parts} makes "{w}". Well read!', no: 'Not quite: you built {got}. Listen: {parts} makes "{w}". Try again!', next: 'Next word', done: 'All done!', sound: 'Sound {s}' },
  hi: { round: 'शब्द {a} / {b}', goal: 'इस चित्र का शब्द बनाओ। आवाज़ें क्रम से टैप करो।', so: 'अब तक: {w}', empty: 'पहली आवाज़ टैप करो।', hear: 'शब्द सुनो', undo: 'वापस लो', yes: 'हाँ! {parts} से बना "{w}"। बहुत अच्छा पढ़ा!', no: 'थोड़ा चूक गए: तुमने {got} बनाया। सुनो: {parts} से बनता है "{w}"। फिर कोशिश करो!', next: 'अगला शब्द', done: 'सब पूरा!', sound: 'आवाज़ {s}' },
  gu: { round: 'શબ્દ {a} / {b}', goal: 'આ ચિત્રનો શબ્દ બનાવો. અવાજો ક્રમમાં ટેપ કરો.', so: 'અત્યાર સુધી: {w}', empty: 'પહેલો અવાજ ટેપ કરો.', hear: 'શબ્દ સાંભળો', undo: 'પાછું લો', yes: 'હા! {parts}થી બને "{w}". સરસ વાંચ્યું!', no: 'થોડું ચૂક્યા: તમે {got} બનાવ્યું. સાંભળો: {parts}થી બને "{w}". ફરી પ્રયત્ન કરો!', next: 'આગળનો શબ્દ', done: 'બધું પૂરું!', sound: 'અવાજ {s}' },
};
const ROUNDS = 5;

export default function WordBuilder({ params, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const level: 1 | 2 = num(params.level, 1) >= 2 ? 2 : 1;
  const words = WORDS[level].slice(0, ROUNDS);
  const [round, setRound] = useState(0);
  const [attempt, setAttempt] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const w = words[round];
  const tiles = useMemo(() => makeTiles(w.sounds, EXTRA[level], round * 7 + level), [w, level, round]);
  const parts = w.sounds.join('-');
  const tap = (t: string) => {
    const a = [...attempt, t];
    if (a.length < w.sounds.length) return setAttempt(a);
    setTries(tries + 1);
    if (isBuilt(a, w.sounds)) {
      setAttempt(a);
      setOk(true);
      if (tries === 0) setFirst(first + 1);
      setMsg(s('yes', { parts, w: w.word }));
      say(w.word, 'en');
    } else {
      setAttempt([]);
      setMsg(s('no', { got: a.join('-'), parts, w: w.word }));
    }
  };
  const next = () => {
    if (round + 1 >= words.length) return end({ score: first / words.length, value: first });
    setRound(round + 1);
    setAttempt([]);
    setOk(false);
    setTries(0);
    setMsg('');
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: words.length })}</Txt>
      <Txt variant="h3">{s('goal')}</Txt>
      <Txt variant="display" center>
        {w.emoji}
      </Txt>
      <Txt variant="h2" center accessibilityLiveRegion="polite" testID="wb-so-far">
        {attempt.length ? s('so', { w: attempt.join(' ') }) : s('empty')}
      </Txt>
      {!ok ? (
        <>
          <Row wrap style={{ justifyContent: 'center' }}>
            {tiles.map((t) => (
              <Button key={t} testID={`wb-tile-${t}`} label={t} accessibilityLabel={s('sound', { s: t })} onPress={() => tap(t)} style={{ minWidth: 64 }} />
            ))}
          </Row>
          <Row wrap style={{ justifyContent: 'center' }}>
            <Button small variant="ghost" icon="🔊" label={s('hear')} testID="wb-hear" onPress={() => say(w.word, 'en')} />
            <Button small variant="ghost" label={s('undo')} disabled={!attempt.length} onPress={() => setAttempt(attempt.slice(0, -1))} />
          </Row>
        </>
      ) : (
        <Row wrap style={{ justifyContent: 'center' }}>
          <Button small variant="ghost" icon="🔊" label={s('hear')} onPress={() => say(w.word, 'en')} />
          <Button testID="wb-next" label={round + 1 >= words.length ? s('done') : s('next')} onPress={next} />
        </Row>
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
