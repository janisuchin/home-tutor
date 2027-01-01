/**
 * Round 48 (D-273): one JSON content file. A download that stands still for STALL_MS (no answer, or no
 * new piece of the file) is stopped and counts as failed; a slow one that keeps moving is left alone.
 */
import { PermanentError, StalledError } from './keep-trying';

export const STALL_MS = 15_000;

export async function fetchJson<T>(path: string, stallMs = STALL_MS): Promise<T> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stalled: (e: Error) => void = () => {};
  const stop = new Promise<never>((_, reject) => (stalled = reject));
  stop.catch(() => {});
  const moved = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stalled(new StalledError(`content ${path}: stalled`));
      ctl.abort();
    }, stallMs);
  };
  moved();
  try {
    const res = await Promise.race([fetch(path, { signal: ctl.signal }), stop]);
    if (!res.ok) {
      const msg = `content ${path}: ${res.status}`;
      throw res.status === 404 || res.status === 410 ? new PermanentError(msg) : new Error(msg);
    }
    const reader = res.body?.getReader?.();
    if (!reader) return (await Promise.race([res.json(), stop])) as T;
    const decoder = new TextDecoder();
    let text = '';
    for (;;) {
      moved();
      const { done, value } = await Promise.race([reader.read(), stop]);
      if (done) break;
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as T;
  } finally {
    clearTimeout(timer);
  }
}
