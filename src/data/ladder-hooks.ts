/** Round 5 (D-072): ladder hooks for the screens (status from the catalogue, full ladders on demand). */
import { useEffect, useMemo, useState } from 'react';
import type { Child } from '../core/model';
import { ageBandFor, ageFromBirth } from '../core/model';
import type { CoreSubject, Ladder } from '../core/content-types';
import { ladderStatus, type LadderMeta, type LadderStatus } from '../core/engine/ladder';
import { loadLadders } from '../content/loader';
import { useCatalog, useChildEvents } from './hooks';

let cache: Ladder[] | undefined;

export function useLadders(): Ladder[] | undefined {
  const [l, setL] = useState<Ladder[] | undefined>(cache);
  useEffect(() => {
    if (cache) return;
    loadLadders()
      .then((x) => {
        cache = x;
        setL(x);
      })
      .catch(() => {});
  }, []);
  return l;
}

export function useLadderStatus(child: Child | undefined, subject: CoreSubject | undefined): { meta?: LadderMeta; status?: LadderStatus } {
  const catalog = useCatalog();
  const events = useChildEvents(child?.id);
  return useMemo(() => {
    const meta = catalog?.ladders?.find((l) => l.subject === subject);
    if (!child || !meta) return { meta };
    return { meta, status: ladderStatus(meta, events, ageBandFor(ageFromBirth(child.birth))) };
  }, [catalog, events, child, subject]);
}
