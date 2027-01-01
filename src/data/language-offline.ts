/**
 * Round 14 (D-130): is the family's Hindi or Gujarati saved for offline use? The service worker keeps
 * the translation chunks in its language cache (D-125); here the page asks it how many of one
 * language's chunks are saved, and can ask it to save the rest now. Web only: without a service
 * worker (native app, a browser without one, the first second of a visit) the answer is undefined.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { languageCountries } from '../i18n';

export interface LanguageStatus {
  lang: string;
  saved: number;
  total: number;
  /** The worker is saving this language right now. */
  saving: boolean;
  /** After Save now: true when every chunk is saved, false when it stopped (offline). */
  ok?: boolean;
}

/** Every chunk saved. */
export const fullySaved = (s: LanguageStatus | undefined) => !!s && s.total > 0 && s.saved >= s.total;

type Worker = { postMessage(m: unknown, transfer: unknown[]): void };

async function activeWorker(timeoutMs: number): Promise<Worker | undefined> {
  const sw = typeof navigator !== 'undefined' ? (navigator as any).serviceWorker : undefined;
  if (!sw?.ready) return undefined;
  const reg = await Promise.race([sw.ready.catch(() => undefined), new Promise((r) => setTimeout(() => r(undefined), timeoutMs))]);
  return (reg as any)?.active ?? undefined;
}

/** Sends one message with a reply port; resolves with the reply, or undefined after `timeoutMs`. */
async function ask(message: Record<string, unknown>, timeoutMs: number): Promise<LanguageStatus | undefined> {
  const worker = await activeWorker(Math.min(timeoutMs, 4000));
  if (!worker || typeof MessageChannel === 'undefined') return undefined;
  return new Promise((resolve) => {
    const ch = new MessageChannel();
    const timer = setTimeout(() => {
      ch.port1.close();
      resolve(undefined);
    }, timeoutMs);
    ch.port1.onmessage = (e: MessageEvent) => {
      clearTimeout(timer);
      ch.port1.close();
      const d = e.data;
      resolve(d && d.type === 'language-status' ? { lang: d.lang, saved: d.saved, total: d.total, saving: !!d.saving, ...(typeof d.ok === 'boolean' ? { ok: d.ok } : {}) } : undefined);
    };
    worker.postMessage(message, [ch.port2]);
  });
}

/** Round 21 (D-160): the family's countries go with each message, so the worker counts and saves only those country lessons. */
const withCountries = (m: Record<string, unknown>) => {
  const countries = languageCountries();
  return countries ? { ...m, countries } : m;
};

/** How much of `lang` is saved for offline use, or undefined when no service worker answers. */
export function languageStatus(lang: string, timeoutMs = 5000) {
  return ask(withCountries({ type: 'language-status', lang }), timeoutMs);
}

/** Saves the rest of `lang` now and resolves when the worker is done (or gives up offline). */
export function saveLanguageNow(lang: string, timeoutMs = 120_000) {
  return ask(withCountries({ type: 'cache-language', lang }), timeoutMs);
}

/**
 * Hook for Family settings: the status of `lang` (Hindi or Gujarati), refreshed every second while
 * the worker is saving, and a Save now action. `status` is undefined while asking and when there is
 * no service worker (`checked` tells the two apart).
 */
export function useLanguageOffline(lang: string) {
  const [status, setStatus] = useState<LanguageStatus>();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const refresh = useCallback(async () => {
    const s = await languageStatus(lang);
    if (!live.current) return s;
    setStatus(s);
    setChecked(true);
    return s;
  }, [lang]);
  useEffect(() => {
    setStatus(undefined);
    setChecked(false);
    setFailed(false);
    void refresh();
  }, [refresh]);
  // While the worker saves (in the background after a language switch, or after Save now), poll.
  useEffect(() => {
    if (!status?.saving && !busy) return;
    const id = setInterval(() => void refresh(), 1000);
    return () => clearInterval(id);
  }, [status?.saving, busy, refresh]);
  // Round 48 (D-273): after a failed save the worker may save the rest in the background (the device is online again), so look again now and then.
  const waiting = failed && !busy && !status?.saving && !fullySaved(status);
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(() => void refresh(), 3000);
    return () => clearInterval(id);
  }, [waiting, refresh]);
  const saveNow = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    const s = await saveLanguageNow(lang);
    if (!live.current) return;
    setBusy(false);
    if (s) setStatus(s);
    setFailed(!s || s.ok === false || !fullySaved(s));
    await refresh();
  }, [lang, refresh]);
  return { status, checked, busy: busy || !!status?.saving, failed: failed && !fullySaved(status), saveNow, refresh };
}
