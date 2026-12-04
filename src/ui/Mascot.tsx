/**
 * Sprout: the original Home Tutor mascot, drawn in code (no AI images). A round seed-friend with a
 * two-leaf sprout, because every child grows at their own pace. The drawing (and react-native-svg)
 * loads as a lazy chunk (round 5, D-075); a same-size space holds its place meanwhile.
 */
import React from 'react';
import { View } from 'react-native';
import { useTheme } from './theme';

export type MascotMood = 'happy' | 'wave' | 'think' | 'cheer' | 'sleep';

const Svg = React.lazy(() => import('./MascotSvg').then((m) => ({ default: m.MascotSvg })));

export function Mascot(props: { size?: number; color?: string; mood?: MascotMood; label?: string }) {
  const th = useTheme();
  // From 15 Sprout is off by default (D-065); a child can switch it back on.
  if (!th.sprout) return null;
  const size = props.size ?? 96;
  return (
    <React.Suspense fallback={<View style={{ width: size, height: size }} />}>
      <Svg {...props} />
    </React.Suspense>
  );
}
