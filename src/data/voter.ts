/** The random id a device votes with in a live class (D-059): not linked to any account or person. */
import { randomBytes, toHex } from '../core/crypto';

const VOTER_KEY = 'home-tutor:voter';
let memoryVoter: string | undefined;

/** A random device id for voting (not linked to any account or person); kept on this device only. */
export function voterId(): string {
  try {
    const s = globalThis.localStorage?.getItem(VOTER_KEY);
    if (s) return s;
    const v = toHex(randomBytes(12));
    globalThis.localStorage?.setItem(VOTER_KEY, v);
    return v;
  } catch {
    memoryVoter ??= toHex(randomBytes(12));
    return memoryVoter;
  }
}

/** Round 46 (D-265): Delete all data removes this number too. */
export function forgetVoter() {
  memoryVoter = undefined;
  try {
    globalThis.localStorage?.removeItem(VOTER_KEY);
  } catch {
    /* nothing kept */
  }
}
