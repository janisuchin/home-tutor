/**
 * Round 48 (D-273): a content download that fails is tried again by itself, for as long as a screen
 * needs it, and the screen can offer Try again. One small engine for every content file: the hooks
 * call keepTrying(); ui/ContentTrouble.tsx shows the line and the button while anything is waiting.
 */

/** A download that can never work (a file that is not there): not tried again. */
export class PermanentError extends Error {}

/** A download that stood still: the person has waited long already, so the line shows at once. */
export class StalledError extends Error {}

/** Waits between the tries, in ms; the last one repeats. */
export const RETRY_WAITS = [1000, 3000, 8000, 15_000, 30_000];

const waiting = new Map<symbol, () => void>();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

/** How many downloads have failed and wait for the next try. */
export const troubleCount = () => waiting.size;
export function onTrouble(f: () => void): () => void {
  listeners.add(f);
  return () => void listeners.delete(f);
}
/** Try again now: every download that waits starts at once. */
export function tryAgainNow(): void {
  for (const go of [...waiting.values()]) go();
}

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('online', tryAgainNow);

/**
 * Calls `load` until it works, then `done` with the result. Returns a function that stops it (the
 * screen has closed). The line shows from the second failure on, or at once when the device is offline or the download stood still.
 */
export function keepTrying<T>(load: () => Promise<T>, done: (x: T) => void): () => void {
  const id = Symbol('download');
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fails = 0;
  let running = false;
  const clear = () => {
    if (waiting.delete(id)) tell();
  };
  const attempt = () => {
    if (stopped || running) return;
    running = true;
    clearTimeout(timer);
    load().then(
      (x) => {
        running = false;
        if (stopped) return;
        stopped = true;
        clear();
        done(x);
      },
      (e) => {
        running = false;
        if (stopped) return;
        if (e instanceof PermanentError) {
          stopped = true;
          return clear();
        }
        const wait = RETRY_WAITS[Math.min(fails, RETRY_WAITS.length - 1)];
        fails++;
        timer = setTimeout(attempt, wait);
        if ((fails > 1 || e instanceof StalledError || offline()) && !waiting.has(id)) {
          waiting.set(id, attempt);
          tell();
        }
      },
    );
  };
  attempt();
  return () => {
    stopped = true;
    clearTimeout(timer);
    clear();
  };
}
