-- Round 14 (D-129): tutor session notes the parent sees. Additive only (0001 to 0003 are live).
-- A tutor with an accepted invite writes a short note after a session: what was practised, what went
-- well, what to do next, and the ladder steps it was about. The note belongs to the family (the
-- parent's account): the parent reads and may delete it; the tutor who wrote it reads it while the
-- link lasts. No column holds the tutor's account id, so deleting a tutor account leaves no row keyed
-- by it; the parent keeps the note under the name they gave that tutor.

CREATE TABLE IF NOT EXISTS tutor_notes (
  id TEXT NOT NULL,                        -- made by the tutor's device, so a retried send never doubles a note
  parent_account_id TEXT NOT NULL,         -- the family the note belongs to
  tutor_link_id TEXT NOT NULL,             -- the link it was written through (stamped by the server)
  tutor_label TEXT NOT NULL DEFAULT '',    -- what the parent calls that tutor, copied when the note is written
  child_id TEXT NOT NULL,
  session_at INTEGER NOT NULL,             -- when the session was (ms)
  minutes INTEGER,                         -- how long, when the tutor logged it with the note
  practised TEXT NOT NULL DEFAULT '',
  went_well TEXT NOT NULL DEFAULT '',
  next_steps TEXT NOT NULL DEFAULT '',
  step_ids TEXT NOT NULL DEFAULT '[]',     -- JSON array of ladder step ids
  created_at INTEGER NOT NULL,
  PRIMARY KEY (parent_account_id, id)
);
CREATE INDEX IF NOT EXISTS tutor_notes_child ON tutor_notes (parent_account_id, child_id, session_at);
CREATE INDEX IF NOT EXISTS tutor_notes_link ON tutor_notes (tutor_link_id, session_at);
