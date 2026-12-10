/**
 * Round 15 (D-136): a tutor may change or delete their own session note for 24 hours after writing it
 * (API, migration 0005, the pure helpers), and the ladder report lists the steps tutors linked.
 * The races with account deletes live in tests/sync-race.test.ts; the device queue in
 * tests/round15-note-queue.test.ts.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { applyNoteOps, NOTE_EDIT_MS, noteEditable, notedSteps, type NoteOp, type TutorNote } from '../src/core/engine/tutor-notes';

let env: Env;
let ip = 60;
beforeEach(() => {
  env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
  ip++;
});

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await handleApi(
    new Request(`http://localhost/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.15.0.${ip}`, ...(token ? { authorization: `Bearer ${token}` } : {}) },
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
  const parent = await signup('edit-parent@example.org');
  expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('asha'), childRec('kabir')] }, parent.token)).status).toBe(200);
  const inv = await call('POST', '/tutors', { childIds: ['asha', 'kabir'], label: 'Maths tutor', familyLabel: 'Fam' }, parent.token);
  expect(inv.status).toBe(201);
  const tutor = await signup('edit-tutor@example.org');
  expect((await call('POST', '/tutor/accept', { code: inv.body.code }, tutor.token)).status).toBe(200);
  return { parent, tutor, linkId: inv.body.id as string };
}
let n = 0;
const note = (extra: Record<string, unknown> = {}) => ({
  id: `edit-${++n}-abcdefgh`,
  childId: 'asha',
  at: Date.now() - 3600_000,
  minutes: 45,
  practised: 'Halves with a paper pizza',
  wentWell: 'Named every half',
  next: 'Try quarters',
  stepIds: ['mf-fractions-equal-parts'],
  ...extra,
});
const change = { practised: 'Halves and quarters with a paper pizza', wentWell: 'Named every quarter', next: 'Try thirds', stepIds: ['mf-fractions-equal-parts', 'mf-fractions-unit'] };
const parentNotes = async (token: string) => (await call('GET', '/tutor-notes', undefined, token)).body.notes as TutorNote[];
const age = (id: string, ms: number) => env.DB.prepare('UPDATE tutor_notes SET created_at = ? WHERE id = ?').bind(Date.now() - ms, id).run();

describe('a tutor changes or deletes their own note (D-136)', () => {
  it('migration 0005 is additive: it only adds a column', () => {
    const sql = readFileSync(join(__dirname, '..', 'api', 'migrations', '0005_tutor_note_edits.sql'), 'utf8').replace(/--.*$/gm, '');
    const statements = sql.split(';').map((s) => s.trim()).filter(Boolean);
    expect(statements).toEqual(['ALTER TABLE tutor_notes ADD COLUMN edited_at INTEGER']);
  });

  it('within 24 hours the tutor changes the texts and steps; the parent sees the change, marked as changed', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    expect((await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token)).status).toBe(201);
    expect((await parentNotes(parent.token))[0].editedAt).toBeUndefined();
    const r = await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token);
    expect(r.status).toBe(200);
    expect(r.body.editedAt).toBeGreaterThan(0);
    const [p] = await parentNotes(parent.token);
    expect(p).toMatchObject({ id: body.id, ...change, at: body.at, minutes: 45, tutorLabel: 'Maths tutor', editedAt: r.body.editedAt });
    const [t] = (await call('GET', `/tutor/links/${linkId}/notes`, undefined, tutor.token)).body.notes;
    expect(t.practised).toBe(change.practised);
    // Sending the same change again changes nothing more.
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token)).status).toBe(200);
    expect(await parentNotes(parent.token)).toHaveLength(1);
    // The texts are cleaned as when writing; an empty change is refused.
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, { practised: 'a\nb', wentWell: '', next: '', stepIds: ['BAD STEP', 'ok-step'] }, tutor.token)).status).toBe(200);
    expect((await parentNotes(parent.token))[0]).toMatchObject({ practised: 'a b', stepIds: ['ok-step'] });
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, { practised: ' ', wentWell: '', next: '' }, tutor.token)).body.error).toBe('empty_note');
  });

  it('within 24 hours the tutor deletes it; the parent no longer sees it; a retry answers note_not_found', async () => {
    const { parent, tutor, linkId } = await linked();
    const a = note();
    const b = note();
    await call('POST', `/tutor/links/${linkId}/notes`, a, tutor.token);
    await call('POST', `/tutor/links/${linkId}/notes`, b, tutor.token);
    expect((await call('DELETE', `/tutor/links/${linkId}/notes/${a.id}`, undefined, tutor.token)).status).toBe(200);
    expect((await parentNotes(parent.token)).map((x) => x.id)).toEqual([b.id]);
    const again = await call('DELETE', `/tutor/links/${linkId}/notes/${a.id}`, undefined, tutor.token);
    expect([again.status, again.body.error]).toEqual([404, 'note_not_found']);
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${a.id}`, change, tutor.token)).status).toBe(404);
  });

  it('after 24 hours the note belongs to the family: the tutor cannot change or delete it, the parent still can', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    await age(body.id, NOTE_EDIT_MS + 1000);
    const e = await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token);
    expect([e.status, e.body.error]).toEqual([409, 'note_too_old']);
    const d = await call('DELETE', `/tutor/links/${linkId}/notes/${body.id}`, undefined, tutor.token);
    expect([d.status, d.body.error]).toEqual([409, 'note_too_old']);
    expect((await parentNotes(parent.token))[0].practised).toBe(body.practised);
    // Just inside the window it still works.
    const fresh = note();
    await call('POST', `/tutor/links/${linkId}/notes`, fresh, tutor.token);
    await age(fresh.id, NOTE_EDIT_MS - 60_000);
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${fresh.id}`, change, tutor.token)).status).toBe(200);
    expect((await call('DELETE', `/tutor-notes/${body.id}`, undefined, parent.token)).status).toBe(200);
    expect((await parentNotes(parent.token)).map((x) => x.id)).toEqual([fresh.id]);
  });

  it('only through the link that wrote it: another tutor of the family, a stranger and the parent cannot use the tutor route', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    // A second tutor of the same family, with their own link.
    const inv2 = await call('POST', '/tutors', { childIds: ['asha'], label: 'Reading tutor' }, parent.token);
    const tutor2 = await signup('edit-tutor2@example.org');
    expect((await call('POST', '/tutor/accept', { code: inv2.body.code }, tutor2.token)).status).toBe(200);
    const other = await call('PUT', `/tutor/links/${inv2.body.id}/notes/${body.id}`, change, tutor2.token);
    expect([other.status, other.body.error]).toEqual([404, 'note_not_found']);
    expect((await call('DELETE', `/tutor/links/${inv2.body.id}/notes/${body.id}`, undefined, tutor2.token)).status).toBe(404);
    // Someone else's link, and the parent on the tutor route: the link is not theirs.
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor2.token)).status).toBe(403);
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, parent.token)).status).toBe(403);
    expect((await call('DELETE', `/tutor/links/${linkId}/notes/${body.id}`, undefined, parent.token)).status).toBe(403);
    // A bad note id never reaches the database.
    expect((await call('PUT', `/tutor/links/${linkId}/notes/x`, change, tutor.token)).status).toBe(404);
    expect((await parentNotes(parent.token))[0].practised).toBe(body.practised);
  });

  it('a child no longer shared, or a removed link, ends the tutor changing the note', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    expect((await call('PUT', `/tutors/${linkId}`, { childIds: ['kabir'] }, parent.token)).status).toBe(200);
    const e = await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token);
    expect([e.status, e.body.error]).toEqual([404, 'child_not_shared']);
    expect((await call('DELETE', `/tutor/links/${linkId}/notes/${body.id}`, undefined, tutor.token)).status).toBe(404);
    expect((await call('DELETE', `/tutors/${linkId}`, undefined, parent.token)).status).toBe(200);
    expect((await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token)).status).toBe(403);
    expect((await call('DELETE', `/tutor/links/${linkId}/notes/${body.id}`, undefined, tutor.token)).status).toBe(403);
    const kept = await parentNotes(parent.token);
    expect(kept.map((x) => x.practised)).toEqual([body.practised]);
  });

  it('the account export carries editedAt for changed notes', async () => {
    const { parent, tutor, linkId } = await linked();
    const body = note();
    await call('POST', `/tutor/links/${linkId}/notes`, body, tutor.token);
    await call('PUT', `/tutor/links/${linkId}/notes/${body.id}`, change, tutor.token);
    const exp = await call('GET', '/account/export', undefined, parent.token);
    expect(exp.body.tutorNotes.family[0].editedAt).toBeGreaterThan(0);
  });
});

const tn = (id: string, extra: Partial<TutorNote> = {}): TutorNote => ({
  id,
  childId: 'asha',
  tutorLinkId: 'l1',
  tutorLabel: 'Maths tutor',
  at: 1000,
  practised: 'p',
  wentWell: '',
  next: '',
  stepIds: [],
  createdAt: 1000,
  ...extra,
});

describe('note helpers (D-136)', () => {
  it('a note may be changed for 24 hours after the server stored it', () => {
    const now = 10 * 86400_000;
    expect(noteEditable({ createdAt: now - NOTE_EDIT_MS + 1 }, now)).toBe(true);
    expect(noteEditable({ createdAt: now - NOTE_EDIT_MS }, now)).toBe(false);
  });

  it('lays waiting changes over the notes in order; a delete hides the note', () => {
    const ops: NoteOp[] = [
      { op: 'o1', noteId: 'a', kind: 'edit', practised: 'first change', wentWell: '', next: '', stepIds: [] },
      { op: 'o2', noteId: 'a', kind: 'edit', practised: 'second change', wentWell: 'w', next: '', stepIds: ['s1'] },
      { op: 'o3', noteId: 'b', kind: 'delete' },
    ];
    const out = applyNoteOps([tn('a'), tn('b'), tn('c')], ops);
    expect(out.map((x) => x.id)).toEqual(['a', 'c']);
    expect(out[0]).toMatchObject({ practised: 'second change', wentWell: 'w', stepIds: ['s1'] });
    expect(applyNoteOps([tn('a')], [])).toEqual([tn('a')]);
  });

  it('counts the steps tutors linked about one child, with the latest session and the tutors', () => {
    const notes = [
      tn('a', { stepIds: ['s1', 's2'], at: 5000 }),
      tn('b', { stepIds: ['s1'], at: 9000, tutorLabel: 'Reading tutor' }),
      tn('c', { stepIds: ['s1'], at: 7000 }),
      tn('d', { stepIds: ['s3'], childId: 'kabir' }),
    ];
    const m = notedSteps(notes, 'asha');
    expect([...m.keys()].sort()).toEqual(['s1', 's2']);
    expect(m.get('s1')).toEqual({ notes: 3, last: 9000, tutors: ['Maths tutor', 'Reading tutor'] });
    expect(m.get('s2')).toEqual({ notes: 1, last: 5000, tutors: ['Maths tutor'] });
    expect(notedSteps(notes, 'nobody').size).toBe(0);
  });
});
