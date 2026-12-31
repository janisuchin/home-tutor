/** Sentence fix: tap words to give them capital letters, add a full stop or question mark, then choose joining words. */
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Row, Txt } from '../ui/kit';
import type { GameProps, GameResult } from './types';
import { useGameText } from './text';

export const FIX: { words: string[]; mark: '.' | '?' }[] = [
  { words: ['My', 'dog', 'likes', 'the', 'park'], mark: '.' },
  { words: ['Where', 'is', 'Sam'], mark: '?' },
  { words: ['On', 'Monday', 'I', 'went', 'to', 'the', 'shop'], mark: '.' },
  { words: ['Can', 'you', 'help', 'me'], mark: '?' },
];
export const JOIN: { a: string; b: string; word: Joiner }[] = [
  { a: 'I wanted to play outside', b: 'it was raining', word: 'but' },
  { a: 'I was hungry', b: 'I ate an apple', word: 'so' },
];
export type Joiner = 'and' | 'but' | 'because' | 'so';
const JOINERS: Joiner[] = ['and', 'but', 'because', 'so'];

export const toggleCap = (w: string) => (w[0] === w[0].toUpperCase() ? w[0].toLowerCase() + w.slice(1) : w[0].toUpperCase() + w.slice(1));
export const isCap = (w: string) => w[0] !== w[0].toLowerCase();
export type Problem = 'start' | 'names' | 'extra' | 'mark';
/** What still needs fixing, in the order a teacher would mention it. Empty means the sentence is right. */
export function sentenceProblems(words: string[], mark: string, target: { words: string[]; mark: string }): Problem[] {
  const out: Problem[] = [];
  if (!isCap(words[0])) out.push('start');
  if (target.words.some((w, i) => i > 0 && isCap(w) && !isCap(words[i]))) out.push('names');
  if (words.some((w, i) => isCap(w) && !isCap(target.words[i]))) out.push('extra');
  if (mark !== target.mark) out.push('mark');
  return out;
}

const TEXT = {
  en: { round: 'Sentence {a} of {b}', fix: 'Tap words that need a capital letter, then choose the end mark.', word: '{w}: tap to change capital letter', stop: 'Full stop .', q: 'Question mark ?', check: 'Check', yes: 'Yes! "{s}" {why}', start: 'A sentence starts with a capital letter.', names: 'Names of people, days and places, and the word I, always have a capital letter.', extra: 'One word has a capital it does not need.', mark: 'Is it telling something (full stop) or asking something (question mark)?', asks: 'It asks something, so it ends with a question mark.', tells: 'It tells something, so it ends with a full stop.', try: 'Nearly there! {hint}', join: 'Which joining word fits best?', jyes: 'Yes! "{s}." {why}', jno: 'Good try. "{s}." {why}', and: '"and" adds another idea.', but: '"but" shows something different or surprising happened.', because: '"because" gives a reason.', so: '"so" tells what happened as a result.', next: 'Next', done: 'All done!' },
  hi: { round: 'वाक्य {a} / {b}', fix: 'जिन शब्दों को बड़े अक्षर (capital) की ज़रूरत है उन पर टैप करो, फिर अंत का चिह्न चुनो।', word: '{w}: बड़ा अक्षर बदलने के लिए टैप करो', stop: 'पूर्ण विराम .', q: 'प्रश्नवाचक चिह्न ?', check: 'जाँचो', yes: 'हाँ! "{s}" {why}', start: 'वाक्य बड़े अक्षर से शुरू होता है।', names: 'लोगों, दिनों और जगहों के नाम, और शब्द I, हमेशा बड़े अक्षर से लिखे जाते हैं।', extra: 'एक शब्द में बड़ा अक्षर है जिसकी ज़रूरत नहीं।', mark: 'यह कुछ बता रहा है (पूर्ण विराम) या पूछ रहा है (प्रश्नवाचक चिह्न)?', asks: 'यह कुछ पूछ रहा है, इसलिए अंत में प्रश्नवाचक चिह्न है।', tells: 'यह कुछ बता रहा है, इसलिए अंत में पूर्ण विराम है।', try: 'लगभग हो गया! {hint}', join: 'कौन सा जोड़ने वाला शब्द सबसे सही है?', jyes: 'हाँ! "{s}." {why}', jno: 'अच्छी कोशिश। "{s}." {why}', and: '"and" एक और बात जोड़ता है।', but: '"but" दिखाता है कि कुछ अलग या हैरान करने वाला हुआ।', because: '"because" कारण बताता है।', so: '"so" बताता है कि नतीजे में क्या हुआ।', next: 'आगे', done: 'सब पूरा!' },
  gu: { round: 'વાક્ય {a} / {b}', fix: 'જે શબ્દોને મોટા અક્ષર (capital)ની જરૂર છે તેના પર ટેપ કરો, પછી અંતનું ચિહ્ન પસંદ કરો.', word: '{w}: મોટો અક્ષર બદલવા ટેપ કરો', stop: 'પૂર્ણવિરામ .', q: 'પ્રશ્નાર્થ ચિહ્ન ?', check: 'તપાસો', yes: 'હા! "{s}" {why}', start: 'વાક્ય મોટા અક્ષરથી શરૂ થાય છે.', names: 'લોકો, દિવસો અને જગ્યાઓનાં નામ, અને શબ્દ I, હંમેશાં મોટા અક્ષરથી લખાય છે.', extra: 'એક શબ્દમાં મોટો અક્ષર છે જેની જરૂર નથી.', mark: 'તે કંઈક કહે છે (પૂર્ણવિરામ) કે પૂછે છે (પ્રશ્નાર્થ ચિહ્ન)?', asks: 'તે કંઈક પૂછે છે, તેથી અંતે પ્રશ્નાર્થ ચિહ્ન આવે.', tells: 'તે કંઈક કહે છે, તેથી અંતે પૂર્ણવિરામ આવે.', try: 'લગભગ થઈ ગયું! {hint}', join: 'કયો જોડતો શબ્દ સૌથી બંધબેસે છે?', jyes: 'હા! "{s}." {why}', jno: 'સરસ પ્રયત્ન. "{s}." {why}', and: '"and" બીજો વિચાર ઉમેરે છે.', but: '"but" બતાવે છે કે કંઈક જુદું કે અણધાર્યું થયું.', because: '"because" કારણ આપે છે.', so: '"so" કહે છે કે પરિણામે શું થયું.', next: 'આગળ', done: 'બધું પૂરું!' },
};
const ROUNDS = FIX.length + JOIN.length;
const lower = (ws: string[]) => ws.map((w) => w.toLowerCase());

export default function SentenceFix({ onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const [round, setRound] = useState(0);
  const [words, setWords] = useState(lower(FIX[0].words));
  const [mark, setMark] = useState('');
  const [ok, setOk] = useState(false);
  const [tries, setTries] = useState(0);
  const [first, setFirst] = useState(0);
  const [msg, setMsg] = useState('');
  const fixing = round < FIX.length;
  const win = (good: boolean, text: string) => {
    setTries(tries + 1);
    if (good) {
      setOk(true);
      if (tries === 0) setFirst(first + 1);
    }
    setMsg(text);
  };
  const check = () => {
    const t = FIX[round];
    const probs = sentenceProblems(words, mark, t);
    if (!probs.length) win(true, s('yes', { s: `${t.words.join(' ')}${t.mark}`, why: [s('start'), t.words.some((w, i) => i > 0 && isCap(w)) ? s('names') : '', t.mark === '?' ? s('asks') : s('tells')].filter(Boolean).join(' ') }));
    else win(false, s('try', { hint: s(probs[0]) }));
  };
  const join = (j: Joiner) => {
    const t = JOIN[round - FIX.length];
    const sentence = `${t.a} ${t.word} ${t.b}`;
    setTries(tries + 1);
    setOk(true);
    if (j === t.word && tries === 0) setFirst(first + 1);
    setMsg(j === t.word ? s('jyes', { s: sentence, why: s(t.word) }) : s('jno', { s: sentence, why: `${s(t.word)} ${s(j)}` }));
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    const nr = round + 1;
    setRound(nr);
    if (nr < FIX.length) setWords(lower(FIX[nr].words));
    setMark('');
    setOk(false);
    setTries(0);
    setMsg('');
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      {fixing ? (
        <>
          <Txt variant="h3">✏️ {s('fix')}</Txt>
          <Txt variant="h2" accessibilityLiveRegion="polite" testID="sf-sentence">
            {words.join(' ')}
            {mark}
          </Txt>
          {!ok ? (
            <>
              <Row wrap>
                {words.map((w, i) => (
                  <Button key={i} small variant={isCap(w) ? 'secondary' : 'ghost'} testID={`sf-word-${i}`} label={w} accessibilityLabel={s('word', { w })} onPress={() => setWords(words.map((x, j) => (j === i ? toggleCap(x) : x)))} />
                ))}
              </Row>
              <Row wrap>
                <Button small variant={mark === '.' ? 'secondary' : 'ghost'} testID="sf-stop" label={s('stop')} onPress={() => setMark('.')} />
                <Button small variant={mark === '?' ? 'secondary' : 'ghost'} testID="sf-q" label={s('q')} onPress={() => setMark('?')} />
              </Row>
              <Button testID="sf-check" label={s('check')} onPress={check} />
            </>
          ) : null}
        </>
      ) : (
        <>
          <Txt variant="h3">🔗 {s('join')}</Txt>
          <Txt variant="h2">
            {JOIN[round - FIX.length].a} ___ {JOIN[round - FIX.length].b}.
          </Txt>
          {!ok ? (
            <Row wrap>
              {JOINERS.map((j) => (
                <Button key={j} testID={`sf-join-${j}`} label={j} onPress={() => join(j)} />
              ))}
            </Row>
          ) : null}
        </>
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
      {ok ? <Button testID="sf-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} /> : null}
    </View>
  );
}
