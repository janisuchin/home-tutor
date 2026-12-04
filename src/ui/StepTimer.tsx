/** A step countdown (round 5, D-077): mm:ss until endsAt, then a gentle "time is up". */
import React, { useEffect, useState } from 'react';
import { Card, Txt } from './kit';
import { colors } from './theme';
import { useT } from '../i18n';

export function timeLeft(endsAt: number, now: number): string {
  const s = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function StepTimer({ endsAt, testID = 'step-timer' }: { endsAt: number; testID?: string }) {
  const t = useT();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const up = now >= endsAt;
  return (
    <Card tint={up ? colors.amberSoft : colors.skySoft} testID={testID}>
      <Txt variant="h2" accessibilityLiveRegion={up ? 'polite' : 'none'}>
        ⏱ {up ? t('timer.up') : timeLeft(endsAt, now)}
      </Txt>
    </Card>
  );
}
