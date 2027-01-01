/**
 * Round 50: every core practice lesson has its safety line, versions, substitutions and note for the adult in Hindi and Gujarati
 * (D-282), a deleted child stays deleted (D-283), the home lists match the lessons (D-284) and the safety lines are exact (D-285).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { blankData } from '../src/core/sync/tombstone';
import { pickWinner, type SyncRecord } from '../src/core/sync/merge';
import { readSources } from '../scripts/content-source';
import { activitySkeleton } from '../scripts/activity-i18n';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from '../scripts/lesson-i18n';
import { lessonText, loadLessonChunk, loadLessonTexts, pageChunksFor } from '../src/i18n/lessons';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } }));

const packs = readSources(join(__dirname, '..')).packs;
const items = packs.flatMap((p) => p.items);
const item = (id: string) => items.find((i) => i.id === id)!;
const CORE = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography', 'core-academics'];
const PARTS = ['safety', 'versions', 'substitutions', 'adultNote', 'certificationNote'] as const;
const words = (s: string) => /\p{L}{3,}/u.test(s.replace(/\{\w+\}/g, ''));

describe('the practical parts of a lesson in Hindi and Gujarati (D-282)', () => {
  it('the skeleton of a lesson asks for all of them, as that of an activity does', () => {
    const i = item('sc-68-magnet-hunt');
    const a = lessonSkeleton(i);
    const b = activitySkeleton(i);
    for (const p of PARTS) expect(a[p], p).toEqual(b[p]);
    expect(Object.keys(a)).toEqual(expect.arrayContaining(['safety', 'versions', 'substitutions', 'adultNote']));
    for (const [lang, script] of Object.entries(LESSON_SCRIPTS)) {
      const errors: string[] = [];
      checkLessonTranslation({ safety: a.safety }, {}, 'x', script, errors);
      expect(errors, lang).toEqual(['x.safety: missing, so the English would show']);
    }
  });
  it('no core lesson shows a safety line, a version, a substitution or a note in English', async () => {
    const bad: string[] = [];
    let seen = 0;
    for (const lang of ['hi', 'gu']) {
      await loadLessonTexts(lang);
      for (const i of items.filter((x) => CORE.includes(x.area ?? '') || CORE.includes(x.subject ?? ''))) {
        for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        const tr = lessonText(i, lang);
        for (const s of [tr.safety?.notes, ...(tr.safety?.hazards ?? []), tr.adultNote, ...Object.values(tr.versions ?? {}).flatMap((v) => [v.cost, v.description, ...v.materials]), ...(tr.substitutions ?? []).flatMap((x) => [x.instead, x.use])]) {
          if (!s || !words(s)) continue;
          seen++;
          if (!LESSON_SCRIPTS[lang].test(s) && !/^[A-Z0-9 ]+$/.test(s)) bad.push(`${lang} ${i.id}: ${s}`);
        }
      }
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(2000);
  });
});

describe('a deleted child stays deleted (D-283)', () => {
  const child = (updatedAt: number, name = 'Ira'): SyncRecord => ({ kind: 'child', id: 'c1', updatedAt, data: { id: 'c1', updatedAt, name, birth: '2016-03' } });
  const gone = (updatedAt: number): SyncRecord => ({ kind: 'child', id: 'c1', updatedAt, deleted: true, data: blankData('child', 'c1', {}, updatedAt) });
  const event = (id: string, at: number): SyncRecord => ({ kind: 'event', id, updatedAt: at, data: { id, at, childId: 'c1', type: 'note' } });
  it('the marker wins whatever the times, in both orders; a live child still takes the later edit', () => {
    for (const [a, b] of [[gone(5), child(9)], [gone(9), child(5)]]) {
      expect(pickWinner(a, b)).toBe(a);
      expect(pickWinner(b, a)).toBe(a);
    }
    expect((pickWinner(child(5), child(9, 'Later')).data as any).name).toBe('Later');
  });

  describe('on the server', () => {
    let env: Env;
    let token = '';
    const call = async (path: string, body: unknown) => {
      const headers = { 'content-type': 'application/json', 'cf-connecting-ip': '10.50.0.1', ...(token ? { authorization: `Bearer ${token}` } : {}) };
      return (await (await handleApi(new Request(`http://localhost/api${path}`, { method: 'POST', headers, body: JSON.stringify(body) }), env)).json()) as any;
    };
    beforeEach(async () => {
      env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
      token = '';
      token = (await call('/auth/signup', { email: 'parent@example.org', password: 'a long family password', consent: true })).token;
    });
    it('a later edit from another device brings back neither the child nor the progress; the marker goes out again for older versions', async () => {
      await call('/sync', { cursor: 0, changes: [child(1000), event('e1', 1100)] });
      const first = await call('/sync', { cursor: 0, changes: [gone(2000)] });
      const out = await call('/sync', { cursor: first.cursor, changes: [child(3000, 'Ira B'), event('e2', 2900)] });
      expect(out.changes).toEqual([gone(3001)]);
      const again = await call('/sync', { cursor: out.cursor, changes: [child(3000, 'Ira B')] });
      expect(again.changes).toEqual([]);
      const all = await call('/sync', { cursor: 0, changes: [] });
      expect(all.changes).toEqual([gone(3001)]);
      expect(JSON.stringify(all)).not.toContain('Ira');
    });
    it('a delete made before an edit it did not know of still deletes, also in one request in either order', async () => {
      await call('/sync', { cursor: 0, changes: [child(3000)] });
      expect((await call('/sync', { cursor: 0, changes: [gone(2000)] })).changes).toEqual([gone(3001)]);
      for (const id of ['c2', 'c3']) {
        const pair = [{ ...child(1000), id }, { ...gone(2000), id }];
        const out = await call('/sync', { cursor: 0, changes: id === 'c2' ? pair : pair.reverse() });
        expect(out.changes.filter((r: SyncRecord) => r.id === id).map((r: SyncRecord) => r.deleted)).toEqual([true]);
      }
    });
    it('another child of the family is not touched', async () => {
      const other = { ...child(1500, 'Dev'), id: 'c9' };
      await call('/sync', { cursor: 0, changes: [child(1000), other] });
      const out = await call('/sync', { cursor: 0, changes: [gone(2000)] });
      expect(out.changes.find((r: SyncRecord) => r.id === 'c9')).toMatchObject({ deleted: false, data: { name: 'Dev' } });
    });
  });

  it('on the device: the marker beats a later edit here, a child in use since before round 50 is kept, a waiting delete stands', async () => {
    const store = await import('../src/data/store');
    store.setState({ ...store.emptyState(), children: { c1: child(9000).data as any } }, { save: false });
    store.applyRemote([gone(2000)]);
    expect(store.getState().children.c1.deleted).toBe(true);
    store.applyRemote([child(9500, 'In use')]);
    expect(store.getState().children.c1).toMatchObject({ name: 'In use' });
    expect(store.getState().children.c1.deleted).toBeFalsy();
    store.deleteChild('c1');
    const marker = store.getState().children.c1;
    store.applyRemote([child(9e12, 'Later')]);
    expect(store.getState().children.c1).toEqual(marker);
    // Deleting again changes nothing.
    store.deleteChild('c1');
    expect(store.getState().children.c1).toEqual(marker);
  });
});

describe('the things at home match the lesson (D-284)', () => {
  it('a LEARN IT lesson that says draw or write lists something to draw or write on', () => {
    const PAPER = /paper|notebook|book|card|page|board|envelope|post-it|sticky note|journal|letter|map|worksheet|print/i;
    const bad = items.filter((i) => i.learn && /\b(draw|write)\b/i.test(i.learn.young.draw ?? '') && !PAPER.test(i.homeObjects!.join(' '))).map((i) => i.id);
    expect(bad).toEqual([]);
  });
  it('no list names a thing twice, and both languages have the same number of things', async () => {
    const bad = items.filter((i) => new Set(i.homeObjects ?? []).size !== (i.homeObjects?.length ?? 0)).map((i) => i.id);
    for (const lang of ['hi', 'gu']) {
      await loadLessonTexts(lang);
      for (const i of items.filter((x) => x.homeObjects?.length)) {
        for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        if (lessonText(i, lang).homeObjects?.length !== i.homeObjects!.length) bad.push(`${lang} ${i.id}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('the safety lines (D-285)', () => {
  const all = (i: (typeof items)[number]) => JSON.stringify([i.steps, i.safety, i.versions, i.substitutions, i.adultNote, i.homeObjects]);
  it('glasses or sunglasses are never the eye protection', () => {
    expect(items.filter((i) => /"glasses or sunglasses"|Wear glasses|as eye protection/i.test(all(i))).map((i) => i.id)).toEqual([]);
  });
  it('a swallowed magnet or button battery is an emergency, in three languages', async () => {
    for (const id of ['sc-68-magnet-hunt', 'sc-911-salt-water-conductor']) {
      const i = item(id);
      expect(i.safety!.notes).toContain('get emergency medical help at once');
      for (const [lang, re] of [['hi', /तुरंत आपातकालीन डॉक्टरी मदद/], ['gu', /તરત કટોકટીની તબીબી મદદ/]] as const) {
        await loadLessonTexts(lang);
        for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        expect(lessonText(i, lang).safety!.notes, `${lang} ${id}`).toMatch(re);
      }
    }
  });
  it('fizz stays in an open cup or a large bag, with small amounts', () => {
    expect(item('sc-1517-sealed-bag-mass').safety!.notes).toContain('never more than half a small spoon of soda and 3 small spoons of vinegar');
    expect(item('sc-1517-fizz-rate').safety!.notes).toContain('Keep the bottle open and never close it');
    expect(item('sc-1214-fizz-reaction').safety!.notes).toContain('never in a bottle with its lid on');
  });
});
