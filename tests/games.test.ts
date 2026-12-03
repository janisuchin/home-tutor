import { describe, expect, it, vi } from 'vitest';

// The game files are React Native components; only their pure logic is tested here, so the UI modules are stubbed.
vi.mock('react-native', () => ({ View: 'View', Pressable: 'Pressable', Text: 'Text' }));
vi.mock('react-native-svg', () => ({ default: 'Svg', Circle: 'Circle', Ellipse: 'Ellipse', Line: 'Line', Path: 'Path', Polygon: 'Polygon', Rect: 'Rect', Text: 'SvgText' }));
vi.mock('../src/ui/kit', () => ({ Button: 'Button', Row: 'Row', Txt: 'Txt', Choice: 'Choice', Card: 'Card', ProgressBar: 'ProgressBar', Pill: 'Pill', say: () => undefined }));
vi.mock('../src/ui/theme', () => ({ colors: {} }));
vi.mock('../src/games/text', () => ({ useGameText: () => (k: string) => k }));

import { GAME_IDS } from '../src/core/content-types';
import { GAMES } from '../src/games/registry';
import { answerOptions, makeEquation, solveEquation, equationText } from '../src/games/BalanceScale';
import { CHALLENGES, checkCircuit } from '../src/games/CircuitBuilder';
import { questionTemps, stateAt, TEMPS } from '../src/games/StatesSlider';
import { ROUNDS as SHADOW_ROUNDS, effectOf, shadowOnWall } from '../src/games/LightShadows';
import { CHAINS, isCorrectChain, shuffled } from '../src/games/FoodChain';
import { DATA, LINES, lineText, lineThrough, onLine } from '../src/games/GraphPlotter';
import { blocksValue, expandedForm, makeTargets } from '../src/games/PlaceValue';
import { formatTime, handAngles, makeTimes, readOptions } from '../src/games/Clock';
import { currencySymbol, denominations, makeChange, makeRounds, sumCoins } from '../src/games/ShopChange';
import { SORTS, SHAPES, groupOf, shapeSides } from '../src/games/ShapeSorter';
import { countOf, likelihoodWord, mostLikely, spinMany, spinnerLayout } from '../src/games/Spinner';
import { WORDS, isBuilt, makeTiles } from '../src/games/WordBuilder';
import { isInOrder, mixUp, moveItem, roundCards, timelineSets, yearsAgo } from '../src/games/TimelineSort';
import { describeMoves, followDirections, gridRef, move, parseRef } from '../src/games/CompassMap';
import { growDay, isHealthy, type Plant } from '../src/games/PlantGrow';
import { FIX, isCap, sentenceProblems, toggleCap } from '../src/games/SentenceFix';
import { fewestCommands, makePuzzle, simulateRobot, type Cmd } from '../src/games/RobotPath';

describe('game registry', () => {
  it('has a loader for every game id', () => {
    for (const id of GAME_IDS) expect(typeof GAMES[id], id).toBe('function');
    expect(Object.keys(GAMES).sort()).toEqual([...GAME_IDS].sort());
  });
});

describe('balance scale', () => {
  it('makes whole-number puzzles and solves them', () => {
    for (const twoStep of [false, true])
      for (let i = 0; i < 4; i++) {
        const e = makeEquation(i, 10, twoStep);
        expect(solveEquation(e.k, e.a, e.b)).toBe(e.x);
        expect(e.x).toBeGreaterThanOrEqual(1);
        expect(answerOptions(e.k, e.a, e.b)).toContain(e.x);
        expect(new Set(answerOptions(e.k, e.a, e.b)).size).toBe(3);
      }
    expect(equationText(2, 3, 11)).toBe('2x + 3 = 11');
    expect(equationText(1, 0, 4)).toBe('x = 4');
  });
});

describe('circuit builder', () => {
  it('lights only a closed loop of conductors with a cell', () => {
    expect(checkCircuit({ cell: true, closed: true, gap: 'spoon' })).toEqual({ lit: true, reason: 'lit' });
    expect(checkCircuit({ cell: false, closed: true, gap: 'wire' }).reason).toBe('noCell');
    expect(checkCircuit({ cell: true, closed: false, gap: 'wire' }).reason).toBe('open');
    expect(checkCircuit({ cell: true, closed: true, gap: 'empty' }).reason).toBe('empty');
    expect(checkCircuit({ cell: true, closed: true, gap: 'rubber' }).reason).toBe('insulator');
  });
  it('never starts a challenge already solved', () => {
    for (const c of CHALLENGES) expect(c.goal(c.start)).toBe(false);
  });
});

describe('states slider', () => {
  it('names the state from melting and boiling points', () => {
    expect(stateAt('water', -10)).toBe('solid');
    expect(stateAt('water', 50)).toBe('liquid');
    expect(stateAt('water', 100)).toBe('gas');
    expect(stateAt('chocolate', 20)).toBe('solid');
    expect(stateAt('chocolate', 40)).toBe('liquid');
    expect(stateAt('wax', 120)).toBe('liquid');
  });
  it('asks questions inside the slider range', () => {
    for (const sub of ['water', 'chocolate', 'wax'] as const) for (const t of questionTemps(sub)) expect(t >= TEMPS[0] && t <= TEMPS[TEMPS.length - 1]).toBe(true);
  });
});

describe('light and shadows', () => {
  it('grows the shadow as the torch comes closer and moves it the other way', () => {
    expect(shadowOnWall(160, 125).width).toBeGreaterThan(shadowOnWall(160, 200).width);
    expect(effectOf({ d: 3, o: 0 }, 'closer')).toBe('bigger');
    expect(effectOf({ d: 1, o: 0 }, 'further')).toBe('smaller');
    expect(effectOf({ d: 2, o: 0 }, 'left')).toBe('movesRight');
    expect(effectOf({ d: 2, o: -1 }, 'right')).toBe('movesLeft');
    expect(SHADOW_ROUNDS).toHaveLength(4);
  });
});

describe('food chain', () => {
  it('checks order and never deals the cards in order', () => {
    expect(isCorrectChain(['grass', 'zebra', 'lion'], CHAINS.savanna[0])).toBe(true);
    expect(isCorrectChain(['zebra', 'grass', 'lion'], CHAINS.savanna[0])).toBe(false);
    for (const h of Object.values(CHAINS))
      for (const [i, c] of h.entries()) {
        expect(c.length).toBeGreaterThanOrEqual(3);
        const sh = shuffled(c, i * 13 + 5);
        expect([...sh].sort()).toEqual([...c].sort());
        expect(isCorrectChain(sh, c)).toBe(false);
      }
  });
});

describe('graph plotter', () => {
  it('finds the line through two points', () => {
    expect(lineThrough([1, 3], [3, 7])).toEqual({ m: 2, c: 1 });
    for (const l of LINES) expect(onLine(l.m, l.c, [3, 3 * l.m + l.c])).toBe(true);
    expect(lineText(-1, 8)).toBe('y = -x + 8');
    expect(lineText(3, 0)).toBe('y = 3x');
    expect(DATA.every(([x, y]) => x <= 6 && y <= 12)).toBe(true);
  });
});

describe('place value', () => {
  it('adds blocks and writes expanded form', () => {
    expect(blocksValue([3, 4, 2, 5])).toBe(3425);
    expect(blocksValue([0, 0, 12, 3])).toBe(123);
    expect(expandedForm(3405)).toBe('3000 + 400 + 5');
    expect(expandedForm(0)).toBe('0');
    const t = makeTargets(3, 4);
    expect(new Set(t).size).toBe(4);
    expect(t.every((n) => n >= 100 && n <= 999)).toBe(true);
  });
});

describe('clock', () => {
  it('places the hands', () => {
    expect(handAngles(3, 0)).toEqual({ hour: 90, minute: 0 });
    expect(handAngles(6, 30)).toEqual({ hour: 195, minute: 180 });
    expect(formatTime(9, 5)).toBe('9:05');
    for (const [h, m] of makeTimes(15, 4)) {
      expect(m % 15).toBe(0);
      expect(h >= 1 && h <= 12).toBe(true);
      expect(readOptions(h, m, 15)).toContain(formatTime(h, m));
    }
  });
});

describe('shop change', () => {
  it('uses the local currency symbol', () => {
    expect(currencySymbol('IN')).toBe('₹');
    expect(currencySymbol('GB')).toBe('£');
    expect(currencySymbol('DE')).toBe('€');
    expect(currencySymbol(undefined)).toBe('$');
  });
  it('gives change with the fewest coins and keeps totals under the note', () => {
    expect(makeChange(8, denominations(20))).toEqual([5, 2, 1]);
    expect(sumCoins(makeChange(37, denominations(50)))).toBe(37);
    for (const note of [10, 20, 100]) for (const r of makeRounds(note, 3)) expect(r.total).toBeLessThan(note);
  });
});

describe('shape sorter', () => {
  it('counts sides and sorts into groups', () => {
    expect(shapeSides('hexagon')).toBe(6);
    expect(groupOf('sides', 'triangle')).toBe(0);
    expect(groupOf('corners', 'circle')).toBe(0);
    expect(groupOf('corners', 'pentagon')).toBe(1);
    expect(groupOf('dims', 'cube')).toBe(1);
    for (const s of SORTS) expect(new Set(s.shapes.map((x) => groupOf(s.rule, x))).size).toBe(2);
    expect(SHAPES.sphere.dim).toBe(3);
  });
});

describe('spinner', () => {
  it('uses the language of chance', () => {
    expect(likelihoodWord(0, 6)).toBe('impossible');
    expect(likelihoodWord(1, 6)).toBe('unlikely');
    expect(likelihoodWord(3, 6)).toBe('even');
    expect(likelihoodWord(5, 6)).toBe('likely');
    expect(likelihoodWord(6, 6)).toBe('certain');
  });
  it('builds the spinner and spins repeatably', () => {
    const l = spinnerLayout(6);
    expect(l).toHaveLength(6);
    expect(mostLikely(l)).toBe('red');
    expect(countOf(l, 'green')).toBe(0);
    const a = spinMany(l, 100, 42);
    expect(a).toEqual(spinMany(l, 100, 42));
    expect(Object.values(a.tally).reduce((x, y) => x + y, 0)).toBe(100);
    expect(a.tally.green).toBe(0);
  });
});

describe('word builder', () => {
  it('builds words from sounds and offers every needed tile', () => {
    expect(isBuilt(['sh', 'i', 'p'], ['sh', 'i', 'p'])).toBe(true);
    expect(isBuilt(['s', 'h', 'i', 'p'], ['sh', 'i', 'p'])).toBe(false);
    for (const level of [1, 2] as const)
      for (const [i, w] of WORDS[level].entries()) {
        expect(w.sounds.join('')).toBe(w.word);
        const tiles = makeTiles(w.sounds, ['m', 'e', 'th', 'ee'], i);
        for (const snd of w.sounds) expect(tiles).toContain(snd);
      }
  });
});

describe('timeline sort', () => {
  it('has well-formed sets in time order', () => {
    for (const set of Object.values(timelineSets)) {
      expect(set.length >= 5 && set.length <= 7).toBe(true);
      expect(isInOrder(set)).toBe(true);
      for (let r = 0; r < 3; r++) {
        const cards = roundCards(set, r);
        expect(cards.length >= 4 && cards.length <= 6).toBe(true);
        expect(isInOrder(mixUp(cards, r + set.length))).toBe(false);
      }
    }
    expect(timelineSets.IN.find((c) => c.key === 'indep')?.at).toBe(1947);
    expect(timelineSets.AE.find((c) => c.key === 'uae')?.at).toBe(1971);
  });
  it('moves cards and rounds years ago', () => {
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(yearsAgo(-2500)).toBe(4500);
  });
});

describe('compass map', () => {
  it('follows directions with grid references', () => {
    expect(gridRef({ x: 1, y: 2 })).toBe('B3');
    expect(parseRef('C4')).toEqual({ x: 2, y: 3 });
    expect(gridRef(followDirections(parseRef('A1'), [['E', 2], ['N', 3]]))).toBe('C4');
    expect(gridRef(followDirections(parseRef('E5'), [['W', 3], ['S', 2]]))).toBe('B3');
    expect(move({ x: 0, y: 0 }, 'W')).toEqual({ x: 0, y: 0 });
    expect(describeMoves(['E', 'E', 'S', 'S', 'S'])).toEqual([['E', 2], ['S', 3]]);
  });
});

describe('plant grow', () => {
  it('grows well with just-right care and shows problems otherwise', () => {
    let p: Plant = { height: 0, health: 3 };
    for (let d = 0; d < 5; d++) p = growDay(p, { water: 1, light: 1, warmth: 1 }).plant;
    expect(isHealthy(p)).toBe(true);
    expect(growDay({ height: 0, health: 3 }, { water: 1, light: 0, warmth: 1 }).notes).toEqual(['sprout']);
    expect(growDay({ height: 0, health: 3 }, { water: 0, light: 1, warmth: 1 }).plant.height).toBe(0);
    const bad = growDay({ height: 3, health: 3 }, { water: 2, light: 0, warmth: 1 });
    expect(bad.notes).toEqual(['soggy', 'dark']);
    expect(bad.plant.health).toBe(1);
  });
});

describe('sentence fix', () => {
  it('finds missing capitals and end marks', () => {
    expect(toggleCap('monday')).toBe('Monday');
    expect(toggleCap('I')).toBe('i');
    expect(isCap('Sam')).toBe(true);
    const t = FIX[1];
    expect(sentenceProblems(['where', 'is', 'sam'], '.', t)).toEqual(['start', 'names', 'mark']);
    expect(sentenceProblems(['Where', 'Is', 'Sam'], '?', t)).toEqual(['extra']);
    expect(sentenceProblems(t.words, t.mark, t)).toEqual([]);
  });
});

describe('robot path', () => {
  it('simulates programs and finds the fewest commands', () => {
    const open = { size: 4, start: { x: 0, y: 3, d: 0 }, star: { x: 3, y: 0 }, walls: [] };
    expect(fewestCommands(open)).toBe(7); // F F F R F F F
    const prog: Cmd[] = ['F', 'F', 'F', 'R', 'F', 'F', 'F'];
    expect(simulateRobot(open, prog).outcome).toBe('star');
    expect(simulateRobot(open, ['F', 'F', 'F', 'F'])).toMatchObject({ outcome: 'crash', crashAt: 4 });
    expect(simulateRobot({ ...open, walls: ['0,2'] }, ['F']).outcome).toBe('crash');
    expect(simulateRobot(open, ['F']).outcome).toBe('short');
  });
  it('makes solvable puzzles for every size', () => {
    for (const size of [4, 5, 6])
      for (let i = 0; i < 3; i++) {
        const p = makePuzzle(size, i);
        expect(p.size).toBe(size);
        expect(fewestCommands(p)).toBeGreaterThan(0);
        expect(p.walls.length).toBeGreaterThan(0);
      }
  });
});
