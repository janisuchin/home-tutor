/**
 * Design system: a look that matures with the child (src/ui/looks.ts). All text colours meet WCAG
 * AA (4.5:1) on their backgrounds; badges always carry a word and an icon, never colour alone.
 */
import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import { useWindowDimensions } from 'react-native';
import { useAppState } from '../data/store';
import type { AgeLook, ThemeId } from '../core/model';
import { LOOKS, WARM, type Look, type Palette } from './looks';

/**
 * The live palette. It starts as the warm round-1 look and is switched per child by applyLook()
 * (round 4, D-065) before a screen renders, so every component keeps reading `colors.x`.
 */
export const colors: Palette = { ...WARM };

function areaPairs(): Record<string, { fg: string; bg: string }> {
  return {
    'core-academics': { fg: colors.sky, bg: colors.skySoft },
    'life-skills': { fg: colors.primaryDark, bg: colors.primarySoft },
    'physical-education': { fg: colors.green, bg: colors.greenSoft },
    health: { fg: colors.pink, bg: colors.pinkSoft },
    'first-aid': { fg: colors.red, bg: colors.redSoft },
    'nature-animals': { fg: colors.green, bg: colors.greenSoft },
    'civics-social': { fg: colors.purple, bg: colors.purpleSoft },
    'financial-literacy': { fg: colors.amber, bg: colors.amberSoft },
    'technology-ai': { fg: colors.sky, bg: colors.skySoft },
    languages: { fg: colors.teal, bg: colors.tealSoft },
    'arts-creativity': { fg: colors.pink, bg: colors.pinkSoft },
    'philosophy-worldviews': { fg: colors.purple, bg: colors.purpleSoft },
    environment: { fg: colors.teal, bg: colors.tealSoft },
    careers: { fg: colors.amber, bg: colors.amberSoft },
    'special-interests': { fg: colors.primaryDark, bg: colors.primarySoft },
    projects: { fg: colors.primaryDark, bg: colors.primarySoft },
    'independent-learning': { fg: colors.sky, bg: colors.skySoft },
  };
}
export const areaColors: Record<string, { fg: string; bg: string }> = areaPairs();

/** High contrast wins over every theme: black on white with strong borders. */
const HIGH_CONTRAST: Partial<Palette> = { bg: '#FFFFFF', surface: '#FFFFFF', surfaceAlt: '#F2F2F2', text: '#000000', muted: '#1F1F1F', border: '#000000' };

let currentLook: ThemeId = 'playful';
/** Switches the live palette. Call it before rendering (the root layout does, per route). */
export function applyLook(id: ThemeId, highContrast = false): void {
  currentLook = id;
  const look = LOOKS[id] ?? LOOKS.playful;
  Object.assign(colors, look.palette, highContrast ? (look.dark ? { ...WARM, ...HIGH_CONTRAST } : HIGH_CONTRAST) : {});
  Object.assign(areaColors, areaPairs());
}
export function getLook(): Look {
  return LOOKS[currentLook] ?? LOOKS.playful;
}

export const mascotColors: Record<string, string> = {
  sun: '#F59E0B',
  leaf: '#22C55E',
  sky: '#38BDF8',
  berry: '#EC4899',
  plum: '#A78BFA',
  coral: '#FB7185',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export type LayoutKind = 'phone' | 'tablet' | 'desktop' | 'projector';

/** Projector/TV mode is switched on by the presentation screen (teacher-controlled). */
export const ProjectorContext = createContext(false);

export interface Theme {
  layout: LayoutKind;
  width: number;
  columns: number;
  scale: number;
  fontFamily?: string;
  fontBold?: string;
  letterSpacing: number;
  lineHeight: number;
  look: AgeLook;
  highContrast: boolean;
  touch: number; // minimum touch target
  /** Round 4 (D-065): the active look, Sprout on or off, picture style, heading font, tick mark. */
  lookId: ThemeId;
  sprout: boolean;
  pictures: Look['pictures'];
  headingFont?: string;
  tick: string;
  round: number;
  maxWidth: number;
  fs: (size: number) => number;
}

export const AgeLookContext = createContext<AgeLook>('full');
/** The child's theme choices (set by the learn layout); adult screens use the applied adult look (D-165). */
export const ChildLookContext = createContext<{ id: ThemeId; sprout: boolean } | undefined>(undefined);

export function useTheme(): Theme {
  const { width } = useWindowDimensions();
  const projector = useContext(ProjectorContext);
  const look = useContext(AgeLookContext);
  const childLook = useContext(ChildLookContext);
  const settings = useAppState((s) => s.family?.settings);
  const fontsReady = useHandwritingReady();
  // Round 23 (D-165): an adult screen uses the look the root layout applied (chalkboard, paper...).
  const lk = childLook ? (LOOKS[childLook.id] ?? LOOKS.playful) : getLook();
  return useMemo(() => {
    const layout: LayoutKind = projector ? 'projector' : width < 600 ? 'phone' : width < 1024 ? 'tablet' : 'desktop';
    const dys = !!settings?.dyslexiaFont;
    let scale = 1;
    if (settings?.largeText) scale *= 1.2;
    if (look === 'picture') scale *= 1.15;
    if (layout === 'projector') scale *= 1.6;
    const columns = layout === 'phone' ? (look === 'picture' ? 2 : 1) : layout === 'tablet' ? 2 : 3;
    return {
      layout,
      width,
      columns,
      scale,
      fontFamily: dys ? 'AtkinsonHyperlegible_400Regular' : undefined,
      fontBold: dys ? 'AtkinsonHyperlegible_700Bold' : undefined,
      letterSpacing: dys ? 0.6 : 0,
      lineHeight: dys ? 1.6 : 1.4,
      look,
      highContrast: !!settings?.highContrast,
      touch: look === 'picture' ? 64 : 52,
      maxWidth: layout === 'projector' ? 1600 : 1100,
      fs: (size: number) => Math.round(size * scale),
      lookId: lk.id,
      // Sprout is for children: adult screens never show it (D-165).
      sprout: childLook ? childLook.sprout : false,
      pictures: lk.pictures,
      // The dyslexia-friendly font wins over handwriting headings.
      headingFont: !dys && lk.handwriting && fontsReady ? HANDWRITING_FONT : undefined,
      tick: lk.tick,
      round: lk.round,
    };
  }, [width, projector, look, settings?.dyslexiaFont, settings?.largeText, settings?.highContrast, childLook?.id, childLook?.sprout, lk.id, fontsReady]);
}

/** Handwriting headings for the chalkboard and notebook themes: Kalam (SIL OFL), self-hosted, loaded with the theme (D-066). */
export const HANDWRITING_FONT = 'Kalam_700Bold';
let handwritingReady = false;
const fontListeners = new Set<() => void>();
export function markHandwritingReady() {
  handwritingReady = true;
  fontListeners.forEach((l) => l());
}
function useHandwritingReady(): boolean {
  return useSyncExternalStore(
    (l) => {
      fontListeners.add(l);
      return () => fontListeners.delete(l);
    },
    () => handwritingReady,
    () => handwritingReady,
  );
}
