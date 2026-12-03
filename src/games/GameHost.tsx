/**
 * Shows a game card in a lesson. The game's code is downloaded only when the child taps Play
 * (each game is a lazy chunk). The result is a 'game' event; "your best" compares the child only
 * with themselves. No streaks, no leaderboards (D-062).
 */
import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Button, Card, Row, Txt, say } from '../ui/kit';
import { colors } from '../ui/theme';
import { useT } from '../i18n';
import { addEvent, useAppState } from '../data/store';
import { useChild } from '../data/hooks';
import { learnerCountries } from '../core/places';
import type { GameId } from '../core/content-types';
import { GAMES } from './registry';
import type { GameResult } from './types';

export function GameHost({ game, childId, itemId, onResult }: { game: { id: GameId; params?: Record<string, string | number | boolean> }; childId?: string; itemId?: string; onResult?: (r: GameResult) => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<GameResult>();
  const [round, setRound] = useState(0);
  const child = useChild(childId);
  const family = useAppState((s) => s.family);
  const events = useAppState((s) => s.events);
  const Comp = useMemo(() => (open && GAMES[game.id] ? lazy(GAMES[game.id]) : null), [open, game.id]);
  const best = useMemo(() => {
    const vals = events.filter((e) => e.childId === childId && e.type === 'game' && e.text === game.id && typeof e.value === 'number').map((e) => e.value!);
    return vals.length ? Math.max(...vals) : undefined;
  }, [events, childId, game.id]);
  const country = learnerCountries(child?.country, family?.country, family?.heritageCountry).home;
  const finish = (r: GameResult) => {
    setLast(r);
    if (childId) addEvent({ childId, type: 'game', itemId, text: game.id, score: Math.max(0, Math.min(1, r.score)), value: r.value, by: 'child' });
    onResult?.(r);
    const msg = best !== undefined && r.value !== undefined && r.value > best ? t('game.newBest') : t('game.wellPlayed');
    say(msg);
  };
  return (
    <Card tint={colors.skySoft} testID={`game-${game.id}`}>
      <Row>
        <Txt variant="h3" style={{ flex: 1 }}>
          🎮 {t('game.title')}
        </Txt>
        {best !== undefined ? <Txt variant="small">{t('game.best', { n: best })}</Txt> : null}
      </Row>
      {!open ? (
        <Button testID="game-play" icon="▶" label={t('game.play')} onPress={() => setOpen(true)} />
      ) : (
        <Suspense fallback={<Txt>{t('common.loading')}</Txt>}>
          {Comp ? <Comp key={round} params={game.params ?? {}} best={best} country={country} onFinish={finish} /> : <Txt>{t('game.missing')}</Txt>}
        </Suspense>
      )}
      {last ? (
        <Row wrap>
          <Txt testID="game-result" style={{ flex: 1 }}>
            {best !== undefined && last.value !== undefined && last.value > best ? `🌟 ${t('game.newBest')}` : `👏 ${t('game.wellPlayed')}`}
          </Txt>
          <Button
            small
            variant="ghost"
            label={t('game.again')}
            onPress={() => {
              setLast(undefined);
              setRound(round + 1);
            }}
          />
        </Row>
      ) : null}
    </Card>
  );
}
