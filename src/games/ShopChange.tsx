/** Little shop: add up two prices, pay with a note, and give the change with coins and notes. */
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Row, Txt } from '../ui/kit';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

const EURO = ['AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK', 'EU'];
const SYMBOLS: Record<string, string> = { IN: '₹', AE: 'AED ', GB: '£', US: '$', PK: 'Rs ', PH: '₱', NG: '₦', KE: 'KSh ', ZA: 'R', BR: 'R$ ' };
export function currencySymbol(country?: string): string {
  const c = (country ?? '').toUpperCase();
  return SYMBOLS[c] ?? (EURO.includes(c) ? '€' : '$');
}
export const money = (sym: string, n: number) => `${sym}${n}`;

/** Coins and notes up to the note paid with (whole units, so it works in every currency here). */
export const denominations = (note: number) => [1, 2, 5, 10, 20, 50, 100, 200, 500].filter((d) => d < note);
/** Fewest coins and notes for an amount (greedy works for 1-2-5 money). */
export function makeChange(amount: number, denoms: number[]): number[] {
  const out: number[] = [];
  let left = amount;
  for (const d of [...denoms].sort((a, b) => b - a)) {
    while (left >= d) {
      out.push(d);
      left -= d;
    }
  }
  return out;
}
export const sumCoins = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

type Item = 'apple' | 'pencil' | 'notebook' | 'ball' | 'banana' | 'juice' | 'toycar' | 'eraser';
const ICON: Record<Item, string> = { apple: '🍎', pencil: '✏️', notebook: '📒', ball: '⚽', banana: '🍌', juice: '🧃', toycar: '🚗', eraser: '🩹' };
const ITEMS = Object.keys(ICON) as Item[];
/** Two items per round with a total below the note. */
export function makeRounds(note: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const unit = Math.max(1, Math.floor(note / 10));
    const p1 = unit * (1 + ((i * 3 + 1) % 4));
    const p2 = unit * (1 + ((i * 5 + 2) % 3));
    return { items: [ITEMS[(i * 2) % ITEMS.length], ITEMS[(i * 2 + 3) % ITEMS.length]], prices: [p1, p2], total: p1 + p2 };
  });
}

const TEXT = {
  en: { apple: 'apple', pencil: 'pencil', notebook: 'notebook', ball: 'ball', banana: 'banana', juice: 'juice', toycar: 'toy car', eraser: 'eraser', round: 'Customer {a} of {b}', buy: 'A customer buys:', totalQ: 'What is the total?', tyes: 'Yes! {a} + {b} = {t}.', tno: 'Not quite: {a} + {b} = {t}. Add the bigger numbers first, then the small ones.', pays: 'They pay with a {n} note. Give the change by tapping coins and notes.', given: 'Change given: {g}', none: 'nothing yet', undo: 'Undo', give: 'Give change', cyes: 'Yes! {n} - {t} = {c}. Counting on from {t} up to {n} works too.', cno: 'Not quite: you gave {g}, but the change is {n} - {t} = {c}. Try counting on from {t} up to {n}.', next: 'Next customer', done: 'All done!' },
  hi: { apple: 'सेब', pencil: 'पेंसिल', notebook: 'कॉपी', ball: 'गेंद', banana: 'केला', juice: 'जूस', toycar: 'खिलौना कार', eraser: 'रबड़', round: 'ग्राहक {a} / {b}', buy: 'एक ग्राहक ख़रीदता है:', totalQ: 'कुल कितना हुआ?', tyes: 'हाँ! {a} + {b} = {t}।', tno: 'थोड़ा चूक गए: {a} + {b} = {t}। पहले बड़ी संख्याएँ जोड़ो, फिर छोटी।', pays: 'वे {n} का नोट देते हैं। सिक्के और नोट टैप करके बाक़ी पैसे लौटाओ।', given: 'लौटाए: {g}', none: 'अभी कुछ नहीं', undo: 'वापस लो', give: 'बाक़ी पैसे दो', cyes: 'हाँ! {n} - {t} = {c}। {t} से {n} तक आगे गिनना भी काम करता है।', cno: 'थोड़ा चूक गए: तुमने {g} दिए, पर बाक़ी {n} - {t} = {c} है। {t} से {n} तक आगे गिनकर देखो।', next: 'अगला ग्राहक', done: 'सब पूरा!' },
  gu: { apple: 'સફરજન', pencil: 'પેન્સિલ', notebook: 'નોટબુક', ball: 'દડો', banana: 'કેળું', juice: 'જ્યૂસ', toycar: 'રમકડાની કાર', eraser: 'રબર', round: 'ગ્રાહક {a} / {b}', buy: 'એક ગ્રાહક ખરીદે છે:', totalQ: 'કુલ કેટલું થયું?', tyes: 'હા! {a} + {b} = {t}.', tno: 'થોડું ચૂક્યા: {a} + {b} = {t}. પહેલાં મોટી સંખ્યાઓ ઉમેરો, પછી નાની.', pays: 'તેઓ {n}ની નોટ આપે છે. સિક્કા અને નોટ ટેપ કરીને બાકીના પૈસા પાછા આપો.', given: 'પાછા આપ્યા: {g}', none: 'હજી કંઈ નહીં', undo: 'પાછું લો', give: 'બાકીના પૈસા આપો', cyes: 'હા! {n} - {t} = {c}. {t}થી {n} સુધી આગળ ગણવાથી પણ મળે.', cno: 'થોડું ચૂક્યા: તમે {g} આપ્યા, પણ બાકી {n} - {t} = {c} છે. {t}થી {n} સુધી આગળ ગણી જુઓ.', next: 'આગળનો ગ્રાહક', done: 'બધું પૂરું!' },
};
const ROUNDS = 3;

export default function ShopChange({ params, country, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const note = [10, 20, 50, 100, 200, 500].includes(num(params.max, 20)) ? num(params.max, 20) : 20;
  const sym = currencySymbol(country);
  const rounds = useMemo(() => makeRounds(note, ROUNDS), [note]);
  const denoms = denominations(note);
  const [round, setRound] = useState(0);
  const [step, setStep] = useState<'total' | 'change' | 'done'>('total');
  const [given, setGiven] = useState<number[]>([]);
  const [msg, setMsg] = useState('');
  const [slips, setSlips] = useState(0);
  const [first, setFirst] = useState(0);
  const r = rounds[round];
  const change = note - r.total;
  const m = (n: number) => money(sym, n);
  const totalOptions = [...new Set([r.total, r.total + Math.max(1, Math.floor(note / 10)), Math.max(1, r.total - 1)])].sort((a, b) => a - b);
  const pickTotal = (v: number) => {
    const vars = { a: m(r.prices[0]), b: m(r.prices[1]), t: m(r.total) };
    if (v === r.total) {
      setStep('change');
      setMsg(s('tyes', vars));
    } else {
      setSlips(slips + 1);
      setMsg(s('tno', vars));
    }
  };
  const giveChange = () => {
    const g = sumCoins(given);
    const vars = { n: m(note), t: m(r.total), c: `${m(change)} (${makeChange(change, denoms).map(m).join(' + ')})`, g: m(g) };
    if (g === change) {
      setStep('done');
      if (slips === 0) setFirst(first + 1);
      setMsg(s('cyes', vars));
    } else {
      setSlips(slips + 1);
      setGiven([]);
      setMsg(s('cno', vars));
    }
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: first / ROUNDS, value: first });
    setRound(round + 1);
    setStep('total');
    setGiven([]);
    setSlips(0);
    setMsg('');
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h3">🏪 {s('buy')}</Txt>
      {r.items.map((it, i) => (
        <Txt key={it}>
          {ICON[it]} {s(it)}: {m(r.prices[i])}
        </Txt>
      ))}
      {step === 'total' ? (
        <View style={{ gap: 6 }}>
          <Txt bold>{s('totalQ')}</Txt>
          <Row wrap>
            {totalOptions.map((v) => (
              <Button key={v} testID={`sc-total-${v}`} label={m(v)} onPress={() => pickTotal(v)} />
            ))}
          </Row>
        </View>
      ) : null}
      {step === 'change' ? (
        <View style={{ gap: 6 }}>
          <Txt bold>💵 {s('pays', { n: m(note) })}</Txt>
          <Row wrap>
            {denoms.map((d) => (
              <Button key={d} small variant="ghost" testID={`sc-coin-${d}`} label={m(d)} onPress={() => setGiven([...given, d])} />
            ))}
          </Row>
          <Txt accessibilityLiveRegion="polite" testID="sc-given">
            {s('given', { g: given.length ? `${given.map(m).join(' + ')} = ${m(sumCoins(given))}` : s('none') })}
          </Txt>
          <Row wrap>
            <Button small variant="ghost" label={s('undo')} disabled={!given.length} onPress={() => setGiven(given.slice(0, -1))} />
            <Button testID="sc-give" label={s('give')} disabled={!given.length} onPress={giveChange} />
          </Row>
        </View>
      ) : null}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
      {step === 'done' ? <Button testID="sc-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} /> : null}
    </View>
  );
}
