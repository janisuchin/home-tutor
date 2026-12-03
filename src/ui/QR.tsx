/** QR code, loaded only when a screen shows one (keeps the QR library out of the start-up bundle). */
import React, { Suspense, lazy } from 'react';
import { ActivityIndicator } from 'react-native';

const Code = lazy(() => import('react-native-qrcode-svg'));

export function QR({ value, size }: { value: string; size: number }) {
  return (
    <Suspense fallback={<ActivityIndicator />}>
      <Code value={value} size={size} />
    </Suspense>
  );
}
