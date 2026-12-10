/**
 * D-114: a request already past the session check when its account is deleted must write nothing.
 * The round 10 live e2e left one classNote record for a deleted account: a sync was in flight when
 * the test deleted its account. These tests delete the account at the worst moment (right before
 * the write statements run) and check that no row keyed by that account id is left anywhere.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi, type D1Like, type D1Stmt, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';

type Hooked = D1Stmt & { inner: D1Stmt; sql: string };

/** A D1 wrapper that runs `fn` once, just before the first statement whose SQL matches `re` executes. */
function racingDb(db: D1Like) {
  let hook: { re: RegExp; fn: () => Promise<void> } | null = null;
  const fire = async (sql: string) => {
    if (hook && hook.re.test(sql)) {
      const h = hook;
      hook = null;
      await h.fn();
    }
  };
  const wrap = (inner: D1Stmt, sql: string): Hooked => ({
    inner,
    sql,
    bind: (...v: unknown[]) => wrap(inner.bind(...v), sql),
    first: async <T,>() => {
      await fire(sql);
      return inner.first<T>();
    },
    all: async <T,>() => {
      await fire(sql);
      return inner.all<T>();
    },
    run: async () => {
      await fire(sql);
      return inner.run();
    },
  });
  const wrapped: D1Like = {
    prepare: (sql: string) => wrap(db.prepare(sql), sql),
    async batch(stmts: D1Stmt[]) {
      for (const s of stmts) await fire((s as Hooked).sql);
      return db.batch(stmts.map((s) => (s as Hooked).inner));
    },
  };
  return {
    db: wrapped,
    raw: db,
    on(re: RegExp, fn: () => Promise<void>) {
      hook = { re, fn };
    },
    armed: () => hook !== null,
  };
}

let race: ReturnType<typeof racingDb>;
let env: Env;
let ip = 10;
beforeEach(() => {
  race = racingDb(createTestDb());
  env = { DB: race.db, PASSWORD_ITERATIONS: '2000' };
  ip++;
});

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await handleApi(
    new Request(`http://localhost/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.9.0.${ip}`, origin: 'http://localhost', ...(token ? { authorization: `Bearer ${token}` } : {}) },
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
/** Deletes the account through the real API route, as the app and the e2e tests do. */
const deleteNow = (token: string) => async () => {
  const r = await call('DELETE', '/account', undefined, token);
  expect(r.status).toBe(200);
};

/** Every row anywhere that is keyed by this account id. */
async function rowsFor(id: string) {
  const q = async (sql: string, ...args: unknown[]) => ((await race.raw.prepare(sql).bind(...args).first<{ n: number }>())?.n ?? 0);
  return {
    accounts: await q('SELECT COUNT(*) AS n FROM accounts WHERE id = ?', id),
    records: await q('SELECT COUNT(*) AS n FROM records WHERE account_id = ?', id),
    sessions: await q('SELECT COUNT(*) AS n FROM sessions WHERE account_id = ?', id),
    keys: await q('SELECT COUNT(*) AS n FROM progress_keys WHERE account_id = ?', id),
    snapshots: await q('SELECT COUNT(*) AS n FROM passport_snapshots WHERE account_id = ?', id),
    links: await q('SELECT COUNT(*) AS n FROM tutor_links WHERE parent_account_id = ? OR tutor_account_id = ?', id, id),
    passkeys: await q('SELECT COUNT(*) AS n FROM passkeys WHERE account_id = ?', id),
    challenges: await q('SELECT COUNT(*) AS n FROM webauthn_challenges WHERE account_id = ?', id),
    rateLimits: await q("SELECT COUNT(*) AS n FROM rate_limits WHERE key LIKE '%' || ? || '%'", id),
    // Round 14 (D-129): tutor session notes belong to the family (the parent's account).
    tutorNotes: await q('SELECT COUNT(*) AS n FROM tutor_notes WHERE parent_account_id = ?', id),
  };
}
const NONE = { accounts: 0, records: 0, sessions: 0, keys: 0, snapshots: 0, links: 0, passkeys: 0, challenges: 0, rateLimits: 0, tutorNotes: 0 };

const childRec = (id: string, updatedAt = 1000) => ({ kind: 'child', id, updatedAt, data: { id, name: id, health: { modules: {} }, interests: [] } });
const classNote = (id: string) => ({ kind: 'classNote', id, updatedAt: 2000, data: { id, groupId: 'g1', at: 2000, answered: 3, right: 2 } });

describe('parent sync racing an account delete (D-114)', () => {
  it('a sync whose writes start after the account was deleted writes nothing and leaves no row', async () => {
    const a = await signup('race-1@example.org');
    race.on(/^UPDATE accounts SET seq/, deleteNow(a.token));
    const r = await call('POST', '/sync', { cursor: 0, changes: [classNote('n1'), childRec('c1')] }, a.token);
    expect(race.armed()).toBe(false); // the delete really ran in the middle of the sync
    expect(r.status).toBe(401);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('a sync that passed the session check just before the delete writes nothing', async () => {
    const a = await signup('race-2@example.org');
    race.on(/FROM sessions WHERE token_hash/, deleteNow(a.token));
    // The hook fires on the session lookup of this very request, so the delete runs between the
    // check and everything after it; the session lookup itself then finds no session.
    const r = await call('POST', '/sync', { cursor: 0, changes: [classNote('n2')] }, a.token);
    expect(r.status).toBe(401);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('a child delete clean-up racing an account delete leaves nothing behind', async () => {
    const a = await signup('race-3@example.org');
    expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('c1')] }, a.token)).status).toBe(200);
    race.on(/^UPDATE accounts SET seq/, deleteNow(a.token));
    const r = await call('POST', '/sync', { cursor: 0, changes: [{ ...childRec('c1', 5000), deleted: true }] }, a.token);
    expect(r.status).toBe(401);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('without a race the sync still numbers records in order', async () => {
    const a = await signup('race-4@example.org');
    const r = await call('POST', '/sync', { cursor: 0, changes: [childRec('c1'), childRec('c2'), classNote('n3')] }, a.token);
    expect(r.status).toBe(200);
    expect(r.body.cursor).toBe(3);
    expect(r.body.changes.map((c: any) => c.id)).toEqual(['c1', 'c2', 'n3']);
    const again = await call('POST', '/sync', { cursor: 3, changes: [childRec('c3')] }, a.token);
    expect(again.body.cursor).toBe(4);
    expect(again.body.changes.map((c: any) => c.id)).toEqual(['c3']);
  });
});

describe('tutor sync racing an account delete (D-114)', () => {
  async function linked() {
    const parent = await signup('race-parent@example.org');
    expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('asha')] }, parent.token)).status).toBe(200);
    const inv = await call('POST', '/tutors', { childIds: ['asha'], label: 'Tutor', familyLabel: 'Fam' }, parent.token);
    expect(inv.status).toBe(201);
    const tutor = await signup('race-tutor@example.org');
    expect((await call('POST', '/tutor/accept', { code: inv.body.code }, tutor.token)).status).toBe(200);
    return { parent, tutor, linkId: inv.body.id as string };
  }
  const tutorEvent = (id: string) => ({ kind: 'event', id, updatedAt: 3000, data: { id, childId: 'asha', type: 'completed', at: 3000 } });

  it('the parent account deleted mid-sync: the tutor write leaves no row', async () => {
    const { parent, tutor, linkId } = await linked();
    race.on(/^UPDATE accounts SET seq/, deleteNow(parent.token));
    const r = await call('POST', `/tutor/links/${linkId}/sync`, { cursor: 0, changes: [tutorEvent('t1')] }, tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(403); // the link went with the parent account: the tutor device forgets the family
    expect(await rowsFor(parent.id)).toEqual(NONE);
  });

  it('the tutor account deleted mid-sync: nothing is written into the parent account', async () => {
    const { parent, tutor, linkId } = await linked();
    const before = await rowsFor(parent.id);
    race.on(/^UPDATE accounts SET seq/, deleteNow(tutor.token));
    const r = await call('POST', `/tutor/links/${linkId}/sync`, { cursor: 0, changes: [tutorEvent('t2')] }, tutor.token);
    expect(r.status).toBe(403);
    expect(await rowsFor(tutor.id)).toEqual(NONE);
    const after = await rowsFor(parent.id);
    expect(after.records).toBe(before.records); // the tutor's event was not written
    expect(after.links).toBe(0); // the link went with the tutor account
  });

  // Round 14 (D-129): a tutor session note is written in one statement that checks both accounts,
  // the link and the shared child.
  const note = (id: string) => ({ id, childId: 'asha', at: Date.now() - 60_000, minutes: 30, practised: 'Halves with a pizza', wentWell: '', next: '', stepIds: [] });

  it('a tutor note racing the parent account delete leaves no note', async () => {
    const { parent, tutor, linkId } = await linked();
    race.on(/^INSERT OR IGNORE INTO tutor_notes/, deleteNow(parent.token));
    const r = await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-1'), tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(403);
    expect(await rowsFor(parent.id)).toEqual(NONE);
  });

  it('a tutor note racing the tutor account delete is not written', async () => {
    const { parent, tutor, linkId } = await linked();
    race.on(/^INSERT OR IGNORE INTO tutor_notes/, deleteNow(tutor.token));
    const r = await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-2'), tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(403);
    expect(await rowsFor(tutor.id)).toEqual(NONE);
    expect((await rowsFor(parent.id)).tutorNotes).toBe(0);
  });

  it('a tutor note racing the child delete is not written', async () => {
    const { parent, tutor, linkId } = await linked();
    race.on(/^INSERT OR IGNORE INTO tutor_notes/, async () => {
      expect((await call('POST', '/sync', { cursor: 0, changes: [{ ...childRec('asha', 9000), deleted: true }] }, parent.token)).status).toBe(200);
    });
    const r = await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-3'), tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(404);
    expect((await rowsFor(parent.id)).tutorNotes).toBe(0);
  });

  // Round 15 (D-136): a tutor's change or delete of their own note is one statement that checks both
  // accounts, the link, the shared child and the 24 hours.
  const TUTOR_UPDATE = /^UPDATE tutor_notes SET practised/;
  const TUTOR_DELETE = /^DELETE FROM tutor_notes\s+WHERE parent_account_id = \? AND id = \? AND tutor_link_id/;
  const change = { practised: 'Changed text', wentWell: '', next: '', stepIds: [] };
  const textOf = async (id: string) => (await race.raw.prepare('SELECT practised FROM tutor_notes WHERE id = ?').bind(id).first<{ practised: string }>())?.practised;

  it("a tutor's change racing the tutor account delete changes nothing", async () => {
    const { parent, tutor, linkId } = await linked();
    expect((await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-4'), tutor.token)).status).toBe(201);
    race.on(TUTOR_UPDATE, deleteNow(tutor.token));
    const r = await call('PUT', `/tutor/links/${linkId}/notes/note-race-4`, change, tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(403);
    expect(await textOf('note-race-4')).toBe('Halves with a pizza');
    expect(await rowsFor(tutor.id)).toEqual(NONE);
    expect((await rowsFor(parent.id)).tutorNotes).toBe(1); // the family keeps the note
  });

  it("a tutor's delete racing the parent account delete leaves no row", async () => {
    const { parent, tutor, linkId } = await linked();
    await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-5'), tutor.token);
    race.on(TUTOR_DELETE, deleteNow(parent.token));
    const r = await call('DELETE', `/tutor/links/${linkId}/notes/note-race-5`, undefined, tutor.token);
    expect(race.armed()).toBe(false);
    expect(r.status).toBe(403);
    expect(await rowsFor(parent.id)).toEqual(NONE);
  });

  it("a tutor's change racing the parent deleting the note does not bring it back", async () => {
    const { parent, tutor, linkId } = await linked();
    await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-6'), tutor.token);
    race.on(TUTOR_UPDATE, async () => {
      expect((await call('DELETE', '/tutor-notes/note-race-6', undefined, parent.token)).status).toBe(200);
    });
    const r = await call('PUT', `/tutor/links/${linkId}/notes/note-race-6`, change, tutor.token);
    expect(race.armed()).toBe(false);
    expect([r.status, r.body.error]).toEqual([404, 'note_not_found']);
    expect((await rowsFor(parent.id)).tutorNotes).toBe(0);
  });

  it("a tutor's change racing the parent unsharing the child changes nothing", async () => {
    const { parent, tutor, linkId } = await linked();
    expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('kabir')] }, parent.token)).status).toBe(200);
    await call('POST', `/tutor/links/${linkId}/notes`, note('note-race-7'), tutor.token);
    race.on(TUTOR_UPDATE, async () => {
      expect((await call('PUT', `/tutors/${linkId}`, { childIds: ['kabir'] }, parent.token)).status).toBe(200);
    });
    const r = await call('PUT', `/tutor/links/${linkId}/notes/note-race-7`, change, tutor.token);
    expect(race.armed()).toBe(false);
    expect([r.status, r.body.error]).toEqual([404, 'child_not_shared']);
    expect(await textOf('note-race-7')).toBe('Halves with a pizza');
  });
});

describe('other per-account writes racing an account delete (D-114)', () => {
  async function withChild() {
    const a = await signup('race-other@example.org');
    expect((await call('POST', '/sync', { cursor: 0, changes: [childRec('c1')] }, a.token)).status).toBe(200);
    return a;
  }

  it('Progress Key', async () => {
    const a = await withChild();
    race.on(/^INSERT INTO progress_keys/, deleteNow(a.token));
    const r = await call('POST', '/keys', { childId: 'c1', code: 'ABCDEFGHJKLMNPQR' }, a.token);
    expect(r.status).toBe(404);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('passport snapshot', async () => {
    const a = await withChild();
    race.on(/^INSERT OR REPLACE INTO passport_snapshots/, deleteNow(a.token));
    const r = await call('PUT', '/passport-snapshot/c1', { version: 1, name: 'c1' }, a.token);
    expect(r.status).toBe(404);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('tutor invite', async () => {
    const a = await withChild();
    race.on(/^INSERT INTO tutor_links/, deleteNow(a.token));
    const r = await call('POST', '/tutors', { childIds: ['c1'] }, a.token);
    expect(r.status).toBe(401);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('accepting an invite as the account is deleted', async () => {
    const p = await withChild();
    const inv = await call('POST', '/tutors', { childIds: ['c1'] }, p.token);
    const t = await signup('race-accept@example.org');
    race.on(/^UPDATE tutor_links SET tutor_account_id/, deleteNow(t.token));
    const r = await call('POST', '/tutor/accept', { code: inv.body.code }, t.token);
    expect(r.status).toBe(404);
    expect(await rowsFor(t.id)).toEqual(NONE);
  });

  it('passkey registration challenge', async () => {
    const a = await withChild();
    race.on(/^DELETE FROM webauthn_challenges WHERE expires_at/, deleteNow(a.token));
    await call('POST', '/passkeys/register/options', {}, a.token);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });

  it('a sign-in racing the delete gets no session', async () => {
    const a = await signup('race-login@example.org');
    race.on(/^INSERT INTO sessions/, deleteNow(a.token));
    const r = await call('POST', '/auth/login', { email: 'race-login@example.org', password: 'a long family password' });
    expect(r.status).toBe(401);
    expect(await rowsFor(a.id)).toEqual(NONE);
  });
});
