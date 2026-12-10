/** Round 14 (D-129): tutor session notes the parent sees (API, migration 0004, and the pure helpers). */
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { cleanNoteText, cleanStepIds, NOTE_FIELD_MAX, noteStepChoices, notesForChild, notesInPeriod, type TutorNote } from '../src/core/engine/tutor-notes';
import { catalog, child as makeChild } from './helpers';
import { dayKey } from '../src/core/screen-time';

let env: Env;
let ip = 40;
beforeEach(() => {
  env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
  ip++;
});

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await handleApi(
    new Request(`http://localhost/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.4.0.${ip}`, ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  );
  return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
}
async function signup(email: string) {
  const r = await call('POST', '/auth/signup', { email, password: 'a long family password', consent: true });
  expect(r.status).toBe(201);
  return { token: r.body.token as string, id: r.body.accountId as string };
}
const childRec = (id: string, updatedAt = 1000) => ({ kind: 'child', id, updatedAt, data: { id, name: id, health: { modules: {} }, interests: [] } });

async function linked() {
  const parent = await signup('notes-parent@example.org');
  expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('asha'), childRec('kabir')] }, parent.token)).status).toBe(200);
  const inv = await call('POST', '/tutors', { childIds: ['asha'], label: 'Maths tutor', familyLabel: 'Fam' }, parent.token);
  expect(inv.status).toBe(201);
  const tutor = await signup('notes-tutor@example.org');
  expect((await call('POST', '/tutor/accept', { code: inv.body.code }, tutor.token)).status).toBe(200);
  return { parent, tutor, linkId: inv.body.id as string };
}
let n = 0;
const note = (extra: Record<string, unknown> = {}) => ({
  id: `note-${++n}-abcdefgh`,
  childId: 'asha',
  at: Date.now() - 3600_000,
  minutes: 45,
  practised: 'Halves and quarters with a paper pizza',
  wentWell: 'Named every quarter without help',
  next: 'Try thirds next time',
  stepIds: ['mf-fractions-equal-parts'],
  ...extra,
});

describe('tutor session notes (D-129)', () => {
  it('migration 0004 is additive: it only creates a table and indexes', () => {
    const sql = readFileSync(join(__dirname, '..', 'api', 'migrations', '0004_tutor_notes.sql'), 'utf8').replace(/--.*$/gm, '');
    const statements = sql.split(';').map((s) => s.trim()).filter(Boolean);
    expect(statements.length).toBe(3);
    for (const s of statements) expect(s).toMatch(/^CREATE (TABLE|INDEX) IF NOT EXISTS/);
  });

  it('a tutor writes a note about a shared child; the parent and the tutor read it, labelled with the tutor', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    const w = await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    expect(w.status).toBe(201);
    const p = await call('GET', '/tutor-notes', undefined, parent.token);
    expect(p.status).toBe(200);
    expect(p.body.notes).toHaveLength(1);
    expect(p.body.notes[0]).toMatchObject({ id: body.id, childId: 'asha', tutorLinkId: linkId, tutorLabel: 'Maths tutor', minutes: 45, practised: body.practised, wentWell: body.wentWell, next: body.next, stepIds: body.stepIds });
    const t = await call('GET', `/tutor/links/${linkId}/notes`, undefined, tutor.token);
    expect(t.body.notes.map((x: TutorNote) => x.id)).toEqual([body.id]);
    // A retry of the same note writes nothing new.
    const again = await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    expect(again.status).toBe(200);
    expect(again.body.existed).toBe(true);
    expect((await call('GET', '/tutor-notes', undefined, parent.token)).body.notes).toHaveLength(1);
  });

  it('refuses notes about a child the link does not share, empty notes, and bad dates or minutes', async () => {
    const { tutor, linkId } = await linked();
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ childId: 'kabir' }), tutor.token)).status).toBe(404);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ practised: ' ', wentWell: '', next: '' }), tutor.token)).body.error).toBe('empty_note');
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ at: Date.now() - 100 * 86400_000 }), tutor.token)).status).toBe(400);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ at: Date.now() + 3 * 86400_000 }), tutor.token)).status).toBe(400);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ minutes: 0 }), tutor.token)).status).toBe(400);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ minutes: 2.5 }), tutor.token)).status).toBe(400);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ id: 'x' }), tutor.token)).status).toBe(400);
  });

  it('cleans the texts and the step ids on the server', async () => {
    const { parent, tutor, linkId } = await linked();
    const long = 'a'.repeat(NOTE_FIELD_MAX + 50);
    const w = await call('POST', `/tutor/links/${linkId}/notes`, note({ practised: `Line one\nline two\u0007`, wentWell: long, next: 42, stepIds: ['ok-step', 'ok-step', 'BAD STEP', 7, 'a', 'b', 'c', 'd', 'e', 'f'], minutes: undefined }), tutor.token);
    expect(w.status).toBe(201);
    const [x] = (await call('GET', '/tutor-notes', undefined, parent.token)).body.notes;
    expect(x.practised).toBe('Line one line two');
    expect(x.wentWell).toHaveLength(NOTE_FIELD_MAX);
    expect(x.next).toBe('');
    expect(x.stepIds).toEqual(['ok-step', 'a', 'b', 'c', 'd', 'e']);
    expect(x.minutes).toBeUndefined();
  });

  it('only the family and its tutor read the notes; a tutor cannot delete one; the parent can', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    const other = await signup('notes-other@example.org');
    expect((await call('GET', '/tutor-notes', undefined, other.token)).body.notes).toEqual([]);
    expect((await call('GET', `/tutor/links/${linkId}/notes`, undefined, other.token)).status).toBe(403);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note(), other.token)).status).toBe(403);
    // The tutor's DELETE only ever reaches the tutor's own family (none here): the note stays.
    expect((await call('DELETE', `/tutor-notes/${body.id}`, undefined, tutor.token)).status).toBe(200);
    expect((await call('GET', '/tutor-notes', undefined, parent.token)).body.notes).toHaveLength(1);
    expect((await call('DELETE', `/tutor-notes/${body.id}`, undefined, parent.token)).status).toBe(200);
    expect((await call('GET', '/tutor-notes', undefined, parent.token)).body.notes).toHaveLength(0);
  });

  it('removing the tutor ends their access but the parent keeps the notes; unsharing a child hides that child from the tutor', async () => {
    const { parent, tutor, linkId } = await linked();
    await call('POST', `/tutor/links/${linkId}/notes`, note(), tutor.token);
    expect((await call('PUT', `/tutors/${linkId}`, { childIds: ['kabir'] }, parent.token)).status).toBe(200);
    expect((await call('GET', `/tutor/links/${linkId}/notes`, undefined, tutor.token)).body.notes).toEqual([]);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note(), tutor.token)).status).toBe(404);
    expect((await call('DELETE', `/tutors/${linkId}`, undefined, parent.token)).status).toBe(200);
    expect((await call('GET', `/tutor/links/${linkId}/notes`, undefined, tutor.token)).status).toBe(403);
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note({ childId: 'kabir' }), tutor.token)).status).toBe(403);
    const p = (await call('GET', '/tutor-notes', undefined, parent.token)).body.notes;
    expect(p).toHaveLength(1);
    expect(p[0].tutorLabel).toBe('Maths tutor');
  });

  it('deleting a child or the parent account deletes the notes; deleting the tutor account keeps them for the family', async () => {
    const { parent, tutor, linkId } = await linked();
    await call('POST', `/tutor/links/${linkId}/notes`, note(), tutor.token);
    const exp = await call('GET', '/account/export', undefined, parent.token);
    expect(exp.body.tutorNotes.family).toHaveLength(1);
    const texp = await call('GET', '/account/export', undefined, tutor.token);
    expect(texp.body.tutorNotes.writtenAsTutor).toHaveLength(1);
    expect((await call('DELETE', '/account', undefined, tutor.token)).status).toBe(200);
    const kept = (await call('GET', '/tutor-notes', undefined, parent.token)).body.notes;
    expect(kept).toHaveLength(1);
    expect(JSON.stringify(kept)).not.toContain(tutor.id);
    expect((await call('POST', '/sync', { cursor: 0, changes: [{ ...childRec('asha', 5000), deleted: true }] }, parent.token)).status).toBe(200);
    expect((await call('GET', '/tutor-notes', undefined, parent.token)).body.notes).toHaveLength(0);

    // A second family: account delete takes the notes with it.
    const p2 = await signup('notes-parent2@example.org');
    await call('POST', '/sync', { cursor: 0, changes: [childRec('mira')] }, p2.token);
    const inv = await call('POST', '/tutors', { childIds: ['mira'], label: 'Reading tutor' }, p2.token);
    const t2 = await signup('notes-tutor2@example.org');
    await call('POST', '/tutor/accept', { code: inv.body.code }, t2.token);
    expect((await call('POST', `/tutor/links/${inv.body.id}/notes`, note({ childId: 'mira' }), t2.token)).status).toBe(201);
    expect((await call('DELETE', '/account', undefined, p2.token)).status).toBe(200);
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM tutor_notes WHERE parent_account_id = ?').bind(p2.id).first<{ n: number }>();
    expect(left?.n).toBe(0);
  });
});

describe('tutor note helpers (D-129)', () => {
  const mk = (id: string, childId: string, at: number, createdAt = at): TutorNote => ({ id, childId, tutorLinkId: 'l', tutorLabel: 'T', at, practised: 'x', wentWell: '', next: '', stepIds: [], createdAt });

  it('cleans text and step ids', () => {
    expect(cleanNoteText('  a\n\tb  ')).toBe('a b');
    expect(cleanNoteText(5)).toBe('');
    expect(cleanStepIds(['a-b', 'a-b', 'A', '', 3])).toEqual(['a-b']);
  });

  it('lists a child newest first and picks the letter period by session day', () => {
    const day = 86400_000;
    const now = Date.UTC(2026, 11, 10, 12);
    const notes = [mk('a', 'c1', now - 9 * day), mk('b', 'c1', now - 1 * day), mk('c', 'c2', now), mk('d', 'c1', now - 1 * day, now), mk('e', 'c1', now - 3 * day), mk('f', 'c1', now - 2 * day)];
    expect(notesForChild(notes, 'c1', 3).map((x) => x.id)).toEqual(['d', 'b', 'f']);
    const p = notesInPeriod(notes, 'c1', dayKey(now - 6 * day), dayKey(now), 3);
    expect(p.total).toBe(4);
    expect(p.shown.map((x) => x.id)).toEqual(['d', 'b', 'f']);
  });

  it('offers the step to learn now in each subject, then steps passed lately', () => {
    const c = catalog();
    const kid = makeChild({ birth: '2019-01' });
    const choices = noteStepChoices(c.ladders!, [], '6-8', Date.UTC(2026, 11, 10), 8);
    expect(choices.length).toBe(6);
    expect(new Set(choices.map((s) => s.id)).size).toBe(6);
    const first = choices[0];
    const passed = noteStepChoices(c.ladders!, [{ id: 'e1', childId: kid.id, at: Date.UTC(2026, 11, 9), type: 'check', itemId: first.lessons[0], score: 1, by: 'child' }], '6-8', Date.UTC(2026, 11, 10), 8);
    expect(passed.some((s) => s.id === first.id)).toBe(true);
  });
});
