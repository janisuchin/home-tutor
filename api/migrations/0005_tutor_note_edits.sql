-- Round 15 (D-136): a tutor may change or delete their own session note for 24 hours after writing
-- it. Additive only (0001 to 0004 are live): one new column, empty for every existing note, so the
-- parent can see that a note was changed after it was written.

ALTER TABLE tutor_notes ADD COLUMN edited_at INTEGER;   -- when the tutor last changed the note (ms), NULL if never
