/** Robot path: write a program of arrow commands, run it, and debug it until the robot reaches the star. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { Button, Row, Txt } from '../ui/kit';
import { colors } from '../ui/theme';
import { num, type GameProps, type GameResult } from './types';
import { useGameText } from './text';

export type Cmd = 'F' | 'L' | 'R';
export type Bot = { x: number; y: number; d: number }; // d: 0 north (up), 1 east, 2 south, 3 west
export interface Puzzle {
  size: number;
  start: Bot;
  star: { x: number; y: number };
  walls: string[]; // "x,y"
}
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
const free = (p: Puzzle, x: number, y: number) => x >= 0 && y >= 0 && x < p.size && y < p.size && !p.walls.includes(`${x},${y}`);
export function step(p: Puzzle, b: Bot, c: Cmd): Bot | null {
  if (c === 'L') return { ...b, d: (b.d + 3) % 4 };
  if (c === 'R') return { ...b, d: (b.d + 1) % 4 };
  const x = b.x + DX[b.d];
  const y = b.y + DY[b.d];
  return free(p, x, y) ? { x, y, d: b.d } : null;
}
/** Every position the robot passes through; stops at the star or at a crash (the command number that crashed). */
export function simulateRobot(p: Puzzle, program: Cmd[]): { path: Bot[]; outcome: 'star' | 'crash' | 'short'; crashAt?: number } {
  const path = [p.start];
  for (let i = 0; i < program.length; i++) {
    const n = step(p, path[path.length - 1], program[i]);
    if (!n) return { path, outcome: 'crash', crashAt: i + 1 };
    path.push(n);
    if (n.x === p.star.x && n.y === p.star.y) return { path, outcome: 'star' };
  }
  return { path, outcome: 'short' };
}
/** Breadth-first search for the shortest program; -1 if the star cannot be reached. */
export function fewestCommands(p: Puzzle): number {
  const key = (b: Bot) => `${b.x},${b.y},${b.d}`;
  let frontier = [p.start];
  const seen = new Set([key(p.start)]);
  for (let depth = 0; frontier.length && depth < 100; depth++) {
    const nextF: Bot[] = [];
    for (const b of frontier) {
      if (b.x === p.star.x && b.y === p.star.y) return depth;
      for (const c of ['F', 'L', 'R'] as Cmd[]) {
        const n = step(p, b, c);
        if (n && !seen.has(key(n))) (seen.add(key(n)), nextF.push(n));
      }
    }
    frontier = nextF;
  }
  return -1;
}
export function makePuzzle(size: number, i: number): Puzzle {
  const n = Math.max(4, Math.min(6, size));
  const start = { x: 0, y: n - 1, d: 0 };
  const star = [{ x: n - 1, y: 0 }, { x: n - 1, y: n - 1 }, { x: Math.floor(n / 2), y: 0 }][i % 3];
  for (let seed = n * 31 + i * 7; seed < n * 31 + i * 7 + 60; seed++) {
    let r = seed;
    const walls: string[] = [];
    while (walls.length < n - 2 + i) {
      r = (r * 9301 + 49297) % 233280;
      const x = r % n;
      const y = Math.floor(r / n) % n;
      const k = `${x},${y}`;
      if (!walls.includes(k) && !(x === start.x && y === start.y) && !(x === star.x && y === star.y)) walls.push(k);
    }
    const p = { size: n, start, star, walls };
    if (fewestCommands(p) > 0) return p;
  }
  return { size: n, start, star, walls: [] };
}

const TEXT = {
  en: { round: 'Puzzle {a} of {b}', goal: 'Write a program to get the robot 🤖 to the star ⭐. Dark squares are walls.', F: 'Forward', L: 'Turn left', R: 'Turn right', program: 'Program: {p}', empty: '(empty)', undo: 'Remove last', clear: 'Clear', run: 'Run', running: 'Running command {n}...', star: 'The robot reached the star with {n} commands!', fewest: 'That is the fewest commands possible. Brilliant!', fewer: 'It can be done in {n} commands. Want to try a shorter program next time?', crash: 'Bump! At command {n} the robot would hit a wall or the edge. Debug: change that command and run again.', short: 'The program finished before the star. Add more commands and run again.', facing: 'The robot is on column {x}, row {y}, facing {d}.', d0: 'up', d1: 'right', d2: 'down', d3: 'left', next: 'Next puzzle', skip: 'Skip this puzzle', done: 'All done!', best: 'Your best so far: {n} puzzles in the fewest commands.' },
  hi: { round: 'पहेली {a} / {b}', goal: 'रोबोट 🤖 को तारे ⭐ तक पहुँचाने का प्रोग्राम लिखो। गहरे खाने दीवारें हैं।', F: 'आगे', L: 'बाएँ मुड़ो', R: 'दाएँ मुड़ो', program: 'प्रोग्राम: {p}', empty: '(ख़ाली)', undo: 'आख़िरी हटाओ', clear: 'सब मिटाओ', run: 'चलाओ', running: 'कमांड {n} चल रही है...', star: 'रोबोट {n} कमांड में तारे तक पहुँच गया!', fewest: 'इससे कम कमांड हो ही नहीं सकतीं। शानदार!', fewer: 'यह {n} कमांड में हो सकता है। अगली बार छोटा प्रोग्राम आज़माओगे?', crash: 'धप! कमांड {n} पर रोबोट दीवार या किनारे से टकराता। डीबग करो: वह कमांड बदलो और फिर चलाओ।', short: 'प्रोग्राम तारे से पहले ख़त्म हो गया। और कमांड जोड़ो और फिर चलाओ।', facing: 'रोबोट कॉलम {x}, पंक्ति {y} पर है, मुँह {d} की ओर।', d0: 'ऊपर', d1: 'दाएँ', d2: 'नीचे', d3: 'बाएँ', next: 'अगली पहेली', skip: 'यह पहेली छोड़ो', done: 'सब पूरा!', best: 'अब तक तुम्हारा सबसे अच्छा: {n} पहेलियाँ सबसे कम कमांड में।' },
  gu: { round: 'કોયડો {a} / {b}', goal: 'રોબોટ 🤖ને તારા ⭐ સુધી પહોંચાડવા પ્રોગ્રામ લખો. ઘેરાં ખાનાં દીવાલો છે.', F: 'આગળ', L: 'ડાબે વળો', R: 'જમણે વળો', program: 'પ્રોગ્રામ: {p}', empty: '(ખાલી)', undo: 'છેલ્લું કાઢો', clear: 'બધું ભૂંસો', run: 'ચલાવો', running: 'કમાન્ડ {n} ચાલે છે...', star: 'રોબોટ {n} કમાન્ડમાં તારા સુધી પહોંચ્યો!', fewest: 'આનાથી ઓછા કમાન્ડ શક્ય નથી. શાબાશ!', fewer: 'આ {n} કમાન્ડમાં થઈ શકે. આવતી વખતે ટૂંકો પ્રોગ્રામ અજમાવશો?', crash: 'ધડામ! કમાન્ડ {n} પર રોબોટ દીવાલ કે કિનારે અથડાત. ડીબગ કરો: તે કમાન્ડ બદલો અને ફરી ચલાવો.', short: 'પ્રોગ્રામ તારા પહેલાં પૂરો થઈ ગયો. વધુ કમાન્ડ ઉમેરો અને ફરી ચલાવો.', facing: 'રોબોટ સ્તંભ {x}, હાર {y} પર છે, મોં {d} તરફ.', d0: 'ઉપર', d1: 'જમણે', d2: 'નીચે', d3: 'ડાબે', next: 'આગળનો કોયડો', skip: 'આ કોયડો છોડો', done: 'બધું પૂરું!', best: 'અત્યાર સુધીનું તમારું શ્રેષ્ઠ: {n} કોયડા સૌથી ઓછા કમાન્ડમાં.' },
};
const ROUNDS = 3;
const ARROW: Record<Cmd, string> = { F: '⬆', L: '↰', R: '↱' };

export default function RobotPath({ params, best, onFinish }: GameProps) {
  const s = useGameText(TEXT);
  const ended = useRef(false);
  const end = (r: GameResult) => {
    if (ended.current) return;
    ended.current = true;
    onFinish(r);
  };
  const size = num(params.size, 5);
  const puzzles = useMemo(() => Array.from({ length: ROUNDS }, (_, i) => makePuzzle(size, i)), [size]);
  const [round, setRound] = useState(0);
  const [program, setProgram] = useState<Cmd[]>([]);
  const [shown, setShown] = useState(-1); // index into the run's path while animating
  const [run, setRun] = useState<ReturnType<typeof simulateRobot>>();
  const [msg, setMsg] = useState('');
  const [runs, setRuns] = useState(0);
  const [solved, setSolved] = useState(0);
  const [fewest, setFewest] = useState(0);
  const [won, setWon] = useState(false);
  const p = puzzles[round];
  const min = useMemo(() => fewestCommands(p), [p]);
  const animating = !!run && shown < run.path.length - 1;
  useEffect(() => {
    if (!run || shown >= run.path.length - 1) return;
    const id = setTimeout(() => setShown(shown + 1), 450);
    return () => clearTimeout(id);
  }, [run, shown]);
  useEffect(() => {
    if (!run || shown !== run.path.length - 1) return;
    if (run.outcome === 'star') {
      const n = program.length;
      setWon(true);
      setSolved(solved + 1);
      if (n <= min) setFewest(fewest + 1);
      setMsg(`${s('star', { n })} ${n <= min ? s('fewest') : s('fewer', { n: min })}`);
    } else setMsg(run.outcome === 'crash' ? s('crash', { n: run.crashAt ?? 0 }) : s('short'));
  }, [shown, run]);
  const go = () => {
    setRuns(runs + 1);
    setMsg('');
    setRun(simulateRobot(p, program));
    setShown(0);
  };
  const edit = (next: Cmd[]) => {
    setProgram(next);
    setRun(undefined);
    setShown(-1);
  };
  const next = () => {
    if (round + 1 >= ROUNDS) return end({ score: solved / ROUNDS, value: fewest });
    setRound(round + 1);
    edit([]);
    setRuns(0);
    setWon(false);
    setMsg('');
  };
  const bot = run && shown >= 0 ? run.path[shown] : p.start;
  const C = 240 / p.size;
  const cx = bot.x * C + C / 2;
  const cy = bot.y * C + C / 2;
  const tip = { x: cx + DX[bot.d] * C * 0.45, y: cy + DY[bot.d] * C * 0.45 };
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="small">{s('round', { a: round + 1, b: ROUNDS })}</Txt>
      <Txt variant="h3">{s('goal')}</Txt>
      {best !== undefined && round === 0 && !run ? <Txt variant="small">{s('best', { n: best })}</Txt> : null}
      <View style={{ alignItems: 'center' }}>
        <Svg width={240} height={240} viewBox="0 0 240 240" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: p.size * p.size }, (_, i) => {
            const x = i % p.size;
            const y = Math.floor(i / p.size);
            return <Rect key={i} x={x * C} y={y * C} width={C} height={C} fill={p.walls.includes(`${x},${y}`) ? colors.text : colors.surface} stroke={colors.border} strokeWidth={1} />;
          })}
          <SvgText x={p.star.x * C + C / 2} y={p.star.y * C + C / 2 + 9} fontSize={C * 0.55} textAnchor="middle">⭐</SvgText>
          <Polygon points={`${tip.x},${tip.y} ${cx - DY[bot.d] * C * 0.2},${cy + DX[bot.d] * C * 0.2} ${cx + DY[bot.d] * C * 0.2},${cy - DX[bot.d] * C * 0.2}`} fill={colors.primary} />
          <SvgText x={cx} y={cy + 8} fontSize={C * 0.45} textAnchor="middle">🤖</SvgText>
        </Svg>
      </View>
      <Txt variant="small" accessibilityLiveRegion="polite" testID="rp-bot">
        {animating ? s('running', { n: shown + 1 }) : s('facing', { x: bot.x + 1, y: bot.y + 1, d: s(`d${bot.d}` as 'd0') })}
      </Txt>
      <Txt bold testID="rp-program">{s('program', { p: program.length ? program.map((c) => ARROW[c]).join(' ') : s('empty') })}</Txt>
      {!won ? (
        <>
          <Row wrap>
            {(['F', 'L', 'R'] as Cmd[]).map((c) => (
              <Button key={c} small variant="ghost" icon={ARROW[c]} testID={`rp-${c}`} label={s(c)} disabled={animating || program.length >= 20} onPress={() => edit([...program, c])} />
            ))}
          </Row>
          <Row wrap>
            <Button small variant="ghost" label={s('undo')} disabled={animating || !program.length} onPress={() => edit(program.slice(0, -1))} />
            <Button small variant="ghost" label={s('clear')} disabled={animating || !program.length} onPress={() => edit([])} />
            <Button testID="rp-run" icon="▶" label={s('run')} disabled={animating || !program.length} onPress={go} />
          </Row>
          {runs >= 3 && !animating ? <Button small variant="ghost" testID="rp-skip" label={s('skip')} onPress={next} /> : null}
        </>
      ) : (
        <Button testID="rp-next" label={round + 1 >= ROUNDS ? s('done') : s('next')} onPress={next} />
      )}
      <Txt accessibilityLiveRegion="polite">{msg}</Txt>
    </View>
  );
}
