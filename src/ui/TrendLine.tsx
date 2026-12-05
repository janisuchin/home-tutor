/**
 * Round 8 (D-101): a small line chart of a classroom group's share right over time, drawn from saved
 * class notes. Counts only. The drawing is hidden from screen readers; the card's label reads every
 * point instead, and the last share is printed as text too.
 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Txt } from './kit';
import { colors } from './theme';
import type { TrendPoint } from '../core/class-notes';

const W = 320;
const H = 140;
const L = 34;
const R = 10;
const T = 10;
const B = 26;

export function TrendLine({ points, label, testID }: { points: TrendPoint[]; label: string; testID?: string }) {
  const x = (i: number) => (points.length < 2 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (points.length - 1));
  const y = (pct: number) => T + ((100 - pct) * (H - T - B)) / 100;
  const last = points[points.length - 1];
  return (
    <View testID={testID} accessible accessibilityLabel={`${label}: ${points.map((p) => `${p.day} ${p.pct}%`).join(', ')}`} style={{ gap: 4 }}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0, 50, 100].map((v) => (
          <React.Fragment key={v}>
            <Line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={colors.border} strokeWidth={1} />
            <SvgText x={L - 4} y={y(v) + 4} fontSize={10} textAnchor="end" fill={colors.muted}>
              {`${v}%`}
            </SvgText>
          </React.Fragment>
        ))}
        {points.length > 1 ? (
          <Polyline points={points.map((p, i) => `${x(i)},${y(p.pct)}`).join(' ')} fill="none" stroke={colors.primary} strokeWidth={2.5} />
        ) : null}
        {points.map((p, i) => (
          <Circle key={p.day} cx={x(i)} cy={y(p.pct)} r={4} fill={colors.primary} />
        ))}
        {points.length ? (
          <>
            <SvgText x={x(0)} y={H - 8} fontSize={10} textAnchor={points.length > 1 ? 'start' : 'middle'} fill={colors.muted}>
              {points[0].day}
            </SvgText>
            {points.length > 1 ? (
              <SvgText x={x(points.length - 1)} y={H - 8} fontSize={10} textAnchor="end" fill={colors.muted}>
                {last.day}
              </SvgText>
            ) : null}
          </>
        ) : null}
      </Svg>
      {last ? (
        <Txt variant="small" testID={testID ? `${testID}-last` : undefined}>
          {`${last.day}: ${last.pct}%`}
        </Txt>
      ) : null}
    </View>
  );
}
