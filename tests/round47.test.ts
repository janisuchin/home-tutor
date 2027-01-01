/**
 * Round 47: the note for the adult of every LEARN IT lesson in Hindi and Gujarati (D-269), a group that is deleted with
 * everything that belongs to it (D-270), old markers blanked by the account's own sync (D-271), and the choking line on the
 * career cards.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { blankData } from '../src/core/sync/tombstone';
import type { SyncRecord } from '../src/core/sync/merge';
import { readSources } from '../scripts/content-source';
import { checkLessonTranslation, LESSON_SCRIPTS, lessonSkeleton } from '../scripts/lesson-i18n';
import { chunksFor, lessonText, loadLessonChunk, loadLessonTexts, pageChunksFor } from '../src/i18n/lessons';
import { inFraming, lessonSteps } from '../src/core/lesson-plan';
import { LESSON_LIMITS } from '../src/core/lesson-room';
import { cleanText } from '../src/core/classroom-room';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } }));

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const src = readSources(root);
const lessons = src.packs.flatMap((p) => p.items).filter((i) => i.learn);

describe('the note for the adult of a LEARN IT lesson (D-269)', () => {
  it('is in Hindi and Gujarati for all 305 lessons, with the numbers of the English', async () => {
    expect(lessons).toHaveLength(305);
    const digits = (s: string) => (s.match(/\d+/g) ?? []).join(' ');
    const bad: string[] = [];
    for (const lang of ['hi', 'gu']) {
      await loadLessonTexts(lang);
      for (const l of lessons) {
        for (const c of chunksFor(l.id, l.ageBands)) await loadLessonChunk(lang, c);
        const note = lessonText(l, lang).adultNote ?? '';
        if (note === l.adultNote || !LESSON_SCRIPTS[lang].test(note)) bad.push(`${lang} ${l.id}: English`);
        else if (digits(note) !== digits(l.adultNote!)) bad.push(`${lang} ${l.id}: ${digits(l.adultNote!)} | ${digits(note)}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('Teach together: the translated lessons and activities fit what a child device may be sent, nothing is cut', async () => {
    const bad: string[] = [];
    const cut = (s: string, max: number) => cleanText(s, max) !== cleanText(s, 1e6);
    for (const lang of ['en', 'hi', 'gu'])
      for (const i of src.packs.flatMap((p) => p.items)) {
        if (lang !== 'en') {
          for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        }
        const item = inFraming(lessonText(i, lang), 'young');
        if (cut(item.title, LESSON_LIMITS.title)) bad.push(`${lang} ${i.id} title ${item.title.length}`);
        for (const s of lessonSteps(item)) {
          if (cut(s.text, LESSON_LIMITS.text)) bad.push(`${lang} ${i.id} ${s.kind} ${s.text.length}`);
          for (const o of s.options ?? []) if (cut(o, LESSON_LIMITS.option)) bad.push(`${lang} ${i.id} option ${o.length}`);
        }
      }
    expect(bad).toEqual([]);
  });
  it('is a build error when it is missing or still English', () => {
    const l = lessons.find((x) => x.id === 'sf-l-circuits')!;
    const en = lessonSkeleton(l) as { learn: unknown; adultNote: string };
    expect(en.adultNote).toBe(l.adultNote);
    const errs = (tr: unknown) => {
      const e: string[] = [];
      checkLessonTranslation(en, tr, l.id, LESSON_SCRIPTS.hi, e);
      return e.filter((x) => x.includes('adultNote'));
    };
    expect(errs({ learn: en.learn })).toEqual(['sf-l-circuits.adultNote: missing, so the English would show']);
    expect(errs(en)).toEqual(['sf-l-circuits.adultNote: not translated']);
  });
});

describe('the server deletes a group with what belongs to it (D-270)', () => {
  let env: Env;
  let token: string;
  const call = async (path: string, body: unknown) => {
    const res = await handleApi(
      new Request(`http://localhost/api${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.47.0.1', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) }),
      env,
    );
    return { status: res.status, body: (await res.json()) as any };
  };
  const signup = async (email: string) => {
    token = '';
    token = (await call('/auth/signup', { email, password: 'a long family password', consent: true })).body.token;
  };
  const sync = async (...changes: SyncRecord[]) => (await call('/sync', { cursor: 0, changes })).body.changes as SyncRecord[];
  const rec = (kind: SyncRecord['kind'], id: string, data: object, updatedAt = 1000): SyncRecord => ({ kind, id, updatedAt, data: { id, updatedAt, ...data } });
  const group = (id: string, updatedAt = 1000) => rec('group', id, { name: `Class ${id}`, kind: 'classroom', childIds: ['c1'] }, updatedAt);
  const parts = (g: string, t = 1000) => [
    rec('assignment', `a-${g}`, { groupId: g, itemId: `secret-item-${g}`, childIds: [], createdAt: 1 }, t),
    { ...rec('attendance', `${g}:2026-12-30`, {}, t), data: { groupId: g, day: '2026-12-30', childIds: ['c1'] } },
    rec('classNote', `n-${g}`, { day: '2026-12-30', itemId: 'x', title: `Moon ${g}`, groupId: g, rows: [{ question: 'Q', options: ['a'], counts: [1] }], createdAt: 1 }, t),
  ];
  const gone = (id: string, updatedAt = 2000): SyncRecord => ({ kind: 'group', id, updatedAt, deleted: true, data: {} });
  beforeEach(async () => {
    env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
    await signup('parent@example.org');
  });

  it('blanks its assignments, attendance and class notes, and nothing else', async () => {
    const child = rec('child', 'c1', { name: 'Asha' });
    const event: SyncRecord = { kind: 'event', id: 'e1', updatedAt: 1000, data: { id: 'e1', childId: 'c1', type: 'completed', groupId: 'g1' } };
    const loose = rec('classNote', 'n-loose', { day: '2026-12-30', itemId: 'x', title: 'No group', rows: [], createdAt: 1 });
    await sync(child, event, loose, group('g1'), group('g2'), ...parts('g1'), ...parts('g2'));
    // The deleting device sends only the group's marker.
    const out = await sync(gone('g1'));
    const by = new Map(out.map((r) => [r.id, r]));
    for (const id of ['a-g1', 'g1:2026-12-30', 'n-g1']) {
      const r = by.get(id)!;
      expect(r.deleted, id).toBe(true);
      expect(r.updatedAt).toBe(2000);
      expect(r.data, id).toEqual(blankData(r.kind, r.id, {}, 2000));
    }
    expect(JSON.stringify(out)).not.toMatch(/secret-item-g1|Moon g1|Class g1/);
    for (const id of ['c1', 'e1', 'n-loose', 'g2', 'a-g2', 'g2:2026-12-30', 'n-g2']) expect(by.get(id)?.deleted, id).toBe(false);
  });
  it('refuses what an offline device adds to it later, also when that device edits the group itself (D-279)', async () => {
    await sync(group('g1'), gone('g1'));
    expect((await sync(...parts('g1', 3000))).map((r) => r.id)).toEqual(['g1']);
    const back = await sync(...parts('g1', 4000), group('g1', 5000));
    expect(back.map((r) => [r.id, r.deleted])).toEqual([['g1', true]]);
  });
  it('never touches another account', async () => {
    await sync(group('g1'), ...parts('g1'));
    const mine = token;
    await signup('other@example.org');
    await sync(gone('g1'));
    token = mine;
    expect((await sync()).every((r) => !r.deleted)).toBe(true);
  });

  it('blanks an old marker when its own account syncs, never a live record or another account (D-271)', async () => {
    await sync(rec('child', 'live', { name: 'Ira' }));
    const mine = await env.DB.prepare('SELECT id FROM accounts').first<{ id: string }>();
    const old = (account: string, kind: string, id: string, data: object) =>
      env.DB.prepare('INSERT INTO records (account_id, kind, id, child_id, updated_at, deleted, data, seq) VALUES (?, ?, ?, NULL, 5, 1, ?, 1)').bind(account, kind, id, JSON.stringify(data)).run();
    await old(mine!.id, 'child', 'c9', { id: 'c9', name: 'Oldname', deleted: true });
    await old(mine!.id, 'classNote', 'n9', { id: 'n9', title: 'Oldname note', rows: [] });
    await signup('other@example.org');
    const other = await env.DB.prepare('SELECT id FROM accounts WHERE id <> ?').bind(mine!.id).first<{ id: string }>();
    await old(other!.id, 'child', 'c9', { id: 'c9', name: 'Otherold' });
    const all = async () => JSON.stringify((await env.DB.prepare('SELECT * FROM records').all()).results);
    token = (await call('/auth/login', { email: 'parent@example.org', password: 'a long family password' })).body.token;
    // The device is up to date, so the marker would not be sent again: it is blanked all the same.
    await call('/sync', { cursor: 999, changes: [] });
    const now = await all();
    expect(now).not.toContain('Oldname');
    expect(now).toContain('Otherold');
    expect(now).toContain('Ira');
    // A second sync has nothing left to write.
    const batch = vi.spyOn(env.DB, 'batch');
    await call('/sync', { cursor: 999, changes: [] });
    expect(batch).not.toHaveBeenCalled();
  });
});

describe('the device deletes a group (D-270)', () => {
  it('leaves markers to sync, keeps the children, and clears what another device added', async () => {
    const store = await import('../src/data/store');
    const note = (id: string, groupId?: string) => ({ id, day: '2026-12-30', itemId: 'x', title: `Moon ${id}`, groupId, rows: [], createdAt: 1, updatedAt: 1 });
    const g = (id: string, name: string) => ({ id, name, kind: 'classroom' as const, childIds: ['c1'], updatedAt: 1 });
    const base = store.emptyState();
    store.setState(
      {
        ...base,
        children: { c1: { id: 'c1', name: 'Ira', updatedAt: 1 } as any },
        events: [{ id: 'e1', childId: 'c1', type: 'completed', at: 1, groupId: 'g1' } as any],
        groups: { g1: g('g1', 'Class 5'), g2: g('g2', 'Class 6') },
        assignments: { a1: { id: 'a1', groupId: 'g1', itemId: 'secret', childIds: [], createdAt: 1, updatedAt: 1 }, a2: { id: 'a2', groupId: 'g2', itemId: 'kept', childIds: [], createdAt: 1, updatedAt: 1 } },
        attendance: { g1: { '2026-12-30': ['c1'] }, g2: { '2026-12-30': ['c1'] } },
        attendanceAt: { 'g1:2026-12-30': 1, 'g2:2026-12-30': 1 },
        classNotes: { n1: note('n1', 'g1'), n2: note('n2', 'g2'), n3: note('n3') },
        questions: [{ id: 'q1', text: 'Why?', by: 'Class 5', votes: 0, answered: false }],
      },
      { save: false },
    );
    store.deleteGroup('g1');
    const s = store.getState();
    expect([...s.sync.dirty].sort()).toEqual(['assignment:a1', 'attendance:g1:2026-12-30', 'classNote:n1', 'group:g1']);
    for (const k of s.sync.dirty) {
      const r = store.recordFor(s, k)!;
      expect(r.deleted, k).toBe(true);
      expect(r.data, k).toEqual(blankData(r.kind, r.id, {}, r.updatedAt));
      expect(r.updatedAt, k).toBeGreaterThan(1);
      expect(store.allRecordKeys(s)).toContain(k);
    }
    expect(JSON.stringify(s)).not.toMatch(/Class 5|secret|Moon n1/);
    expect(s.children.c1.name).toBe('Ira');
    expect(s.events).toHaveLength(1);
    expect(s.attendance).toEqual({ g2: { '2026-12-30': ['c1'] } });
    expect([s.assignments.a2.itemId, s.classNotes!.n2.title, s.classNotes!.n3.title]).toEqual(['kept', 'Moon n2', 'Moon n3']);
    // Another device had added an assignment and a day before it heard of it.
    store.applyRemote([
      { kind: 'assignment', id: 'a3', updatedAt: 9e12, data: { id: 'a3', groupId: 'g1', itemId: 'late', childIds: [], createdAt: 1, updatedAt: 9e12 } },
      { kind: 'attendance', id: 'g1:2026-12-31', updatedAt: 9e12, data: { groupId: 'g1', day: '2026-12-31', childIds: ['c1'] } },
    ]);
    expect(store.getState().assignments.a3.deleted).toBe(true);
    expect(JSON.stringify(store.getState())).not.toContain('late');
    expect(store.getState().attendance.g1).toBeUndefined();
    // And this device hears that another one deleted g2: one marker is enough.
    store.applyRemote([{ kind: 'group', id: 'g2', updatedAt: 9e12, deleted: true, data: {} }]);
    expect(JSON.stringify(store.getState())).not.toMatch(/Class 6|kept|Moon n2/);
    expect(store.getState().attendance).toEqual({});
    expect(store.getState().children.c1.name).toBe('Ira');
  });
  it('no classroom screen shows a deleted group', () => {
    for (const f of ['ladder', 'letter', 'present', 'report']) expect(text(`src/app/classroom/${f}.tsx`)).toContain('!s.groups[groupId]?.deleted');
  });
});

describe('small things on the career cards (D-268)', () => {
  it('a career for ages 3 to 5 that offers coins, beans or buttons has the choking line', () => {
    const careers = JSON.parse(text('content/careers.json')) as { id: string; ageBands: string[]; tryAtHome: string[]; smallThings?: string }[];
    const small = careers.filter((c) => c.ageBands.includes('3-5') && /\b(coins?|beans?|beads?|buttons?|pebbles|marbles|pasta|grapes|seeds)\b/i.test(c.tryAtHome.slice(0, 2).join(' ')));
    expect(small.map((c) => c.id).sort()).toEqual(['civil-engineer', 'farmer', 'fashion-designer']);
    for (const c of small) expect(c.smallThings, c.id).toBe('things');
    expect(text('src/app/learn/[childId]/careers.tsx')).toContain("{band === '3-5' ? <SmallThingsNote kind={c.smallThings} /> : null}");
  });
});
