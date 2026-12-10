/**
 * Round 14 (D-129): tutor session notes the parent sees (table tutor_notes, migration 0004).
 *  - A tutor writes through an accepted link, about a child that link shares, while both accounts
 *    exist: all of it checked in the same INSERT statement (D-114), so a note can never be written for
 *    a deleted account, a removed link or a child that is no longer shared.
 *  - The tutor reads the notes of their own link (shared children only); the parent reads every note
 *    of the family and may delete one.
 *  - Round 15 (D-136): the tutor who wrote a note may change or delete it for 24 hours after the server
 *    stored it (NOTE_EDIT_HOURS), through the same link, while the child is still shared and both
 *    accounts exist, all checked in the same UPDATE or DELETE statement (D-114). After that the note
 *    belongs to the family's record (as D-058): only the parent may delete it. A changed note carries
 *    edited_at (migration 0005), so the parent sees that it was changed.
 *  - Deleting the parent account or a child deletes their notes; deleting a tutor account keeps the
 *    family's notes (no row holds the tutor's account id).
 */
import { cleanNoteText, cleanStepIds, NOTE_EDIT_MS, NOTE_FIELDS, NOTE_MAX_AGE_DAYS, NOTE_MAX_PER_LINK, noteHasText, type TutorNote } from '../../src/core/engine/tutor-notes';
import { ACCOUNT_LIVE, accountLive, HttpError, json, readJson, type D1Stmt, type Env } from './http';

const PARENT_PAGE = 500;
const TUTOR_PAGE = 100;

interface NoteRow {
  id: string;
  parent_account_id: string;
  tutor_link_id: string;
  tutor_label: string;
  child_id: string;
  session_at: number;
  minutes: number | null;
  practised: string;
  went_well: string;
  next_steps: string;
  step_ids: string;
  created_at: number;
  edited_at?: number | null;
}

function noteOut(r: NoteRow): TutorNote {
  let stepIds: string[] = [];
  try {
    stepIds = cleanStepIds(JSON.parse(r.step_ids));
  } catch {
    stepIds = [];
  }
  return {
    id: r.id,
    childId: r.child_id,
    tutorLinkId: r.tutor_link_id,
    tutorLabel: r.tutor_label,
    at: r.session_at,
    ...(r.minutes ? { minutes: r.minutes } : {}),
    practised: r.practised,
    wentWell: r.went_well,
    next: r.next_steps,
    stepIds,
    createdAt: r.created_at,
    ...(r.edited_at ? { editedAt: r.edited_at } : {}),
  };
}

const okId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(v);

/** The link, if the caller is its tutor and it was not removed. 403 tells the device to forget it. */
async function liveTutorLink(env: Env, tutorAccountId: string, linkId: string) {
  const row = await env.DB.prepare('SELECT id, parent_account_id, label, child_ids FROM tutor_links WHERE id = ? AND tutor_account_id = ? AND removed_at IS NULL')
    .bind(linkId, tutorAccountId)
    .first<{ id: string; parent_account_id: string; label: string; child_ids: string }>();
  if (!row) throw new HttpError(403, 'tutor_access_removed');
  return row;
}

/**
 * The tutor writes a note. Idempotent by note id: sending the same note again (a retry after a lost
 * answer) answers 200 and writes nothing new.
 */
export async function writeTutorNote(req: Request, env: Env, tutorAccountId: string, linkId: string) {
  const link = await liveTutorLink(env, tutorAccountId, linkId);
  const parent = link.parent_account_id;
  const body = await readJson(req);
  if (!okId(body.id)) throw new HttpError(400, 'invalid_note');
  const childId = typeof body.childId === 'string' && body.childId.length <= 64 ? body.childId : '';
  if (!childId) throw new HttpError(400, 'invalid_note');
  const now = Date.now();
  const at = Number(body.at);
  if (!Number.isFinite(at) || at < now - NOTE_MAX_AGE_DAYS * 86400_000 || at > now + 86400_000) throw new HttpError(400, 'invalid_note');
  const minutes = body.minutes === undefined || body.minutes === null ? null : Number(body.minutes);
  if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 600)) throw new HttpError(400, 'invalid_note');
  const text = Object.fromEntries(NOTE_FIELDS.map((f) => [f, cleanNoteText(body[f])])) as Record<(typeof NOTE_FIELDS)[number], string>;
  if (!noteHasText(text)) throw new HttpError(400, 'empty_note');
  const stepIds = cleanStepIds(body.stepIds);

  const already = await env.DB.prepare('SELECT tutor_link_id FROM tutor_notes WHERE parent_account_id = ? AND id = ?').bind(parent, body.id).first<{ tutor_link_id: string }>();
  if (already) {
    if (already.tutor_link_id !== linkId) throw new HttpError(409, 'note_id_taken');
    return json({ id: body.id, existed: true });
  }
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM tutor_notes WHERE tutor_link_id = ?').bind(linkId).first<{ n: number }>();
  if ((count?.n ?? 0) >= NOTE_MAX_PER_LINK) throw new HttpError(409, 'too_many_notes');

  // D-114 and sharing, in the same statement: both accounts exist, the link is accepted by this
  // tutor and not removed, it still shares this child, and the child is synced and not deleted.
  const row = await env.DB.prepare(
    `INSERT OR IGNORE INTO tutor_notes (id, parent_account_id, tutor_link_id, tutor_label, child_id, session_at, minutes, practised, went_well, next_steps, step_ids, created_at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
     WHERE ${ACCOUNT_LIVE} AND ${ACCOUNT_LIVE}
       AND EXISTS (SELECT 1 FROM tutor_links tl, json_each(tl.child_ids) j WHERE tl.id = ? AND tl.parent_account_id = ? AND tl.tutor_account_id = ? AND tl.removed_at IS NULL AND j.value = ?)
       AND EXISTS (SELECT 1 FROM records WHERE account_id = ? AND kind = 'child' AND id = ? AND deleted = 0)
     RETURNING id`,
  )
    .bind(
      body.id,
      parent,
      linkId,
      link.label,
      childId,
      Math.round(at),
      minutes,
      text.practised,
      text.wentWell,
      text.next,
      JSON.stringify(stepIds),
      now,
      parent,
      tutorAccountId,
      linkId,
      parent,
      tutorAccountId,
      childId,
      parent,
      childId,
    )
    .first();
  if (row) return json({ id: body.id }, 201);
  // Nothing written: say why, most serious first.
  await liveTutorLink(env, tutorAccountId, linkId); // 403 when the link went away
  if (!(await accountLive(env, parent)) || !(await accountLive(env, tutorAccountId))) throw new HttpError(401, 'unauthorized');
  throw new HttpError(404, 'child_not_shared');
}

// D-114 and sharing for a tutor's change: both accounts exist, the link is this tutor's and not
// removed, and it still shares the note's child. Binds: parent, tutor, link, parent, tutor.
const TUTOR_MAY_CHANGE = `${ACCOUNT_LIVE} AND ${ACCOUNT_LIVE}
       AND EXISTS (SELECT 1 FROM tutor_links tl, json_each(tl.child_ids) j WHERE tl.id = ? AND tl.parent_account_id = ? AND tl.tutor_account_id = ? AND tl.removed_at IS NULL AND j.value = tutor_notes.child_id)`;

/** Why a tutor's change wrote nothing, most serious first. */
async function whyNotChanged(env: Env, tutorAccountId: string, linkId: string, parent: string, noteId: string, since: number): Promise<HttpError> {
  await liveTutorLink(env, tutorAccountId, linkId); // 403 when the link went away
  if (!(await accountLive(env, parent)) || !(await accountLive(env, tutorAccountId))) return new HttpError(401, 'unauthorized');
  const row = await env.DB.prepare('SELECT tutor_link_id, created_at FROM tutor_notes WHERE parent_account_id = ? AND id = ?').bind(parent, noteId).first<{ tutor_link_id: string; created_at: number }>();
  if (!row || row.tutor_link_id !== linkId) return new HttpError(404, 'note_not_found');
  if (row.created_at <= since) return new HttpError(409, 'note_too_old');
  return new HttpError(404, 'child_not_shared');
}

/**
 * Round 15 (D-136): the tutor changes the texts and steps of their own note, within 24 hours of
 * writing it. The session time and minutes stay as written (the minutes are also a progress event).
 * Sending the same change again changes nothing more.
 */
export async function editTutorNote(req: Request, env: Env, tutorAccountId: string, linkId: string, noteId: string) {
  const link = await liveTutorLink(env, tutorAccountId, linkId);
  const parent = link.parent_account_id;
  const body = await readJson(req);
  const text = Object.fromEntries(NOTE_FIELDS.map((f) => [f, cleanNoteText(body[f])])) as Record<(typeof NOTE_FIELDS)[number], string>;
  if (!noteHasText(text)) throw new HttpError(400, 'empty_note');
  const stepIds = cleanStepIds(body.stepIds);
  const now = Date.now();
  const since = now - NOTE_EDIT_MS;
  const row = await env.DB.prepare(
    `UPDATE tutor_notes SET practised = ?, went_well = ?, next_steps = ?, step_ids = ?, edited_at = ?
     WHERE parent_account_id = ? AND id = ? AND tutor_link_id = ? AND created_at > ?
       AND ${TUTOR_MAY_CHANGE}
     RETURNING id`,
  )
    .bind(text.practised, text.wentWell, text.next, JSON.stringify(stepIds), now, parent, noteId, linkId, since, parent, tutorAccountId, linkId, parent, tutorAccountId)
    .first();
  if (row) return json({ id: noteId, editedAt: now });
  throw await whyNotChanged(env, tutorAccountId, linkId, parent, noteId, since);
}

/** Round 15 (D-136): the tutor deletes their own note, within 24 hours of writing it. */
export async function tutorDeleteNote(env: Env, tutorAccountId: string, linkId: string, noteId: string) {
  const link = await liveTutorLink(env, tutorAccountId, linkId);
  const parent = link.parent_account_id;
  const since = Date.now() - NOTE_EDIT_MS;
  const row = await env.DB.prepare(
    `DELETE FROM tutor_notes
     WHERE parent_account_id = ? AND id = ? AND tutor_link_id = ? AND created_at > ?
       AND ${TUTOR_MAY_CHANGE}
     RETURNING id`,
  )
    .bind(parent, noteId, linkId, since, parent, tutorAccountId, linkId, parent, tutorAccountId)
    .first();
  if (row) return json({ ok: true });
  throw await whyNotChanged(env, tutorAccountId, linkId, parent, noteId, since);
}

/** The notes written through this link about children it still shares, newest first. */
export async function tutorLinkNotes(env: Env, tutorAccountId: string, linkId: string) {
  const link = await liveTutorLink(env, tutorAccountId, linkId);
  const shared = JSON.parse(link.child_ids) as string[];
  if (!shared.length) return json({ notes: [] });
  const marks = shared.map(() => '?').join(',');
  const rows = await env.DB.prepare(`SELECT * FROM tutor_notes WHERE parent_account_id = ? AND tutor_link_id = ? AND child_id IN (${marks}) ORDER BY session_at DESC, created_at DESC LIMIT ?`)
    .bind(link.parent_account_id, linkId, ...shared, TUTOR_PAGE)
    .all<NoteRow>();
  return json({ notes: rows.results.map(noteOut) });
}

/** Every note of the family (the parent's account), newest first. */
export async function parentTutorNotes(env: Env, accountId: string) {
  const rows = await env.DB.prepare('SELECT * FROM tutor_notes WHERE parent_account_id = ? ORDER BY session_at DESC, created_at DESC LIMIT ?').bind(accountId, PARENT_PAGE).all<NoteRow>();
  return json({ notes: rows.results.map(noteOut) });
}

/** The parent deletes one note of the family. */
export async function deleteTutorNote(env: Env, accountId: string, id: string) {
  await env.DB.prepare('DELETE FROM tutor_notes WHERE parent_account_id = ? AND id = ?').bind(accountId, id).run();
  return json({ ok: true });
}

/** Statements for deleting an account: the family's notes go with it. */
export function deleteTutorNoteStmts(env: Env, accountId: string): D1Stmt[] {
  return [env.DB.prepare('DELETE FROM tutor_notes WHERE parent_account_id = ?').bind(accountId)];
}

/** Statement for deleting a child: their notes go with them. */
export function deleteChildNotesStmt(env: Env, accountId: string, childId: string): D1Stmt {
  return env.DB.prepare('DELETE FROM tutor_notes WHERE parent_account_id = ? AND child_id = ?').bind(accountId, childId);
}

/** For the account export: the family's notes, and the notes this account wrote as a tutor through links it still has. */
export async function exportTutorNotes(env: Env, accountId: string) {
  const family = await env.DB.prepare('SELECT * FROM tutor_notes WHERE parent_account_id = ? ORDER BY session_at').bind(accountId).all<NoteRow>();
  const written = await env.DB.prepare('SELECT n.* FROM tutor_notes n JOIN tutor_links l ON l.id = n.tutor_link_id WHERE l.tutor_account_id = ? ORDER BY n.session_at').bind(accountId).all<NoteRow>();
  return { family: family.results.map(noteOut), writtenAsTutor: written.results.map(noteOut) };
}

export const NOTE_ID = /^[A-Za-z0-9-]{8,64}$/;
