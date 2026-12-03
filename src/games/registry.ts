/**
 * Game registry: every game id maps to a dynamic import, so on the web each game is a separate
 * lazy chunk downloaded only when a child taps Play (bundle budget, D-044 and D-062).
 */
import type { GameRegistry } from './types';

export const GAMES: GameRegistry = {
  'number-line': () => import('./NumberLine'),
  'times-race': () => import('./TimesRace'),
  'fraction-pizza': () => import('./FractionPizza'),
  'balance-scale': () => import('./BalanceScale'),
  'circuit-builder': () => import('./CircuitBuilder'),
  'states-slider': () => import('./StatesSlider'),
  'light-shadows': () => import('./LightShadows'),
  'food-chain': () => import('./FoodChain'),
  'graph-plotter': () => import('./GraphPlotter'),
  'place-value': () => import('./PlaceValue'),
  clock: () => import('./Clock'),
  'shop-change': () => import('./ShopChange'),
  'shape-sorter': () => import('./ShapeSorter'),
  spinner: () => import('./Spinner'),
  'word-builder': () => import('./WordBuilder'),
  'timeline-sort': () => import('./TimelineSort'),
  'compass-map': () => import('./CompassMap'),
  'plant-grow': () => import('./PlantGrow'),
  'sentence-fix': () => import('./SentenceFix'),
  'robot-path': () => import('./RobotPath'),
};
