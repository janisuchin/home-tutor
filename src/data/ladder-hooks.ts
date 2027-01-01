/** Round 5 (D-072): ladder hooks for the screens (status from the catalogue, full ladders on demand). */
import { useEffect, useMemo, useState } from 'react';
import type { Child } from '../core/model';
import { ageBandFor, ageFromBirth } from '../core/model';
import type { CoreSubject, Ladder } from '../core/content-types';
import { ladderStatus, type LadderMeta, type LadderStatus } from '../core/engine/ladder';
import { loadLadders } from '../content/loader';
import { useCatalog, useChildEvents } from './hooks';
import { keepTrying } from '../core/keep-trying';
import { useAppState } from './store';
import { learnerCountries, localise } from '../core/places';
import { useTitledLadders } from '../i18n/steps';

let cache: Ladder[] | undefined;

/** The full ladders, with {cur}, {curName} and {country} made the learner's own (D-063). */
export function useLadders(child?: Pick<Child, 'country'>): Ladder[] | undefined {
  const family = useAppState((s) => s.family);
  const country = learnerCountries(child?.country, family?.country, family?.heritageCountry).home;
  const [l, setL] = useState<Ladder[] | undefined>(cache);
  useEffect(() => {
    if (cache) return;
    return keepTrying(loadLadders, (x) => {
      cache = x;
      setL(x);
    });
  }, []);
  const local = useMemo(() => (l ? localise(l, country) : l), [l, country]);
  // Round 12 (D-122): step titles in the UI language.
  return useTitledLadders(local);
}

/** Round 12 (D-122): the catalogue's ladders (status data) with step titles in the UI language. */
export function useCatalogLadders(): LadderMeta[] | undefined {
  const catalog = useCatalog();
  return useTitledLadders(catalog?.ladders);
}

export function useLadderStatus(child: Child | undefined, subject: CoreSubject | undefined): { meta?: LadderMeta; status?: LadderStatus } {
  const ladders = useCatalogLadders();
  const events = useChildEvents(child?.id);
  return useMemo(() => {
    const meta = ladders?.find((l) => l.subject === subject);
    if (!child || !meta) return { meta };
    return { meta, status: ladderStatus(meta, events, ageBandFor(ageFromBirth(child.birth))) };
  }, [ladders, events, child, subject]);
}
