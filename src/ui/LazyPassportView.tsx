/** The passport view as its own lazy chunk (three screens use it; keeps it out of the start-up bundle, D-068). */
import React, { Suspense, lazy, type ComponentProps } from 'react';
import { ActivityIndicator } from 'react-native';
import type { PassportView as View } from './PassportView';

const Inner = lazy(() => import('./PassportView').then((m) => ({ default: m.PassportView })));

export function PassportView(props: ComponentProps<typeof View>) {
  return (
    <Suspense fallback={<ActivityIndicator />}>
      <Inner {...props} />
    </Suspense>
  );
}
