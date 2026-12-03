/** Shared types for the in-app games (round 4, D-062). Each game is its own lazy chunk. */
import type { GameId } from '../core/content-types';

export interface GameResult {
  /** 0..1, how well it went (for the learning record, never shown as a failure). */
  score: number;
  /** The game's own measure, e.g. correct answers in 60 seconds; used for "your own best". */
  value?: number;
}

export interface GameProps {
  params: Record<string, string | number | boolean>;
  /** The child's own best value so far (no streaks, no comparing with others). */
  best?: number;
  /** The family's home country (currency, timelines). */
  country?: string;
  onFinish: (r: GameResult) => void;
}

export type GameLoader = () => Promise<{ default: React.ComponentType<GameProps> }>;
export type GameRegistry = Record<GameId, GameLoader>;

export const num = (v: unknown, d: number) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' && !isNaN(+v) ? +v : d);
export const str = (v: unknown, d: string) => (typeof v === 'string' && v ? v : d);
