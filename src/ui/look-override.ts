/** A screen without a child record (the child's side of Teach together) can ask for a look by id. */
import { useSyncExternalStore } from 'react';
import type { ThemeId } from '../core/model';

let override: ThemeId | undefined;
const listeners = new Set<() => void>();
export function setLookOverride(id: ThemeId | undefined) {
  if (override === id) return;
  override = id;
  listeners.forEach((l) => l());
}
export function useLookOverride(): ThemeId | undefined {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => override,
    () => override,
  );
}
