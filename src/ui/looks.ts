/**
 * The look ladder (round 4, D-065): the app grows up with the child and never goes back by itself.
 *
 *   3-5 playful   picture-first, Sprout everywhere, round and bright (the round-1 warm look)
 *   6-8 bright    friendly and bright
 *   9-11 classroom paper and teal, a school feel
 *   12-14 study    calmer, more grown-up
 *   15-17 young-adult clean; Sprout optional and off by default; no cartoon decoration
 *   from 8 (or once the level reaches the 9-11 stage): chalkboard and notebook (owner request)
 *   round 23 (D-165, owner): from the 11th birthday the DEFAULT look is the chalkboard (a green board
 *   and chalk, a school feel) and Sprout is off by default; the other looks stay open to pick. Adult
 *   screens use the chalkboard too (Family settings can change it), and the screens that print use
 *   a white paper look.
 *
 * Pure data and functions (unit tested, including WCAG AA contrast for every palette).
 */
import { LOOK_STAGES, ageFromBirth, type LookStage, type ThemeId } from '../core/model';

export type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  teal: string;
  tealSoft: string;
  sky: string;
  skySoft: string;
  purple: string;
  purpleSoft: string;
  pink: string;
  pinkSoft: string;
  green: string;
  greenSoft: string;
  amber: string;
  amberSoft: string;
  red: string;
  redSoft: string;
  white: string;
  focus: string;
  /** Text on primary, teal and red buttons (white on light themes, board green on the chalkboard). */
  onPrimary: string;
  onTeal: string;
  onRed: string;
};

/** The round-1 warm palette (still the 3-5 look and the adult screens). */
export const WARM: Palette = {
  bg: '#FFF9F0',
  surface: '#FFFFFF',
  surfaceAlt: '#FFF1DE',
  text: '#1E1B18',
  muted: '#574E46',
  border: '#E8D9C4',
  primary: '#C2410C',
  primaryDark: '#9A3412',
  primarySoft: '#FFEDD5',
  teal: '#0F766E',
  tealSoft: '#CCFBF1',
  sky: '#0369A1',
  skySoft: '#E0F2FE',
  purple: '#6D28D9',
  purpleSoft: '#EDE9FE',
  pink: '#BE185D',
  pinkSoft: '#FCE7F3',
  green: '#15803D',
  greenSoft: '#DCFCE7',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  red: '#B91C1C',
  redSoft: '#FEE2E2',
  white: '#FFFFFF',
  focus: '#2563EB',
  onPrimary: '#FFFFFF',
  onTeal: '#FFFFFF',
  onRed: '#FFFFFF',
};

export interface Look {
  id: ThemeId;
  palette: Palette;
  /** Corner roundness multiplier (playful is roundest). */
  round: number;
  /** Sprout the mascot shown by default. */
  sprout: boolean;
  /** Pictures (goal 2d): emoji and illustration first, photos with simple diagrams, or real photos and charts. */
  pictures: 'emoji' | 'photo' | 'photo-chart';
  /** Handwriting-style headings (lazy OFL font, D-066). */
  handwriting?: boolean;
  /** Background pattern drawn on the web (graph paper or a chalkboard frame). */
  pattern?: 'grid' | 'board';
  /** The tick used for things done. */
  tick: string;
  dark?: boolean;
}

const BRIGHT: Palette = {
  ...WARM,
  bg: '#F3F9FF',
  surfaceAlt: '#E3F0FC',
  text: '#13223A',
  muted: '#43546B',
  border: '#C6DAEE',
  primary: '#1D4ED8',
  primaryDark: '#1E3A8A',
  primarySoft: '#DBEAFE',
};

const CLASSROOM: Palette = {
  ...WARM,
  bg: '#FAF7F0',
  surfaceAlt: '#F0EADC',
  text: '#1F2421',
  muted: '#4F564F',
  border: '#DCD3BF',
  primary: '#0F766E',
  primaryDark: '#115E59',
  primarySoft: '#D5F5EE',
};

const STUDY: Palette = {
  ...WARM,
  bg: '#F4F5F7',
  surfaceAlt: '#E8EBF0',
  text: '#111827',
  muted: '#4B5563',
  border: '#D1D5DB',
  primary: '#4338CA',
  primaryDark: '#3730A3',
  primarySoft: '#E0E7FF',
  pinkSoft: '#F7E8EF',
  amberSoft: '#FCF6E8',
};

const YOUNG_ADULT: Palette = {
  ...WARM,
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F4F6',
  text: '#0F172A',
  muted: '#475569',
  border: '#E2E8F0',
  primary: '#0E7490',
  primaryDark: '#155E75',
  primarySoft: '#E6F4F8',
  skySoft: '#EEF5FA',
  greenSoft: '#ECF7EF',
  amberSoft: '#FBF4E4',
  pinkSoft: '#F9EEF3',
  purpleSoft: '#F1EEFB',
  tealSoft: '#E8F6F4',
  redSoft: '#FBECEC',
};

/** Chalkboard: dark green board, chalk-white text, wooden frame (owner request, from age 8). */
const CHALK: Palette = {
  bg: '#1E3A2C',
  surface: '#264536',
  surfaceAlt: '#2F5242',
  text: '#F7F9F3',
  muted: '#D3E2D6',
  border: '#7A9A86',
  primary: '#F6D77A',
  primaryDark: '#F6D77A',
  primarySoft: '#3A4F2C',
  teal: '#9FE3D8',
  tealSoft: '#2B4F49',
  sky: '#AEDCF5',
  skySoft: '#284A58',
  purple: '#D9CCFB',
  purpleSoft: '#3C3D5A',
  pink: '#F8C6DC',
  pinkSoft: '#4A3442',
  green: '#B8F0C8',
  greenSoft: '#2E5A3E',
  amber: '#F8D98B',
  amberSoft: '#4E4428',
  red: '#FFC9C9',
  redSoft: '#5A2F2F',
  white: '#FFFFFF',
  focus: '#FDE68A',
  onPrimary: '#1E3A2C',
  onTeal: '#1E3A2C',
  onRed: '#1E3A2C',
};

/** Checked notebook: squared graph paper, a ruled margin, pencil grey and ink blue. */
const NOTEBOOK: Palette = {
  ...WARM,
  bg: '#FCFCF7',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3FA',
  text: '#1B2A4A',
  muted: '#475266',
  border: '#B9CBE3',
  primary: '#1E40AF',
  primaryDark: '#1E3A8A',
  primarySoft: '#E1E9FA',
  red: '#B91C1C',
};

export const LOOKS: Record<ThemeId, Look> = {
  playful: { id: 'playful', palette: WARM, round: 1.25, sprout: true, pictures: 'emoji', tick: '✅' },
  bright: { id: 'bright', palette: BRIGHT, round: 1.1, sprout: true, pictures: 'emoji', tick: '✅' },
  classroom: { id: 'classroom', palette: CLASSROOM, round: 1, sprout: true, pictures: 'photo', tick: '✅' },
  study: { id: 'study', palette: STUDY, round: 0.75, sprout: true, pictures: 'photo-chart', tick: '✔️' },
  'young-adult': { id: 'young-adult', palette: YOUNG_ADULT, round: 0.5, sprout: false, pictures: 'photo-chart', tick: '✔️' },
  chalkboard: { id: 'chalkboard', palette: CHALK, round: 0.6, sprout: true, pictures: 'photo', handwriting: true, pattern: 'board', tick: '✔', dark: true },
  notebook: { id: 'notebook', palette: NOTEBOOK, round: 0.5, sprout: true, pictures: 'photo', handwriting: true, pattern: 'grid', tick: '✓' },
};

/** Look stage from age alone: 3-5 playful, 6-8 bright, 9-11 classroom, 12-14 study, 15-17 young adult. */
export function stageForAge(age: number): number {
  if (age <= 5) return 0;
  if (age <= 8) return 1;
  if (age <= 11) return 2;
  if (age <= 14) return 3;
  return 4;
}

/** Look stage from learning level: a level of 5 or more in a core subject means the 9-11 stage, 7+ the 12-14 stage. */
export function stageForLevel(maxCoreLevel: number): number {
  if (maxCoreLevel >= 7) return 3;
  if (maxCoreLevel >= 5) return 2;
  return 0;
}

/** The stage the child has reached: the highest of what was stored, their age and their level. Never lower. */
export function reachedStage(stored: number | undefined, age: number, maxCoreLevel: number): number {
  // A level-up can move the look at most one stage ahead of the child's age.
  return Math.max(stored ?? 0, stageForAge(age), Math.min(stageForLevel(maxCoreLevel), stageForAge(age) + 1));
}

/** The chalkboard and notebook themes open from age 8, or once the child reaches the 9-11 stage. */
export function schoolThemesOpen(age: number, stage: number): boolean {
  return age >= 8 || stage >= 2;
}

/** Themes a child may pick: the look of their stage plus, from 8, the two school themes. */
export function childThemes(age: number, stage: number): ThemeId[] {
  const own = LOOK_STAGES[Math.min(stage, 4)];
  return schoolThemesOpen(age, stage) ? [own, 'chalkboard', 'notebook'] : [own];
}

/** A parent may set any look up to the stage reached (an earlier look by hand), plus the school themes. */
export function parentThemes(age: number, stage: number): ThemeId[] {
  const looks = LOOK_STAGES.slice(0, Math.min(stage, 4) + 1) as ThemeId[];
  return schoolThemesOpen(age, stage) ? [...looks, 'chalkboard', 'notebook'] : looks;
}

/** Round 23 (D-165): the age from which the chalkboard is the default look and Sprout is off by default. */
export const SCHOOL_LOOK_AGE = 11;

/** The look a child gets when nobody picked one: the chalkboard from 11, else the look of their stage. */
export function defaultLook(stage: number, age: number): ThemeId {
  return age >= SCHOOL_LOOK_AGE ? 'chalkboard' : (LOOK_STAGES[Math.min(stage, 4)] as LookStage);
}

/** The theme in use: the child's pick when it is allowed (or the parent locked it), else the default look. */
export function activeTheme(stage: number, age: number, picked: ThemeId | undefined, locked: boolean | undefined): ThemeId {
  const own = defaultLook(stage, age);
  if (!picked) return own;
  if (locked) return picked;
  return childThemes(age, stage).includes(picked) || parentThemes(age, stage).includes(picked) ? picked : own;
}

/** Sprout by default: until the 11th birthday (and never from the 15-17 stage); a child or parent can switch it. */
export function sproutByDefault(stage: number, age: number): boolean {
  return age < SCHOOL_LOOK_AGE && stage < 4;
}

/** Looks a family can choose for the adult screens (Family settings); the chalkboard is the default. */
export const ADULT_LOOKS: ThemeId[] = ['chalkboard', 'classroom', 'notebook', 'young-adult', 'playful'];
export const DEFAULT_ADULT_LOOK: ThemeId = 'chalkboard';
/** The white paper look of the screens that print (letters, reports, the passport, the class summary). */
export const PAPER_LOOK: ThemeId = 'young-adult';
const PRINT_ROUTES = ['/print/', '/parent/letter', '/parent/ladder-report', '/classroom/ladder', '/classroom/letter', '/classroom/notes', '/classroom/report', '/teach'];

/** True for a screen that can print: it keeps a white page so chalk-white text never prints on white paper. */
export function isPrintRoute(path: string): boolean {
  return PRINT_ROUTES.some((r) => path === r || path.startsWith(r.endsWith('/') ? r : `${r}/`) || path.startsWith(`${r}?`));
}

/** The look of an adult screen: paper for the screens that print, else the family's adult look (the chalkboard by default). */
export function adultLookFor(path: string, picked: ThemeId | undefined): ThemeId {
  if (isPrintRoute(path)) return PAPER_LOOK;
  return picked && ADULT_LOOKS.includes(picked) ? picked : DEFAULT_ADULT_LOOK;
}

// WCAG contrast helpers (used by the unit test and the theme picker).
function lum(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Pairs every palette must keep at 4.5:1 or more (text on its backgrounds, white on buttons, badge text on badge tints). */
export function contrastPairs(p: Palette): [string, string, string][] {
  const pairs: [string, string, string][] = [
    ['text/bg', p.text, p.bg],
    ['text/surface', p.text, p.surface],
    ['text/surfaceAlt', p.text, p.surfaceAlt],
    ['muted/bg', p.muted, p.bg],
    ['muted/surface', p.muted, p.surface],
    ['onPrimary/primary', p.onPrimary, p.primary],
    ['onTeal/teal', p.onTeal, p.teal],
    ['onRed/red', p.onRed, p.red],
    ['primaryDark/primarySoft', p.primaryDark, p.primarySoft],
  ];
  for (const c of ['sky', 'green', 'amber', 'red', 'purple', 'pink', 'teal'] as const) {
    pairs.push([`${c}/${c}Soft`, p[c === 'teal' ? 'teal' : c], p[`${c}Soft` as keyof Palette]]);
    pairs.push([`text/${c}Soft`, p.text, p[`${c}Soft` as keyof Palette]]);
  }
  pairs.push(['text/primarySoft', p.text, p.primarySoft]);
  pairs.push(['muted/surfaceAlt', p.muted, p.surfaceAlt]);
  return pairs;
}

/** The look a child's screens use right now, from the stored stage, age, pick and parent lock (no catalogue needed). */
export function themeForChild(
  child: { birth: string; lookReached?: number; theme?: ThemeId; themeLocked?: boolean; sprout?: boolean },
  now = new Date(),
): { id: ThemeId; stage: number; sprout: boolean } {
  const age = ageFromBirth(child.birth, now);
  const stage = reachedStage(child.lookReached, age, 0);
  const id = activeTheme(stage, age, child.theme, child.themeLocked);
  return { id, stage, sprout: child.sprout ?? sproutByDefault(stage, age) };
}

/** The class book's board (D-166): chalk on a green board in a wooden frame, in every look. */
export const BOARD = { bg: '#183323', text: '#F7F9F3', chalk: '#F6D77A', frame: '#7B4A22' };
