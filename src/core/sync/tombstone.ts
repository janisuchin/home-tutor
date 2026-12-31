/**
 * Round 46 (D-265): what is left of something the family deleted. A deleted record stays as a marker, so that
 * the family's other devices delete it too, but nothing the family typed stays in it. The marker keeps the
 * shape of its kind, so an app version from before this round still reads it. Runs on the device when
 * something is deleted and in the Worker on every deleted record it stores.
 */
import { newChild } from '../model';
import type { SyncRecord } from './merge';

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** The data of a deleted record without anything personal. */
export function blankData(kind: string, id: string, data: unknown, updatedAt: number): unknown {
  const d = (data ?? {}) as Record<string, unknown>;
  const mark = { id, updatedAt, deleted: true };
  switch (kind) {
    case 'child':
      return { ...newChild({ id, familyId: str(d.familyId), name: '', birth: '' }), avatar: '', color: 'sun', country: '', primaryLanguage: '', languagesSpoken: [], equipment: [], learnerTypes: [], ...mark };
    case 'classNote':
      return { ...mark, day: '', itemId: '', title: '', rows: [], createdAt: 0 };
    case 'assignment':
      return { ...mark, groupId: '', itemId: '', childIds: [], createdAt: 0 };
    case 'group':
      return { ...mark, name: '', kind: 'small-group', childIds: [] };
    default:
      return mark;
  }
}

/** A record as it may be stored: a deleted one is blanked, any other is returned as it is. */
export function blankIfDeleted<T extends SyncRecord>(r: T): T {
  return r.deleted ? { ...r, data: blankData(r.kind, r.id, r.data, r.updatedAt) } : r;
}
