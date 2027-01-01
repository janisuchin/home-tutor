# Status

**Round 48** (2027-01-01, **run on the owner's PC**, like rounds 12 to 47). Branch:
`claude/home-tutor-round-48-pc`, fast-forwarded to `main`. **A download that fails or stalls is tried again by itself, and the page offers Try again** instead of an
endless Loading (D-273); **the things you need at home are in Hindi and Gujarati** in all 1,051 core lessons, the 305 LEARN IT lessons among them (D-274); the projector
shows the lesson in the family's language (D-275); a child's device in Teach together reads aloud in the language of the text (D-276); ancient books show no edition
year (D-277). Rounds 1 to 47 are summarised below.

## Live links

- **App and API (normal edition):** https://home-tutor.german-journey.workers.dev
  (Worker `home-tutor`, D1 `home-tutor`).
- **Review edition (owner only, everything unlocked, not indexed):** https://home-tutor-unlocked.german-journey.workers.dev
  (Worker `home-tutor-unlocked`, its own D1 `home-tutor-unlocked`).
- Deploy from the PC: `bash scripts/deploy.sh` (normal) and `bash scripts/deploy.sh unlocked` (review),
  in Git Bash with `NODE_OPTIONS=--dns-result-order=ipv4first`. Round 48 adds **no D1 migration**
  (0001 to 0005 exist) and **no Durable Object change**. Then:
  `E2E_BASE_URL=https://home-tutor.german-journey.workers.dev E2E_UNLOCKED_URL=https://home-tutor-unlocked.german-journey.workers.dev npx playwright test`.
- **Round 48 is live on both editions** (deployed from the PC on 2027-01-01, 11:23-11:28 UTC, main 19977e0; no
  migration, No migrations to apply on both). Health (the right edition on each), the service worker (the same as the build) and the WebSocket rooms were
  checked on both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **313 passed, 4 skipped, 0 failed in one run** (15.1 min, no
  retries), the 6 round 48 tests and the no-leftovers check among them. That is the second deploy of the round. The first (10:32-10:38 UTC, main 97ca5ea) gave
  308 passed, 4 skipped and 4 failed (21.9 min): four class-book pages still on Loading when the wait ended, on a PC that later stood at full load from other
  projects. Run again, 33 of 34 passed. Looking into them showed a real gap: a class book whose download stood still offered Try again only after the
  second failure (about 31 s) and could say that the book is missing. Both are fixed and tested. Databases after: normal edition 0 accounts and 0
  rate-limit rows (this session's were deleted); review edition: the owner's account unchanged (1 account in all, 1 session, 34 records, 1 passkey; 2
  rate-limit rows).
- **Round 47 was live on both editions** (deployed from the PC on 2026-12-31, 14:54-15:03 UTC, main 1532d21; no
  migration, No migrations to apply on both). Health (the right edition on each) and the WebSocket rooms were checked
  on both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **305 passed, 4 skipped, 2 failed in
  the first run** (15.7 min); the 3 round 47 tests and the no-leftovers check passed. The two failures were rerun alone,
  three times each, and **passed 3 of 3**. What the failed runs showed: (1) `e2e/family.spec.ts:33`: the child home stayed
  on Loading for the whole 15 s wait. The cause of that one load is not proven, but the code has a real gap: a catalogue
  download that fails is not tried again until the page is opened anew. (2) `e2e/round14.spec.ts:62`: all 121 Gujarati
  parts were saved while the test waited, so its button went away; the screen still said that not everything could be
  saved, beside the line that all is saved. Both gaps are older than this round, were **fixed in round 48** (D-273). Databases after: normal edition 0 accounts and 0 rate-limit rows (this session's 12 deleted); review edition:
  the owner's account unchanged (1 account in all, 1 session, 34 records, 1 passkey; 2 rate-limit rows).
- **Round 46 was live on both editions** (deployed from the PC on 2026-12-31, 13:24-13:34 UTC, main 2419341; no
  migration, No migrations to apply on both). Health (the right edition on each) and the WebSocket rooms were checked
  on both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **304 passed, 4 skipped, 0 failed in
  the first run** (16.2 min, no retries), the 4 round 46 tests and the no-leftovers check among them; the skips are
  tests of a chapter in English that skip by design once it is translated. Databases after: normal edition 0 accounts and
  0 rate-limit rows (the 29 older ones went by the app's own clean-up of D-265, this run's were deleted); review
  edition: the owner's account unchanged (1 account in all, 1 session, 34 records, 1 passkey); its old counters went the
  same way, 11 rows to 2.
- **Round 45 was live on both editions** (deployed from the PC on 2026-12-31, 09:55-09:58 UTC, main cd67b7e; no
  migration, No migrations to apply on both). Health (the right edition on each) and the WebSocket rooms were checked
  on both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **300 passed, 4 skipped, 0 failed in
  the first run** (13.5 min, no retries), the 3 round 45 tests and the no-leftovers check among them; the skips are
  tests of a chapter in English that skip by design once it is translated. Databases after: normal edition 0 accounts
  (this run's 10 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's
  account, 1 account in all, 1 session, 34 records, 1 passkey; 11 rate-limit rows, left alone).
- **Round 44 was live on both editions** (deployed from the PC on 2026-12-31, 04:50-04:54 UTC, main 5ae4b7c; no
  migration, No migrations to apply on both). Health (the right edition on each) and the WebSocket rooms were checked
  on both. Live e2e from the PC with 2 workers: **297 passed, 4 skipped, 0 failed in the first run** (13.6 min, no
  retries), the 3 round 44 tests and the no-leftovers check among them. Databases after: normal edition 0 accounts
  (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's
  account, 1 account in all, 1 session, 34 records, 1 passkey; 11 rate-limit rows, left alone).
- **Round 43 was live on both editions** (deployed from the PC on 2026-12-30, 18:36-18:43 UTC, main 21a4274; no
  migration, No migrations to apply on both; the normal edition's first deploy stopped with fetch failed and went
  through when run again). Health (the right edition on each), a fixed chapter part (Hindi geography 12-14 chapter 6,
  the same as the build) and the WebSocket rooms were checked on both. Live e2e from the PC with 2 workers, on a slow
  line: **281 passed, 4 skipped and 13 failed in the first full run** (26.1 min, no retries), all 3 round 43 tests and
  the no-leftovers check among the passes. The 13 were page loads that timed out, were reset or came too late; **all
  13 passed when run again at once** (1.1 min). Databases after: normal edition 0 accounts (this session's
  rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's account, 1
  account in all, 1 session, 34 records, 1 passkey; 10 rate-limit rows, left alone).
- **Round 42 was live on both editions** (deployed from the PC on 2026-12-30, 04:22-04:25 UTC, main 7a8c340;
  no migration, No migrations to apply on both). Health (the right edition on each) and a fixed chapter part (the
  Hindi mittens of geography 6-8 chapter 11) were checked on both. Live e2e from the PC with 2 workers: **290
  passed, 4 skipped and 1 failed in the first full run** (13.6 min, no retries), all 3 round 42 tests and the
  no-leftovers check among them. The one failure was a projector layout check whose page load got a reset
  connection (ERR_CONNECTION_RESET); run again it passed. Databases after: normal edition 0 accounts (this run's
  9 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's account,
  1 account in all, 1 session, 34 records, 1 passkey; 10 rate-limit rows, left alone).
- **Round 41 was live on both editions** (deployed from the PC on 2026-12-29, 15:53-15:56 UTC, main 361b43c;
  no migration, No migrations to apply on both; the review upload hit one network error and went through on the
  second try). Health (the right edition on each) was checked on both. Live e2e from the PC with 2 workers:
  **277 passed, 4 skipped and 11 failed in the first full run** (26.1 min, no retries) on a slow connection: every
  failure was a network timeout (ERR_TIMED_OUT, socket hang up), and one of them, the class-mode test, could not
  delete its test account, so the no-leftovers check failed too. That example.org account was deleted through
  the app's own delete route, and the 8 spec files of the failed tests were run again: **65 passed and 1 failed**
  (a teen maths ladder test that had passed in the first run), which then passed on its own; the no-leftovers
  check passed. All 4 round 41 tests passed. The local run before the deploy: **288 passed, 4 skipped, 0
  failed** (10.4 min). Databases after: normal edition 0 accounts (this run's 20 rate-limit rows deleted, 29
  older harmless test rows remain); review edition unchanged (the owner's account, 1 account in all, 1 session,
  34 records, 1 passkey; 10 rate-limit rows, left alone).
- **Round 40 was live on both editions** (deployed from the PC on 2026-12-29, 12:40-12:45 UTC, main dd27b1b;
  no migration, No migrations to apply on both). Health (the right edition on each) was checked on both. Live e2e
  from the PC with 2 workers: **283 passed, 4 skipped and 1 failed in the first full run** (11.3 min, no
  retries), all 4 round 40 tests, the round 23 and 24 planned-chapter tests with their new fallback (D-247) and
  the no-leftovers check among them. The one failure was the review-edition banner check, the second test of the
  run, which waited 15 s on a cold first page; run again it passed at once (2.8 s, with the other 2 review
  edition tests). The skips are tests of a chapter in English that skip by design once it is translated.
  Databases after: normal edition 0 accounts (this run's 9 rate-limit rows deleted, 29 older harmless test rows
  remain); review edition unchanged (the owner's account, 1 account in all, 1 session, 34 records, 1 passkey; 10
  rate-limit rows, left alone).
- **Round 39 was live on both editions** (deployed from the PC on 2026-12-29, 05:19-05:21 UTC, main 4284ce7;
  no migration). Health (the right edition on each) was checked on both. Live e2e from the PC with 2 workers:
  **279 passed, 4 skipped and 1 failed in the first full run** (11.8 min, no retries), all 4 round 39 tests and
  the no-leftovers check among them. The one failure was the round 24 test of a planned science 9-11 chapter:
  that book is now complete, so the test now takes the first 9-11 book that still has a planned chapter, and
  it passed live at once. The skips are tests of a chapter in English that skip by design once it is
  translated. Databases after: normal edition 0 accounts (this run's 9 rate-limit rows deleted, 29 older
  harmless test rows remain); review edition unchanged (the owner's account, 1 account in all, 1 session, 34
  records, 1 passkey; 10 rate-limit rows, left alone).
- **Round 38 was live on both editions** (deployed from the PC on 2026-12-28, main 6194a5f; no migration).
  Live e2e from the PC with 2 workers: 273 passed and 4 skipped; 3 tests that timed out on a slow link passed
  when run again. The owner's review-edition account was left alone.
- **Round 37 was live on both editions** (deployed from the PC on 2026-12-28, 12:10-12:12 UTC, main
  0eaf2e9; no migration). Health (the right edition on each) and the WebSocket rooms were checked on both.
  Live e2e from the PC with 2 workers: **272 passed and 4 skipped in the first full run** (12.1 min, no
  retries, 0 failed), all 5 round 37 tests and the no-leftovers check among them; the skips are tests of a
  chapter in English that skip by design once it is translated. Databases after: normal edition 0 accounts
  (this run's 10 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the
  owner's account, 1 account in all, 1 session, 34 records, 1 passkey; 10 rate-limit rows, left alone).
- **Round 36 was live on both editions** (deployed from the PC on 2026-12-28, about 06:20 UTC, main
  23819fd; no migration). Health (the right edition on each), the live service workers and the WebSocket
  rooms were checked on both. Live e2e from the PC with 2 workers: **268 passed and 3 skipped in the first
  full run** (11.8 min, no retries, 0 failed), all 5 round 36 tests and the no-leftovers check among them;
  the skips are tests of a chapter in English that skip by design once it is translated. Databases after:
  normal edition 0 accounts (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain);
  review edition unchanged (the owner's account, 1 account in all; 9 rate-limit rows, left alone).
- **Round 34 was live on both editions** (deployed from the PC on 2026-12-27, 08:59-09:03 UTC, main
  5c62dd2; no migration, No migrations to apply on both). Health (the right edition on each) and the split
  class books (the new maths 6-8 chapter 11 part in English and the Gujarati history 15-17 chapter 11 part,
  each the same size as the build) were checked on both. Live e2e from the PC with 2 workers: **258 passed
  and 3 skipped in the first full run** (14.7 min, no retries, 0 failed), all 5 round 34 tests and the
  no-leftovers check among them; the three skips are the round 27, 28 and 29 tests of a chapter in English,
  which skip by design now that those chapters are translated. Databases after: normal edition 0 accounts
  (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the
  owner's account, 1 account in all; 8 rate-limit rows, left alone).
- **Round 32 was live on both editions** (deployed from the PC on 2026-12-25, 15:14-15:17 UTC, main
  bd40b97; no migration, No migrations to apply on both). Health (the right edition on each), the live
  service worker (d0618c7e98 normal, 75d8b9c541 review: unchanged, because the precached files did not
  change) and the split class books (the new geography 15-17 chapter 9 part in English and Gujarati, the
  Hindi history 15-17 and science 9-11 chapter 9 parts, each the same size as the build) were checked on
  both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **248 passed and 3
  skipped in the first full run** (11.8 min, no retries, 0 failed), all 5 round 32 tests and the
  no-leftovers check among them; the three skips are the round 27, 28 and 29 tests of a chapter in
  English, which skip by design now that those chapters are translated. Databases after: normal edition 0
  accounts, 0 records, 0 tutor notes (this run's 9 rate-limit rows deleted, 29 older harmless test rows
  remain); review edition unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes;
  8 rate-limit rows, left alone).
- **Round 31 was live on both editions** (deployed from the PC on 2026-12-25, 06:19-06:21 UTC, main
  8fd3678; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (d0618c7e98 normal, 75d8b9c541 review: unchanged, because the
  precached files did not change) and the split class books (the new science 15-17 chapter 9 part and the
  Hindi history 15-17 and Gujarati geography 15-17 chapter 8 parts, each the same size as the build) were
  checked on both; CI green on the branch and on main. Live e2e from the PC with 2 workers: **243 passed and
  3 skipped in the first full run** (9.7 min, no retries, 0 failed), all 5 round 31 tests and the
  no-leftovers check among them; the three skips are the round 27, 28 and 29 tests of a chapter in English,
  which skip by design now that those chapters are translated. Databases after: normal edition 0 accounts,
  0 records, 0 tutor notes (this run's 10 rate-limit rows deleted, 29 older harmless test rows remain);
  review edition unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes; 8
  rate-limit rows, left alone).
- **Round 30 was live on both editions** (deployed from the PC on 2026-12-21, 19:51-19:53 UTC, main
  4fb0d41; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (d0618c7e98 normal, 75d8b9c541 review: changed this round,
  because the read-aloud order is app code) and the split class books (the new history 15-17 chapter 8 and
  maths 12-14 chapter 9 parts, the Hindi history 12-14 and Gujarati history 12-14 and geography 15-17
  chapter 7 parts, each the same size as the build) were checked on both; CI green on the branch and on
  main. The first live e2e run (2026-12-21) broke halfway when the PC ran out of memory (every test from
  the passkey test on failed in 0 ms) and left one example.org test account; it was deleted with the app's
  own delete route (only e2e-shaped example.org addresses from the run ledger). The second run on
  2026-12-25 with 2 workers: **239 passed and 2 skipped** (11.8 min, no retries, 0 failed), all 8 round 30
  tests and the no-leftovers check among them; the two skips are the round 27 and round 28 tests of a
  chapter marked In English, which skip by design. Databases after: normal edition 0 accounts, 0 records,
  0 tutor notes (both runs' 19 rate-limit rows deleted, 29 older harmless test rows remain); review edition
  unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes; 8 rate-limit rows, left
  alone).
- **Round 29 was live on both editions** (deployed from the PC on 2026-12-19, 07:30-07:32 UTC, main
  53e46f5; no migration). Health (the right edition on each), the classroom WebSocket, the live service
  worker (571b78e8cb normal, 8b990fdf2a review: unchanged, because the precached files did not change) and
  the split class books (four new parts, among them the history 15-17 chapter 7, science 9-11 chapter 9,
  Hindi maths 12-14 chapter 6 and Gujarati geography 15-17 chapter 6 parts, each the same size as the build)
  were checked on both; CI green on the branch and on main. Live e2e from the PC: **231 passed and 2 skipped
  in the first full run** (6.3 min, no retries, 0 failed), all 7 round 29 tests and the no-leftovers check
  among them; the two skips are the round 27 and round 28 tests of a chapter marked In English, which skip by
  design now that those chapters are translated. Databases after: normal edition 0 accounts, 0 records, 0
  tutor notes (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain); review edition
  unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes; 8 rate-limit rows, left
  alone).
- **Round 28 was live on both editions** (deployed from the PC on 2026-12-18, 21:41-21:43 UTC, main
  6e85515; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (571b78e8cb normal, 8b990fdf2a review: changed this round,
  because the search fold is app code) and the split class books (five new parts, among them the maths 6-8
  chapter 9 and the Hindi and Gujarati chapter 5 parts, each the same size as the build) were checked on
  both; CI green on the branch and on main. Live e2e from the PC: **225 passed and 1 skipped in the first
  full run** (6.4 min, no retries, 0 failed), all 6 round 28 tests and the no-leftovers check among them; the
  skip is the round 27 test of a Hindi family seeing geography 9-11 chapter 5 marked In English, which skips
  by design now that chapter 5 is translated. Databases after: normal edition 0 accounts, 0 records, 0 tutor
  notes (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain); review edition
  unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes; 8 rate-limit rows, one
  new from this run, left alone).
- **Round 27 was live on both editions** (deployed from the PC on 2026-12-17, 14:02-14:04 UTC, main
  e9268d9; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (b962b94230 normal, acfad16fc8 review: the precached files
  did not change) and the split class books (the new maths 3-5 chapter 9 and history 15-17 chapter 5
  parts, the Hindi geography 12-14 and Gujarati geography 15-17 chapter 4 parts, the Gujarati geography 9-11
  contents, each the same size as the build) were checked on both; CI green on the branch and on main.
  Live e2e from the PC: **220 of 220 in the first full run** (7.5 min, no retries), all 6 round 27 tests
  and the no-leftovers check among them. Databases after: normal edition 0 accounts, 0 records, 0 tutor
  notes (this run's 10 rate-limit rows deleted, 29 older harmless test rows remain); review edition
  unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor notes; 7 rate-limit rows, as
  before).
- **Round 26 was live on both editions** (deployed from the PC on 2026-12-17, 07:35-07:36 UTC, main
  922436c; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (b962b94230 normal, acfad16fc8 review) and the split class
  books (the new geography 15-17 chapter 4 and science 12-14 chapter 8 parts, the Gujarati geography 15-17
  and Hindi geography 12-14 chapter 3 parts, the Gujarati geography 15-17 contents) were checked on both;
  CI green on the branch and on main. Live e2e from the PC: **212 of 214 in the first full run** (6.5
  min), all 6 round 26 tests among them. Teach together on the phone failed with one error, at its clean-up:
  the request that deletes its test account got a reset connection (ECONNRESET, the PC's link to workers.dev
  as in earlier rounds), so the no-leftovers check found that one example.org account; it was deleted at
  once with the test's own session token, on the normal edition only. The teach together rerun after 08:00 UTC (the next sign-up hour) passed 4 of 4 (phone and
  desktop, with the no-leftovers check), so every live test passed in at least one run. Databases after: normal
  edition 0 accounts, 0 records, 0 tutor notes (this run's 9 rate-limit rows deleted, 29
  older harmless test rows remain); review edition unchanged (the owner's account: 1 session, 34 records,
  1 passkey; 0 tutor notes; one more harmless rate-limit row from the checks, 7 in all).
- **Round 25 was live on both editions** (deployed from the PC on 2026-12-16, 18:05-18:07 UTC, main
  5f52cab; no migration, No migrations to apply on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (bd94269e6d normal, 2187b9f453 review) and the split class
  books (the science 6-8 contents, the new chapter 7 part, the Hindi history 6-8 and Gujarati history 9-11
  chapter 2 parts) were checked on both; CI green on the branch and on main. Live e2e from the PC: **205 of
  208 in the first full run** (9.6 min): three phone tests timed out waiting for a page (the explore
  search, the Hindi history 6-8 chapter, one look of the layout check), the PC's link to workers.dev as
  in earlier rounds; **all three passed on an immediate rerun** (10 of 10 with the other looks), so every
  live test passed, 6 of the 7 round 25 tests in the first run, and the no-leftovers check passed.
  Databases after: normal edition 0 accounts, 0 records, 0 tutor notes (this run's 9 rate-limit rows
  deleted, 29 older harmless test rows remain); review edition unchanged (the owner's account: 1
  session, 34 records, 1 passkey; 0 tutor notes; one more harmless rate-limit row, 6 in all).
- **Round 24 was live on both editions** (deployed from the PC on 2026-12-14, 10:47-10:49 UTC, main
  fb429e8; no migration, "No migrations to apply" on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (212ea1157c normal, 32f1259c4b review) and the class books
  (the Hindi maths 9-11 file, the Gujarati history 15-17 file, the corrected science 15-17 English) were
  checked on both; CI green on main. Live e2e from the PC: **198 of 201 in the first full run** (12.4
  min, a slow link): three timed out waiting for the network (the Hindi practice item of 9-11, its
  Gujarati twin passing; the full Hindi offline save over 150 s; teach together on the desktop) and all
  three passed on an immediate rerun (phone 4 of 4, desktop 3 of 3 with the no-leftovers check), so
  every live test passed, **the 4 round 24 tests** (the class book in Hindi and Gujarati) in the first
  run. Databases after: normal edition 0 accounts, 0 records, 0 tutor notes (this run's 9 rate-limit
  rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's account: 1
  session, 34 records, 1 passkey; 0 tutor notes).
- **Round 23 was live on both editions** (deployed from the PC on 2026-12-14, 04:10-04:12 UTC, main
  a7c6f10; no migration, "No migrations to apply" on both). Health (the right edition on each), the
  classroom WebSocket, the live service worker (07057fca9b normal, 5da9e16192 review) and a class book
  (mathematics 9-11) were checked on both; CI green on main. Live e2e from the PC: **197 of 197 in the
  first full run** (5.5 min, no retries), **all round 23 tests** (the school look for children and
  adults with white-paper letters, the maths class book from contents to the chapter test, planned
  chapters, the book and a lesson passing axe on every screen) and the no-leftovers check among them. Databases after: normal edition 0 accounts, 0 records, 0 tutor notes (this run's 10
  rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged (the owner's
  account: 1 session, 34 records, 1 passkey; 0 tutor notes).
- **Round 22 was live on both editions** (deployed from the PC on 2026-12-13, 10:38-10:44 UTC, main
  08aa5ba; no migration). Health, the classroom WebSocket and the live service worker were checked on
  both; CI green on the branch. Live e2e from the PC: **182 of 185 in the first full run** (11.0 min, no
  retries), **both round 22 tests** and the no-leftovers check among them. The three failures were the
  PC's link to workers.dev again (one page load timed out, the Hindi offline save did not finish in
  120 s on a slow run) and teach together's live-answer wait; **all three passed on their reruns** (the
  two language-save tests at once in 31 and 41 s, teach together after the next sign-up hour, no
  leftovers). **Every live test passed in at least one run.** Databases after: normal edition 0
  accounts, 0 records, 0 tutor notes (this run's 10 rate-limit rows deleted, 29 older harmless test rows
  remain); review edition unchanged (the owner's account: 1 session, 34 records, 1 passkey; 0 tutor
  notes).
- **Round 21 was live on both editions** (deployed from the PC on 2026-12-13, 09:17-09:20 UTC, main
  841be27; no migration). Health, the classroom WebSocket, the live service worker and the new Hindi and
  Gujarati geography and core chunks were checked on both; CI green on the branch and on main. Live e2e
  from the PC: **182 of 183 in the first full run** (7.4 min, no retries), **all four round 21 tests**
  and the no-leftovers check among them; the one failure was a tablet layout check whose page load was
  reset (net::ERR_CONNECTION_RESET, the PC's link to workers.dev, as in earlier rounds); it signs up
  nobody and **passed on its rerun**. **Every live test passed in at least one run.** Databases after:
  normal edition 0 accounts, 0 records, 0 tutor notes (this run's 10 rate-limit rows deleted, 29 older
  harmless test rows remain); review edition unchanged (the owner's account: 1 session, 31 records, 1
  passkey; 0 tutor notes).
- **Round 20 was live on both editions** (deployed from the PC on 2026-12-12, 06:24-06:26 UTC, main
  3f6884f; no migration). Health, the classroom WebSocket, the live service worker and the new Hindi and
  Gujarati history chunks were checked on both; CI green on the branch and on main. Live e2e from the PC:
  **179 of 179 in the first full run** (5.5 min, no retries), **all six round 20 tests** and the
  no-leftovers check among them. Databases after: normal edition 0 accounts, 0 records, 0 tutor notes
  (this run's 9 rate-limit rows deleted, 29 older harmless test rows remain); review edition unchanged
  (the owner's account: 1 session, 31 records, 1 passkey; 0 tutor notes).
- **Round 19 was live on both editions** (deployed from the PC on 2026-12-12, 04:28-04:31 UTC, main
  ed92ccd; no migration). Health, the classroom WebSocket, the live service worker and the new Hindi
  books chunk were checked on both; CI green on the branch and on main. Live e2e from the PC: **173 of
  173 in the first full run** (5.0 min, no retries), **all four round 19 tests** and the no-leftovers
  check among them: the first round where every live test passed in one run. Databases after: normal
  edition 0 accounts, 0 records, 0 tutor notes (this run's 10 rate-limit rows deleted, 29 older harmless
  test rows remain); review edition unchanged (the owner's account: 1 session, 31 records, 1 passkey;
  0 tutor notes).
- **Round 18 was live on both editions** (deployed from the PC on 2026-12-11, 04:32-04:34 UTC, main
  36a8d95; no migration). Health, the classroom WebSocket, the live service worker and the new Hindi
  careers chunk were checked on both; CI green on the branch and on main. Live e2e from the PC: **168
  of 169 in the first full run** (7.3 min): **all four round 18 tests passed**, and so did the
  no-leftovers check; the tutor test ran out of time once while the tutor's page was still loading the
  shared family (the PC's link to workers.dev, as in rounds 12 and 15 to 17). That run used all 10
  sign-ups of the 04:00 UTC hour, so the tutor test was rerun at 05:01 UTC (a new sign-up hour):
  **passed** (58.7 s), no account left. **Every live test passed in at least one run.** Databases
  after: normal edition 0 accounts, 0 records, 0 tutor notes (this run's 10 rate-limit rows deleted,
  29 older harmless test rows remain); review edition unchanged (the owner's account: 1 session, 31
  records, 1 passkey; 0 tutor notes).
- **Round 17 was live on both editions** (deployed from the PC on 2026-12-10, 19:10-19:12 UTC, main
  2d54d63; no migration). Health, the classroom WebSocket, the live service worker versions and the new
  Hindi and Gujarati teach and activity chunks were checked on both; CI green on main. Live e2e from the
  PC: **141 of 165 in the first full run** (17.4 min): the failures were tests that ran out of time
  waiting for pages (60 s test timeouts, one ECONNRESET), as in rounds 12, 15 and 16, while the same
  tests passed locally in one run. **All four round 17 tests passed in that run.** One example.org test
  account (the second device test's) was left and was deleted through the normal delete-account route.
  Reruns: the 21 tests without a sign-up 20 of 21 with two workers, the one left (the Bright look on a
  phone) 3 of 3 alone; after 20:00 UTC (a new sign-up hour) the cloud sign-up and second device tests
  2 of 2, and the tutor test passed on its second try (the first ran out of time in its own clean-up
  request; its parent account was deleted the same way). **Every live test passed in at least one
  run**, and no test account is left (0 of every run's addresses). Databases after: normal edition 0
  accounts, 0 records, 0 tutor notes (this run's 13 rate-limit rows deleted, 30 older harmless test
  rows remain); review edition unchanged (the owner's account: 1 session, 31 records, 1 passkey; 0
  tutor notes).
- **Round 16 was live on both editions** (deployed from the PC on 2026-12-10, 16:25-16:27 UTC, main
  03cb9ad; no migration). Health, the tutor note route (401 without sign-in) and the live service worker
  versions were checked on both; CI green on main. Live e2e from the PC: **121 of 161 in the first full
  run** (18.4 min): the failures were page loads and requests that timed out or were reset
  (net::ERR_TIMED_OUT, ECONNRESET, page.goto over 60 s), while direct probes loaded in under a second
  with spikes of 3 s, so the PC's link to workers.dev stalled again, as in rounds 12 and 15. **Every
  round 16 test passed in that run** (the Hindi area titles with the health review label, Hindi search
  and the skill trees, the Gujarati adult ladder view, the Hindi step card with key words, and the
  tutor test with the New marks and counts). Two class mode deletes timed out, so two example.org test
  accounts were left; they were deleted through the normal delete-account route with the tests' own
  sessions. Reruns: 23 of 41 with two workers, 11 of 19 with one (a passkey test account left by a
  reset delete was signed in to and deleted the same way), 3 of 3 for the tests without a sign-up;
  after 18:00 UTC (a new sign-up hour) the cloud second device and passkey tests 2 of 2, live class 1
  of 1 and class mode on desktop passed on its retry after two page-load timeouts. **Every live test
  passed in at least one run**, and no test account is left (0 of every run's addresses on both
  editions). Databases after: normal edition 0 accounts, 0 records, 0 tutor notes (this run's 11
  rate-limit rows deleted, 30 older harmless test rows remain); review edition unchanged (the owner's
  account: 1 session, 31 records, 1 passkey; 0 tutor notes).
- **Round 15 was live on both editions** (deployed from the PC on 2026-12-10, about 09:27 UTC, main
  1639cd3; migration 0005 applied to both databases). Health, the new tutor note route (401 without
  sign-in), the classroom WebSocket route and the live service worker versions were checked on both.
  Live e2e from the PC: **132 of 157 in the first full run**, which took 16.9 min (round 14's took 5.8):
  the 25 failures were page loads that timed out (net::ERR_TIMED_OUT, page.goto over 60 s); a probe
  saw the page's HTML itself pending for 45 s and then load in under a second, so the PC's link to
  workers.dev was stalling again, as in round 12 (D-124). Every round 15 test passed in that run (the
  tutor changing and deleting notes and the ladder report, teach together on phone and desktop, the
  cards and search), and so did the no-leftovers check. Reruns of the failed tests: 21 of 25, then 3
  of 4, then the last two 2 of 2 each with one worker; class mode on desktop, which needs a sign-up,
  was rerun after 10:00 UTC (a new sign-up hour): **passed** (16.1 s, no account left). **Every live test passed in at least
  one run.** Databases after: normal edition 0 accounts, 0 records, 0 tutor notes (40 harmless test
  rate-limit rows); review edition unchanged (the owner's account: 1 session, 31 records, 1 passkey;
  0 tutor notes).
- **Round 14 was live on both editions** (deployed from the PC on 2026-12-10, about 04:00 UTC, main
  c7095ca; migration 0004 applied to both databases). Health, the new notes route (401 without
  sign-in), the classroom WebSocket route and the live service worker versions were checked on both.
  Live e2e from the PC: **151 of 153 in the full run** (5.8 min, no retries). Teach together timed out
  once: the adult's screen never showed the child's device (a missed socket push; the screen only
  re-reads the room when the socket closes), and because the pairing click waited out the whole
  60 s test timeout, the test's own clean-up did not run, so the no-leftovers check found that one
  example.org test account; it was deleted at the close through the normal delete-account route.
  Rerun at 05:01 UTC (a new sign-up hour): **teach together 3 of 3 passed** and no account was left.
  Every live test passed in at least one run. Databases after: normal edition 0 accounts, 0 records,
  0 tutor notes (39 harmless test rate-limit rows); review edition unchanged (the owner's account:
  1 session, 31 records, 1 passkey; 0 tutor notes).
- **Round 13 was live on both editions** (deployed from the PC on 2026-12-10, 03:19-03:20 UTC, main
  14703b4, no migrations). Health, the classroom WebSocket and the live entry and service worker
  versions were checked on both. Live e2e from the PC: **149 of 149 passed in one run** (4.0 min, no
  retries), the no-leftovers check included. Databases after: normal edition 0 accounts and 0 records
  (35 harmless test rate-limit rows); review edition unchanged (the owner's account: 1 session, 31
  records, 1 passkey).

## The privacy page: what changed (for the owner to read)

Open /privacy in the app. In English, the lines that are new or changed:

- **What we keep** now names: the family or group name you type; the second country; how you use the app, what you have at home
  and your book choices; for each child also the picture, girl or boy if you say so, school level, strengths, things to work
  on, limits, health modules and your note on physical or medical limits; the questions a child typed; groups with their
  calendar, assignments, **attendance day by day** and **class notes**; and for a tutor the names you give, the children you
  share and **the notes the tutor writes**. A tutor gets the whole profile and progress of a shared child, including the
  note on physical or medical limits.
- **What we never collect** no longer says no surnames and no school names. It says: We never ask for a surname or the name of
  a school; if you type one into a name or a note, it is kept with that text.
- **Data on your device:** signing out leaves the data on the device; what is kept only there; some browser voices send the
  text that is read aloud over the internet.
- **Data in the cloud:** the hashes, passkeys and invites kept for an account, and the counters against misuse, which hold an
  internet address (IP), the hash of an email or the account number, also without an account. It now says plainly that the
  data is **not end-to-end encrypted, so whoever runs the service could technically read it**.
- **How long we keep it** (new): until you delete it; an empty marker of a deleted child, note or assignment stays until the
  account goes; sign-ins 90 days, invite codes 7 days, passkey requests 5 minutes, counters about a day; Cloudflare can bring
  back an earlier copy of the database for up to 30 days.
  Markers of things deleted up to 31 December 2026 may still hold the old text; the last passport stays until the child or
  the account is deleted; notes a tutor wrote stay with that family.
- **Progress Keys, live classes and your rights** say exactly what the passport shows, that Teach together sends a paired
  child's first name and picture, and that deleting the account clears the live database straight away.

It is not legal advice, and no lawyer has read it.

## Done in round 48

1. **Downloads (D-273):** a content download that fails, or stands still for 15 s, is tried again after 1, 3, 8, 15 and then every 30 s, and at once when the device is back
   online. From the second failure on (at once when offline or stalled) the page says so and offers Try again, in three languages. The line that not everything could be saved goes as soon as all parts are saved.
2. **Things you need at home (D-274):** 1,367 phrases in Hindi and Gujarati for 1,051 core lessons, on the item page, in Teach together and on the projector; a missing
   one stops the build. A second helper read every phrase (43 findings in Hindi, 11 in Gujarati, all corrected), a third the corrected lines. Six English entries
   made safer or exact (spent matches, a grater with an adult, a plant an adult has pulled up).
3. **Projector (D-275):** the lesson, its safety line and its voice in the family's language. On a phone its Next button no longer cuts the Gujarati word.
4. **Teach together (D-276):** the view says the language of its text; the server lets only English, Hindi and Gujarati through; an older app version still works.
5. **Books (D-277):** five ancient works show no year; Line and Circle has the ISBN of its Bengali-English edition (docs/research/books-r47.md).
6. **Tests:** `tests/round48.test.ts` (10) and `e2e/round48.spec.ts` (6, no sign-ups); `e2e/round14.spec.ts` no longer needs a second press.
   The class letter test of round 10 failed on 1 January, when a new term starts and holds no note yet: the app was right; the test now runs on a fixed day.

## Done in round 47

1. **Adult notes (D-269):** 305 notes in Hindi and Gujarati, on the item page and in Teach together; a missing one stops the build. The ladder view shows the step's
   own notes, translated since round 17.
2. **Teach together in the family's language (D-269):** it showed every lesson in English before. The limits of what a child's device gets were raised, because the
   longest steps were cut there, in English too.
3. **Group delete (D-270):** asks first; assignments, attendance and class notes go on every device and on the server; children and progress stay.
4. **Old markers (D-271):** the old text goes at the next sync of the account itself. No script touched a database.
5. **Safety (D-272):** eleven notes made stricter in three languages; the choking line on Civil engineer, Farmer and Fashion designer for a child under six.
6. **Books:** the open ones read page by page (docs/research/books-r47.md): one title and three years changed.
7. **Tests:** `tests/round47.test.ts` (10) and `e2e/round47.spec.ts` (3, no sign-ups).

## Done in round 46

1. **Privacy page (D-264)** in English, Hindi and Gujarati, checked against the code by an independent helper, and pinned by a
   test over every table, column, record kind, field and device key.
2. **Deleted means gone (D-265):** a deleted child, class note or assignment loses its names and texts on the device and on the
   server, and a device that was offline can no longer bring back the progress of a deleted child; old counters and expired sign-ins are cleared.
3. **Every delete asks (D-266):** class note, group assignment, Progress Key, live class.
4. **Book facts (D-267):** all 389 books looked up; 52 years, 48 ISBNs and 5 notes corrected; sources in
   docs/research/books-r46.md.
5. **Choking lines (D-268):** 52 items, lessons and steps for ages 3 to 5, among them leaf rubbing with coins, and the fridge
   magnet of the science book.
6. **Tests:** `tests/round46.test.ts` (32) and `e2e/round46.spec.ts` (4, no sign-ups).
7. **Docs:** D-264 to D-268, docs/research/books-r46.md, and a Round 46 section in `docs/TRANSLATION_REVIEW.md`.

## Done in round 45

1. **The errors-only recheck of the rest of the translated text (D-261):** the activity text of the 308 items with every
   safety line, the 55 careers, the notes on the 389 books, the titles and summaries, the tree names, the small games and
   the screen texts, in Hindi and Gujarati. Three passes; the third found 0 errors. Counts per area and pass:
   docs/TRANSLATION_REVIEW.md, Round 45.
2. **Safety lines read twice,** the second time by another helper, clause by clause. Made stricter in all three languages:
   an adult makes the holes in the seed pot; buttons and bottle tops as play money only for children over five; rice balls
   eaten within an hour, or chilled and eaten within a day; the starfish float only with a qualified teacher in a
   lifeguarded pool; teenagers on a nature survey tell an adult where they are. The Gujarati water-rescue titles now say
   to reach out with a thing, not a hand.
3. **Small games:** Not quite read as approximately in Hindi and Gujarati; it now says the answer is not right yet. The
   closed switch, the hedgehog, the eagle and the leaf use the words of the lessons.
4. **Privacy page in Hindi:** it asked for a surname where the English says nickname; now निकनेम.
5. **Book notes against the web (D-263):** 22 notes corrected in all three languages (a wrong name, a story that is not in the
   book, a death the note for adults did not mention) and 7 publication years.
6. **Settled words (D-262)** of the class book and the lessons carried into this text.
7. **Tests:** `tests/round45.test.ts` (35) and `e2e/round45.spec.ts` (3, no sign-ups).
8. **Docs:** D-261 to D-263, and a Round 45 section with the counts and reviewer items in `docs/TRANSLATION_REVIEW.md`.

## Done in round 44

1. **The errors-only recheck of the older translated text (D-260):** the 305 LEARN IT lessons with their steps, the 487
   practice items, the country history and geography items and the other core items, in Hindi and Gujarati. The first
   pass read everything; later passes read every section that had changed, until a pass found nothing. Counts per subject
   and pass: docs/TRANSLATION_REVIEW.md, Round 44. Most were questions whose word explains itself in Hindi or Gujarati
   (now asked with the English word, glossed once in the lesson).
2. **About 20 slips of the English fixed in all three languages,** one of them a wrong right answer: Australia lies south
   of the equator (latitude and longitude, 9 to 11 and up). Also the Paris Agreement (agreed in 2015), the tally of five,
   the mill child of 1860 (eight, the age of the 1844 Act), the grapes an adult cuts lengthways, and more.
3. **One copy of each translated lesson (D-257):** 32 unused second copies deleted; the content check refuses a second one.
4. **Nothing left out (D-258):** 108 worked-example answers were missing in Hindi, so the English showed; they are written,
   and the content check now reports a missing text.
5. **Settled words (D-259)** carried into the older lessons, about 50 Hindi and 415 Gujarati places.
6. **Gujarati meanings (105)** beside the English sentences that reading and writing lessons work on, as Hindi had.
7. **Tests:** `tests/round44.test.ts` (27) and `e2e/round44.spec.ts` (3, no sign-ups).
8. **Docs:** D-257 to D-260, and a Round 44 section with the counts and reviewer items in `docs/TRANSLATION_REVIEW.md`.

## Done in round 43

1. **Safety lines in Hindi (D-254):** any adult is कोई बड़ा / किसी बड़े, your grown-up is तुम्हारे बड़े / अपने बड़े, and the
   books for ages 6 to 17 say तुम; about 210 of the 864 safety lines rewritten and rechecked.
2. **One spelling per name and word (D-255):** Tomás, Sara, Ana, the goat kid छौना, tens of thousands (दसियों हज़ार /
   કેટલાય દસ હજાર), Hindi hot as गर्म in the whole app, megacity मेगासिटी / મેગાસિટી, Gujarati convergent અભિસારી.
3. **The errors-only recheck of the 12-14 and 15-17 books (D-253, D-256),** which finishes the class book: all 40
   Hindi and Gujarati books have now been worked again. About 195 real errors fixed, about 17 of them in the English.
   A first pass read every chapter of a book; later passes read in full only the chapters changed since their last
   reading, until none had an error. Most were questions whose key word explains itself in Hindi or Gujarati (now asked
   with the English word, glossed once on the page). Counts per book and pass: docs/TRANSLATION_REVIEW.md, Round 43.
   One helper could not save its result files for five chapters of Hindi history 15-17; its log shows that it read them
   and its report (0 errors) is what is recorded; four of the five were read again by another helper, with 0 errors.
4. **Tests:** `tests/round43.test.ts` (37 tests: the safety adults, the spellings, the table of questions asked with the
   English word, the corrected facts) and `e2e/round43.spec.ts` (3, no sign-ups).
5. **Docs:** D-254 to D-256, and a Round 43 section with the counts and reviewer items in `docs/TRANSLATION_REVIEW.md`.

## Done in round 42

1. **One word per book (D-252):**
   - Gujarati about (an amount that is not exact) is આશરે in every book but history 9-11, maths 9-11 and
     science 3-5, which keep લગભગ; history 12-14 is now આશરે in all 16 chapters and its contents (29.6 KB gzip,
     under 30). About 920 lines. Almost, nearly and about the same keep લગભગ.
   - Hindi units after a digit are one form per book and unit (5 km or 5 मीटर), the form most of the book used;
     maths 6-8 writes them all short; seconds are always सेकंड. About 1,370 lines.
   - Gujarati real is વાસ્તવિક / ખરેખરનું in every book, never સાચું (D-237). About 860 lines.
2. **The errors-only recheck of the 3-5, 6-8 and 9-11 books (D-253).** For each book a helper (with its own
   helpers, two chapters each) worked every question, worked example and safety line again against the English;
   the lead read and merged each finding and ran the next pass on the fixed book, until a pass found 0. Real
   errors per pass (Hindi, then Gujarati):
   - 3-5: maths 0 / 4, 0; science 2, 0 / 3, 0; history 5, 7, 0 / 3, 0; geography 0 / 23, 0.
   - 6-8: maths 0 / 1, 0; science 8, 1, 0 / 4, 3, 0; history 19, 0 / 5, 0; geography 3, 1, 1, 0 / 4, 0.
   - 9-11: maths 4, 1, 0 / 0; science 1, 0 / 1, 0; history 8, 1, 1, 1, 0 / 5, 2, 2, 1, 0; geography 4, 0 / 1, 0.
   Kinds: Hindi safety lines whose adult was a bare बड़ा ही (now कोई बड़ा ही in every book), key words asked with the
   English word (barometer, frogspawn, meteorologist, democracy, ostracism, cuneiform, decipher, wadi, surplus,
   causeway, pilgrimage), answers given away by gender agreement, the वाले / વાળા decade form only for decades
   ending in 00 (now tested in every book), the Hindi dry season सूखी ऋतु, mittens, dark soil, a winning ruler,
   bar models that are boxes longer. Two errors in the English of history 9-11 (a timeline mark three quarters of
   the way along, not near the middle; three cards, not two) were fixed in all three languages. Rejected: Ling as
   anything but लीना / લીના, and the Gujarati Lena as લીના (it stays લેના).
3. **Tests:** `tests/round42.test.ts` (the Gujarati about map, Hindi units, Gujarati real, safety adults, the
   decades and seasons, and each fixed question pinned) and `e2e/round42.spec.ts` (3, no sign-ups: the served
   chapter parts carry the timeline, mittens, meteorologist, about and frogspawn fixes).
4. **Docs:** D-252 and D-253, a Round 42 section in `docs/TRANSLATION_REVIEW.md` with the counts and the
   reviewer items.

## Done in round 41

1. **The round 40 leftovers first, one spelling per book (D-250):**
   - Hindi science 15-17 writes alpha ऐल्फ़ा, unstable अस्थिर (stable स्थिर) and generator जनरेटर in every chapter.
   - The Hindi spring tide is बृहत् ज्वार in every book, and the Hindi push and pull reasons of history 9-11
     chapter 15 are the geography key words धक्का कारक and खिंचाव कारक.
   - Hindi maths 12-14 writes overlap ओवरलैप all through (chapters 2, 14 and 16).
   - The Gujarati table column is સ્તંભ in every book, with the agreement it needs; કૉલમ stays only in geography
     15-17 chapter 13, where સ્તંભ is a pillar or a sea stack.
   - The sketch map is कच्चा नक्शा / કાચો નકશો wherever the English says sketch map.
2. **The class book complete in Hindi and Gujarati (D-251).** Chapter 16 of history 9-11 (a person who shaped
   our history) and 12-14 (from early kingdoms to colonial times) and of geography 9-11, 12-14 and 15-17
   (fieldwork) in full in both languages: 23 lessons per language with their tests. Each chapter was translated
   by one helper and rechecked by another who worked every question again: **0 wrong answers**. Asked with the
   English word, glossed once, where the Hindi or Gujarati would give the answer away (D-206): north arrow,
   sketch map, mental map, enquiry, protectorate (in history 12-14 chapter 13 too) and null hypothesis. The
   fieldwork safety lines, the stop line before war and deaths and the fair, dated biographies are whole. The
   IGCSE 0460 Paper 4 name in the English (Geographical Investigations) was checked against the 2027 to 2029
   syllabus and is right.
3. **Tests:** `tests/round41.test.ts` (10: each spelling pinned, every chapter in full in both languages with the
   same lessons and tests as the English, protectorate and null hypothesis asked in English) and
   `e2e/round41.spec.ts` (4, no sign-ups: Hindi geography 15-17 chapter 16 with its test, Gujarati history
   9-11 chapter 16, the Gujarati geography 12-14 book with no English left, Hindi history 12-14 chapter 16).
4. **Docs:** D-250 and D-251, a Round 41 section in `docs/TRANSLATION_REVIEW.md` with the reviewer items, and the
   helper notes in `docs/research/course-checks/notes-r41-*.md`.

## Done in round 40

1. **The round 39 leftovers first (D-246):**
   - The Gujarati table column is the house word સ્તંભ in maths 12-14 chapter 15 (21 places), and the maths
     data chapters 15 and 16 of 9-11 and 12-14 are pinned to it by a test. Older chapters that still write
     કૉલમ wait for the native-speaker review.
   - The Hindi dominion gloss is डोमिनियन (स्वशासी देश) in both history books, and Mustafa Kemal takes थे.
   - The Hindi contents of maths 12-14 chapter 15 say ओवरलैप, as its lessons do.
   - Gujarati Ulugh Beg is ઉલૂગ બેગ in science too; the Gujarati galaxy is the key word તારાવિશ્વ in the
     science 15-17 module and the astronomer career, and the Milky Way stays આકાશગંગા.
   - Foreign institutions with no official Hindi or Gujarati name are written as they sound in both languages.
   - A question that asks what census, urbanisation, counter-urbanisation or relief means asks with the
     English word, in every book (D-206).
   - Two optional English lines were taken: 11.5 per cent is a little more than a tenth (geography 9-11
     chapter 14), and maths 12-14 chapter 15 names the unequal widths, in all three languages.
2. **The last 5 English chapters (D-248): the English class book is complete, 280 of 280.**
   - History 9-11 chapter 16: a person who shaped our history (a country chapter).
   - History 12-14 chapter 16: from early kingdoms to colonial times (a country chapter).
   - Geography 9-11 chapter 16: fieldwork, investigating our local area.
   - Geography 12-14 chapter 16: fieldwork, an enquiry in two contrasting places.
   - Geography 15-17 chapter 16: fieldwork enquiry, from question to evaluation (Spearman's rank with made-up
     data and the published critical values).

   In all, 23 lessons, 115 pages, 184 practice questions and 60 test questions. Independent rechecks worked
   every question and sum again: **0 wrong answers**. The chapters keep these rules:
   - A biography is fair and dated, of a person the family chooses, and no person or country is ranked.
   - The early-kingdoms chapter works for any country, gives colonial views side by side with who holds them,
     and keeps a stop line before war and deaths.
   - Fieldwork stays near home with the grown-up, on paths, pavements well back from the road, a garden, a lawn
     or a window. No river or other water, road, rail line or edge is visited.
   - People are asked only with the grown-up and their permission, with no private details; photos are of
     places, not people; litter is only looked at.
   - Environmental quality scores leave out building condition and graffiti, so no neighbourhood is judged.
   - The whole Sun line is on the walk, the window sky-watch and the clinometer slope.

   Their contents were translated into Hindi and Gujarati and rechecked.
3. **Chapter 16 of maths and science 9-17 and chapter 15 of history and geography 9-17 in Hindi and Gujarati
   (D-249).** Translated in six batches of two chapters, each translation rechecked by another helper:
   - about 10,900 Hindi and 10,900 Gujarati texts rechecked in each language;
   - **0 wrong answers**: no right answer became wrong.

   275 chapters per language now read in full (1,203 lessons each). The rechecks:
   - asked through the English word every question whose own word gave its answer away (umbra, nuclear
     fission and fusion, investigation, bushfire, build back better, watershed, perennial river, isohyet,
     provenance, and migration in Gujarati); storm surge, aftershocks, plateau and the rock groups stay native,
     as the earlier books ask them;
   - kept every Sun line whole, split over two board lines on the star-life page as in science 12-14;
   - settled one Hindi permission word in history 12-14 chapter 15 (अनुमति), the Gujarati tens of thousands
     (કેટલાક દસ હજાર), R. C. Dutt (આર. સી. દત્ત), and the Gujarati map key and north arrow of the geography books.
4. **English slips mended (D-249)**, found by the translators, in all three languages:
   - Science 9-11 chapter 16: the rock cycle has five boxes.
   - Science 15-17 chapter 16: the star-life board has the second half of the Sun line.
   - History 12-14 chapter 15: a building missing on the 1930 map but shown on the 1960 map; about 3 times as
     many (a little more than three times).
   - Geography 9-11 chapter 15: the flash-flood question offered two options that are not floods; it now
     offers a river flood and a coastal flood.
   - Geography 15-17 chapter 15: no doubled and in the population example, and pencils in four shades.
   - Geography 9-11 chapter 16: the north-arrow question asks what the north arrow shows; maths 12-14
     chapter 16: the warm-up asks for exactly the multiples of 3.
5. **Tests.** 21 unit tests:
   - the leftovers;
   - the English class book complete, the 5 new chapters with plan, test and key words and their contents in
     Hindi and Gujarati;
   - no health words; the country, fieldwork, Sun line and Spearman rules;
   - the 12 translated chapters in full in both languages, the same shape as the English;
   - the split Sun line, fission, bushfire and investigation asked in English, the flood options, the English
     slips, one permission word and no હજારો ને હજારો.

   And 4 browser tests:
   - geography 15-17 chapter 16 opens with its test;
   - history 9-11 chapter 16 with a lesson goal;
   - a Hindi family reads maths 9-11 chapter 16;
   - a Gujarati family takes the maths 12-14 chapter 16 test.

   None of them signs up. Every book is now complete, so the round 23 and round 24 browser tests of a planned
   chapter serve the history 9-11 contents with the last chapter cut back to its plan by a page route (D-247).
   No app code change, no D1 migration, no Durable Object change.
6. **Budgets.**
   - Entry **172.5 KB gzip** (budget 185).
   - Precache **133 files, 603.6 KB gzip** (budget 800).
   - The books stay out of the precache, all within 30 KB a contents file and 60 KB a part:

     | Language | Contents files (largest) | Parts (largest) |
     |---|---|---|
     | English | 20 (23.6 KB gzip) | 280 (37.0 KB) |
     | Hindi | 20 (28.3 KB) | 275 (49.9 KB) |
     | Gujarati | 20 (29.0 KB) | 275 (49.5 KB) |

     The largest contents file (Gujarati history 12-14, 29.0 KB gzip) is close to its budget; round 41 checks it.

## Done in round 39

1. **The round 38 leftovers first (D-242):**
   - A ramp keeps one word in each chapter, as each book's own chapters write it: Hindi ढलान or रैंप, Gujarati
     ઢાળ / ઢોળાવ or રૅમ્પ. A test refuses a chapter that mixes the two.
   - The Hindi unit options of science 15-17 chapter 14 take the full name with the symbol.
   - After a number, the Hindi writes kJ wherever the English does.
   - In Gujarati geography 15-17 chapter 13 a table column is કૉલમ, because સ્તંભ is the sea-stack key word
     there.
   - Hindi Ade is अदे.
   - The Hindi geography 12-14 map line names मानव विकास रिपोर्ट 2025 in full.
   - The spirit medium is धार्मिक अगुआ.
   - The Gujarati plotting compass is પ્લોટિંગ હોકાયંત્ર.
2. **12 English chapters (D-243): 275 of 280 written, and the maths and science books are complete.**
   - Chapter 16 of maths 9-17: data and chance; probability with Venn diagrams; algorithms, iteration and logic.
   - Chapter 16 of science 9-17: changing Earth; Earth and space; atoms, radioactivity and the universe.
   - Chapter 15 of history 9-17: your country on a timeline (a country chapter); researching local history; an
     evidence-based history project.
   - Chapter 15 of geography 9-17: natural hazards; your country's landscapes, rivers and climate (a country
     chapter); data skills.

   In all, 59 lessons, 295 pages, 477 practice questions and 144 test questions. Independent rechecks worked
   every question and sum again: **0 wrong answers**. The chapters keep these rules:
   - Chance uses only coins, dice, spinners, cards and counters in a bag, with no bets, prizes or money.
   - Data is made-up or class data.
   - Algorithms are traced by hand, with no account or download.
   - Rocks are never heated, hammered or put in acid, and there is no fizzing volcano.
   - Every Sun, eclipse, lens or telescope activity gives the whole Sun line, and sky-watching at night happens
     only with the grown-up.
   - No radioactive source is used, and a smoke alarm is only named.
   - Older people are interviewed only with the grown-up and their permission.
   - Hazards are told calmly: drop, cover and hold on; never walk in flood water; a family plan with no private
     details.
   - The country chapters work for any country and rank none.

   Their contents were translated into Hindi and Gujarati and rechecked, in four batches.
3. **Chapter 15 of maths and science 9-17 and chapter 14 of history and geography 9-17 in Hindi and Gujarati
   (D-244).** Translated in batches of two chapters:
   - about 10,900 Hindi and 10,900 Gujarati texts rechecked;
   - about 340 Hindi and 240 Gujarati texts changed;
   - **0 wrong answers**: no right answer became wrong.

   263 chapters per language now read in full (1,144 lessons each). The rechecks:
   - asked through the English word every question whose own word gave its answer away (waxing and waning,
     medieval, armistice, conscientious objector, barter, interdependence, relief, census, urbanisation,
     remittance);
   - kept Rus apart from Russia;
   - wrote a quoted barbarian as 'असभ्य' / 'અસભ્ય', never bare बर्बर / બર્બર;
   - kept the house words: Hindi column कॉलम and liquid तरल; Gujarati column સ્તંભ and billion અબજ.
4. **English slips mended (D-244)**, found by the translators, in all three languages:
   - Science 9-11 chapter 15: a new Moon is not seen.
   - Maths 15-17 chapter 15: the option now says 0 points.
   - History 9-11 chapter 14: Justinian, who ruled with Theodora, had the laws collected; and three views of the
     same past.
   - Geography 9-11 chapter 14: the continents question no longer gives its answer away.
5. **Tests.** 19 unit tests:
   - the leftovers;
   - the 12 chapters written, with plan, test and key words, and their contents in Hindi and Gujarati;
   - no health words;
   - the rules on chance and money, private data, algorithms, rocks, the Sun line, night outings, radioactivity,
     the country chapters, interviews and hazards.

   And 4 browser tests:
   - maths 15-17 chapter 16 and its test;
   - geography 9-11 chapter 15's lesson goal;
   - a Hindi family reads science 9-11 chapter 15;
   - a Gujarati family takes the maths 15-17 chapter 15 test.

   None of them signs up. The round 24 sync test now builds its planned chapter in memory, because maths 9-11
   has no planned chapter left (D-245). No app code change, no D1 migration, no Durable Object change.
6. **Budgets.**
   - Entry **172.5 KB gzip** (budget 185).
   - Precache **133 files, 603.6 KB gzip** (budget 800).
   - The books stay out of the precache, all within 30 KB a contents file and 60 KB a part:

     | Language | Contents files (largest) | Parts (largest) |
     |---|---|---|
     | English | 20 (22.9 KB gzip) | 275 (37 KB) |
     | Hindi | 20 (27.5 KB) | 263 (49.9 KB) |
     | Gujarati | 20 (27.5 KB) | 263 (49.5 KB) |

## Done in round 38

1. **The round 37 leftovers first (D-238):** the older Hindi and Gujarati uses of bare बर्बर / બર્બર (history
   9-11 chapter 12 and history 12-14 chapter 6) now read अमाज़ीग़ (बर्बर) / અમાઝીગ (બર્બર) at the first mention;
   Hindi Lena stays लीना, because लेना is the verb to take and Ling and Lena never meet in one lesson (tested);
   the Hindi conserve key word of geography 6-8 chapter 13 carries its gloss in the contents; science 15-17
   chapter 13 in Hindi writes उलटा throughout; the history 6-8 chapter 13 flag option reads Green does not mean
   exactly the same thing on each flag, in all three languages; m/s² is मी/से² / મી/સે² in the chapter 14
   lessons.
2. **12 English chapters (D-239): 263 of 280 written.** Chapter 15 of the maths books for ages 9 to 17
   (brackets, letters and simple equations; statistics: collecting, displaying and averages; probability:
   combined events, sets and expected value), of the science books (Earth, Moon and the solar system; waves:
   sound and light; waves and the electromagnetic spectrum) and chapter 14 of history and geography 9-17
   (after Rome: kingdoms and invaders in the early medieval world; the First World War; a long story: one theme
   across a thousand years; trade and connections; climate change: evidence and causes; your country: people,
   economy and challenges): 58 lessons, 290 pages, 469 practice and 143 test questions. Independent rechecks
   worked every question and sum again: **0 wrong answers**. Data work uses made-up or class data; probability
   has no bets, gambling, lotteries or money prizes; every activity with the Sun, a lens, a mirror, a telescope
   or binoculars gives the whole Sun line; mirrors are plastic, sounds stay low and nothing goes near the ear;
   the electromagnetic spectrum has no UV lamp, X-ray machine, microwave oven or laser in any activity, names
   ICNIRP and says radio waves are non-ionising; the First World War gives deaths as historians' ranges with
   their sources and a stop to talk first; barbarian appears only as the quoted Greek word for outsiders; climate
   change gives dated IPCC, NOAA, NASA and WMO figures and the Paris Agreement; no country is called backward,
   third world or best. Their contents were translated into Hindi and Gujarati and rechecked (four batches).
3. **Chapter 14 of maths and science 6-17 and chapter 13 of history and geography 12-17 in Hindi and Gujarati
   (D-240):** in batches of two chapters: about 10,640 Hindi and
   10,640 Gujarati texts rechecked, about 170 Hindi and 240
   Gujarati changed, **no right answer became wrong**. 251 chapters per language now read in full
   (1,086 lessons each). The rechecks fixed a question whose Hindi word showed
   its answer (सीमा, the carrying-capacity word), kept one word per thing (Gujarati axis અક્ષ / ધરી / ધરી રાષ્ટ્રો,
   recorded in the house glossary; Hindi column कॉलम apart from the pillar key word) and kept every safety line
   whole.
4. **English slips mended (D-239):** the whole Sun line in science 6-8 chapter 14 lesson 1 and science 9-11
   chapter 14 lessons 2 and 4, in all three languages; the reflection and refraction sentence of science 15-17
   chapter 15 before it was translated.
5. **Tests.** 18 unit tests (the leftovers: no bare बर्बर, Ling and Lena apart, one उलटा, the conserve gloss, the
   flag option; the 12 chapters written with plan, test and key words and their contents in Hindi and
   Gujarati; no health words; the betting, private data, Sun line, sound and mirror, spectrum, grown-up,
   First World War, barbarian, country and climate rules; the chapter 14 Sun lines in English and Hindi) and 4
   browser tests (maths 15-17 chapter 15 and its test; history 9-11 chapter 14's lesson goal; a Hindi family
   reads science 9-11 chapter 14; a Gujarati family takes the maths 15-17 chapter 14 test). None of them signs
   up. No app code change, no D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.9 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 21.8 KB gzip) and 263 parts (the
   largest 37.0 KB), Hindi 20 contents (the largest 26.0 KB) and 251 parts (the largest 49.9 KB),
   Gujarati 20 contents (the largest 26.0 KB) and 251 parts (the largest 49.5 KB), all within 30 KB a
   contents file and 60 KB a part.

## Done in round 37

1. **The round 36 leftover first:** the maths 15-17 chapter 13 frustum is written in full in Gujarati as શંકુનો
   આડછેદ, and normal is asked with the English word (Hindi अभिलंब, Gujarati લંબ) and glossed once (D-206, D-237).
2. **12 English chapters (D-235, D-236): 251 of 280 written.** Chapter 14 of the maths books for ages 6 to 17
   (tally charts, pictograms and bar graphs; symmetry, nets, coordinates and moving shapes; circles, area and
   volume; statistics: sampling, spread and comparing data), of the science books (rocks, soil and fossils;
   energy: forms, changes and resources; electricity and magnetism; forces and motion) and chapter 13 of
   history and geography 12-14 and 15-17 (empires and colonialism in the 1800s; your country: how our modern
   nation was formed; development: comparing lives around the world; sustainable development: making better
   choices): 57 lessons, 285 pages, 461 practice and 141 test questions. Independent rechecks worked every
   question and example again: **0 wrong answers** and about 90 other fixes (the π button named in 18 maths
   12-14 questions, the balancing force of a forces question put right, the Highway Code rules quoted as the
   Code words them, the Kimberley dates, the Macaulay 1835 quotation and the famine figures given as the
   historians' ranges, a backward-country sentence made a made-up line for the learner to mend). Data work uses
   made-up or class data, never a family's money or weight; nets use paper and card and only the adult uses a
   blade; mirrors are plastic; circles and solids use card and empty plastic pots, never glass, a tin opener or
   a knife; rocks are never hammered, only the grown-up digs and nothing is licked or tasted; energy heats
   nothing; electricity uses cells only, never the mains, static only with a balloon or a comb, and phones and
   magnets stay away from young children; forces never use a road or a vehicle, stopping distances come from
   the Highway Code tables; empires and colonialism is dated, gives a stop to talk first and calls no people
   primitive; development and sustainability use dated UNDP and World Bank figures and call no country
   backward. Maths and science 6-8 are now complete. Their contents were translated into Hindi and Gujarati and
   rechecked (four batches, 26 fixes).
3. **Chapter 13 of twelve books in Hindi and Gujarati (D-237):** maths and science 6-17 and history and
   geography 6-11, in batches of two chapters: about 19,500 texts rechecked (about 9,740 per language), about
   540 changed (about 230 Hindi, about 310 Gujarati), **no right answer became wrong**. 239 chapters per
   language now read in full (1,029 lessons each). The rechecks asked apartheid, commemorate, national emblem,
   oasis, Hijra, conserve, ore, refraction and normal with the English word where the translated word showed
   the answer (D-206), wrote the Berbers as अमाज़ीग़ (बर्बर) / અમાઝીગ (બર્બર), the Hindi cost key word लागत, Hindi
   ampere एम्पियर, Gujarati current વિદ્યુતપ્રવાહ throughout and Gujarati acrylic ઍક્રિલિક, and kept every safety
   line whole.
4. **English slips mended (D-236):** geography 9-11 chapter 13 lesson 3 now says never a charger as well; the
   five light activities of science 9-11 chapter 13 and a remember line of science 6-8 chapter 13 now give the
   whole Sun line; a science 6-8 question now asks when, not where, the Sun is highest. All in English, Hindi
   and Gujarati.
5. **Tests.** 16 unit tests (the 12 chapters written with plan, test and key words and their contents in Hindi
   and Gujarati; maths and science 6-8 complete; no health words; the data, blade, glass, π button, rock, heat,
   mains, phone, road, Highway Code, colonialism, country and development rules; the Sun lines and the when
   question) and 5 browser tests (maths 6-8 chapter 14 from the maths book with its last lesson and test;
   science 15-17 chapter 14 and its test; history 12-14 chapter 13's lesson goal; a Hindi family reads science
   9-11 chapter 13; a Gujarati family takes the maths 15-17 chapter 13 test). None of them signs up. No app
   code change, no D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 20.6 KB gzip) and 251 parts (the
   largest 37.0 KB), Hindi 20 contents (the largest 24.6 KB) and 239 parts (the largest 49.4 KB), Gujarati 20
   contents (the largest 24.6 KB) and 239 parts (the largest 48.1 KB), all within 30 KB a contents file and
   60 KB a part.

## Done in round 36

1. **The round 35 leftovers first (D-229, D-230):** Gujarati bridging point પુલ-સ્થળ, dry point સૂકું સ્થળ and
   hamlet નેસડો in every file (ford છીછરો ઘાટ kept); the Gujarati face of a solid સપાટી, as maths 6-8 and 9-11
   (surface area stays પૃષ્ઠફળ); Hindi percussion ताल वाले, never थाप वाले; the space diagonal अंतः विकर्ण /
   અંતઃવિકર્ણ and dissipated बिखरी हुई / વિખેરાયેલી kept; the Gujarati UDHR Article 2 line in history 15-17
   chapter 11 now quotes the official Gujarati translation (read from the UDHR in Unicode text; the OHCHR pages
   still refused), replacing D-224.
2. **12 English chapters (D-231, D-232): 239 of 280 written.** Chapter 13 of the maths books for ages 6 to 17
   (shapes, symmetry, turns and position; ratio and rate; Pythagoras' theorem; measuring solids, arcs and
   sectors), of the science books (Sun, Moon, day and night; light: how we see; energy, work and heat transfer;
   electricity and magnetism) and of history and geography 6-8 and 9-11 (your country: symbols, special days
   and heroes; the early Islamic world and its golden age of learning; caring for our environment; natural
   resources and energy): 53 lessons, 270 pages, 430 practice and 140 test questions. Independent rechecks
   worked every question and example again: **0 wrong answers** and 86 other fixes (a new-Moon fact put right,
   cross-references to chapters not yet written cut, plug and socket lines taken out of activities, geography
   6-8 lesson 3 now Saving water and energy). Position work never sends the child out alone; ratio and rate use
   {cur}, never the family's money; Pythagoras measures at the table and on the floor and never climbs; the Sun
   is never looked at, not even through dark glass or a camera; mirrors are plastic or acrylic and there is no
   laser; heat transfer heats nothing (a demonstration or a video); electricity only from cells, never the
   mains; your country works for any country and ranks no flag or people; the early Islamic world is dated,
   each faith in its followers' terms, with no picture of the Prophet; caring for our environment picks up no
   litter with bare hands and judges no family; energy figures are dated (Ember, IEA). Maths 15-17 keeps
   frustums as a full topic. Their contents were translated into Hindi and Gujarati and rechecked (four
   batches, 14 fixes).
3. **Chapter 12 of twelve books in Hindi and Gujarati:** maths and science 6-17 and history and geography 12-17,
   in batches of two chapters: about 21,150 texts rechecked (about 10,580 per language), 527 changed (236 Hindi,
   291 Gujarati), **no right answer became wrong**. 227 chapters per language now read in full (976 lessons
   each). The rechecks asked congruent, counter-example, opaque, insulator, dissipated, urbanisation, supply
   chain, multilateral, hindsight, terracing and other words with the English word where the translated word
   showed the answer (D-206), wrote never look straight into the torch's light, and settled the switch words
   (Hindi खुला / बंद with ऑन / ऑफ़, Gujarati બંધ (જોડાયેલી) and અટકે, because everyday बंद करो / બંધ કરો means
   switch off, D-232; the science 9-11 chapter 12 contents too).
4. **Three English slips mended (D-233):** the kinetic energy test of science 15-17 chapter 12 now says that
   forgetting both the half and the square gives 30,000 J; its lesson 1 says only the speed is squared; history
   15-17 chapter 12 lesson 3 now defines multilateral before lesson 4 asks it.
5. **Words settled (D-234):** Gujarati renewable પુનઃપ્રાપ્ય in every file (33 texts; the glossary refuses
   નવીનીકરણીય); Hindi फ़व्वारों with its nukta; Zollverein ज़ॉलवेराइन; Hindi nuclear नाभिकीय.
6. **Tests.** 21 unit tests (the leftovers; the 12 chapters written with plan, test and key words and their
   contents in Hindi and Gujarati; no health words; the outdoor, climb, {cur}, Sun, mirror, laser, heat, mains,
   flag, faith, litter and energy-source rules; the three slips; renewable) and 5 browser tests (maths 6-8
   chapter 13 from the maths book; science 15-17 chapter 13 and its test; history 9-11 chapter 13 from the
   history book; a Hindi family reads science 9-11 chapter 12; a Gujarati family takes the maths 15-17 chapter
   12 test). None of them signs up. No app code change, no D1 migration, no Durable Object change.
7. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 19.5 KB gzip) and 239 parts (the
   largest 35.9 KB), Hindi 20 contents (the largest 23.2 KB) and 227 parts (the largest 49.4 KB), Gujarati 20
   contents (the largest 23.3 KB) and 227 parts (the largest 48.1 KB), all within 30 KB a contents file and
   60 KB a part.

## Done in round 35

1. **The round 34 leftovers first (D-222 to D-224):** Hindi alkali क्षार and base क्षारक, as NCERT (102
   class-book texts in science 12-14 and 15-17 and 4 other texts; the glossary gives base the senses क्षारक
   and आधार, and a test refuses घुलनशील क्षार in every Hindi file); Gujarati weak in chemistry નિર્બળ, as GSEB
   (42 texts in science 12-14 and 15-17, chapter 8's weak forces and bonds among them; everyday weak stays
   નબળો); the Gujarati UDHR Article 2 line stays a marked translation (the official Gujarati text could not be
   read).
2. **12 English chapters (D-225, D-226): 227 of 280 written.** Chapter 12 of the maths books for ages 6 to 17
   (time and money; percentages and money; transformations, congruence and similarity; geometry and proof:
   congruence, similarity and circle theorems), of the science books (light and shadows; electricity and
   electromagnets; forces, motion and pressure; energy and energy resources) and of history and geography
   12-14 and 15-17 (the Industrial Revolution; the world since 1990: globalisation and new challenges; economic
   activity: farming, industry and services; resource security: food, water and energy): 59 lessons, 296 pages,
   487 practice and 140 test questions. Independent rechecks worked every question and example again: **one
   wrong value** (a tan check in maths 15-17, now 7/24) and about 50 other fixes (an LED with two AA cells;
   Dutt 1902-1904; the cotton gin invented in 1793 and patented in 1794; the G20 with the African Union in
   2023; Kyoto in force in February 2005; free grain for about 800 million people). Health stays out; money is
   {cur} and never the family's own; mirrors and spoons are plastic or acrylic; light never looks at the Sun
   and uses no laser; electricity only from cells, never the mains, a socket, a plug or a charger, a wire
   joined for a few seconds; forces stay at the table and never climb; energy lights no flame and heats
   nothing, with Ember 2025 figures; the Industrial Revolution never puts child labour in a question or an
   activity, the tutor says first that either of you can stop to talk and the row for the enslaved people lists
   only what they lost; the world since 1990 dated with World Bank figures; economic activity and resource
   security judge no one, with FAO figures. Their contents were translated into Hindi and Gujarati and
   rechecked (three batches).
3. **Chapter 11 and chapter 12 of twelve books in Hindi and Gujarati (D-227):** maths and science 6-17 chapter
   11 and history and geography 6-11 chapter 12, in batches of two chapters: about 20,100 texts rechecked
   (about 10,050 per language), 405 changed (171 Hindi, 234 Gujarati), **no right answer became wrong**. 215 chapters per language
   now read in full (917 lessons each). The rechecks asked domesticate, urban, rural, ford, paddy field,
   volume, extension, lever, pivot, pulley, transversal, bisect, corrosive and cracking with the English word
   where the translated word showed the answer (D-206), made the formula options of each set alike (D-200),
   and put back safety lines a draft had softened (never bang or clap near a face; teacher-only demonstrations
   never tell the child to act).
4. **Words settled (D-228):** Ling लीना / લીના in every file (D-172); the worth of a gap on a scale मान / કિંમત,
   never a price; rug and carpet two words; ramp रैंप / રૅમ્પ; the Hindi bond words आबंध, एकल आबंध and
   द्विआबंध as science 15-17 chapter 8, its chapter 11 contents too; loud never written as high (Gujarati
   pitch સૂર, the contents' pitch line too); keep the force meter level is parallel to the surface; corresponding,
   capital (money) and reflection (the image) with their senses in the glossary; dissipated बिखरी हुई /
   વિખેરાયેલી with the English word once; the Benin Bronzes કાંસાની કલાકૃતિઓ in the Gujarati contents.
5. **Tests.** 19 unit tests (the leftovers; the 12 chapters written with plan, test and key words and their
   contents in Hindi and Gujarati; no health words; {cur} and no family money; plastic mirrors; the Sun, laser,
   mains, table-height, no-flame, child-labour, stop-to-talk, dated-figure and no-judging rules; the 12
   translations in full in both languages; Ling; the bond and solution words) and 5 browser tests (light and
   shadows from the science book for 6 to 8; maths 15-17 chapter 12 and its test; the Industrial Revolution
   from the history book for 12 to 14; a Hindi family reads maths 6-8 chapter 11; a Gujarati family takes the
   geography 9-11 chapter 12 test). None of them signs up. No app code change, no D1 migration, no Durable
   Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 18.9 KB gzip) and 227 parts (the
   largest 35.9 KB), Hindi 20 contents (the largest 22.2 KB) and 215 parts (the largest 49.4 KB), Gujarati 20
   contents (the largest 22.8 KB) and 215 parts (the largest 48.0 KB), all within 30 KB a contents file and
   60 KB a part.

## Done in round 34

1. **The round 33 follow-ups first (D-217):** a million with no digit is एक मिलियन in Hindi (28 texts in
   history and geography 12-17; maths 9-11 chapter 1 keeps दस लाख, the lakh lesson); Juma जुमा (8 texts); asylum
   seeker asked with the English word in geography 15-17 chapter 8 in both languages; the geography 15-17
   chapter 10 stop-to-talk line reworded in all three languages; the Hindi adult कोई बड़ा in science 12-14; tested.
2. **12 English chapters (D-218, D-219): 215 of 280 written.** Chapter 11 of the maths books for ages 6 to 17
   (measuring length, mass, capacity and temperature; perimeter, area and volume; angles, parallel lines,
   polygons and constructions; trigonometry for any triangle and trig graphs), of the science books (sound and
   hearing; forces, gravity, friction and simple machines; acids, alkalis and indicators; fuels, organic
   chemistry and the atmosphere) and chapter 12 of history and geography 6-8 and 9-11 (from hunters to farmers,
   the first villages; kingdoms of Africa from Kush to Benin; meeting our needs; settlements and land use): 56
   lessons, 284 pages, 454 practice and 140 test questions. Independent rechecks worked every question and
   example again: **0 wrong answers**, 91 fixes (the indicator bands matched to science 15-17 chapter 10; the
   pool replaced by a bowl of water; Mansa Musa about 1312 to 1337, with the note that some historians date it
   differently). Health stays out; the thermometer is digital or coloured liquid, never mercury; only the adult
   uses the compass point, or the student with the adult watching; trig keeps degree mode and never climbs or
   looks at the Sun; sound keeps the volume low and nothing goes in an ear; forces stay at table height and lift
   nothing heavy; in acids nothing is tasted, only the adult chops the cabbage or uses hot water, no strong
   cleaners; fuels light no flame and heat nothing, with NOAA, IPCC and WMO figures; the first villages dated as
   estimates; the kingdoms of Africa with respect, the Benin Bronzes taken in 1897 and the 2021 and 2022 returns;
   needs and settlements judge no one, outings only with the grown-up, holding hands near roads. Their contents
   were translated into Hindi and Gujarati and rechecked (23 fixes).
3. **Chapter 11 and chapter 10 of twelve books in Hindi and Gujarati (D-220):** history and geography 6-17
   chapter 11, maths and science 12-17 chapter 10, in batches of two chapters: about 20,900 texts rechecked
   (about 10,440 per language), 524 changed (326 Hindi, 198 Gujarati), **no right answer became wrong**. 203
   chapters per language now read in full (861 lessons each). The rechecks asked mortgage, rush hour,
   terraced house, transnational corporation, supply chain, leakage, carrying capacity, loyalists, suffrage,
   segregation laws, Dalit, apartheid, oxidation, exothermic, endothermic and ore with the English word where
   the translated word showed the answer (D-206), and put in the official Gujarati Article 17 text.
4. **Words settled and an English slip (D-221):** each science book keeps the word for solution its earlier
   chapters use (Hindi विलयन in 15-17, घोल in 12-14); titration अनुमापन / અનુમાપન; Hindi weak दुर्बल, Gujarati
   નબળો; Hindi ramp रैंप, ऊर्ध्वाधर / क्षैतिज, known ज्ञात; Gujarati mean મધ્યક, scale વ્યાપ, made-up કાલ્પનિક,
   technology ટેક્નોલૉજી, bioleaching જૈવ નિક્ષાલન; base and period with two senses each in the glossary. The
   maths 15-17 chapter 10 test explanation now says how 84.0 m comes out (divided by tan 23°, then the eye
   height added), in English first.
5. **Tests.** 21 unit tests (the follow-ups; the 12 chapters written with plan, test and key words and their
   contents in Hindi and Gujarati; no health words and no garbled letters; the mercury, compass, calculator,
   ear, table-height, never-taste, no-flame, radiocarbon, Benin and no-judging rules; the 12 translations in
   full in both languages; the solution and titration words) and 5 browser tests (sound and hearing from the
   science book for 6 to 8; maths 12-14 chapter 11 and its test; the kingdoms of Africa from the history book
   for 9 to 11; a Hindi family reads geography 15-17 chapter 11; a Gujarati family takes the science 12-14
   chapter 10 test). None of them signs up. No app code change, no D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 17.8 KB gzip) and 215 parts (the
   largest 35.9 KB), Hindi 20 contents (the largest 21.2 KB) and 203 parts (the largest 49.4 KB), Gujarati 20
   contents (the largest 21.8 KB) and 203 parts (the largest 48.0 KB), all within 30 KB a contents file and
   60 KB a part.

## Done in round 33

1. **The round 32 leftovers first (D-212):** Gujarati exothermic and run-off and the Hindi Sino-Soviet split
   are asked with the English word, glossed once on the page (D-206); Gujarati Cuba ક્યૂબા and Yangtze
   યાંગ્ત્સે everywhere, the glossary refusing the other forms; one decade rule for the whole app: N के दशक /
   Nના દાયકા, and only a decade ending in 00 is N वाले दशक / Nવાળા દાયકા (about 57 Hindi and 28 Gujarati
   lines changed), tested.
2. **12 English chapters (D-213, D-214): 203 of 280 written.** Chapter 11 of the history books for ages 6 to
   17 (the Stone Age, the first people; civilisations of the Americas, Maya, Aztec and Inca; the Enlightenment
   and the age of revolutions; civil rights and equality movements), of the geography books for ages 6 to 17
   (a place far away, comparing two places; oceans and coasts; cities, housing, transport and liveability;
   changing economies, globalisation and tourism) and chapter 10 of maths and science 12-14 and 15-17
   (coordinates, straight-line graphs and simultaneous equations; right-angled trigonometry; chemical
   reactions; acids, metals and electrolysis): 56 lessons, 285 pages, 458 practice and 140 test questions.
   Independent rechecks worked **1,034 questions and 169 worked examples again: 0 wrong answers** (one
   question with two right options replaced), with fixes in every chapter (trigonometry values moved off
   rounding boundaries; halfway titres; Davy 1807 and 1808; the IAI as the source of the 95 per cent saving of
   recycled aluminium; the EIU Global Liveability Index 2025; Rana Plaza 2013; Bhutan's US$100 a night in
   2026). Stone Age dates are estimates with who made them and no sharp stone is ever made or held; the
   Americas reached, never discovered, sacrifice in one calm line and never asked; the revolutions dated, the
   Terror in one calm line; civil rights calm and dated, no slogans, every lesson's tutor saying first that
   either of you can stop to talk; two places compared without judging; the coast only with the grown-up,
   never swimming or paddling; cities and economies with dated sources; in science nothing tasted and only
   bicarbonate and vinegar mixed in an open cup, every other reaction a demonstration. Their contents were
   translated into Hindi and Gujarati and rechecked (five batches).
3. **Chapter 10 of twelve books in Hindi and Gujarati (D-215):** history and geography 6-17, maths and
   science 6-11, in batches of two chapters: about 19,500 texts rechecked (about 9,750 per language), 524
   changed (227 Hindi, 297 Gujarati), **no right answer became wrong**. 191 chapters per language now read in
   full (chapters 1 to 10 of these twelve books, chapters 1 to 9 of the other eight). The rechecks asked the
   words that show their own answer with the English word (rhombus, prashasti, mountain range, dormant,
   extinct, focus, magnitude, asylum seeker, brain drain, remittances, decolonisation, reparations,
   Commonwealth), made the adult singular in the safety lines (D-211), kept size and shape apart, wrote the
   Gujarati bar magnet ગજિયું ચુંબક (GSEB) and quoted the official UDHR wording.
4. **English slips fixed in the English first (D-216):** which container of salty water dries first (science
   9-11 chapter 10); Dhauli in the old land of Kalinga (history 9-11 chapter 10); an egg that you have cooked,
   in a note to the adult (geography 9-11 chapter 10); more than one person in every six, without about
   (geography 15-17 chapter 10); where the most enslaved Africans were taken, not which country (history 12-14
   chapter 10); every other acid reaction a demonstration (science 15-17 chapter 10); talking, not lighting, in
   the match step (science 12-14 chapter 10).
5. **Words settled (D-216):** reason and contrast with two senses each in the house glossary; the NCERT and
   GSEB triangle and quadrilateral names kept where a question classifies given side lengths; substitution
   as the books write it; a Hindi teaching tip's adult कोई बड़ा; Hindi नकलों, the glossary refusing नक़लों;
   Gujarati about લગભગ in history 9-11 (D-195).
6. **Tests.** 21 unit tests (the decade rule and the other leftovers; the 12 chapters written with plan, test
   and key-word meanings; their contents in Hindi and Gujarati; no health words; the Stone Age, Americas,
   revolutions and civil rights rules; comparing places, the coast, cities and economies; three methods,
   degree mode and never looking at the Sun; never taste and the open cup; chapter 10 of twelve books in full
   in both languages; magnitude and the rhombus asked in English; the English slips) and 5 browser tests
   (trigonometry from the maths book for 15 to 17; history 15-17 chapter 11 and its test; oceans and coasts
   from the geography book for 9 to 11; a Hindi family reads maths 9-11 chapter 10; a Gujarati family takes
   the science 6-8 chapter 10 test). None of them signs up. No app code change, no D1 migration, no Durable
   Object change.
7. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 20 contents (the largest 17.8 KB gzip) and 203 parts (the
   largest 35.9 KB), Hindi 20 contents (the largest 20.6 KB) and 191 parts (the largest 48.9 KB), Gujarati 20
   contents (the largest 21.2 KB) and 191 parts (the largest 47.3 KB), all within 30 KB a contents file and
   60 KB a part.

## Done in round 32

1. **12 English chapters (D-208, D-209): 191 of 280 written.** Chapter 10 of the history books for ages 6 to
   17 (traditions, how they began and changed; empires of ancient India; the transatlantic slave trade and its
   abolition; independence movements and the end of empires), of the geography books for ages 6 to 17 (your
   country, finding it on the map; mountains, volcanoes and earthquakes; population and migration; development
   and inequality) and of maths and science 6-8 and 9-11 (fractions; angles, triangles and quadrilaterals;
   forces and magnets; mixtures, dissolving and changes): 55 lessons, 283 pages, 440 practice and 132 test
   questions. Independent rechecks worked **572 questions and 165 worked examples again: 0 wrong answers**
   (one test question with two right options replaced), with fixes in every chapter (the Equator passes
   through Kenya; the Maroon treaties of 1739; the Haitian uprising of 22-23 August 1791; PLFS 2023-24
   agriculture 46 per cent; a cupronickel coin a magnet does not pull). The newest figures were checked by the
   lead's own web search: the HDR 2026 (India 127th, HDI 0.700) beside the HDR 2025 (0.685, 130th), both
   dated, and the VB-G RAM G Act that replaced MGNREGA. Traditions are any family's and never ranked; each
   religion of ancient India as its followers describe it; the slave trade calm, with SlaveVoyages' estimates,
   enslaved people named as people, abolition the work of the enslaved and of campaigners, and a stop to talk;
   independence movements dated, no slogans, Partition deaths as a range with who estimates them; your country
   for any country, no disputed territory; the earthquake drill only indoors; no country or family judged;
   only the adult cuts; magnets away from mouths, phones and cards; only water, salt and sugar mixed, nothing
   tasted. Their contents were translated into Hindi and Gujarati and rechecked (four batches, 27 texts
   changed).
2. **Chapter 9 of all 19 books in Hindi and Gujarati (D-210):** about 31,600 texts rechecked (about 15,800 per
   language), about 609 changed (294 Hindi, 315 Gujarati), **no right answer became wrong**. Chapters 1 to 9
   of every book now read in full in both languages (179 chapters each). The rechecks caught, among others:
   key words that show their own answer, now asked with the English word and glossed on the page (exothermic,
   meander, tributary, estuary, delta, floodplain, containment, deterrence, quarantine, tailings, ore,
   agglomeration); questions whose verb or noun fitted only one option; meanings bent from the English (the
   fall of truth for a real fall; an empire too big to defend; Columbus asking Portugal); names written two
   ways in one book (Byzantion, Belgrade, Gagarin, Thames, friar), now as the book writes them.
3. **English slips fixed in the English first (D-211):** in which form a metal reacts fastest (not which
   piece, science 15-17 chapter 9); Kroeber, Dobyns and Denevan are scholars, not historians (history 12-14
   chapter 9); U Thant was the acting UN Secretary-General in October 1962 (history 15-17 chapter 9); the
   scissors the adult uses are now in the materials list (geography 12-14 chapter 9). Leftover (b) of round 31
   is done: the Gujarati house glossary allows બેગ only inside ઉલૂગ બેગ, and geography 15-17 chapter 8 says
   evidence for and against the policies working.
4. **Words settled (D-211):** a Gujarati lamp લૅમ્પ in the science 3-5 contents; a Hindi leaf पत्ती in the
   history 3-5 contents; Gujarati expand with two senses (વિસ્તરણ કરવું, વિસ્તરણ પામવું); Hindi liquid तरल and
   forward and reverse अग्र और पश्च; Gujarati mean rate મધ્યક દર; 1970 वाले दशक in the Hindi Cold War contents;
   Gujarati am and pm options all as X am/pm વાળો સમય.
5. **Tests.** 18 unit tests (the 12 chapters written with plan, test and key-word meanings; their contents in
   Hindi and Gujarati; no health words; the traditions, ancient India, slave trade and independence rules;
   your country, mountains, population and development rules; only the adult cuts; the magnets and mixtures
   safety; chapter 9 of all 19 books in full in both languages; तरल, લૅમ્પ and the two Gujarati senses of
   expand; the English slips) and 5 browser tests (maths 6-8 chapter 10 from the book; history 12-14 chapter
   10 and its test; geography 9-11 chapter 10 from the book; a Hindi family reads science 9-11 chapter 9 in
   full; a Gujarati family takes the history 15-17 chapter 9 test). None of them signs up. No app code
   change, no D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   both editions. The books stay out of the precache: English 20 contents (the largest 16.4 KB gzip) and
   191 parts (the largest 35.9 KB), Hindi 20 contents (the largest 18.6 KB) and 179 parts (the largest
   48.9 KB), Gujarati 20 contents (the largest 19.2 KB) and 179 parts (the largest 47.4 KB), all within
   30 KB a contents file and 60 KB a part.

## Done in round 31

1. **11 English chapters (D-204, D-205): 179 of 280 written.** Chapter 9 of every history book (your
   country: our flag and special days; exploring an old place nearby; Ancient Rome, from republic to empire;
   the age of encounters, ocean voyages and the Columbian exchange; the Cold War), of the geography books for
   ages 6 to 17 (the world: continents, oceans and the globe; rivers from source to mouth; natural resources
   and energy; urbanisation and changing cities), and of maths 15-17 (coordinate geometry and vectors) and
   science 15-17 (chemical reactions: equations, energy and rates): 49 lessons, 255 pages, 396 practice and
   125 test questions. Independent rechecks worked **889 questions and 149 worked examples again: 0 wrong
   answers**, with fixes in every chapter (facts dated, sourced or cut: the salt law older than Gandhi's march
   of 1930; the seventh emirate in February 1972; an invented quotation replaced by the real words; the
   Antarctic Treaty of 1959; energy shares from Ember grouped so every figure is safe; the Berlin airlift and
   Berlin Wall figures with their sources). The special days chapter is for any country and ranks no flag;
   the old place nearby is visited only with the grown-up, never climbing walls; Columbus reached, never
   discovered, with one calm disease line and the slave trade with SlaveVoyages' estimates; the Cold War is
   calm and dated, with a stop to talk; a river only with the grown-up, never after heavy rain or near fast
   or deep water; no city is judged; in the reactions chapter nothing is tasted and the student only mixes
   bicarbonate of soda and vinegar in an open cup. A column vector is written one way, ⟨3, 2⟩. Their contents
   were translated into Hindi and Gujarati and rechecked (four batches, 20 texts changed). The history book
   for ages 3 to 5 is now complete.
2. **Chapter 8 of all 20 books in Hindi and Gujarati (D-206):** 89 lessons and 20 tests per language; about
   29,500 texts rechecked (14,756 Hindi and about as many Gujarati), about 572 changed (235 Hindi, 337
   Gujarati), **no right answer became wrong** (one Gujarati right option that read as the opposite of the
   English was fixed before the merge). Chapters 1 to 8 of every book now read in full in both languages
   (160 chapters each). The rechecks caught, among others: checks where a key word shows its own answer
   (heliocentric, pro-natalist and anti-natalist, immigrant and emigrant), now asked with the English word
   and the English glossed on the page; seven verbs or plurals that fitted only one option; Rosa Parks's
   words softened; the Holocaust chapter made stronger than the English in two places and softer in one
   (now exact, with the stop line both of you in all four lessons); a knife put down, not put away; a
   Gujarati coin activity that took out the wrong coins; the Gujarati મીઠું read as both salt and fresh;
   homes written as villas.
3. **English slips fixed in the English first (D-207):** a liquid can hardly be squashed (science 9-11
   chapter 8); only Plutarch wrote long after Sparta's great age (history 9-11 chapter 8); lessons 3 and 4 of
   the Holocaust chapter now say that either of you can stop at any time to talk (D-199). Each was then fixed
   in both languages.
4. **Words settled (D-207):** Hindi relative आपेक्षिक (NCERT) in science 15-17; the United States संयुक्त
   राज्य अमेरिका in history 6-8; Juma जोमो (D-172); a million million हज़ार अरब / હજાર અબજ (the gate caught a
   Gujarati દસ લાખ, D-178); the mid-2000s 2000 वाले दशक / 2000વાળા દાયકા (the round 22 test caught a decade
   that read as a century); the Hindi dry season सूखे की ऋतु; Gujarati heads છાપ and tails કાંટો, salt ક્ષાર,
   homes મકાન, at random નસીબથી; the UDHR articles in the official Hindi and Gujarati wording.
5. **Tests.** 21 unit tests (the 11 chapters written with plan, test and key-word meanings; their contents in
   Hindi and Gujarati; no health words; the special days, old place, Rome, encounters and Cold War rules; the
   continents, rivers, energy and cities rules; one vector notation; the reactions chapter's safety; chapter
   8 of all 20 books in full in both languages; आपेक्षिक; the United States; heads છાપ; the English slips;
   the Holocaust stop line in every lesson in three languages; the checks asked with the English word; the
   mid-2000s and the Gujarati salt) and 5 browser tests (maths 15-17 chapter 9 from the book; history 15-17
   chapter 9 and its test; history 3-5 chapter 9 from the book; a Hindi family reads science 9-11 chapter 8
   in full; a Gujarati family takes the geography 15-17 chapter 8 test). None of them signs up. No app code
   change, no D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   both editions. The books stay out of the precache: English 20 contents (the largest 15.5 KB gzip) and
   179 parts (the largest 35.9 KB), Hindi 20 contents (the largest 17.8 KB) and 160 parts (the largest
   47.0 KB), Gujarati 20 contents (the largest 18.0 KB) and 160 parts (the largest 46.0 KB), all within
   30 KB a contents file and 60 KB a part.

## Done in round 30

1. **12 English chapters (D-198, D-199): 168 of 280 written.** Chapter 8 of every history book (stories of
   our place; people who made a difference; Ancient Greece, city-states, democracy and ideas; Renaissance,
   Reformation and the scientific revolution; the Holocaust and the struggle for human rights) and of every
   geography book (children and homes around the world; hot and cold places, the Equator and the Poles; the
   water cycle; water, a precious resource; population change, growth, structure and policies), and chapter
   9 of maths 12-14 (sequences and patterns) and science 12-14 (mixtures, solutions and separation): 51
   lessons, 262 pages, 409 practice and 135 test questions. Independent rechecks worked **924 questions and
   158 worked examples again: 0 wrong answers** (one question with two defensible options replaced), and
   about 141 fixes (facts hedged, dated, sourced or cut, option sets evened). The Holocaust chapter is calm
   and factual: figures as historians estimate them, with who estimates them, no photographs, symbols or
   slogans, testimony only from survivors' published words, Article 1 of the Universal Declaration quoted
   exactly, and the tutor says first that either of them can stop at any time to talk. The people who made
   a difference come from more than one country, the science pioneer taught as history; homes around the
   world are for any place and never ranked; population policies come with their dates and sources and
   never judge how many children a family has; in the separation chapter the child filters, dissolves and
   runs paper chromatography with water and felt-tip pens, every hot liquid is the adult's, distillation is
   only described, and nothing is tasted. Their contents were translated into Hindi and Gujarati and
   rechecked (854 texts, 27 fixes). The geography book for ages 3 to 5 is now complete.
2. **Chapter 7 of all 20 books in Hindi and Gujarati (D-200):** 90 lessons and 20 tests per language;
   29,128 texts rechecked (14,564 Hindi, 14,564 Gujarati), 2,989 questions worked again, about 727 changed
   (413 Hindi, 314 Gujarati), **no right answer became wrong or ambiguous**. Chapters 1 to 7 of every book
   now read in full in both languages (140 chapters each). The rechecks caught, among others: questions
   whose verb agreed with only the right option (now asked so that every option fits); a Gujarati question
   that asked why Stalin agreed where the English asks what he agreed to; Kenya's long and short rains
   written as one long or short shower; a Gujarati coral reef written as bare rock all through a coasts
   lesson; a cliff safety line weakened (now never stand under cliffs, as the English); fir and beech that
   could read as fur and a beach; mild air written with the word for light; a season written with the word
   for weather (now ऋतु across the whole Hindi app: about 120 lines of the class book, the catalogue
   lessons, practice and the step key words, while weather keeps मौसम).
3. **The class book reads the options aloud in the screen's order (D-201):** the practice and chapter-test
   screens mix the options by a fixed order, but the read-aloud button read them in stored order, so a
   child who listened heard the right answer first. Both screens now read the options in the order they
   show them. The one app code change of the round; tested.
4. **English slips fixed in the English first (D-202):** argon is in air as single atoms (science 12-14
   chapter 8), and five more from chapter 7: 300 is a tidy number (maths 6-8), onions are a vegetable
   (science 9-11), the old colonial empires and Japan's constitution in force in 1947 (history 15-17), two
   questions that gave their answer away by a plural (history 12-14), and dry around the Tropic of Cancer
   with hot deserts around the Tropics of Cancer and Capricorn (geography 9-11). Each was then fixed in
   both languages.
5. **Words settled (D-203):** the new key words with the one-word rule (among them pioneer, explorer,
   colony, water table, asylum seeker, the pro- and anti-natalist policies, filtration and distillation
   kept apart, the Gujarati ghetto ઘેટ્ટો, never a ram or sheep); a season ऋतु across the whole Hindi app;
   one spelling each of समरक़ंद, म्यूनिख़, मगरमच्छ and गर्म (science 12-14), and of the Gujarati Qing છિંગ, Thar
   થર, tomb મકબરો and coral reef પરવાળાનો ખડક; the Gujarati great power મોટી સત્તા kept apart from superpower
   મહાસત્તા, as the Hindi बड़ी शक्ति and महाशक्ति.
6. **Tests.** 25 unit tests (the 12 chapters written with plan, test and key-word meanings; their contents
   in Hindi and Gujarati; a safety line on every activity with water, ice, heat, a sharp tool or the
   outdoors; the Holocaust chapter's rules; the separation chapter's safety; young children hold hands
   near roads and never look at the Sun; homes never ranked; people from more than one country; who could
   not vote in Athens; the Renaissance drawing on the Islamic world, India and China; population policies
   dated and never judging; Virahanka before Fibonacci; the Gujarati ghetto; no anti-natalist word that
   reads as birth control; chapter 7 of all 20 books in full in both languages; season ऋतु across the Hindi
   app; one Hindi spelling each; the Gujarati great power, reef, Thar and Qing; argon; the chapter 7
   English slips; no answer given away by grammar; three on the read-aloud order) and 8 browser tests
   (maths 12-14 chapter 9 with its lessons and test; science 12-14 chapter 9 and its test; the history 15-17
   chapter 8 test; geography 3-5 chapter 8; a Hindi family sees a written but untranslated history 6-8
   chapter with Hindi contents and its lessons marked In English; a Hindi family reads maths 6-8 chapter 7;
   a Gujarati family takes the history 12-14 chapter 7 test; a Gujarati family opens science 15-17 chapter
   7). None of them signs up. No D1 migration, no Durable Object change.
7. **Budgets.** Entry **172.5 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   both editions. The books stay out of the precache: English 20 contents (the largest 14.9 KB gzip) and
   168 parts (the largest 33.8 KB), Hindi 20 contents (the largest 16.7 KB) and 140 parts (the largest
   47.0 KB), Gujarati 20 contents (the largest 16.9 KB) and 140 parts (the largest 46.0 KB), all within
   30 KB a contents file and 60 KB a part.

## Done in round 29

1. **12 English chapters (D-192, D-193): 156 of 280 written.** Chapter 7 of every history book
   (celebrations and special days; famous events from long ago, the Great Fire of London and the Moon
   landing; how great world beliefs began; great empires of Asia, from the Delhi Sultanate and the Mughals
   to the Ottomans and the Ming; the Second World War) and of every geography book (nature around us and
   caring for places; seasons and weather patterns; climate zones and biomes; world climates, biomes and
   ecosystems; coasts), and chapter 9 of maths 9-11 (measures, conversions and time) and science 9-11 (heat
   and temperature). Independent rechecks worked **930 questions and 162 worked examples again: 0 wrong
   answers**, and about 110 fixes (facts hedged, dated or cut, option sets evened, idioms). The heat chapter
   uses warm tap water the adult runs and a shop thermometer, never a kettle, a flame or a mercury or glass
   fever thermometer, and says nothing on body temperature; the world beliefs chapter describes each belief
   as its followers and historians do, with the same respect for each and a line for people who follow no
   religion, and the child draws symbols and buildings, never a holy figure; the Second World War gives its
   contested figures as ranges with who estimates them, calmly, with no symbols or slogans; the celebrations
   chapter welcomes every family's days and only grown-ups light lamps and candles; nature walks never pick
   up litter with bare hands, and coast fieldwork goes with an adult and the tide times. Their contents
   were translated into Hindi and Gujarati and rechecked (724 texts, 28 fixes).
2. **Chapter 6 of all 20 books in Hindi and Gujarati (D-194):** 88 lessons and 20 tests per language;
   27,819 texts rechecked (13,961 Hindi, 13,858 Gujarati), about 556 changed (310 Hindi,
   246 Gujarati), **no right answer became wrong or ambiguous**. Chapters 1 to 6 of every book now read in
   full in both languages (120 chapters each). The rechecks caught, among others: castle written as palace
   in history 3-5 (23 Hindi lines); Chinese lacquerware written as lac; a fleet of ships written with the
   caravan key word (19 Gujarati lines); rainy and dry season written with the word for weather (27 Hindi
   lines); a thunderstorm safety line weakened in Hindi and changed in Gujarati (both now exactly the
   English); Kershaw's working towards the Führer overstated; probably written as perhaps in a genetics
   board; erosion by solution written as wearing by rubbing; prediction written as the weather word
   forecast (40 Gujarati lines).
3. **English slips fixed in the English first (D-196):** a maths 15-17 worked example called a step of 1
   tiny (now: the curve climbs as steeply as the tangent, which rises 4 for every 1 to the right), and a
   science 12-14 teaching tip plotted a bar chart for continuous variation (now a histogram, in all three
   languages); one board line moved back into its column.
4. **Words settled (D-195):** autumn पतझड़ / પાનખર, seaweed समुद्री शैवाल (not seagrass), season ऋतु / ઋતુ
   apart from weather, castle क़िला / કિલ્લો, lacquer लैकर / લૅકરકામ, prediction अनुमान / અનુમાન apart from
   forecast, the Hindi axes, made-up and flow rate one way each, the Gujarati beach, fleet, plant stem and
   fixed charge. The e2e test of a chapter shown In English now picks its chapter from the book files
   (D-197).
5. **Tests.** 16 unit tests (the 12 chapters written with plan, test and key-word meanings; their contents
   in Hindi and Gujarati; a safety line on every activity with water, ice, heat, flames, a sharp tool or
   the outdoors; the heat chapter's scope and safety; the Second World War's ranges and no symbols or
   slogans; the world beliefs chapter's respect rules; only grown-ups light lamps; no litter with bare
   hands; the leap-year century rule and no pints or gallons; coast fieldwork and the oxygen myth
   corrected; the two English slips; chapter 6 of all 20 books in full in both languages; seaweed never
   seagrass in Hindi; autumn पतझड़ in Hindi science and geography; the Gujarati atomic bomb splitting atoms)
   and 7 browser tests (maths 9-11 chapter 9 from the contents to its test button and a lesson goal;
   science 9-11 chapter 9 and its test; the Second World War chapter and its test; a Hindi family sees a
   written chapter with Hindi contents and its lessons marked In English, picked from the book files; a
   Hindi family reads maths 6-8 chapter 6; a Gujarati family takes the history 12-14 chapter 6 test; a
   Gujarati family opens geography 15-17 chapter 6). None of them signs up. No D1 migration, no Durable
   Object change, no app code change.
6. **Budgets.** Entry **172.4 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   unchanged. The books stay out of the precache: English 20 contents (the largest 14.6 KB gzip) and
   156 parts (the largest 33.8 KB), Hindi 20 contents and 120 parts (the largest 44.8 KB), Gujarati 20
   contents and 120 parts (the largest 44.3 KB), all within 30 KB a contents file and 60 KB a part.

## Done in round 28

1. **12 English chapters (D-186, D-187): 144 of 280 written.** Chapter 9 of maths 6-8 (times tables of 3,
   4 and 8) and science 6-8 (solids, liquids and melting), and chapter 6 of every history book (stories from
   long ago; getting around and keeping in touch; ancient China from the Shang to the Han; trade on the Silk
   Roads, the Indian Ocean and the Sahara; the Great Depression and the rise of dictatorships) and of every
   geography book (day and night and the seasons; landforms and bodies of water; weather, measuring and
   recording; weather systems and hazards; rivers and flooding). Independent rechecks worked **908
   questions and 164 worked examples again: 0 wrong answers in the questions, one wrong worked example**
   (a salt price that could rise five times was given as at most four), and about 100 fixes (facts hedged
   or cut, option sets evened, questions with two right answers). The melting chapter uses ice, butter,
   chocolate and warm tap water only, never boiling water or a kettle; the trade chapter says once that
   diseases travelled too and nothing about illness; the dictatorships chapter keeps a calm tone and gives
   contested figures as ranges with who gives them; the 1970 cyclone is placed in today's Bangladesh (then
   East Pakistan); the seasons chapter for ages 3 to 5 works for any place. Their contents were translated
   into Hindi and Gujarati and rechecked (9 fixes).
2. **Chapter 5 of all 20 books in Hindi and Gujarati (D-188):** 87 lessons and 20 tests per language;
   27,770 texts rechecked (13,884 Hindi, 13,886 Gujarati), about 290 changed (140 Hindi, 150 Gujarati),
   **no right answer became wrong or ambiguous**, and three questions whose wording gave the answer away
   were evened. Chapters 1 to 5 of every book now read in full in both languages (100 chapters each). The
   rechecks caught, among others: Gujarati millions written as lakhs and crores and 1,00,000 in Indian
   grouping (science 3-11); a Hindi name that read as an insult (Tunde, now तुंडे); top predators that are
   poisoned written as poisonous; choking safety lines weakened to may get stuck; the Black Death cause
   line shortened on boards; a Gujarati great-aunt on one side of the family only; an oil field written as
   a single well in a test option; a right option that read as photograph places until people say yes; a
   rough-sea safety line weaker than the English; moss written as algae and logging as rusted (Gujarati).
   The lesson on saying years reads them the Hindi and Gujarati way; beef is the neutral बीफ़ / બીફ.
3. **English slips and older lines (D-189):** a tutor step drew the food chain otter → urchin → kelp
   (now kelp → urchin → otter) and a question asked which animals hold the most poison with the producers as
   an option (now which living things); the English, the skeleton and the merged Hindi were fixed first.
   A new test that walks every line saying millions found seven older translated lines that wrote millions
   as lakhs (D-178), all fixed.
4. **One spelling, one search (D-190):** the Hindi mountain range and food chain are शृंखला everywhere (33
   lines of 10 files changed, the keyboard spelling श्रृंखला is in the house glossary), and search folds the
   keyboard spelling so a parent who types it still finds the word; carnelian is कार्नीलियन everywhere.
5. **A slip in the process (D-191):** one merge was pushed with one unit test red (the round 25 leaf test
   matched cabbage, पत्तागोभी); the next commit fixed the test. Since then every merge runs a gate script
   (content build, then the full vitest run) and commits only if both pass. Two older checks were
   narrowed with a reason (the round 22 century check allows the decades lesson and the 2000s right after
   the 1990s).
6. **Tests.** 14 unit tests (the 12 chapters written with plan, test and key-word meanings; their contents
   in Hindi and Gujarati; a safety line on every activity with water, ice, heat, a sharp tool or the
   outdoors; the melting chapter's scope and no boiling water; the trade chapter's one disease line; the
   dictatorships chapter's hedged ranges and no sterilisation; the 1970 cyclone; the seasons chapter for
   any place; the two English slips; chapter 5 of all 20 books in full in both languages; millions never as
   lakhs across the class book; one spelling of शृंखला and its search fold; Tunde तुंडे; the Gujarati maths 9-11 line that
   a number does not go even once) and 6 browser tests (maths 6-8 chapter 9 from the contents to its test button and a lesson
   goal; the history 15-17 chapter 6 test; a Hindi family sees geography 3-5 chapter 6 with Hindi contents
   and its lessons marked In English; a Hindi family reads history 6-8 chapter 5; a Gujarati family takes
   the geography 12-14 chapter 5 test; a Gujarati family opens science 15-17 chapter 5). None of them signs
   up. No D1 migration, no Durable Object change, no app code change except the search fold (and one spelling in a game text).
7. **Budgets.** Entry **172.4 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   unchanged. The books stay out of the precache: English 20 contents (the largest 14.6 KB gzip) and 144
   parts (the largest 32.4 KB), Hindi 20 contents and 100 parts (the largest 44.0 KB), Gujarati 20 contents
   and 100 parts (the largest 44.3 KB), all within 30 KB a contents file and 60 KB a part.

## Done in round 27

1. **12 English chapters (D-181, D-182): 132 of 280 written.** Chapter 9 of maths 3-5 (measuring, time
   and money in daily life) and science 3-5 (light, dark and sounds), the last chapter of each, so the two
   books for ages 3 to 5 are complete; and chapter 5 of every history book (when Grandma and Grandpa were
   little; timelines with years, decades and centuries; the Indus Valley civilisation; the Black Death and
   medieval crises, taught as history; revolution in Russia) and of every geography book (weather today;
   fieldwork in the school and street; your country with its regions, cities and landscapes; rivers, ice
   and coasts; rainforests and polar lands). Independent rechecks worked **842 questions and 153 worked examples again: 0
   wrong answers, about 180 fixes** (option sets evened so the right one does not stand out, child-fact
   questions that had two right answers, Nairobi a capital from 1905, a survivors sum done again from
   Venice 1423 and Ragusa 1377, every Julian date given with ours 13 days later, figures hedged with who
   gives them). The Black Death chapter has one plain line on the cause and no symptoms, illness or
   treatment (the health module's scope); the Holodomor gives the genocide view of many Ukrainian
   historians and of Ukraine's parliament since 2006, the view of Davies and Wheatcroft that it was not
   planned as a genocide and Tauger's harvest view, with 5.5 to 8.7 million dead as the range of
   estimates. The Your country chapter works for any country and names no disputed territory. Their
   contents were translated into Hindi and Gujarati and rechecked (18 fixes; the pitch of a sound is
   ऊँचा और नीचा सुर / ઊંચો અને નીચો સૂર, never a loud voice).
2. **Chapter 4 of all 20 books in Hindi and Gujarati (D-183, D-184):** 87 lessons and 20 tests per
   language; 27,150 texts rechecked (13,575 per language), 379 of them changed (133 Hindi, 246 Gujarati), **no right answer became wrong or ambiguous**.
   Chapters 1 to 4 of every book now read in full in both languages (80 chapters each). The rechecks
   caught, among others: a Gujarati electric lamp written as the oil lamp દીવો in 39 places, mains-lamp
   safety lines among them (now લૅમ્પ, and the lead fixed five more in the earlier chapters); integers
   that said whole numbers where the chapter means negatives too (पूर्णांक / પૂર્ણાંક); the Egyptian
   ma'at written माअत / માઆત, as मात / માત reads as defeat; a Hindi girl named Esi that read as an air
   conditioner; a Hindi sea floor written as sea level (समुद्र तल, now समुद्र की तली, also in six lines of science 12-14
   chapter 1); the 1600s to the 1800s written as decades in the Gujarati climate chapter (now centuries); a Gujarati Versailles in two spellings (now વર્સાય); a German fleet at Scapa Flow that had
   surrendered (it had been held there since the armistice). **English slips fixed first (D-184):** eight:
   sharing one to one until the things run out (maths 3-5), integers that include the negative
   ones (maths 15-17), a tutor hint that gave the answer before asking (history 3-5), Ibn al-Athir writing
   from the side of the victims (history 12-14), the Scapa Flow line (history 15-17), one home on the
   Lakeside map (geography 6-8) and two punctuation slips (geography 12-14 and 15-17).
3. **A test that assumed a chapter was still planned (D-185).** A round 23 browser test opened history
   9-11 chapter 5 as a planned chapter; it is written now, so CI went red on the first push. The test now
   takes the first unwritten chapter from the book file, and every new chapter is searched for in the
   tests before the push.
4. **Tests.** 16 unit tests (the 12 chapters written with plan, test and key-word meanings; maths 3-5 and
   science 3-5 complete; their translated contents; a safety line on every risky activity; the science
   3-5 scope; the Black Death only as history; every Julian date with ours 13 days later; the Your country
   chapter for any country; chapter 4 of all 20 books in full in both languages; the pitch words; no oil
   lamp for an electric one in Gujarati; the Hindi sea floor never written as sea level; sharing until things run out; the tutor hint that asks first;
   Versailles and ma'at) and 6 browser tests (maths 3-5 chapter 9, new this round, from the contents to
   its test button and lesson goal; the history 15-17 chapter 5 test; a Hindi family sees geography 9-11
   chapter 5 with translated contents and English lessons; a Hindi family opens maths 3-5 chapter 4; a
   Gujarati family takes the maths 9-11 chapter 4 test; a Hindi family reads science 6-8 chapter 4). None
   of them signs up. No D1 migration, no Durable Object change, no app code change.
5. **Budgets.** Entry **172.4 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   unchanged. The books stay out of the precache: English 20 contents (the largest 14.6 KB gzip) and 132
   parts (the largest 31.9 KB), Hindi 20 contents and 80 parts (the largest 39.3 KB), Gujarati 20 contents
   and 80 parts (the largest 38.9 KB), all within 30 KB a contents file and 60
   KB a part.

## Done in round 26

1. **The 13 English chapters left from round 25 (D-176, D-177): 120 of 280 written.** Chapters 7 and 8
   of maths 15-17 (sequences and series; growth, decay and money) and of science 9-11 (evolution,
   inheritance and fossils; states of matter and the water cycle), 12-14 (particles and states of matter;
   atoms, elements, compounds and the periodic table) and 15-17 (ecology, biodiversity and human impact;
   atoms, the periodic table and bonding), and chapter 4 of every geography book (from land and water at
   3-5 to climate change at 15-17). Five were round 25's unchecked drafts, kept as drafts and
   fully rechecked (D-176); eight were written new. Independent rechecks worked **989 questions and 183
   worked examples again: 0 wrong answers, 108 fixes** (Everest the highest mountain, not the tallest;
   Islamabad and Canberra built as new capitals; dated figures given their year; a steel paper clip, as
   most steel is magnetic). The climate chapter takes its figures from the IPCC (2021), the WMO (2024) and
   the UNEP Emissions Gap Report 2025, each with its year, and gives India's NDC for 2031-35 (sent in
   April 2026, checked against the UNFCCC filing). Home chemistry stays with kitchen things: the reactive
   metals are watched on a video. Their contents were translated into Hindi and Gujarati and rechecked
   (894 texts, 26 fixes; two new key words, precipitation and enhanced greenhouse effect).
2. **Chapter 2 of every book in Hindi and Gujarati (D-178):** history 12-14 and 15-17 and every geography
   book, 7 chapters, 28 lessons and 7 tests per language (6,826 texts rechecked, 57 fixes). Chapter 2 of
   all 20 books now reads in both languages.
3. **Chapter 3 of all 20 books in Hindi and Gujarati (D-178):** 82 lessons and 20 tests per language; 24,946 texts rechecked, 325
   fixes, **no right answer became wrong or ambiguous**. The rechecks caught, among others: a Hindi eagle
   that was the kite (चील, now उकाब); a right option that could read two ways; a Gujarati test question
   that asked how many where the English asks what share; Enheduanna narrowed to the first woman writer
   (both languages; she is the first of all the authors whose names we know); a Hindi villein that read
   as the film villain; a chewing safety line that spoke only to the adult. Settled on the way: Hindi
   jumps कूद, Gujarati sieve ચારણી, identification key સૂચિ, science volume કદ and cube સમઘન (the
   Gujarati science 15-17 chapter 2 aligned, 28 places).
4. **The draft check runs the house glossary (D-179).** `course-i18n.ts check-draft` now also checks each
   Hindi and Gujarati draft against the house glossary at the path the text will have in the book, so a
   helper fixes a slip before saving (two had reached the validator after a merge).
5. **CI red for about two and a half hours, then the full suite before every push (D-180).** A round 22
   test (a century is never written as a decade) caught a history 15-17 chapter 2 board line in Hindi
   and Gujarati that read as the 1900s decade; only the validator and the round 26 tests had run after
   each merge. The line now says from the 1870s to the early 1900s, CI is green again, and from then on
   every merge ran the content build and the whole unit suite before its push.
6. **Tests.** 12 unit tests (the 13 chapters written with their translated contents and key-word
   meanings; the scope rule in the new science chapters; a safety line on every activity with heat,
   water, sharp tools or the outdoors; home chemistry with reactive metals only on video and no flame
   test, burner or acid; every warming figure of the climate chapter dated; chapter 2 of all 20 books in
   full in both languages; the chapter 3s in full; no लाखों / લાખો for millions in the history chapter
   2s; the jump key word कूद; check-draft finding a planted house-glossary slip at its book path in a
   contents draft and checking a lessons draft) and 6 browser tests (the new geography 15-17 chapter 4
   from the contents to a lesson; the new science 12-14 chapter 8 to its test; a Hindi family reads
   geography 6-8 chapter 2; a Gujarati family takes the history 12-14 chapter 2 test; a Hindi family
   opens maths 9-11 chapter 3; a Gujarati family takes the maths 6-8 chapter 3 test). None of them signs
   up. No D1 migration, no Durable Object change, no app code change besides the draft check.
7. **Budgets.** Entry **172.4 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800),
   unchanged. The books stay out of the precache: English 20 contents (the largest 14.6 KB gzip) and 120 parts (the largest 31.5 KB), Hindi and Gujarati 20 contents and 60 parts each (the largest part 35.9 KB), all within 30 KB a contents file and 60 KB a part.

## Done in round 25

1. **The class books are served split (D-174).** The source books stay one file each; the build writes
   each book's contents (every chapter with an outline of its lessons, no lessons or test) and one part
   per written chapter, in English and, for chapters translated in full, in Hindi and Gujarati. A book
   opens from its contents (the largest 13.4 KB gzip, against 141.7 KB for the whole science 12-14 book
   before) and a chapter loads its own part when it opens (the largest 28.1 KB); progress, the next lesson
   and the written count come from the outline. A part that cannot load leaves the lesson list with a
   notice. Download all lessons (Family settings) saves every part, in English and in the family
   language; the native build bundles them. Joining the parts gives the source book back exactly (tested).
2. **Chapter 2 of every maths and science book in Hindi and Gujarati, in full (D-173):** 10 chapters, 40
   lessons and 10 tests per language, each translated by one helper and rechecked by another who worked
   every question again: 191 Hindi and 47 Gujarati fixes, **no wrong answer and no number or date
   error**. Also chapter 2 of history 3-5, 6-8 and 9-11 in both languages (1,269 texts
   rechecked per language, 8 Hindi and 5 Gujarati fixes, one a Gujarati safety line that again says only
   an adult cuts). Settled on the way: the Hindi leaf is पत्ती everywhere (the chapter 1s too), the Hindi above has two
   senses (ऊपर से, ऊपर), the Gujarati Ben is બૅન everywhere, Jin and Hiro carry a name marker at the
   first mention, the Gujarati Nana is નાનાહ, tax is the key word टैक्स.
3. **17 more English chapters (D-175): 107 of 280 written.** Chapters 7 and 8 of maths and science 3-5
   and 6-8 and of maths 9-11 and 12-14 (numbers to 20 and to 1000, shapes and position, column addition
   and subtraction, calculating with fractions, decimals to thousandths, algebra and equations,
   materials, pushes and pulls, the body's bones, muscles, joints and teeth) and chapter 4 of every
   history book (old and new things, sources, ancient Egypt, the Mongols, the peace treaties and the
   League of Nations): 76 lessons, written the D-168 way and rechecked by other helpers who worked 1,198
   questions and every worked example again: **0 wrong answers, 177 fixes** (option sets evened out,
   disputed figures hedged, invented sources labelled, safety lines). Their new contents were translated
   into Hindi and Gujarati and rechecked (20 fixes).
4. **English fixes and the scope rule.** The translators found six English slips, fixed in the English
   first (BODMAS has no I, a power of a power, standard form indices, integer in the proofs, Rohan tries
   to show, a surface area worked as 6 faces). Science 12-14 chapters 2 and 3 (round 23) named diseases,
   pathogens and antibodies, which the scope rule keeps out: those lines were cut (microbes that spoil
   food, how microbes spread and hygiene stay) and both translations follow. Science 6-8 chapter 7 was
   re-scoped from health to bones, muscles, joints and teeth.
5. **Tests.** Unit tests for the split (every book splits and joins back exactly, outlines give the same
   progress, a part is laid in its chapter only, translations split only for full chapters, the built
   files and Download all lessons) and for this round's content (the 17 chapters written with their
   translated contents, chapter 2 in full, the scope rule, the settled spellings); 7 browser tests
   (a book opens from its contents and a chapter loads only its own part, a part that cannot load, the
   offline save of every part, Gujarati science 3-5 chapter 2, Hindi science 9-11 chapter 2 to its test,
   Hindi history 6-8 chapter 2, the new science 6-8 chapter 7). None of them signs up. No D1 migration,
   no Durable Object change.
6. **Budgets.** Entry **172.4 KB gzip** (budget 185), precache **133 files, 603.6 KB gzip** (budget 800).
   The books stay out of the precache: English 1,716 KB gzip in all (20 contents and 107 parts), Hindi
   714 KB and Gujarati 693 KB.

## Done in round 24

1. **More class-book chapters (D-169): 90 of 280 written.** Chapters 4 to 6 of **every maths and science
   book** and chapter 3 of **every history and geography book**: 39 chapters, **171 lessons, 791 teaching
   pages, 1,305 practice questions and 389 chapter-test questions**, written the D-168 way (a writer helper
   per set from its syllabus entry, the brief and the chapters before it) and checked by nine other
   helpers who worked all 2,639 questions and every worked example again before looking at the answers:
   **163 fixes, none of them a wrong answer key** (the 25% off against 20% then 10% off deal, a food-web
   answer the web did not support, Cyclone Fani, Henry IV at Canossa, two ships placed on land, warm water
   at 40 degrees with an adult, the never-look-at-the-Sun lines, choking lines for small foods and toys,
   logs and stones lifted by an adult). The health topics stay out (nutrition, disease and immunity,
   medicines, puberty and reproduction belong to the health module): science 9-11 chapter 5 is the body's
   digestion, heart and lungs, science 15-17 chapter 5 nerves, hormones and homeostasis, and variation in
   people is only height, hand span and eye colour. Each book now has a run of written chapters a family
   can follow for weeks: maths and science 6 per book, history and geography 3.
2. **The class book in Hindi and Gujarati (D-170).** Each book has a translation file per language
   (`content/i18n/course/<lang>-<subject>-<band>.json`) that the web app fetches with the English book
   when the family language is Hindi or Gujarati (never precached, saved for offline with the books;
   bundled in the native build) and lays over it: a string replaces a string, a list keeps its length,
   anything that does not fit stays English; answers, ids and links are never in the file. A chapter
   shows in Hindi or Gujarati only when all its lessons and its test are; otherwise its contents are
   translated and its lessons stay English, with an In English tag on the contents page and a line on
   the chapter page. `scripts/course-i18n.ts` checks every file in the validator (the numbers the same
   and in the same order, tokens kept, the language's script, a full chapter's plan equal to its lesson
   titles) and gives the helpers skeletons, a draft check and a merge. The review CSVs have a tenth file
   per language, `class-book` (about 17,660 texts).
3. **What is translated (D-172):** the **introduction and contents of all 20 books** (all 280 chapters:
   title, big idea, what the child will learn, plan, key words, the hard part, the teaching tip) and **the
   full text of chapter 1 of every book** (20 chapters, 70 lessons and 20 chapter tests per language), so a
   Hindi or Gujarati child can start every subject and band in the family language. Every file was
   translated by one helper and rechecked by another, who compared every text with the English and worked
   every question again: contents 69 Hindi and 99 Gujarati fixes, lessons 214 Hindi and 173
   Gujarati fixes, **no wrong answer and no number or date error**. The translators also found eight
   English texts to fix (zero is neither positive nor negative, the tallest building named, an index
   counts factors, a test line the wrong way round, a cylinder's smaller divisions, a worn ruler reads
   long, the hazard is the hot water and the scald the harm, n in standard form is an integer). Names that
   read as a word got a safe spelling (Ling लीना / લીના, Juma जोमो, Esi એસિ, Sara સારાહ, Ana एना / અના).
   The other 70 written chapters show their translated contents and English lessons (round 25).
4. **One Hindi and one Gujarati word for each English key word (D-171).** `scripts/key-words.ts` collects
   the 2,417 English key words of the 305 ladder steps and the class book with the word each language
   gives them, and the validator refuses a key word written two ways unless each meaning is listed under
   `senses` in `content/house-glossary.json` (70 Hindi, 71 Gujarati, such as audience = श्रोता for a speech
   and पाठक वर्ग for a text). 105 Hindi and 107 Gujarati step key words were decided from the word the
   lessons use most, plain variants became house terms written through every file (Hindi खाद्य शृंखला,
   आलंकारिक; Gujarati સ્તંભાલેખ, clockwise ઘડિયાળની દિશામાં and more), and the class-book translators used
   the house word for every listed key word. The open choices are for the native reviewer in
   `docs/TRANSLATION_REVIEW.md` (Round 24 sections).
5. **Checks that keep it so.** 14 new unit tests (the overlay keeps answers and ids, a part-translated
   chapter stays English and says so, the checker refuses a changed number, a lost token, English text and
   a plan that is not the lesson titles, drafts merge in book order, the repository files pass, every key
   word one way, the background language save leaves the class-book files out) and 4 browser tests (a
   Hindi family reads the maths book in Hindi from the contents to a lesson, a Gujarati family sees a
   planned science chapter in Gujarati, a chapter still in English is marked and a book with no
   translation says so, an English family sees no notice). No D1 migration, no Durable Object change.
6. **Budgets.** Entry **172.0 KB gzip** (budget 185), precache **133 files, 602.9 KB gzip** (budget 800).
   The books load when opened: English 1,401 KB gzip in all (the largest, science 12-14, 141.7 KB),
   Hindi 491.8 KB and Gujarati 460.4 KB in all (the largest 38.8 KB), none of it precached.

## Done in round 23

0. **The owner's asks came first (D-167).** With round 23 the owner asked for two things: the app looks
   too childish once a child is older (the green board and chalk, which feels like a school, should be
   the look from 11, with the other looks still there), and the maths and science lessons are below the
   mark, the four subjects too thin for each age and the chapters jump from a few basics to the
   questions (take the best of the world's curricula, group it by age, make it easy for a tutor who is
   not a teacher and for the child, classroom-like). Both are done below. Round 22's goal 1 (one word
   per English term in Hindi and Gujarati) moves to round 24, together with the first Hindi and Gujarati
   class-book chapters, so the glossary work is done once over both.
1. **The school look from 11 (D-165).** From the 11th birthday a child's default look is the
   **chalkboard** (green board, wooden frame, chalk handwriting headings) and Sprout is off by default
   (both can still be changed in the look picker, where Sprout now shows from 11). The adult screens
   (picker, parent pages, settings, classroom) use the chalkboard too; Family settings has a new
   **Adult screens look** choice (chalkboard, classroom, notebook, paper, playful), and the screens made
   for printing (letters, reports, ladder reports, class notes, teach) keep white paper. The look
   picker tells parents that the chalkboard is the school look from 11.
2. **The class book (D-166).** Four research helpers compared the strongest boards for each subject:
   Singapore MOE, England (National Curriculum and GCSE), Cambridge International, India (NCERT/CBSE and
   the NCF-SE 2023 books) and the US (Common Core, NGSS, C3 with New York, Texas or NAEP), plus Australia
   v9, Ontario and Japan where they could be read (`docs/research/curriculum-<subject>.md`, every source
   listed, the sources that would not open named). From that, **20 class books** (maths, science,
   history and geography, one per age band) with **280 chapters** in school order: maths 71, science 71,
   history 69, geography 69 (table of contents with the boards for each chapter in `docs/SYLLABUS.md`,
   made by `npm run syllabus:doc`). Each chapter names its big idea, what the child will learn, key
   words, the boards that teach it at that age (with links), the chapters it builds on and the app's
   existing steps that practise it; history and geography have **Your country** chapters that list the
   family's own country lessons.
   - **A lesson teaches first and asks after.** It runs as slides: a hook and a warm-up question, 3-6
     teaching pages with **board notes in chalk** (a line laid out in columns shows in an even-width font
     so column sums and grids line up), 2-4 worked examples, one or two questions done together, 5-10
     practice questions with a kind explanation, a **remember** box and often a hands-on activity with a
     safety line. A **tutor guide** on every lesson gives the adult what to get ready, the steps to say,
     show, ask and do, the usual mistakes and how to fix them, what to do if the child is stuck and a
     harder question for a quick child. Each chapter ends with a **chapter test** of 8-12 new questions
     (70 per cent passes).
   - **Where it is:** a **Class book** card at the top of the maths, science, history and geography
     subject screens opens the book for the child's band (other bands one tap away). The book shows what
     to do next and every chapter with its status (to do, started, done, planned). A planned chapter
     shows its plan, key words and boards and sends the child to the steps that already teach part of it.
     The parent's child page shows each book's progress and next chapter. The review edition has a
     Class books section that opens every book. The books are saved for offline use with the rest.
   - **No new storage:** a lesson writes two ordinary progress events and the test one, so progress
     syncs like everything else; no D1 migration, no Durable Object change.
   - **In English this round:** in Hindi and Gujarati the book says so; translation follows in round 24.
3. **Written and checked chapters (D-168): 51 of 280.** Chapters 1 to 3 of **every maths and
   science book**, chapters 1 and 2 of **every history and geography book**, and maths 9-11 chapter 6:
   **183 lessons, 867 teaching pages, 1,376 practice questions and 522 chapter-test
   questions**. One helper wrote each set from its syllabus entry, a brief and a model chapter; a second,
   independent helper then worked every question, example and fact again and fixed what was wrong:
   **232 fixes, none of them a wrong answer key** (questions with two right answers, wrong or loose
   facts such as toads with smooth skin or the lungs with no muscles, safety lines, the pulse taken at
   the wrist and not the neck, made-up results labelled as examples, explanations that pointed at an
   option by its place). The notes of every check are in `docs/research/course-checks/`.
4. **Checks that keep it so.** `scripts/validate-course.ts` (run by the content validator) checks every
   book: one per subject and band, chapters in order, the counts and lengths of every part, every answer
   index, https board links, the chapters and steps a chapter names, no step that starts with its own
   number (the screen numbers them) and no explanation that names an option by its place (the screen
   mixes the order). 15 unit tests and 6 browser tests (12 runs over the screen sizes) cover the looks, the engine, the books and the
   screens.
5. **Budgets.** Entry **171.4 KB gzip** in all (budget 185), precache **133 files, 602.1 KB gzip** (budget 800); the
   books load when opened (784 KB gzip in all, not precached).

## Done in round 22

0. **Round 21 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 22's house glossary and how a reviewer changes a house form (docs/TRANSLATION_REVIEW.md). The
   question of one address form for Gujarati, whether the Hindi example passwords should stay in Latin
   with a gloss and whether millions without a number should stay लाखों / લાખો are still there for the
   reviewer. The D-140, D-144 and rounds 18 to 21 English wording slips still wait for the owner's word
   (open question 7). Open question 6 stays open: the New marks on tutor notes stay per device (D-145).
   Health and first aid stay English until the medical review.
1. **One spelling per term in Hindi and Gujarati (goal 1, D-162).** `content/house-glossary.json`
   holds the house form of every term the helpers wrote two ways, picked from the forms the lessons
   used most (a tie went to the dictionary form): the UK ब्रिटेन / યુકે (no यूके, no UK in Latin; બ્રિટન
   stays for Britain), the UAE यूएई / યુએઈ, the US अमेरिका / અમેરિકા, desalination विलवणीकरण /
   ડિસેલિનેશન, glacier हिमनद (glossed हिमनद (ग्लेशियर) at first use), sustainable development टिकाऊ विकास
   (the goals glossed with their official name सतत विकास लक्ष्य), the UK's four nations राष्ट्र / રાષ્ટ્રો,
   and one spelling for **139 Hindi and 248 Gujarati word families** (nuqta, chandrabindu, ૉ and ૅ, long
   or short i and u, ये or ए endings, a half nasal or the anusvara). Look-alikes that are different words
   stay out on purpose (listed in the glossary note). **2,128 texts in 224 files** changed (1,455 Hindi,
   673 Gujarati); every number, token and answer kept. Two meaning slips fixed by hand: rust is ज़ंग, not
   जंग (war). `scripts/house-glossary.ts` checks every Hindi and Gujarati file (lesson and catalogue
   chunks, app strings, language words, and each game line in that language's script) and the content
   validator runs it, so the other form cannot come back; `--fix` writes the house form. The round 20
   and 21 checklist items are ticked; the questions of taste stay with the reviewer.
2. **Checks.** An independent helper checked every changed text (digits, tokens, option lists, keys:
   none lost) and read every pair that could be two different words. It found three slips of the first
   map, all put right: the name Kofi had become coffee (કૉફી) in 8 Gujarati strings, the sound hint of the
   wrong spelling stap (સ્ટૅપ) had become step, and गुफ़ा was the wrong spelling (now गुफा); four Hindi
   forms now follow the dictionary or the Central Hindi Directorate standard (गुफा, ख़ानेदार, कंपास,
   टिंबकटू). Its doubtful cases (ये or ए endings, the SDG name, Sam in Gujarati, Northern Ireland among
   ब्रिटेन के चार राष्ट्र) are in the reviewer checklist. The first fix run had also changed a
   currency-table key and an English line in two game files; both were put back before any commit, and
   the check now reads a game line only in its own script (a test keeps it so).
3. **A century is a century (D-164).** The helper also found five older lines that called the 1800s
   (and the 1400s and 1500s) a decade: the railway hook in both languages, a myth-on-trial answer option,
   the late 1800s of the CO2 graph and the Timbuktu enquiry now say 1800 वाली सदी / 1800ની સદી, with the
   number kept. A test refuses a hundred-year number with the decade word anywhere else (the railways
   from the 1830s to the 1900s keep their decades, as the English means).
4. **Polish: search finds the house spelling from a keyboard spelling (goal 2, D-163).** The explore
   search folds the query and the texts the same way (no nuqta, chandrabindu as anusvara, the open e and
   o as e and o, long i and u as short, a half nasal as the anusvara, ये after a vowel as ए), so a parent
   typing खाली, कागज, हिन्दी or બોટલ finds ख़ाली, काग़ज़, हिंदी and બૉટલ; the result shows the lesson's own
   spelling. Every avoided spelling of the glossary folds to its house form (387, tested). Chosen because
   round 22 moved hundreds of words to forms most phone keyboards do not type, so without it a Hindi or
   Gujarati family would find less than before; the other honest-list items need the owner, a person or
   a device.
5. **Budgets (goal 3).** Entry **167.7 KB gzip** in all (budget 185), precache **128 files, 588.7 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 21

0. **Round 20 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 21's terms (docs/TRANSLATION_REVIEW.md; the ninth review file, country lessons, now also holds
   the geography and core lessons). The question of one address form for Gujarati, whether the Hindi
   example passwords should stay in Latin with a gloss and whether millions without a number should stay
   लाखों / લાખો are still there for the reviewer. The D-140, D-144 and rounds 18 to 20 English wording
   slips still wait for the owner's word (round 21 adds a few, open question 7). Open question 6 stays
   open: the New marks on tutor notes stay per device (D-145).
1. **The lesson text of the country geography items (goal 1, D-158).** Hook, steps, checks with their
   options and explanations, adult note and, where an item has them, safety lines, versions and
   substitutions of **107 geography items** in Hindi and Gujarati: the 89 catalogue items of round 14
   and 18 more with a top title (UAE 17, UK 23, India 17, Pakistan 24, USA 26). 1,751 texts per
   language, lazy **per language and country** like history (5 chunks per language, 10 to 18 KB gzip as
   built, never precached). Each subject now has its id prefix (history `hi-<cc>-`, geography
   `ge-<cc>-`), checked before the country is read, so a history id never asks for a geography chunk.
   Checked by the validator (shape, script, tokens, every number in order) and exported in the
   country-lessons review file.
2. **The lesson text of the last 19 core items (goal 2, D-159).** Science 9 (pulse and lungs, friction
   ramp, cells to organs, genes and traits, red cabbage indicator, homeostasis, epidemiology, nutrition,
   household electricity), writing 3, maths 2, reading 2, money 2 and the world map and compass item, in
   **one lazy chunk per language** (about 16 KB gzip, never precached; 449 texts per language). The
   build script works the list out and the app keeps the same 19 ids (a test keeps them equal). **Every
   core item now has its lesson text in Hindi and Gujarati; only health and first aid stay English**
   until the medical review.
3. **Checks.** An independent helper per pair of files rechecked every text with a number or date,
   every safety line, every check answer and every place name. Fixed (17 meaning slips): a masculine verb
   in a Hindi transit hook; the 1700s called a decade in a Hindi energy lesson (now सदी); tornado
   happening in two Gujarati lines; three Hindi grid-reference lines that could be read two ways; Wales
   (all of it, not only its uplands) suits sheep and the tray experiment in Gujarati; fresh water written
   મીઠું (ખારાશ વગરનું) પાણી in six Gujarati lines, because મીઠું alone also means salt; sea breezes (not
   sea waves) in Gujarati; enough hot water to cover the cabbage in Hindi. Every line whose English was
   corrected (D-161) was matched in both languages.
4. **English slips (D-161).** Fixed in all three languages: the five states with the most people
   (census); Yellowstone is often called the first national park in the world; the Port of New York and
   New Jersey; Glen Canyon Dam made Lake Powell; Hawaii is in the tropics; part of London Docklands
   became Canary Wharf; the UK joined the European Economic Community in 1973 and left the European Union
   in 2020; stay together on the pavement with the child on the side away from the traffic; plan the
   national park visit together with the child; a warm spring in Pakistan's seasons (also in the catalog
   summaries); the pillow wrapped in a plastic bag; the Beas flows only in India; the hand next to the
   bananas (bazaar check); Tutor tip (the fractions note quoted the internal brief); a smooth floor, a
   towel or a rug (friction hook); travelled in a straight line across the world; the right size order,
   smallest to largest (cells check); an adult chops the red cabbage and pours the hot water, as its
   safety notes say; the letter clue no longer calls the swing empty.
5. **Polish: the language save keeps only the family's countries (goal 3, D-160).** The background save
   of Hindi or Gujarati and the count in Family settings now skip the history and geography lessons of
   countries no child of the family can see (each child's home and heritage country count); without a
   family, and in the review edition, everything is saved as before. A family in India saves 2 of the 10
   country chunks instead of all 10, about 130 KB gzip less. Chosen because round 21 doubled the
   country chunks, it helps every Hindi or Gujarati family on a data plan and changes nothing they see;
   the other honest-list items need the owner, a person or a device.
6. **Budgets (goal 4).** Entry **167.7 KB gzip** in all (budget 185), precache **128 files, 588.4 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 20

0. **Round 19 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 20's terms (docs/TRANSLATION_REVIEW.md, now nine review files per language). The question of
   one address form for Gujarati (tu on the screens, tame in the activity, career and book texts) and
   whether the Hindi example passwords should stay in Latin with a gloss are still there for the
   reviewer. The D-140, D-144 and rounds 18 and 19 English wording slips still wait for the owner's word
   (round 20 adds a few, open question 7). Open question 6 stays open: the New marks on tutor notes stay
   per device (D-145).
1. **Activity text of the last four areas (goal 1, D-154).** The full activity text of the **20 special
   interests**, **19 arts and creativity**, **19 careers** and **19 independent learning** items in Hindi
   and Gujarati (steps, hook, safety hazards and notes, the Basic, Better and Advanced versions,
   substitutions, the adult and certification notes, the checks with their options and explanations):
   1,525 texts per language, lazy per area (4 chunks per language, 10.1 to 13.4 KB gzip), laid over the
   English item like rounds 17 to 19 (ratings, answers, correct flags and sources never change). **308
   items per language now have their activity text: every item outside the core subjects except health
   and first aid**, which stay English until the medical review. Music note letters (C D E G A) stay as
   letters; the statistics lessons use the school words of the maths lessons (mean, median, mode,
   range) and keep every worked number. Checked by the validator and exported in the review activities
   file.
2. **The lesson text of the country history items (goal 2, D-155).** Hook, steps, checks with their
   options and explanations, adult note and, where an item has them, safety lines, versions and
   substitutions of **116 history items** in Hindi and Gujarati: the 99 catalogue items of round 14 and
   **17 more found while building** (their titles were among the top titles, their lesson text in no
   translation file). 1,932 texts per language, lazy **per language and country** (India 22, UAE 21, UK
   23, USA 26, Pakistan 24 items; 5 chunks per language, 14.9 to 19.9 KB gzip, never precached), because
   a family sees only its own and its heritage country (D-063). **Every history item now has its lesson
   text in both languages.** Every year, date, century and count is kept in order (checked by
   `scripts/catalog-lessons-i18n.ts`, run by the validator) and was rechecked by hand; the review
   workflow has a ninth file, `<lang>-country-lessons.csv`.
3. **Checks.** An independent helper per pair of files rechecked every text with a number or date,
   every safety line, every check answer and every name. Fixed (14): dried lentils and chickpeas in a
   Hindi material list and in Gujarati; tens of thousands of years (a fossil line), one minute for the
   jogging too, the adult turns the bike over and the whole arm in four Gujarati lines; make a paper
   model first to test the size (Gujarati); a Hindi choking line that read as strangling; British
   rationing ended only in 1954 (the Hindi read as still not ended by 1954); cliffs restored in a Hindi
   fossil-hunting safety note; immigrants arriving through Ellis Island (Hindi); the 1928 vote at 21 the
   same as men and Aneurin Bevan from Tredegar (Gujarati); Ruth Pfau devoted her life to Pakistan (the
   Hindi said her whole life; she came at about 30).
4. **English slips and centuries (D-157).** Fixed in all three languages: the specialisation adult note
   quoted the internal brief; the moon diary now asks whether the bright part is bigger; a pot of soil
   instead of a garden; the job-shadow plan's Better version is Low cost (it lists transport); the UAE
   was less than 50 years old at the Hope probe's launch; the lion capital's design (not the coin) is
   over 2,200 years old; the Mughals rebuilt and enlarged Lahore Fort and laid out the Shalimar Gardens
   in the 1600s; the Sikh Empire of Ranjit Singh and his successors; an adult cuts the ajrak potato
   block; the census every 10 years since 1801 except 1941; school from 1880 in England and Wales;
   Monks Mound about as tall as a ten-story building; Independence Day. In the older Hindi and Gujarati
   history lessons 13 lines called a century such as the 1800s a decade; they now say सदी / સદી.
5. **Polish: the item page says why a lesson is still in English (goal 3, D-156).** For a Hindi or
   Gujarati family, when an item's steps are still English the page now says why in one line: a health
   or first-aid lesson waits for the medical review; the lesson is not translated yet (geography
   country items and a few others); or it could not be loaded offline (save the language in Family
   settings). Nothing while it loads, nothing when it is translated, nothing for an English family.
   Chosen because 214 items still show English steps under a translated title, and the page gave no
   reason; the other honest-list items need the owner, a person or a device.
6. **Budgets (goal 4).** Entry **166.7 KB gzip** in all (budget 185), precache **129 files, 588.0 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 19

0. **Round 18 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 19's terms (docs/TRANSLATION_REVIEW.md), and the question of one address form for Gujarati
   (tu on the screens, tame in the activity, career and book texts) is still there for the reviewer.
   The D-140, D-144 and round 18 English wording slips still wait for the owner's word (round 19 adds a
   few small ones, open question 7). Open question 6 stays open: the New marks on tutor notes stay per
   device (D-145).
1. **Activity text of four more areas (goal 1, D-150).** The full activity text of the **21 technology
   and AI**, **20 civics and social**, **20 languages** and **20 philosophy and worldviews** items in
   Hindi and Gujarati (steps, hook, safety hazards and notes, the Basic, Better and Advanced versions,
   substitutions, the adult and certification notes, the checks with their options and explanations,
   and the five simulations: a stranger in the game chat, is this message a trick, only one swing, the
   new child, at the cafe): 1,057 texts per language, lazy per area (4 chunks per language, 6.8 to 12.5
   KB gzip), laid over the English item like rounds 17 and 18 (ratings, answers, correct flags and
   sources never change). **231 items per language now have their activity text.** In the languages
   area the words and phrases it teaches stay in their own language and script with a gloss (hola,
   Handschuh, c-a-t, the word-order puzzle); product names (Scratch, Python) stay in Latin; AI stays AI,
   as the app's titles write it. Checked by the validator and exported in the review activities file
   (4,235 texts per language).
2. **The 389 books in Hindi and Gujarati (goal 2, D-151).** Why each book is suggested, its note for
   adults (191 books have one) and the 68 genre labels on the pills: 648 texts per language in one lazy
   chunk per language (about 39 KB gzip, never precached). The child's books screen, the parent's
   reading list and the explore search results show them in the UI language (`src/i18n/books.ts`, used
   by the book card); the explore search finds a book in Hindi or Gujarati by why it is suggested, its
   genre, its type and its interests, and still by its title and author as published. **Titles and
   authors stay as published**: no Hindi or Gujarati edition title is verified on Open Library, so
   none was written (the In Hindi too and In Gujarati too pills already show which books exist in the
   family's language). Checked by `scripts/book-i18n.ts` (run by the validator), exported in a new
   eighth review file (`<lang>-books.csv`).
3. **Checks.** An independent helper per file rechecked every text with a number, every safety line
   and online-safety step, every check answer and simulation choice, and every note for adults. Fixed:
   a Hindi step that could read as visiting neighbours who have an adult with them (now the child takes
   an adult along), the Gujarati never for sharing photos with an AI chatbot (it covered only the name,
   address, school and passwords), a wrong Gujarati word in an adult note, two Hindi book lines whose
   subject was unclear (The Paper Bag Princess, The Post Office), and the Gujarati King for a Day line,
   which left out that Malik flies his kite.
4. **English slips (D-153).** Fixed in all three languages where it mattered: the AI chatbot safety
   step now says never share photos of yourself (you cannot tell a photo); a check explanation began
   Yes! after the right answer No, in many ways (now That's right!); the community project's book swap
   now says with an adult's agreement and the place owner's permission; ranked-choice voting now says
   remove the option in last place; the philosophy adult notes now name Family settings; King for a
   Day's line was garbled (Malik flies his kite from his rooftop, in his wheelchair); the Sheikh Zayed
   book said he brought seven emirates together in 1971 (six founded the UAE in 1971 and Ras Al Khaimah
   joined in 1972, as the history lesson says; now the emirates); Monkey King's year was 2010, the
   year of another edition (Julia Lovell's translation, the listed ISBN, is 2021 on Open Library); and a
   catalogue remark was removed from The Boy Who Harnessed the Wind's note for adults.
5. **Polish: the language save resumes and saves what matters first (goal 3, D-152).** The background
   save of the family's Hindi or Gujarati (now 114 chunks, about 1.6 MB) now goes on when the device is
   back online, instead of waiting for the next app start, and saves in order: the screens and top
   titles, every other title and step title, then the search and the lessons, the practice items, the
   teaching fields and activity texts, and last the careers and books. Chosen because the families the
   translations are for often have mobile data that comes and goes; searching all lesson text would
   add about 228 KB gzip to the English search alone.
6. **Budgets (goal 4).** Entry **166.6 KB gzip** in all (budget 185), precache **129 files, 586.7 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 18

0. **Round 17 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 18's terms (docs/TRANSLATION_REVIEW.md). The D-140 and D-144 English wording slips still wait
   for the owner's word (round 18 adds three small ones to the list, open question 7). Open question 6
   stays open: the New marks on tutor notes stay per device (D-145).
1. **Activity text of four more areas (goal 1, D-146).** The full activity text of the **33 nature and
   animals**, **31 physical education**, **18 environment** and **17 financial literacy** items in Hindi
   and Gujarati (steps, hook, safety hazards and notes, the Basic, Better and Advanced versions,
   substitutions, the adult and certification notes, the checks with their options and explanations,
   and the simulations): 1,903 texts per language, lazy per area (4 chunks per language, 7.9 to 23.1 KB
   gzip), laid over the English item like round 17's (ratings, answers, correct flags and sources never
   change). **150 items per language now have their activity text.** Checked by the validator (the
   whole shape, the script, the tokens, the same numbers in the same order) and exported in the review
   activities file (3,178 texts per language). Health and first aid stay English until the medical
   review.
2. **The 55 careers in Hindi and Gujarati (goal 2, D-147).** Each career's title, description and
   three things to try at home, and the 16 career families (the section headings), 28 subjects (the
   pills) and 18 interests: 337 texts per language in one lazy chunk per language (8.5 KB gzip, never
   precached). The careers screen shows them in the UI language; the explore search finds a career by
   its Hindi or Gujarati title, description, family, subjects, interests and things to try at home, and
   shows it in that language. Checked by `scripts/career-i18n.ts` (run by the validator), exported in a
   new seventh review file (`<lang>-careers.csv`). In English the family headings now start with a
   capital letter.
3. **Checks.** An independent helper per file rechecked every text with a number, recomputed every
   money sum from the translation alone, and read every safety line and every check answer. Fixed: over
   50 million years read as more than 50 million (Hindi), millions of years written as લાખો (Gujarati,
   now કરોડો), the Gujarati accountant line, and the five lines whose English changed (below).
4. **English slips (D-149).** Five fixed in all three languages, two of them safety lines: the shade
   test now says to touch the sunny ground with the back of the hand and lift it at once if hot (as its
   own safety note); the water survival step now says float first while the cold water shock passes
   (it said stay calm for a minute, then float); counting coins starts with the coins worth the most
   (not the biggest); the water audit example; plant-like plankton make the oxygen. Three small ones are
   listed for the reviewer.
5. **Polish: search by what an activity needs (goal 3, D-148).** The explore search now also matches
   each activity's Basic materials (242 activities; English from the packs, Hindi and Gujarati from the
   activity chunks), and a result found that way shows *What you need:* with the list, so a family can
   type ball, box, rice or bucket and find something to do now. The search box hint says so, and a
   title that is exactly the query now comes first. Chosen because a family most often starts from what
   is at hand; searching every lesson text would have grown the search chunks several times.
6. **Budgets (goal 4).** Entry **166.6 KB gzip** in all (budget 185), precache **129 files, 585.4 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 17

0. **Round 16 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 17's terms (docs/TRANSLATION_REVIEW.md). The D-140 English slips still wait for the owner's
   word. Open question 6 was decided for now (D-145): the New marks on tutor notes stay per device (no
   server table, no email), because a parent who opens the child's page on either device sees every
   note anyway; it stays open for the owner.
1. **The idea and how to teach it in Hindi and Gujarati (goal 1, D-141).** The idea and the how to
   teach text of **all 305 ladder steps** (610 texts per language), lazy per subject (6 chunks per
   language, the largest 28 KB gzip, maths). The adult's ladder view (parent and tutor) shows the idea
   and the How to teach notes in the UI language, and so does the start check of a subject; each text
   falls back to English on its own while its chunk loads or for an English family. Checked by the
   validator (every step, both fields, the script, tokens, the same numbers in the same order),
   exported in the review steps file.
2. **Activity text of life skills and projects (goal 2, D-142).** The full activity text of the **34
   life-skills items** (the plan a week of meals item included) and the **17 projects items** in Hindi
   and Gujarati: the steps, the hook, the safety hazards and notes, the Basic, Better and Advanced
   versions (cost, materials, description), substitutions, the adult and certification notes, the
   checks with their options and explanations and the leaking-sink simulation (about 1,280 texts per
   language). Lazy per area (2 chunks per language, 12 to 20 KB gzip), laid over the English item: the
   ratings, answers, correct flags and sources never change. Checked by the validator (the same shape in
   full, the script, tokens, numbers), exported in a new review file (`<lang>-activities.csv`). Health
   and first-aid text stays English until the medical review.
3. **Checks.** An independent helper per language rechecked every maths text, every text with a number
   and every safety line. Fixed: a century written for a decade (the 1800s), millions of years written
   as lakhs or lakhs and crores, Britain for the UK in Gujarati, a word added that the English does not
   say, a leading answer option in the leaking-sink simulation, two Gujarati maths wordings and the
   word for a baby's cot in the Gujarati safe-sleep line (now plainly an empty cot).
4. **English slips (D-144).** Nine fixed in all three languages (the 7 times table and the 8 table, the
   fact family of four, compound interest with the rate as a decimal, one lemon cannot light an LED, a
   CD reflects light, about 2 tablespoons of fresh water in a 1-litre jug, inward and outward in the
   global links step, the my country idea, the UAE's economy in the pace of change step); the others
   are listed for the reviewer.
5. **Polish: search finds books and careers (goal 3, D-143).** The honest list said search found
   activities only. The Explore search now also finds the child's books (by title, author, what it is
   about, genre and interests) and careers (by title, description, subjects, interests and the things
   to try at home), five of each with See all books and See all careers. Chosen because a family most
   often looks for a book to read tonight or a job a child has asked about; the book and career lists
   load only on the first search.
6. **Budgets (goal 4).** Entry **166.5 KB gzip** in all (budget 185), precache **128 files, 583.5 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 16

0. **Round 15 leftovers.** The native-speaker review still needs a person; its checklist now ends with
   round 16's terms (docs/TRANSLATION_REVIEW.md).
1. **The parent sees new tutor notes (goal 1, D-137).** A note the parent has not seen yet has a New
   mark (on the child's page and the Tutors page); the parent home shows New notes from tutors: n on
   each child with new notes and on the Tutors button, and the Tutors page says how many in all. The
   marks are kept on the device per account: each child has a watermark, the newest server time
   (written or changed) the parent has seen, so a wrong clock on the device cannot hide a note and a
   note the tutor changes shows as New again. Opening the child's page clears that child's marks (the
   notes stay marked New for that visit). Sign-out keeps the marks; deleting the account or wiping the
   device forgets them. No push service, no email, no new server data. The tutor e2e checks the marks,
   the counts, their clearing and the removal of the tutor, with no new sign-up.
2. **Hindi and Gujarati titles outside the core subjects (goal 2, D-138).** Titles and summaries of the
   **375 items** outside the six core subjects (life skills 33, health 46, first aid 42, physical
   education 22, nature and animals 25, projects 17 and the other areas), lazy per area (17 chunks per
   language, the largest 5.4 KB gzip), and the names of the **46 skill trees and their 326 nodes** (one
   chunk per language, about 6.4 KB gzip) on the learner's home, the skills screen and the passport.
   Checked by the validator (every id, both fields, the script, tokens, the same numbers in the same
   order), exported in the review titles file, and in the search index (search finds a life-skill
   activity by its Hindi or Gujarati title). Health items keep the awaiting-review label.
3. **The step fields (goal 3, D-139).** The key words, common mistakes and things to say of **all 305
   ladder steps** in Hindi and Gujarati (4,206 texts per language), lazy per subject. The adult's
   ladder view (parent and tutor) shows them in the UI language; the drawn step card now also has Key
   words, Watch out and Try saying, the same entries as the English card picture. Checked by the
   validator (lists as long as the English and in order, script, tokens, numbers), exported in the
   review steps file. An independent helper per language rechecked every maths text, every text with a
   number and every health and first-aid line: circle written as sphere (Hindi) and millions of years
   written as lakhs (three places) were fixed, and half past now notes the 1:30 and 2:30 words
   (डेढ़, ढाई / દોઢ, અઢી); no safety meaning had changed.
4. **English slips (D-140).** Five fixed in all three languages, among them a common mistake in the unit
   prices step that was not a mistake (its English card was drawn again); the others are listed for
   the reviewer.
5. **Budgets (goal 4).** Entry **166.4 KB gzip** in all (budget 185), precache **128 files, 582.0 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 15

0. **Round 14 leftovers.** Teach together no longer waits on a missed socket push (D-133): the room is
   read again when the socket opens, quietly every 15 seconds while it is open, and 1.5 seconds after
   the adult's screen lists a new device; the child's screen reads it again once its join is in; an
   older read never replaces a newer push. Every wait in the teach together e2e is bounded (20 s per
   live wait, the pairing click with its own timeout and one rejoin of the same child device), so a
   slow step fails on its own and the clean-up in finally always deletes the test account. The
   native-speaker review still needs a person.
1. **Step and activity cards in Hindi and Gujarati (goal 1, D-134).** In Hindi or Gujarati the 286
   card pictures are replaced by a card the app draws in the English card's layout and subject colours
   (contrast AA), with real text built only from translations that already exist: a step card shows
   the step title, the big idea (the LEARN IT summary, framed for the learner's age), See it with real
   things and Try it together; an activity card shows the title, the challenge and the quick check.
   Text, not new images, because the PC's image tools cannot shape Devanagari and Gujarati correctly
   and the browser can; no 14 MB of new pictures, screen readers can read it, and a reviewer's fix
   shows at once. The card loads only the chunks it needs (cached with the language, never
   precached); while one is missing offline the English image shows. The validator checks every text
   of every card in both languages (286 each); an e2e checks a Hindi step card, a Gujarati activity
   card and the English image.
2. **Search in Explore (goal 2, D-135).** A search box at the top of Explore finds the activities the
   learner may see by title and summary, in English and, for a Hindi or Gujarati family, in that
   language too (every word must match; case, punctuation and the invisible joiners of Indic scripts
   are ignored); up to 30 hits, title matches first. The texts come from a small index made by
   `npm run content` from texts that already exist (about 99 KB gzip for English, 107 KB for Hindi or
   Gujarati), loaded on the first search; the Hindi and Gujarati parts are saved with the language
   (72 parts now), the English ones after first use; offline, whatever is saved is searched and a note
   says when part could not be. Found on the way and fixed: a family whose first visit loaded the
   catalogue before the service worker took control had no catalogue offline; content now falls back
   to the precached copy.
3. **Tutor notes, second step (goal 3, D-136).** The tutor who wrote a note can Change it (the three
   texts and the ladder steps) or Delete it for 24 hours after the server stored it; after that it
   belongs to the family's record and only the parent can delete it. Each change is one server
   statement that checks the link, the 24 hours, both accounts and the child's sharing (D-114), so a
   change racing an account delete, a removed tutor, an unshared child or the parent's own delete
   writes nothing and brings nothing back. A changed note shows changed later to the parent (new
   additive migration 0005, one column); the parent's copy updates on its next refresh. On the tutor's
   device a note not sent yet is changed or deleted in place (a deleted draft never reaches the
   server); changes to sent notes wait in order behind new notes and are sent with the next sync; a
   change that comes after 24 hours is refused and the screen says so. The ladder report (both
   layouts, for the parent and for the tutor) lists the steps tutors linked in their notes (how many
   notes, the last session, which tutors) and marks them in the table.
4. **Budgets (goal 4).** Entry **166.3 KB gzip** in all (budget 185), precache **127 files, 577.0 KB
   gzip** (budget 800), no translation chunk in it.

## Done in round 14

0. **Round 13 leftovers.** The five English wording slips are decided (D-132): Catch the globe, rice in
   the dissolve hook, tops in the laundry tally's second check and a clearer written step in the
   parrot treasure (cross out the 4 tens, write 3 above it, put a small 1 to the left of the 3 ones)
   are fixed in English, Hindi and Gujarati; the dough capitals keep like a big c (the shape) and like
   small c (the movement), as the writing ladder says it, and now make Q too. An independent helper
   rechecked the changed maths and numbers and caught one more slip (in front of read as after in
   Hindi and Gujarati, which would give 31), fixed. The native-speaker review still needs a person.
1. **Tutor session notes the parent sees (goal 1, D-129).** In Tutoring, under each shared child, a
   tutor fills in What we practised, What went well and What to do next, and can tick up to six
   ladder steps (the child's next step in each subject, then steps passed in the last two weeks).
   Log 30, 45 or 60 min session saves the minutes and the note together; Save note only saves the note alone;
   unsent notes wait on the tutor's device (marked not sent yet) and go with the next sync. Stored on
   the server under the parent's account (new additive D1 migration 0004, one table); every write
   checks in the same statement that both accounts, the accepted link, the child's sharing and the
   child itself still exist (D-114); a resend never makes a second note. The parent sees the last five
   notes on the child's page (with Delete), up to three in the progress letter's week and four-week
   views, and each tutor's last notes on the Tutors page. Removing a tutor keeps the notes; deleting the
   child or an account deletes them; the export includes them. Fixed on the way: a tutor event or note
   added while a sync was running could be lost when the sync finished; it is now kept and a second
   sync runs after the first.
2. **Offline language status (goal 2, D-130).** With Hindi or Gujarati chosen, Family settings, Offline
   shows Hindi without internet: how many of the 65 parts are saved on this device, a progress bar,
   and either saved (every lesson works without internet) or the count with a **Save now** button.
   Offline, Save now says it could not save everything; back online it finishes. The page asks the
   service worker directly, so the count is what is really cached.
3. **Titles and summaries for the other core items (goal 3, D-131).** The 199 core items per language
   that are not on a ladder and not among the 186 (history 99, geography 89, science 4, writing 3,
   maths 2, reading 2: mostly the country history and geography items) now have a Hindi and a Gujarati
   title and summary, in 12 lazy chunks (one per language and subject, the largest 9.7 KB gzip), checked
   by the validator (every id, script, tokens, the same numbers in the same order) and exported by the
   review workflow (titles now about 770 texts per language). Lists also show the translated titles of
   practice items and LEARN IT lessons once their chunk is loaded (before, only the item page did).
   An independent helper checked every text against the English (three Gujarati fixes, one century
   phrase rewritten in both languages).
4. **Budgets (goal 4).** Entry **165.6 KB gzip** in all (161.8 plus the 3.8 KB runtime; budget 185),
   precache **124 files, 568.4 KB gzip** (budget 800), no translation chunk in it.

## Done in round 13

0. **Round 12 leftovers.** The practice items of the 3-8 steps are translated (goal 2) and the
   native-speaker review now has a workflow (goal 3); the review itself still needs a person.
1. **Service worker install size (goal 1, D-125).** The Hindi and Gujarati translation chunks are no
   longer precached: the first visit precaches **120 files, 560.9 KB gzip** (was 214 files, about
   2.5 MB). The 59 Hindi chunks (1032 KB) and 59 Gujarati chunks (996 KB) are cached when first used,
   and when a family's language is Hindi or Gujarati the app asks the service worker to save the rest
   of that one language in the background, so the whole course still works offline in it. Offline
   before a chunk was ever cached, the text stays English, never an error. `npm run check:bundle`
   fails if the precache passes 800 KB gzip or holds a translation chunk. New e2e: an English first
   visit precaches no Hindi or Gujarati chunk; a Hindi family opens a lesson, goes offline and it still
   opens in Hindi; a Gujarati switch while offline keeps the English text.
2. **Hindi and Gujarati for the practice items of the 3-5 and 6-8 steps (goal 2, D-126).** All 185
   per language, in two young tiers of lazy chunks per subject (`content/i18n/practice/<lang>-<subject>-35.json`
   and `-68.json`, 3.3 to 16.7 KB gzip each): 83 for 3-5 (maths 34, science 15, reading 11, writing 8,
   history 7, geography 8) and 102 for 6-8 (maths 32, science 15, reading 15, writing 17, history 11,
   geography 12). **Every practice item of every ladder step of every band is now in Hindi and
   Gujarati, and a new test proves each one is loaded by the app.** That test found two gaps, fixed:
   biology items on the science ladder asked for a chunk that does not exist (the chunk is now named
   after the core subject), and Read big numbers like a newsreader, a 9-11 activity with 6-digit
   numbers, sat on the 6-8 step Hundreds, tens and ones up to 1000; it moved to the 9-11 step of its
   own milestone (Tenths and the decimal point) and the 6-8 step got a new country-neutral item, Paper
   hundreds, tens and ones. An independent helper rechecked all 66 maths items in both languages (183
   questions, every number by script): no wrong answer, five small wording fixes applied, one of them
   in the English (the sock-ball throw counted 5 of 6 balls without saying that misses do not count).
3. **Translation review workflow (goal 3, D-127).** `npm run i18n:export hi` (or gu) writes five CSV
   files into `i18n-review/` (not committed): ui 1142, titles 372, lessons about 25,000, practice
   10,017 and steps 305 texts per language, each row with the English, the translation, a note column
   and where it lives. `npm run i18n:import -- i18n-review/hi-practice.csv --dry-run`, then without
   `--dry-run`, reads a corrected file back: it changes existing texts only, refuses a row whose English
   changed since the export, and checks tokens, numbers, script and shape with the validator's own rules
   before writing; on any error it puts the old files back. The reviewer's guide, house style and the
   checklist of open terms are in `docs/TRANSLATION_REVIEW.md`; all translation files now share one
   JSON format, so an import changes only the corrected lines.
4. **Class report on one A4 page (goal 4, D-128).** A print-only style scales the report, tightens the
   rows and sets the learning areas in three columns; an e2e test prints a class of 30 with the term
   dates to a PDF and counts one page (phone and desktop).
5. **Web entry** 164.8 KB gzip in all (index 161.0 KB plus the 3.8 KB runtime), budget 185 KB.

## Done in round 12

0. **Round 11 leftovers.**
   - **Class-mode e2e (D-119):** after teach-next each device waits up to 30 seconds for the question
     (was 10) and, if it has not appeared, opens the join link once more as the same device and waits
     again; the answer key on the teacher's screen is asserted first. The same check, nothing skipped.
   - **The orphan classNote record of the round 10 live e2e** was already deleted from the PC at the
     round 10 close (the normal database had 0 records before this round); that leftover is closed.
   - **Unit tests on Windows:** the route-table test and the two docs-up-to-date tests now also pass on
     the owner's PC (forward slashes; CRLF line endings from a Windows checkout ignored). Nothing else
     about them changed.
1. **Hindi and Gujarati practice items of the 15-17 steps (goal 1, D-120).** All 95 practice items
   linked from the 15-17 ladder steps (maths 23, science 15, reading 16, writing 14, history 14,
   geography 13), a third tier of lazy chunks (`content/i18n/practice/<lang>-<subject>-1517.json`,
   8.0 to 17.2 KB gzip each). Each band now loads one tier: 6-8 and 9-11 items the 9-11 chunk, 12-14
   items the 12-14 chunk, 15-17 items the 15-17 chunk. Checked by `scripts/practice-i18n.ts`; an
   independent helper rechecked all 69 maths questions per language (all right) and found two English
   slips in older 15-17 items (the prime sieve, the paper-folding rule), fixed in all three languages.
   **Every practice item of every 9-17 ladder step is now in Hindi and Gujarati.**
2. **Hindi and Gujarati ladder step titles (goal 2, D-122).** All 305 steps per language, one lazy
   chunk each (`content/i18n/steps/<lang>-steps.json`, about 8.7 KB gzip, not in the entry), checked by
   `scripts/step-i18n.ts`. Laid over the ladders in one hook, so the ladder screens, the starting
   check, the subject page, the ladder report, the progress letter (with the month view's steps
   passed) and the class ladder overview and class letter show steps in the UI language.
3. **Maths ladder for 3-8 (goal 3, D-123).** The check found 39 of the 46 young maths steps with fewer
   than two practice items of their own (5 with none). Fixed with 3 links to existing items and **41
   new country-neutral items** (22 for 3-5, 19 for 6-8), each linked to its step card; an independent
   helper rechecked all 121 of their questions (no errors). Eight 6-8 steps sat after 9-11 steps; they
   now come before the first 9-11 step, so **the whole maths ladder teaches in band order** (tested).
   Every maths step of every band now has a LEARN IT lesson, a probe and two practice items.
4. **Term dates (goal 4, D-121).** The class report always shows the school term's first and last day
   (the group's own calendar, or the default terms with a hint to set one on the class letter) and has
   a This term period next to 7, 30 and 90 days; the class letter shows the term dates with This term.
5. **Web entry** 164.7 KB gzip in all (index 160.9 KB plus the 3.8 KB runtime), budget 185 KB; the same
   round 11 entry measured on this PC is 0.2 KB smaller (the 162.3 KB in round 11 was the cloud's build).

## Done in round 11

0. **Round 10 leftover: the sync race that left an orphan record (D-114).** Every write of a row keyed
   by an account id is now conditional on the account still existing, in the same statement or batch.
   The parent and tutor syncs run the seq update and all record writes in one batch whose inserts
   select from the account row, so a sync in flight when the account is deleted writes nothing and
   answers 401 (parent) or 403 (tutor); the tutor sync also needs the tutor account and the accepted
   link. Sessions, Progress Keys, passport snapshots, tutor invites, accepting an invite, passkeys and
   passkey challenges use `INSERT ... SELECT ... WHERE EXISTS`. Account delete also removes the one
   rate-limit counter keyed by an account id. `tests/sync-race.test.ts` (12 tests) deletes the account
   through the real route right before the writes and checks that no table holds a row for it; the ten
   race cases fail on the round 10 code. **The one orphan classNote record already in the normal
   database is not removed by any script** (see Not done).
1. **Hindi and Gujarati practice items of the 12-14 steps (goal 1, D-115).** All 108 practice items
   linked from the 12-14 ladder steps (maths 28, science 20, reading 15, writing 16, history 14,
   geography 15), one lazy chunk per language and subject next to the 9-11 ones
   (`content/i18n/practice/<lang>-<subject>-1214.json`, 8.7 to 15.8 KB gzip each). The practice chunks
   are now two tiers: 6-8 and 9-11 items load the 9-11 chunk, 12-14 and 15-17 items the 12-14 chunk.
   Checked by `scripts/practice-i18n.ts` (in the validator); an independent helper rechecked every maths
   answer and option of the translations (all right) and found two English slips, now fixed in all three
   languages (an unsolvable balance hook, and 1 : 50 000 wrongly given as 1 cm = 5 km).
2. **History and geography ladders (goal 2, D-118).** Every milestone of every band was served, every
   step had a LEARN IT lesson and a probe, the graph was acyclic and in band order (all now tested), but
   20 young steps had only one practice item. Two existing items linked, 18 new country-neutral 3-5 and
   6-8 items written (every answer reviewed), each linked to its step card. Six of them got Hindi and
   Gujarati titles because the engine now recommends them often.
3. **School calendar per classroom group (goal 3, D-116).** On the class letter with This term chosen,
   the teacher picks the month and day the school year starts and the term length (2, 3, 4, 6 or 12
   months). It is kept on the group record (synced, optional, no migration); This term starts on the
   year start and every term length after it. Without a calendar the round 10 blocks still apply.
4. **Steps passed in the month view (goal 4, D-117).** The four-week progress letter lists, per core
   subject, the ladder steps first passed by a check in those weeks (per week and in total, up to three
   titles), or one line when none were. Still one A4 page.
5. **Web entry** 162.3 KB gzip (budget 185 KB).

## Done in round 10

0. **Round 9 leftover (D-109).** The layout and accessibility check in `e2e/layout-a11y.spec.ts`
   now waits for the page's load event and gives the lazy screen 20 seconds to appear (was the default
   5). The assertion is the same visibility check on every page and every screen size; nothing is
   skipped or weakened.
1. **Hindi and Gujarati practice items of the 9-11 steps (goal 1, D-110).** Title, summary, steps,
   hook and check of all 98 practice items linked from the 9-11 ladder steps (maths 21, science 20,
   reading 14, writing 16, history 13, geography 14; LEARN IT lessons and top items were already
   translated), one lazy chunk per language and subject (`content/i18n/practice/<lang>-<subject>-911.json`,
   7.7 to 14.0 KB gzip each), laid over the English so answers and option order never change. The
   validator requires every one. An independent helper rechecked all 63 maths questions in English,
   Hindi and Gujarati (189 checks): no errors; three wordings were made clearer.
2. **Science, reading and writing ladders (goal 2, D-113).** Every milestone of every band was
   already served by a step of its band (now tested for all three). 56 young-band steps had fewer than
   two practice items of their own: 25 links to existing items and **34 new 3-5 and 6-8 items**
   (science 8, reading 12, writing 14), each with a step card. Two 3-5 writing steps (my name, labels)
   moved before the 6-8 handwriting steps, so every ladder teaches in band order (tested); the graphs
   stay acyclic.
3. **Class progress letter (goal 3, D-111).** Last 30 days or This term chips (a term starts on
   1 January, 1 May or 1 September) and the share of answers right as a small line chart, read out in
   its label. Still one A4 page and counts only (e2e print check).
4. **Progress letter month view (goal 4, D-112).** A Four weeks chip: four rows of seven days with
   the date and minutes (shaded by minutes, numbers always printed), each week's total, and lessons
   finished per subject per week with totals. One A4 page (e2e print check).
5. **Bundle (goal 5).** Web entry **162.1 KB gzip** on both editions (budget 185 KB); 178 lazy
   chunks, the largest 46.6 KB.

## Done in round 9

0. **Round 8 leftovers.**
   - **Maths 9-11 gaps (D-105):** see goal 1.
   - **15-17 LEARN IT lessons in English only:** see goal 2.
1. **9-11 maths gap steps (goal 1, D-105).** 9 new 9-11 steps: fractions, decimals and percentages;
   a percentage of an amount; perimeter; area of rectangles and shapes made of rectangles; angles; bar
   charts, line graphs and tables; a small budget and best buys; 24-hour time, timetables and durations;
   chance. Each has a LEARN IT lesson in both framings with a real-world context, a probe, key words,
   mistakes, two practice items (9 new items plus the milestone's existing one) and a step card. They
   sit after the other 9-11 steps and before the teen steps in teaching order, and seven teen steps now
   need them (percentage change, unit prices, circles, Pythagoras, straight-line graphs, averages,
   probability). **Every maths milestone of every band is now served** (tested); the graph stays
   acyclic. An independent helper rechecked all 153 questions and fixed one rule (12:30 pm stays 12:30).
   Hindi and Gujarati for the 9 lessons are in the existing 9-11 maths chunks (33 to 34 KB gzip).
2. **Hindi and Gujarati for the 15-17 LEARN IT lessons (goal 2, D-106).** All 50 lessons in each
   language, one lazy chunk per subject (`<lang>-<file>-1517.json`), 15 to 35 KB gzip each, loaded by
   band; the validator requires them. **Every LEARN IT lesson of every band is now translated.**
3. **Class progress letter (goal 3, D-107).** Classroom, a group, Class letter for families (or from
   the class ladder overview): per subject the step most of the class is secure up to and the step most
   need next, the class lessons of the last 30 days with the share of answers right (first and latest),
   and ways to help at home. Counts only, no names. Prints on one A4 page (e2e with print emulation).
4. **Progress letter (goal 4, D-108).** This week or Last week chips, and a small bar chart of the
   minutes on each of the seven days (read out in its accessible label). Still one A4 page (e2e).
5. **Bundle (goal 5).** Web entry **161.8 KB gzip** on both editions (budget 185 KB); 165 lazy
   chunks, the largest 46.6 KB.

## Done in round 8

0. **Round 7 leftovers.**
   - **Class-mode e2e (D-104):** each device waits up to 30 seconds for the lesson and opens the join
     link once more (as the same device) if it has not appeared; nothing is skipped. Sign-ups per run
     are unchanged (no new test signs up).
   - **Maths ladder for 12-17 and 12-14 translations:** goals 1 and 2.
1. **Teen maths ladder (goal 1, D-099).** 28 new steps: 14 for 12-14 (negative numbers; powers,
   roots and order of operations; ratio; proportion and scale; percentage change; unit prices and
   simple interest; expressions; linear equations; straight-line graphs; circles; volume; Pythagoras;
   averages; probability) and 14 for 15-17 (sequences; expanding and factorising; quadratics;
   functions; modelling; trigonometric ratios; heights and angles; spread and sampling; correlation;
   tree diagrams; expected value; compound interest; loans and inflation; algorithms). Each has a LEARN
   IT lesson in both framings with a real-world context, a probe, key words, mistakes and two or more
   practice items (existing teen items reused, plus 2 new ones), and a step card. Every teen maths
   milestone is served; the graph stays acyclic (tested). An independent check of all 399 questions
   found and fixed one wrong explanation.
2. **Hindi and Gujarati for the 12-14 LEARN IT lessons (goal 2, D-100).** All 54 lessons in each
   language, one lazy chunk per subject (`<lang>-<file>-1214.json`), 14 to 32 KB gzip each; the
   validator requires them. Lessons now load only the chunk of their band.
3. **Teacher tools (goal 3, D-101, D-102).** On the class ladder overview, tap a step (the class
   focus is chosen first) and press Teach together or Start a class lesson to open its LEARN IT
   lesson; the group is chosen for the class note. Class notes shows a line of the share right over
   time per group (counts only).
4. **Parent tools (goal 4, D-103).** A one-page progress letter per child (parent child page,
   Progress letter for the week): the week's minutes, days, lessons finished, checks and books, the
   ladder summary (going well, a review due, practise next) and four ways to help at home, in plain
   words. Printed with print emulation in e2e: exactly one A4 page.
5. **Bundle (goal 5).** Web entry **161.3 KB gzip** on both editions (budget 185 KB); 151 lazy
   chunks, the largest 46.6 KB.

## Done in round 7

0. **Round 6 leftovers.**
   - **Pictures (D-098):** every LEARN IT lesson (268 of 268, was 59) and every core curriculum item
     now has a picture. 209 original CC0 step cards drawn from the ladder data (big idea, key words,
     one common mistake, something to say), linked to the step's practice items too; core items
     borrow the picture of the step that teaches their milestone; 40 teen maths and other items with no
     step get an activity card (challenge, things from home, a quick check). 692 pictures in all.
   - **Hindi and Gujarati for the 9-11 LEARN IT lessons:** see goal 4.
1. **Ladder depth (goal 1, D-097).** Every ladder step of the 9-11, 12-14 and 15-17 bands in
   science, history, geography, reading and writing now has a LEARN IT lesson and at least two practice
   items: 68 new country-neutral items (science 20, history 22, geography 24, reading 1, writing 1).
   Practical science items carry safety ratings, Basic/Better/Advanced versions and substitutions. The
   ladder graphs are unchanged and stay acyclic (tested).
2. **Teacher tools (goal 2, D-094, D-096).**
   - **Class notes:** at the end of a class lesson, Save as a class note keeps the dated summary
     (question, options, how many chose each, the right answer), optionally for a classroom group.
     Counts only: no names, no join numbers, no device ids. Synced like other records; listed, opened,
     printed and deleted under Classroom, Class notes.
   - **Class ladder overview:** Classroom, a group, Class ladder overview: for one subject, how many
     learners are secure on each step (and how many assumed from age or working on it next), with the
     step most of the group needs next. No names, safe for the projector, printable.
3. **Ladder report (goal 3, D-095).** An In short summary at the top: what is going well, a short
   review due, what to practise next (or a pointer to the starting check). A One page layout (counts
   and the steps around the next one per subject, two columns) that prints on one A4 sheet; an e2e test
   prints it with print emulation to a PDF and checks it has exactly one page.
4. **Hindi and Gujarati (goal 4, D-093).** All 51 LEARN IT lessons of the 9-11 band in each language,
   one extra lazy chunk per subject (`<lang>-<subject>-911.json`), each 15 to 23 KB gzip. The validator
   now requires every 9-11 lesson and keeps 9-11 chunks to 9-11 lessons.
5. **Bundle (goal 5).** Web entry **160.3 KB gzip** on both editions (budget 185 KB);
   137 lazy chunks, the largest (Hindi reading, round 6) 46.6 KB.

## Done in round 6

0. **Round 5 leftovers.**
   - **Photos (D-086):** the 14 items without a photo now have one each, as 13 original CC0 diagrams
     drawn for this project (room map, family tree, timelines, story mountain, paragraph bridge,
     capital letters, end marks, feely bag, sealed bag mass, Karachi trade, national parks and more);
     443 photos in all. Free photo sites were throttled or refused downloads from the sandbox.
   - **Sources (D-087):** every GB, US and PK source link was checked: 68 opened directly, 61
     confirmed through the web archive, 1 fixed (Britannica Hadrian's Wall moved).
     `docs/research/source-links-round6.md` lists them all.
   - **Reading and writing 9-17:** see goal 2.
1. **Longer ladders (goal 1, D-084, D-085).** Science 49 steps (was 20), reading 45 (28), writing 42
   (25), history 36 (13), geography 36 (13), maths 60: **268 steps**, each with a LEARN IT lesson in a
   young and an older framing, a probe, key words, common mistakes and what to say, covering every
   9-11, 12-14 and 15-17 milestone. The graphs stay acyclic (tested). Older science lessons carry a
   real-world link. No engine change was needed.
2. **More items (goal 2).** 30 new reading and 30 new writing items (10 per band for 9-11, 12-14 and
   15-17) and 20 new maths items (10 each for 12-14 and 15-17), on top of the new ladder lessons.
3. **Hindi and Gujarati (goal 3, D-088).** Every LEARN IT lesson of the 3-5 and 6-8 bands (140 per
   language) is translated, one lazy chunk per language and subject, laid over the English so answers
   never change. Validated like D-080 (shape, script, tokens, distinct options), and the validator now
   fails if one is missing. The titles and lessons of the most recommended items were refreshed for
   the new content: 180 titles and 34 item lessons per language.
4. **Ladder report and class summary (goal 4, D-089, D-090).**
   - **Printable ladder report** per child, for one subject or all six: each step marked secure,
     assumed, next, learning or later, with the date it was last reviewed and the next spaced review;
     a Print button on the web. Open it from the parent child page or from the adult ladder.
   - **Class summary** at the end of a class-mode lesson: one answer chart per question asked, with
     totals and the right answer marked from the adult's own plan; counts only, no names or device
     numbers, nothing saved. Printable.
5. **Bundle (goal 5).** Web entry **159.1 KB gzip** on both editions; the CI budget is now 185 KB.
   123 lazy chunks, the largest (Hindi reading lessons) 46.6 KB.

## Done in round 5

1. **Foundations first for every subject (goal 1, D-072 to D-074, D-079, D-082).** Answering the
   owner's question: every core subject now has a ladder of small steps from the very first idea
   (maths starts at what a number is, then counting to 10, then adding, and so on), for young
   children and for older learners or adults who missed the basics.
   - **Ladder steps:** maths 60, science 20, reading 28, writing 25, history 13, geography 13
     (159 in all), each with prerequisites, key words, common mistakes, how to teach it, what to say,
     a starting-check probe, its milestone and skill-tree node. `docs/LADDERS.md` is generated.
   - **159 LEARN IT lessons**, one per step, each written once with a young (3-8) and an older
     (9-17 and adults) framing, a worked example, a together question, alone tasks and a check.
   - **Where shall we start?** A short starting check per subject done with the adult (at most 10
     questions, 12 for the 60-step maths ladder), Not yet or not sure always offered, and Start from
     the beginning. Stored as an ordinary progress event, so it syncs with no server change.
   - **Engine rules:** next step = first step whose prerequisites are secure; secure after 3 of 4 on
     a mastery check, a placement or a later secure step; two failed checks step back one and the
     step returns with the other explanation. Screens: child ladder, starting check, parent ladder.
   - Ladder money text uses the learner's own currency.
2. **Bundle (goal 2, D-075).** Granular chunking and a lazy mascot drawing: the web entry is
   **158.5 KB gzip** (was 198.8 KB), CI budget still 200 KB, 107 lazy chunks, the largest 37 KB.
3. **GB, US and PK tracks (goal 3, D-076, D-081).** 46 GB, 52 US and 48 PK history and geography
   items, at least 8 per band per country, each with 1 to 3 https sources and adult notes on
   sensitive topics. The validator now requires 6 per band and a source on every native item for
   IN, AE, GB, US and PK. Books from the heritage country's region count as heritage books.
4. **Photos (goal 4, D-083).** 51 new photos and 46 new links on existing ones: 70 of the 84 top
   core items that had no photo, and 52 LEARN IT lessons (430 photos in all). 14 are still without.
5. **Class mode and step timer (goal 5, D-077).** Teach together can start as a class for up to 30
   anonymous devices (numbered #1, #2..., no pairing to family children, no records saved), with a
   live answer chart for the current question, and a 1, 2 or 5 minute step timer the adult can show
   or hide on the devices. 7 unit tests and a two-browser e2e that deletes its account.
6. **Hindi and Gujarati lessons (goal 6, D-080).** Steps, hooks, checks and both LEARN IT framings
   for the 30 most recommended items, one lazy chunk per language, laid over the English so answers
   never change; validated for shape, script and tokens; unit tests and a Gujarati e2e.
7. **Spaced review from ladders and nodes (goal 7, D-078).** Steps really passed come back after 3,
   7, 21, 60 and 120 days with their first LEARN IT lesson; secure or mastered skill-tree nodes not
   practised for 45 days bring back one done item. Own reasons on Today; still one review a day.

## Done in round 4

1. **Core curriculum (goal 1, D-060 to D-062).**
   - Six first-class subjects: tiles on the child home, the parent child page, the tutor and tutoring
     views, a subject page per child (milestones for the child's band, All or Games filter), subject
     buttons in the core area, and a Subject filter in Browse everything.
   - `docs/CURRICULUM.md` (generated): 206 milestones across the six subjects and five bands, each
     linked to a skill-tree node and tagged with the frameworks (NCERT/CBSE, NC England, Common Core,
     UAE MoE, NGSS, C3). New skill trees: Writing and History; Maths 16 nodes, Science 13, Reading 11,
     Geography more nodes.
   - **316 new core items** (345 core in all): maths 72, science 72 (with biology, physics, chemistry),
     reading 32, writing 32, history 73, geography 64. Every core item has a milestone, a hook, things
     found at home, a check with kind explanations, and real-world problems for 12-17 maths and science.
   - **20 small games** (number line, times-table race with calm mode, fraction pizza, balance scale,
     circuit builder, states of matter, light and shadows, food chain, graph plotter, place value,
     clock, shop change, shape sorter, spinner, word builder, timeline sort, compass map, plant grow,
     sentence fix, robot path): offline, lazy chunks, kit buttons, own strings in en, hi and gu, your
     own best only, no streaks. 105 items open a game.
2. **A look that matures (goal 2, D-065, D-066).** Playful, bright, classroom, study, young adult
   (Sprout off by default), plus Chalkboard and Checked notebook from age 8 or the 9-11 stage; Kalam
   handwriting font (OFL, self-hosted, lazy, headings only). The stage reached is stored and only rises
   (birthday or level-up, with a celebration on the child home); a parent can pick an earlier look by
   hand or lock one; the child picks from the allowed looks. Pictures mature with the look. All 7
   palettes pass WCAG AA (unit test) and axe passes for every look at 4 screen sizes (e2e).
3. **Country-native learning (goal 3, D-063, D-064).** Heritage country (set-up and Family settings);
   India and UAE history and geography packs (IN 39, AE 38 items, at least 6 per band each) plus a
   country-neutral track for every milestone; the engine prefers native, then heritage items per
   milestone; money items use the family's currency. Books: 96 new (389 in all), every book has
   countries; sections From your country, From your heritage, From your region, From around the
   world, home languages first. India and the Arab world have at least 5 per band, GB, US, PK, PH, NG,
   KE, ZA and BR at least 3 (unit test). All verified in Open Library.
4. **Teach together (goal 4, D-067).** The adult starts from a lesson (Teach together on two screens),
   signs in, shows a QR code or a 6-character code; the child opens /join (scanning joins straight
   away), with no account, and the adult pairs the device with a child (siblings: one device each).
   Adult screen: steps, adult notes, safety notes, answer key, hints, live help and done taps and
   answers, next, back, pause, praise, confirm skill (saves events to each paired child, synced as
   usual), end. Child screen: the child's own look, the activity and answer buttons only. WebSocket
   push with hibernation, 2-second polling fallback, same-device mode kept. Unit tests (10) and a
   two-browser e2e that deletes its account.
5. **Leftovers (goal 5).** Photos: 112 new (379 in all): PE 23, technology 23, money 24, core 139,
   with India and UAE places, styles recorded (photo, chart, map, diagram, illustration). Level model
   per skill-tree node (level, mastery, state, review flag) shown on the skills screen (D-069, 6 tests).
   Android bundle builds (`npm run check:android`). Cross-platform review-edition scripts (D-070).
6. **Goal 6 done:** Hindi and Gujarati titles and summaries for the 100 most recommended items, lazy
   per language, validated and tested (D-071).

## Done in round 3

1. **E2E clean-up fix.** The passkey test signed out (ending its first session) and then deleted the
   account with that old token: the API answered 401 and the account stayed. It now deletes with the
   passkey session and checks the account is gone. Every test address is written to a run ledger,
   and a final teardown project asks `POST /api/test/leftovers` how many of them still have an
   account; it must be 0. The route accepts only e2e-shaped `example.org` addresses (reserved
   domain), so it cannot probe real families (D-054).
2. **Unlocked review edition** (D-051): same code, `EXPO_PUBLIC_EDITION=unlocked`, its own Worker and
   D1. Everything open (lessons, skill trees, simulations, projects, books, passport items, health and
   puberty pathways with their source and review labels), no parent PIN, a ready-made review family,
   a banner on every screen, Browse everything (area, age band, safety rating, type, search) and View
   as (ages 3-17, girl, boy or mixed group, health on or off, with the normal gates), `noindex` and a
   `robots.txt` that disallows all. AI tutor still off. `deploy.sh unlocked` creates or reuses its database.
3. **Real photos** (D-052): **267** openly licensed photos (CC BY 107, CC BY-SA 98, public domain 37,
   CC0 25) across all 17 areas (each at least 9) and all age bands (3-5: 107, 6-8: 125, 9-11: 134,
   12-14: 151, 15-17: 119 photos linked). Self-hosted WebP (largest 58 KB, thumbnails under 16 KB,
   15.6 MB in all), lazy-loaded, cached for offline after viewing, alt text, credit on tap and hover,
   a Credits page, and `content/photos.json` with source, author, licence, licence URL and changes.
   Never on health lessons. The validator fails on a missing credit, a disallowed licence, a missing
   or oversized file or an unknown link. The entry bundle did not grow from photos.
4. **Reading list** (D-053): **293** real books (3-5: 61, 6-8: 81, 9-11: 57, 12-14: 45, 15-17: 49;
   157 fiction, 136 non-fiction), each verified in Open Library (work key), many Indian authors,
   23 with a Hindi and 22 with a Gujarati edition, 32 free and legal to read online (Project
   Gutenberg, Standard Ebooks, StoryWeaver). A Books screen with suggestions (interests, goals, home
   languages, parent approval, fiction and non-fiction balance) and original book cards (no publisher
   covers); I read it records the book in the Learning Passport; parents hide or approve books.
5. **Gujarati UI** (`gu.json`, every key, lazy chunk like Hindi; D-055), with e2e.
6. **Live classroom** (D-059): Durable Object rooms with a 6-character join code; students vote and
   ask questions from their own devices at `/join`; the projector shows live counts and questions.
   Server-side checks, no names or accounts (a random device id), rooms deleted after 12 hours.
7. **Spaced review** of mastered items in the what-next engine (3, 7, 21, 60, 120 days; D-056).
8. **Family equipment inventory** at set-up and in settings, used by the engine (D-057).
9. **Tutors:** a short session note the parent reads, stamped by the server with the tutor link;
   the parent's Tutors screen shows each tutor's sessions, minutes, lessons and notes (D-058).
10. **Content:** 18 new items for ages 6-8 in the nine weakest areas (5 simulations, 9 with checks).
11. Privacy page: live classes, self-hosted photos and book links.

## Done in round 2

1. **Owner updates.**
   - Live link at the top of README and this file.
   - `scripts/deploy.sh` fixed: the temporary config is now `wrangler.deploy.jsonc` at the repo root
     (gitignored, removed on exit), so `main`, `assets.directory` and `migrations_dir` resolve
     correctly. It checks `wrangler whoami`, so it works with OAuth on a PC and no
     `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`. New migrations 0002 and 0003 are additive.
   - Every e2e test that signs up deletes its account at the end, in a `finally` block, through
     `DELETE /api/account`; one test presses the real Delete-my-account button.
   - Privacy page contact: the public GitHub Issues page, with a warning not to post personal details.
   - Set-up follows the device locale (country and UI language), falling back to English; both can be
     changed at set-up and in Family settings.
   - The AI tutor stays off and hidden; no paid AI API is called.
2. **Tutor accounts.** A parent invites a tutor with a one-time code (7 days). The tutor signs in with
   their own account on their own device, opens *Tutoring*, enters the code and sees only the shared
   children. They can log sessions, mark lessons done together and change a few learning fields. They
   cannot delete anything, see the family record or other children, or make Progress Keys. The parent
   changes the shared children or removes the tutor at any time. Every rule is checked on the server
   (migration 0002), with 9 unit tests and an e2e test.
3. **Hindi UI** (`hi.json`, all keys) with a language picker at set-up and in Family settings. It is a
   lazy chunk (about 19 KB gzip). The i18n test checks every locale for missing, extra and
   untranslated keys and for broken placeholders.
4. **Bundle size.** The entry fell from 291 KB to **164 KB gzip** (everything on the first load:
   184 KB). On the web a small router shim replaces Expo Router's runtime, and every screen is lazy;
   Android and iOS keep Expo Router. CI runs `npm run check:bundle` (200 KB budget; 60 KB per chunk).
5. **Classroom.** Attendance syncs as records (one per group per day). A printable class report
   covers 7, 30 or 90 days: attendance, activities, group lessons, minutes, quiz average,
   adult-confirmed skills and areas.
6. **Content.**
   - 18 new items for ages 3-5, two each in financial literacy, independent learning, projects, arts,
     careers, civics, environment, philosophy and worldviews, and technology. All are picture-first
     and read-aloud friendly.
   - Emergency numbers: 21 of the 23 unverified countries are now verified from official government
     travel-advice pages, and 7 entries were corrected. Sri Lanka (fire number) and Indonesia stay
     unverified because the official sources disagree.
7. **Passkeys** (WebAuthn) as an optional extra sign-in on the web. Migration 0003; unit tests use a
   software authenticator and e2e uses Chromium's virtual authenticator.
8. **Native readiness.** On Android and iOS, exports open the share sheet (expo-sharing), and the
   print screen can share the passport file. The Android bundle builds (`expo export -p android`).

## Done in round 1

- **P0 Plan.** README (all rights reserved), PLAN, ARCHITECTURE, DECISIONS (33 decisions) and this
  STATUS file.
- **P1 App shell.** Expo SDK 58 with React Native Web and Expo Router, sharing one TypeScript
  codebase.
  - A warm design system with an age-adaptive look: picture-first for 3-5, simple for 6-9 and
    fuller for 10-17.
  - Layouts for phone, tablet, desktop and projector.
  - Accessibility options: dyslexia-friendly font, large text and high contrast.
  - i18n with every string in `en.json`, RTL-ready.
  - An original mascot, Sprout, drawn in SVG; app icons are rendered from the same SVG.
  - Read-aloud with the device's own text-to-speech.
  - An offline store with a sync queue.
  - The installable PWA has a manifest, a service worker and an offline cache, and has been
    tested offline.
- **P2 Families and modes.**
  - Family set-up covers name, country, modes A to H, a parent PIN and consent.
  - The learner profile has every field in brief section 2.
  - A PIN gate protects the parent, tutor, classroom, account and print areas.
  - The child home has the current mission, today's learning (fixed for the day), skill
    progress, projects, achievements, books, questions, interests and goals.
  - The parent dashboard and per-child view cover all of brief section 32.
  - The tutor dashboard covers brief section 33 with recommendations.
- **P3 Learning engine.**
  - A rule-based, offline what-next engine with reasons.
  - Levels are kept separate from age.
  - Competency stages run from Knows to Can teach, and adult confirmation is needed for the
    higher stages.
  - 44 skill trees and 6 interest pathways, including the horse and bicycle examples.
  - A Life Competency Passport with 156 competencies.
  - Green/Amber/Red safety ratings, Basic/Better/Advanced versions and material substitutions.
  - 19 decision simulations and 37 projects and world projects.
  - 55 careers across 16 families.
  - Gamification with no streaks, plus daily screen-time limits.
- **P4 Starter content.**
  - 389 items across all 17 areas and all 5 age bands. Per band: 3-5 has 85, 6-8 has 142, 9-11
    has 156, 12-14 has 179, 15-17 has 136.
  - Safety ratings: 113 green, 54 amber, 10 red.
  - A content schema and a validator in CI.
  - Health pathways are off by default and cited, and each lesson is labelled "Awaiting review by
    a medical professional".
  - First aid follows Red Cross/ILCOR-style guidance and carries certification notes.
  - Emergency numbers for 66 countries: 43 verified, 23 marked unverified.
  - Vocabulary packs for 9 study languages.
- **P5 Accounts, sync and Progress Key.**
  - A Worker API on D1. Sign-in uses email and password; the password is hashed with PBKDF2 and
    only a hash of the email is stored. A one-time recovery key replaces email recovery.
  - Rate limits, sessions, export and delete-my-account.
  - Sync uses last-writer-wins for records and union for the event log.
  - A Progress Key comes as a code, link and QR. It opens a read-only passport, can expire and can
    be revoked, and only a hash of the code is stored.
  - The passport can be printed or saved as a PDF.
  - A privacy page in plain English.
- **P6 Classroom.**
  - Groups, attendance, group assignments and a compatibility score.
  - Shared lessons that keep each child's own progress.
  - A projector presentation mode with keyboard and remote control, polls and class questions.
- **P7 Quality.** Unit tests, Playwright e2e at four screen sizes with axe accessibility checks,
  and a GitHub Actions CI workflow.

## Test results (last local run, on the owner's PC)

| Check | Result |
|---|---|
| Content validator | **passed**: **the 20 class books (280 chapters, all 280 written: every count and length, every answer index, the board links, the chapters and steps each names, no self-numbered step, no explanation that names an option by its place)**, **their 40 Hindi and Gujarati files (the contents of all 280 chapters, all 280 chapters in full, 280 Hindi and 280 Gujarati chapters in all, 0 errors: every number in the same order, tokens kept, the script, the plan equal to the lesson titles)**, **2,662 English key words each written one way in Hindi and Gujarati (76 and 77 with two meanings listed)**, **the house glossary (164 Hindi and 310 Gujarati forms to avoid: every Hindi and Gujarati file uses the house form of each term)**, 1447 items, 1049 core, 206 milestones, 305 ladder steps and LEARN IT lessons, 729 pictures, 389 books, 55 careers, every LEARN IT lesson, every step title, every practice item of every ladder step, the titles of the other 199 core items, the titles and summaries of the 375 items outside the core subjects, the names of the 46 skill trees and 326 nodes, the key words, mistakes and things to say and the idea and how to teach it of all 305 steps, the activity text of 150 items (life skills, projects, nature and animals, physical education, environment, financial literacy), the 55 careers with their families, subjects and interests, **the activity text of 81 more items (technology and AI, civics, languages, philosophy; 231 in all) and the why, notes and genres of all 389 books, **the activity text of 77 more items (special interests, arts, careers, independent learning; 308 in all) and the lesson text of 116 country history items**, **the lesson text of 107 country geography items and the 19 other core items (242 lesson-text items in all)** in Hindi and Gujarati, 0 errors |
| TypeScript (`tsc --noEmit`, strict) | **passed**: 0 errors |
| Unit tests (Vitest) | **1058 / 1058 passed** in 78 files; round 48 adds 10 (the retry and its waits, a stalled download, a missing file not retried, the home things of every core lesson in both languages, the language of the Teach together view, the ancient books); round 47 added 11 (the 305 notes for the adult with their numbers, a missing one an error, nothing cut on a child device, the group delete on the server and the device, old markers, the career cards, the group question); round 46 added 32 (the privacy list, blank deleted records, the counters, every delete asks, the choking lines, the book facts); round 45 added 35 (the settled words in the activities, careers, book notes, titles, games and screen texts, the words of the small games, the Hindi privacy page, and the corrected facts and safety lines in three languages); round 44 added 27 (one copy of every translated lesson, a missing text is an error, the settled words of the class book in the older lessons, the table of questions asked with the English word, no gloss that marks an option right or wrong, and the corrected facts); round 43 added 37 (the Hindi safety adults and तुम forms, one spelling per name and word, गर्म, the table of questions asked with the English word, and the facts and questions the recheck fixed); round 42 added 17 (the Gujarati about map, one Hindi unit form per book, Gujarati real, the safety adults, the decades and the dry season, and each question the recheck fixed); round 41 adds 10 (one spelling per book: ऐल्फ़ा and अस्थिर, जनरेटर, बृहत् ज्वार, धक्का / खिंचाव कारक, ओवरलैप, the Gujarati column સ્તંભ, the sketch map; protectorate asked in English; all 280 chapters in full in Hindi and Gujarati with the English lessons and tests; null hypothesis asked in English). Round 40 added 21 (the round 39 leftovers: the Gujarati column, the dominion gloss and Mustafa Kemal, ओवरलैप, Ulugh Beg and the galaxy, the institutions, and census, urbanisation and relief asked in English; the English class book complete and the 5 new chapters with plan, test and key words and their contents in Hindi and Gujarati; no health words; the country, fieldwork, Sun line and Spearman rules; the 12 translations in full in both languages; the split Sun line, fission, bushfire and investigation asked in English, the flood options, the English slips, one permission word and the Gujarati tens of thousands). Round 39 added 19 (the round 38 leftovers: one ramp word per chapter, the Hindi unit and kJ options, the Gujarati column, Ade, the HDR, the spirit medium and the plotting compass; the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; no health words; the chance, private data, algorithm, rock, Sun line, night, radioactivity, country, interview and hazard rules). Round 38 added 18 (the round 37 leftovers: no bare बर्बर, Ling and Lena apart, one उलटा, the conserve gloss and the flag option; the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; no health words; the betting, private data, Sun line, sound and mirror, spectrum, grown-up, First World War, barbarian, country and climate rules; the chapter 14 Sun lines). Round 37 added 16 (the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; maths and science 6-8 complete; no health words; the data, blade, glass, π button, rock, heat, mains, phone, road, Highway Code, colonialism, country and development rules; the whole Sun lines and the when question). Round 36 added 21 (the settlement, face, percussion and UDHR follow-ups; the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; no health words; the outdoor, climb, {cur}, Sun, mirror, laser, heat, mains, flag, faith, litter and energy-source rules; the three English slips; renewable પુનઃપ્રાપ્ય). Round 35 added 19 (the alkali, base and weak words and the UDHR line; the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; no health words; {cur} and no family money; plastic mirrors; the Sun, laser, mains, table-height, no-flame, child-labour, stop-to-talk, dated-figure and no-judging rules; the 12 translations in full in both languages; Ling; the bond and solution words). Round 34 added 21 (the round 33 follow-ups; the 12 new chapters written with plan, test and key words and their contents in Hindi and Gujarati; no health words and no garbled letters; the measuring, compass, trig, sound, forces, acids, fuels, first villages, kingdoms of Africa and no-judging rules; the 12 translations in full in both languages; the solution and titration words). Round 33 added 21 (the decade rule, exothermic, run-off, the Sino-Soviet split, Cuba and the Yangtze; the 12 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; no health words; the Stone Age dates as estimates and no sharp stone; the Americas reached, never discovered, sacrifice in one calm line; the revolutions dated; civil rights calm, dated, no slogans and a stop to talk first; two places compared without judging; the coast only with the grown-up; cities and economies with sources, judging no one; three methods; degree mode and never looking at the Sun; never taste and the open cup; chapter 10 of twelve books in full in both languages; magnitude and the rhombus asked in English; the English slips). Round 32 added 18 (the 12 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; no health words; traditions never ranked; each religion of ancient India in its followers' terms; the slave trade with its sources, enslaved people named as people and a stop to talk; independence movements dated with no slogans; your country for any country with no disputed territory; the earthquake drill only indoors; population and development with their sources, judging no one; only the adult cuts; the magnets and mixtures safety; chapter 9 of all 19 books in full in both languages; तरल, લૅમ્પ and the two Gujarati senses of expand; the English slips). Round 31 added 21 (the 11 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; no health words; the special days chapter for any country with no flag ranked; the old place visited only with the grown-up and never climbed; Rome's founding a legend; the encounters chapter with one disease line, reached not discovered and the slave trade with its sources; the Cold War dated with a stop to talk; no continent better than another; the river safety line; energy with its sources and never looking at the Sun; no city judged; one vector notation; the reactions chapter's safety; chapter 8 of all 20 books in full in both languages; आपेक्षिक in science 15-17; the United States in Hindi history 6-8; heads છાપ; the English slips; the Holocaust stop line in every lesson in three languages; the checks asked with the English word; the mid-2000s and the Gujarati salt). Round 30 added 25 (the 12 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; a safety line on every activity with water, ice, heat, a sharp tool or the outdoors; the Holocaust chapter calm, with figures as historians estimate them, Article 1 quoted exactly, no photographs, symbols or slogans and a stop to talk; the separation chapter's safety, never taste and distillation only described; young children hold hands near roads and never look at the Sun; homes never ranked; people who made a difference from more than one country; who could not vote in Athens; the Renaissance drawing on the Islamic world, India and China; population policies dated and never judging a family; Virahanka before Fibonacci; the Gujarati ghetto ઘેટ્ટો; no anti-natalist word that reads as birth control; chapter 7 of all 20 books in full in both languages; season ऋतु across the whole Hindi app; one Hindi spelling each; the Gujarati great power, reef, Thar and Qing; argon in air as single atoms; the chapter 7 English slips; no answer given away by grammar; three on the read-aloud order). Round 29 added 16 (the 12 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; a safety line on every activity with water, ice, heat, flames, a sharp tool or the outdoors; the heat chapter with warm tap water and a shop thermometer, no kettle, flame or mercury for the child and nothing on body temperature; the Second World War with its contested figures as ranges and no symbols or slogans; the world beliefs chapter that never asks the child to draw a holy figure or which belief is right, with a line for people who follow no religion; only grown-ups light lamps and candles; no litter with bare hands; the leap-year century rule and no pints or gallons; coast fieldwork with the tide times and the oxygen myth corrected; the two English slips of maths 15-17 and science 12-14 chapter 6; chapter 6 of all 20 books in full in both languages; seaweed never समुद्री घास in Hindi; autumn पतझड़ in Hindi science and geography; the Gujarati atomic bomb splitting atoms). Round 28 added 14 (the 12 new chapters written with plan, test and key-word meanings and their contents in Hindi and Gujarati; a safety line on every activity with water, ice, heat, a sharp tool or the outdoors; the melting chapter with no boiling water or kettle and nothing of the health module; the trade chapter with one disease line and nothing on illness; the dictatorships chapter with hedged ranges and no sterilisation; the 1970 cyclone in today's Bangladesh (then East Pakistan); the seasons chapter for any place; the two English slips of science 12-14 chapter 5; chapter 5 of all 20 books in full in both languages; millions never as lakhs across the whole class book; one spelling of शृंखला and its search fold; Tunde तुंडे; the Gujarati maths 9-11 line that a number does not go even once). Round 27 added 16 (the 12 new chapters written, their plan the lesson titles, a test of at least 8 questions and every key word with its meaning; the maths and science books for ages 3 to 5 complete; the 12 chapters' contents in Hindi and Gujarati with key-word meanings; a safety line on every risky activity; the scope rule in science 3-5 chapter 9; the Black Death taught as history with one plain line on the cause and no symptom, treatment or modern health; every old-calendar Russian date with ours 13 days later; the Your country chapter for any country with no disputed territory; chapter 4 of all 20 books in full in both languages; pitch as high and low, never loud; no oil lamp for an electric one in Gujarati; one to one until the things run out in English and both translations; the tutor hint that asks before it answers; Versailles one way in Gujarati; ma'at never written as defeat; the Hindi sea floor never written as sea level). Round 26 added 12 (the 13 new chapters written with their translated contents and key-word meanings; the scope rule in the new science chapters; a safety line on every activity with heat, water, sharp tools or the outdoors; home chemistry with the reactive metals only on video and no flame test, burner or acid; every warming figure of the climate chapter dated; chapter 2 of all 20 books in full in both languages; chapter 3 of all 20 books in full; no लाखों / લાખો for millions in the history chapter 2s; the jump key word कूद; check-draft finding a planted house-glossary slip at its book path and passing a clean lessons draft). Round 25 added 14 (every book splits into contents with outlines and a part per written chapter and joins back exactly; a book opens from small contents and each part stays small; progress, the next lesson and the written count the same from the contents; a chapter with its lessons done but its test not taken not done; a part laid into its chapter only; translations split only for chapters translated in full and reading the same as the whole; an English part without its translated part shown in English with the notice; the built files and the native index; Download all lessons listing every part; the 17 new chapters written with their translated contents; chapter 2 in full; the scope rule in science 12-14 and 6-8; the settled leaf and Ben spellings). Round 24 added 14 (the overlay lays the contents and full chapters over the English book with answers and ids unmoved; a chapter whose lessons are not all translated stays English and says so; a translation of another book ignored; a whole translated contents with full chapters counted; the checker refusing a changed number, a lost token, English text, a missing chapter and a plan that is not the lesson titles, and a full translation of an unwritten chapter; contents, chapter and lessons drafts merged in book order with the plan taken from the lesson titles; a key word gloss in brackets dropped; the repository files passing; every English key word one way per language or its meanings listed; the step key words of every subject covered; the file names; the class-book files left out of the background language save). Round 23 added 15 (the chalkboard from the 11th birthday and the stage look before, Sprout off by default from 11 and still allowed, the other looks open, the adult screens look and printing on white paper, chalk readable in every look; chapter, lesson and test ids, chapter status, the next lesson then the test then the next chapter, finding lessons and scoring a test, board lines laid out in columns; one book per subject and band passing the validator, chapters 1 to 3 written in every maths and science book, a lesson teaching before it asks, two boards per chapter and steps that exist, the validator refusing a broken chapter); round 22 adds 23 (the glossary has no problems of its own, a reason for every term and both scripts right; the forms the round 20 and 21 checklists asked for; a planted form caught and fixed; whole words only (यूके not inside ल्यूकेमिया, UK not inside UKG); a gloss in brackets and a named exception allowed; a scoped term only in its items; Gujarati endings joined, also after a Latin form; look-alikes left alone; the repository passing, every kind of file checked, the check in the validator; the language name हिंदी; the name Kofi, the stap hint and the cave spelling kept apart; no century written as a decade; a copy of the files fixed with CRLF, numbers, tokens and English game lines kept; a missing glossary reported; the search fold of each spelling difference, English unchanged, every avoided spelling folding to its house form, an activity found without the nuqta and with the plain o, and up to 40 real titles per language found that way). Round 21 added 16 (the 107 geography items in five country chunks, the 89 catalogue items first, the counts per country and the ge- prefix; the world map item in the core chunk, not a country chunk; the chunks small, never precached and saved with the practice items; the chunk found from the id with the subject's prefix, a history id never loading a geography chunk; the UAE coasts overlay with the safety rating unchanged; the 19 core ids equal to the build script's list, by subject; the household electricity overlay; every core item outside health and first aid with lesson text somewhere (242 per language); every number kept; the checker refusing English, a lost number, a missing item and an item of the wrong chunk; the review export of the new files; the lesson language states for geography and core items; the family's countries from home and heritage; the worker saving and counting only those countries' chunks, a new list during a save, and the page sending the list). Round 20 added 16 (the 77 new items' activity text in both languages passes the checks, 308 per language in all, only health and first aid without; their chunks small and never precached; the Hindi paper-bridge text on the item page with check answers and simulation correct flags unchanged; every number kept in the statistics, correlation, gears, heart-rate and rhythm items; the review export of all 308 items; the 116 country history items: the 99 catalogue items first, the counts per country, every non-LEARN IT history item translated somewhere, the chunks small and never precached and saved with the practice items, the country chunk found from the id, the Al Ain overlay, every number kept, the checker refusing English, a lost number, a missing item and an item of another country; the country-lessons review export of 1,932 texts and a checked correction; the lesson language states loading, later, translated and medical, and the notice keys in all three languages). Round 19 added 13 (the 81 new items' activity text in both languages passes the checks, 231 per language in all; their chunks small and never precached, arts, special interests, careers and independent learning still none; the Hindi technology text on the item page; check answers and simulation correct flags unchanged; the review export of all 231 items; all 389 books and 68 genres in both languages, notes exactly where the English has one; the books chunk small and never precached; every number kept; the checker refusing English, a lost number, a missing book, a note the English lacks and a wrong language; the book card overlay with the English fallback and the genre label; search finding a book by a Hindi word of its why and by a Gujarati genre; the books review export and a checked correction; the language save order ranks, the precache plan in save order, and the online listener resuming the save for the language in use only). Round 18 added 14 (the 99 new items' activity text in both languages passes the checks, 150 per language in all; their chunks small, loaded only for their area and never precached, health and first aid still none; the Hindi physical education text on the item page with ratings, answers and sources unchanged; the review export of all 150 items; all 55 careers and every family, subject and interest in both languages; the careers chunk small and never precached; the checker refusing English, a lost number, a missing career, a short list, an unknown word and a wrong language; the careers screen overlay keeping ids, emoji, bands and keys, with the English fallback; search finding a career by its Hindi title and a Gujarati subject; the careers review export and a checked correction; every activity with a Basic version carrying its materials in English, Hindi and Gujarati; search by a material showing What you need, a title match not; a Hindi material finding the composting activity; the search chunks small). Round 17 added 12 (all 305 steps' idea and how to teach in both languages pass the checks; one chunk per language and subject, small and never precached; every maths number kept in order; the ladder view's per-text English fallback; the checker refusing an English text, a lost number, a missing step and a step of another subject; the 34 life-skills and 17 projects items in full in both languages; their chunks small, loaded only for their area, never precached; the item page overlay keeps ratings, answers, correct flags and sources; every number kept; the review export knows the new files and gives the English of every text; an activity correction checked like the validator; search finds a book by title, author or theme and a career by title or subjects). Round 16 added 26 (New marks: the stamp and watermark rules, counts per child, marking a child seen, the device store per account, sign-out keeps and delete forgets; the 375 area items and 46 trees in both languages and the checker refusing a wrong id, English text, a lost token or a changed number; the chunk list matches the files, sizes, never precached; item and tree names loaded; the search other group; health keeps its review status; all 305 steps' fields in both languages, chunk sizes, maths numbers kept, the per-list fallback, the card picks the same entries as the English picture and falls back while a chunk is missing; the review export counts and English for each pointer, an import of a corrected field, an English text and a changed number refused). Round 15 added 41 |
| E2E (Playwright, Chromium) | **locally, the 6 round 48 tests and the round 14, 20, 46, 47, teach, classroom, class-mode, books, layout and accessibility tests passed**; the full run is the live one, under Live links. Earlier: **live on both editions (round 35, 2026-12-27): 261 passed and 4 skipped in the first run** (15.3 min, 2 workers, no retries), the no-leftovers check among them; one layout check (the bright look on the desktop child home) timed out waiting for the page under load and passed when run again on its own (2 passed); the fourth skip is the round 30 test of a written but untranslated history 6-8 chapter, a book now translated in full (by design, D-197). Round 34 ran live on both editions (2026-12-27): **258 passed and 3 skipped** (14.7 min, 2 workers, no retries, 0 failed), the no-leftovers check among them. Round 33 ran live on both editions (2026-12-26): **252 passed and 3 skipped** (10.8 min, 2 workers, no retries), the no-leftovers check among them; one projector layout check (the skills screen) timed out under load and passed when run again on its own (5 passed); the round 32 and 33 browser tests also passed locally (11 passed). Round 32 ran locally **246 passed and 3 skipped in the first run** (7.7 min, 2 workers, no retries), the no-leftovers check among them; 2 phone tests (the cloud sign-up test and the round 14 Hindi catalogue titles) failed in that run while the PC was short of memory and passed when run again on their own with the no-leftovers check (4 passed); the three skipped skip by design: the round 27 and round 28 tests of a chapter in English (geography 9-11 chapter 5, geography 3-5 chapter 6) and the round 29 test of an untranslated chapter of geography 3-5, a book now translated in full; the round 30 to 33 tests pick their chapter from the book files (D-197). Round 40 adds 4, none of them signs up (geography 15-17 chapter 16 and its test; history 9-11 chapter 16; a Hindi family reads maths 9-11 chapter 16; a Gujarati family takes the maths 12-14 chapter 16 test). Round 39 added 4, none of them signs up (maths 15-17 chapter 16 and its test; geography 9-11 chapter 15; a Hindi family reads science 9-11 chapter 15; a Gujarati family takes the maths 15-17 chapter 15 test). Round 38 added 4, none of them signs up (maths 15-17 chapter 15 and its test; history 9-11 chapter 14; a Hindi family reads science 9-11 chapter 14; a Gujarati family takes the maths 15-17 chapter 14 test). Round 37 added 5, none of them signs up (maths 6-8 chapter 14 from the maths book; science 15-17 chapter 14 and its test; history 12-14 chapter 13; a Hindi family reads science 9-11 chapter 13; a Gujarati family takes the maths 15-17 chapter 13 test). Round 36 added 5, none of them signs up (maths 6-8 chapter 13 from the maths book; science 15-17 chapter 13 and its test; history 9-11 chapter 13 from the history book; a Hindi family reads science 9-11 chapter 12; a Gujarati family takes the maths 15-17 chapter 12 test). Round 35 added 5, none of them signs up (light and shadows from the science book for 6 to 8; maths 15-17 chapter 12 and its test; the Industrial Revolution from the history book for 12 to 14; a Hindi family reads maths 6-8 chapter 11; a Gujarati family takes the geography 9-11 chapter 12 test). Round 34 added 5, none of them signs up (sound and hearing from the science book for 6 to 8; maths 12-14 chapter 11 and its test; the kingdoms of Africa from the history book for 9 to 11; a Hindi family reads geography 15-17 chapter 11; a Gujarati family takes the science 12-14 chapter 10 test). Round 33 added 5, none of them signs up (trigonometry from the maths book for 15 to 17; history 15-17 chapter 11 and its test, civil rights; oceans and coasts from the geography book for 9 to 11; a Hindi family reads maths 9-11 chapter 10; a Gujarati family takes the science 6-8 chapter 10 test). Round 32 added 5, none of them signs up (maths 6-8 chapter 10 from the book; history 12-14 chapter 10 and its test, the slave trade and its abolition; geography 9-11 chapter 10 from the book; a Hindi family reads science 9-11 chapter 9 in full; a Gujarati family takes the history 15-17 chapter 9 test). Round 31 added 5, none of them signs up (maths 15-17 chapter 9 from the book; history 15-17 chapter 9 and its test, the Cold War; history 3-5 chapter 9 from the book; a Hindi family reads science 9-11 chapter 8 in full; a Gujarati family takes the geography 15-17 chapter 8 test). Round 30 added 8, none of them signs up (maths 12-14 chapter 9 with its lessons and test; science 12-14 chapter 9 and its test; the history 15-17 chapter 8 test, the Holocaust and human rights; geography 3-5 chapter 8; a Hindi family sees a written but untranslated history 6-8 chapter with Hindi contents and its lessons marked In English; a Hindi family reads maths 6-8 chapter 7; a Gujarati family takes the history 12-14 chapter 7 test; a Gujarati family opens science 15-17 chapter 7). Round 29 added 7, none of them signs up (maths 9-11 chapter 9 from the contents to its test button and a lesson goal; science 9-11 chapter 9 and its test; the history 15-17 chapter 7 test, the Second World War; a Hindi family sees the first written but untranslated geography 3-5 chapter with Hindi contents and its lessons marked In English; a Hindi family reads maths 6-8 chapter 6; a Gujarati family takes the history 12-14 chapter 6 test; a Gujarati family opens geography 15-17 chapter 6). Round 28 added 6, none of them signs up (maths 6-8 chapter 9 from the contents to its test button and a lesson goal; the history 15-17 chapter 6 test opens; a Hindi family sees geography 3-5 chapter 6 with Hindi contents and its lessons marked In English; a Hindi family reads history 6-8 chapter 5; a Gujarati family takes the geography 12-14 chapter 5 test; a Gujarati family opens science 15-17 chapter 5). Round 27 added 6, none of them signs up (maths 3-5 chapter 9, new this round, from the contents to its test button and a lesson goal; the history 15-17 chapter 5 test opens; a Hindi family sees geography 9-11 chapter 5 with Hindi contents and its lessons marked In English; a Hindi family opens maths 3-5 chapter 4; a Gujarati family takes the maths 9-11 chapter 4 test; a Hindi family reads science 6-8 chapter 4), and the round 23 planned-chapter test now takes the first unwritten chapter from the book file (D-185). Round 26 added 6, none of them signs up (geography 15-17 chapter 4 from the contents to its last lesson, the test button and a lesson goal; science 12-14 chapter 8 to its test; a Hindi family reads geography 6-8 chapter 2; a Gujarati family takes the history 12-14 chapter 2 test; a Hindi family opens maths 9-11 chapter 3; a Gujarati family takes the maths 6-8 chapter 3 test). Round 25 added 7, none of them signs up (a book opens from its contents and a chapter loads only its own part; a part that cannot load lists the lessons from the contents and says so; Download all lessons saves every chapter part, chromium only; a Gujarati family reads science 3-5 chapter 2; a Hindi family opens science 9-11 chapter 2 and its test; a Hindi family reads history 6-8 chapter 2; science 6-8 chapter 7, new this round, from the contents to a lesson). Round 24 added 4, none of them signs up (a Hindi family reads the maths class book in Hindi: contents, chapter 1 and a lesson; a Gujarati family sees a planned science chapter with its plan in Gujarati; with the translation files replaced, a chapter still in English is marked In English and a book with no translation says so; an English family sees no language notice). Round 23 added 12, none of them signs up (a 12-year-old on the chalkboard with no Sprout; the adult screens on the chalkboard, Notebook picked in settings, the letter on white paper; the maths class book from contents to a chapter, a lesson walked slide by slide with the tutor guide, finishing it and the chapter test; a planned chapter and another band; the book and a lesson fitting the screen and passing axe on the chalkboard and the bright look on every screen size). Round 22 adds 2, none of them signs up (the explore search in Hindi finding Paper ball basketball scores by काग़ज़ typed without the nuqta and in Gujarati by બાસ્કેટબૉલ typed with the plain o, the result showing the lesson's own spelling; the Hindi greenhouse lesson showing हिमनद (ग्लेशियर)). Round 21 added 4, none of them signs up (a UAE geography lesson in Hindi and a Pakistan geography lesson in Gujarati with steps and adult note; household electricity in Gujarati with its safety lines and a reading clue story in Hindi; the live service worker saving the geography and core chunks with the history lessons, after the lessons and before the careers; a family in India with Pakistan as its heritage country: Family settings and the worker count only those two countries' lessons, chromium only). Round 20 added 6, none of them signs up (a Hindi special-interests and a Hindi careers activity; a Gujarati arts and a Gujarati independent-learning activity; a Hindi India history lesson and a Gujarati Pakistan history lesson with steps and adult note; the in-English notice on a geography item in Hindi and none in English; the offline notice when the country chunk cannot load; the live service worker saving the country chunks after the lessons and before the careers). Round 19 added 4, none of them signs up (a Hindi technology activity and a Hindi philosophy activity; a Gujarati civics and a Gujarati languages activity, the taught words kept in their own language; the books screen in Hindi with the why, the note, the genre and the published title and author, the Hindi search finding a book by a word of its why, and the parent reading list in Gujarati; the live service worker listing each language's files in the save order). Round 18 added 4, none of them signs up (a Hindi physical education activity with its safety notes, versions and adult note; a Gujarati money and a Gujarati nature activity; the careers screen in Hindi with the family heading and subject pills, and the Hindi search finding the vet; the search finding pond dipping by strainer with What you need, and the composting activity by its first material in Hindi). Round 17 added 4, none of them signs up (the Hindi adult ladder view with the idea and how to teach it, English again for an English family; a Gujarati life-skills activity with its steps, safety notes, a version and the adult note; a Hindi project with its steps and safety notes; the Explore search finding a book and a career, with See all careers). Round 16 added 4 and extended the tutor test |
| Accessibility (axe, WCAG 2 A/AA, serious and critical) | **0 violations** |
| Print | the class report (a class of 30, with the term dates), the ladder report, the progress letter (this week, last week, the month view) and the class letter each print to exactly 1 A4 page |
| Web bundle (`npm run check:bundle`) | entry **175.9 KB gzip** in all (budget 185 KB), both editions; precache **135 files, 609.1 KB gzip** (budget 800 KB), no translation chunk and no class book in it; the class books are split (D-174): English 20 contents (the largest 23.6 KB) and 280 chapter parts (the largest 37.0 KB), Hindi 20 contents (the largest 28.9 KB) and 280 parts (7,692 KB, the largest part 50.0 KB) and Gujarati 20 contents (the largest 29.6 KB, history 12-14, near its budget but with no chapter left to add) and 280 parts (7,455 KB, the largest part 49.5 KB), each loaded when opened (budgets 30 KB a contents file, 60 KB a part); 390 lazy chunks, the largest 41.9 KB (budget 60 KB); a family saves only its own and heritage countries' lessons |

E2E clean-up: every test that signs up deletes its account, and the run fails if any is left. The
no-leftovers check only counts, and only ever looks at example.org test addresses; no test or script
touches any other account. Rounds 18 to 48 add no sign-ups (the tutor test still signs up two accounts and deletes both).

## Content now

- **Class books (rounds 23 to 41):** 20 books, **280 chapters** in school order (maths 71, science 71,
  history 69, geography 69; docs/SYLLABUS.md). **All 280 are written and independently rechecked**: 1,226
  lessons, 6,025 teaching pages, 9,636 practice questions and 3,014 chapter-test questions.

  Written chapters per band:

  | Book | 3-5 | 6-8 | 9-11 | 12-14 | 15-17 |
  |---|---|---|---|---|---|
  | Maths | 9 of 9 | 14 of 14 | 16 of 16 | 16 of 16 | 16 of 16 |
  | Science | 9 of 9 | 14 of 14 | 16 of 16 | 16 of 16 | 16 of 16 |
  | History | 9 of 9 | 13 of 13 | 16 of 16 | 16 of 16 | 15 of 15 |
  | Geography | 8 of 8 | 13 of 13 | 16 of 16 | 16 of 16 | 16 of 16 |

  Every book is complete. Served split (D-174): the contents first, a chapter's lessons when it opens.
  - **In Hindi:** the introduction and contents of all 20 books and **all 280 chapters in full** (1,226 lessons
    with their tests).
  - **In Gujarati:** the same, **all 280 chapters in full** (1,226 lessons).

  No chapter shows English lessons any more in Hindi or Gujarati.
- **1447 items**, 1049 of them core. 23 simulations, 42 projects, 46 skill trees, 389 books, 729
  pictures (443 photos and diagrams plus 286 step and activity cards), 20 games, 55 careers,
  emergency numbers for 66 countries.
- **Core subjects, items per band** (LEARN IT lessons included):

| Subject | 3-5 | 6-8 | 9-11 | 12-14 | 15-17 | Ladder steps |
|---|---|---|---|---|---|---|
| Maths | 56 | 60 | 47 | 42 | 38 | 97 |
| Science | 26 | 28 | 32 | 34 | 32 | 49 |
| Reading | 27 | 26 | 23 | 22 | 22 | 45 |
| Writing | 19 | 31 | 24 | 22 | 23 | 42 |
| History | 31 | 42 | 47 | 48 | 46 | 36 |
| Geography | 32 | 39 | 46 | 48 | 42 | 36 |

- **Ladder steps per band** (3-5 / 6-8 / 9-11 / 12-14 / 15-17): maths 20 / 26 / 23 / 14 / 14, science
  9 / 11 / 10 / 10 / 9, reading 16 / 11 / 6 / 6 / 6, writing 10 / 14 / 6 / 6 / 6, history
  5 / 7 / 7 / 9 / 8, geography 5 / 7 / 8 / 9 / 7: **305 steps**. Every milestone of every band is
  served by a step of its band in all six subjects; **every step of every subject and band** has a
  LEARN IT lesson, a probe and at least two practice items of its own, and every ladder teaches in band
  order (tested).
- **Country-native history and geography items per band** (3-5 / 6-8 / 9-11 / 12-14 / 15-17):
  India 6 / 9 / 9 / 8 / 8, UAE 6 / 8 / 9 / 9 / 6, UK 8 / 8 / 10 / 10 / 10, US 8 / 9 / 11 / 12 / 12,
  Pakistan 8 / 10 / 10 / 10 / 10.
- **Translations:** Hindi and Gujarati titles for 186 items each, full lesson text for 34 top items
  each, **all 305 LEARN IT lessons of every band**, **all 305 ladder step titles**, and **every practice
  item of every ladder step**: 83 (3-5), 102 (6-8), 99 (9-11), 108 (12-14) and 95 (15-17) per
  language, lazy per subject and tier, and **titles and summaries for the other 199 core items** per
  language (history 99, geography 89, science 4, writing 3, maths 2, reading 2), lazy per subject.
  Since round 15 the **286 step and activity cards** are drawn in Hindi and Gujarati from these texts
  (246 step cards, 40 activity cards, all checked), and **search** covers them through a generated index
  per language (English, Hindi and Gujarati; seven parts each).
  Since round 16 also **titles and summaries of the 375 items outside the core subjects** (17 areas,
  lazy per area), **the names of the 46 skill trees and 326 nodes**, and **the key words, common
  mistakes and things to say of all 305 ladder steps** (4,206 texts per language, lazy per subject),
  on the drawn step card and in the adult ladder view.
  Since round 17 also **the idea and how to teach it of all 305 ladder steps** (610 texts per language,
  lazy per subject) in the adult ladder view, and **the activity text of the 34 life-skills and 17
  projects items** (about 1,280 texts per language, lazy per area) on the item page.
  Since round 18 also **the activity text of the 33 nature and animals, 31 physical education, 18
  environment and 17 financial literacy items** (1,903 texts per language, lazy per area; 150 items in
  all), and **the 55 careers** with their families, subjects and interests (337 texts per language) on
  the careers screen and in search.
  Since round 19 also **the activity text of the 21 technology and AI, 20 civics, 20 languages and 20
  philosophy items** (1,057 texts per language, lazy per area; 231 items in all), and **the 389 books**:
  why each is suggested, the 191 notes for adults and the 68 genre labels (648 texts per language) on
  the books screens and in search (titles and authors as published).
  Since round 20 also **the activity text of the 20 special interests, 19 arts, 19 careers area and 19
  independent learning items** (1,525 texts per language, lazy per area; **308 items in all: every
  item outside the core subjects except health and first aid**), and **the lesson text of 116 country
  history items** (1,932 texts per language, lazy per country), so **every history item has its lesson
  text**.
  Since round 21 also **the lesson text of 107 country geography items** (1,751 texts per language,
  lazy per country) and **of the 19 other core items** (449 texts per language, one chunk): **every core
  item now has its lesson text in Hindi and Gujarati (242 lesson-text items besides the ladder and top
  lessons)**. Still English under a translated title: only health and first aid (88 items, until the
  medical review); the item page says so (D-156).
  Since round 22 **one spelling per term**: the house glossary (`content/house-glossary.json`, 9 Hindi
  and 5 Gujarati named terms, 139 Hindi and 248 Gujarati word families) is checked by the validator in
  every Hindi and Gujarati file, and search folds the spellings a keyboard writes differently.
  Since round 24 **one word per key word**: the 2,529 English key words of the ladder steps and the class
  book are written one way in each language (or their meanings are listed: 73 Hindi, 74 Gujarati), and
  **the class book** (above).

## What to open in the review edition (after deploying)

1. **Things at home:** set the app to Hindi or Gujarati and open any LEARN IT lesson: What you need is in that language.
2. **Projector:** in the classroom, present the same lesson: the text and the safety line are in Hindi or Gujarati too.
3. **Try again:** turn the Wi-Fi off, open a subject or book you have not opened before: the page says that it could not load and offers Try again. Turn the Wi-Fi on: it
   loads by itself.
4. **Teach together:** start it in Gujarati, join from a device set to English and press the read-aloud button: a Gujarati voice reads, if the device has one.
5. **Books:** Aesop's Fables and the Panchatantra show no year.

## Not done or partly done (honest list)

- **The item page reads aloud with the voice of the child's first language,** also when the text on the page is in another one (the projector and Teach together are right).
- **Grapes and raisins** in the things for lessons of children of six and older carry no reminder to cut them, and the lesson sc-1214-cup-phone-waves and its list
  differ: the list says an adult helps with the skewer, the lesson that the adult makes the holes.
- **The projector on a phone:** a long lesson name in the list of lessons is cut at the edge (on a wide screen it fits).
- **The things you need at home** were checked phrase by phrase, not with every lesson read in full; no native speaker has read them.
- **A group edited on another device after it was deleted** comes back empty (last writer wins, as for a child).

- **The English class book is complete.** All 280 chapters have full lessons. In Hindi and Gujarati all 280
  chapters are in full too (since round 41). The lessons
  have no pictures (board notes in text, maps described in words). Nutrition, disease and immunity,
  medicines, puberty and reproduction are left out of the science chapters (the health module and its
  medical review). The research's advice to move some ladder steps a band earlier is in the class book
  but not in the ladders (open question 8). The books are served split since round 25 (D-174).
- **Translations need a native speaker:** UI strings, 186 titles, the 199 other titles and summaries,
  the 375 titles and summaries outside the core subjects, the 46 tree and 326 node names, 34 item
  lessons, all 305 LEARN IT lessons, the 305 step titles with their key words, mistakes and things to
  say, their ideas and how to teach them, the activity text of the 150 items of six areas, the 55
  careers, the activity text of 81 more items (technology and AI, civics, languages, philosophy) and the
  389 books (why, notes for adults, genres), the activity text of 77 more items (special interests,
  arts, careers, independent learning), the lesson text of 116 country history items, the lesson text of 107 country geography items and 19 other core items, the 487 practice items per language, and since round 24 the class book (the contents and all 280 Hindi and 280 Gujarati chapters in full) were drafted by helper agents with gender-neutral
  wording. The workflow is ready (`docs/TRANSLATION_REVIEW.md`, with a checklist of
  the terms the helpers were unsure of, round 13's included: big numbers in lakh, faces and edges,
  waterproof, bossy verb, finger space, the Gujarati tu and tame forms and so on, and round 14's names
  and terms, and round 16's to 22's at the end, round 22's being the house glossary of one spelling
  per term and how to change a house form, rounds 24 to 43's the class book, round 44's the older lessons, round 45's the activities, books and screens, and round 46's the privacy page and the choking lines, round 47's the notes for the adult, and round 48's the things you need at home); the person is not.
- **Tutor notes** are text only (three fields of up to 300 characters); a tutor can change or delete
  their own note only for 24 hours (then only the parent can delete it). New notes are marked and
  counted when the parent opens the app (no push or email), and the marks are per device: a parent on
  two devices clears them on each.
- **Translations still English in Hindi and Gujarati:** only health and first aid (88 items, with
  translated titles and summaries), until the medical review; the item page says why. The books' titles and authors stay as
  published (no verified Hindi or Gujarati edition titles).
- **Offline in Hindi or Gujarati** needs the background save of that language (about 1.7 MB) to have
  finished once while online; Family settings shows whether it has, with Save now. Since round 19 the
  save goes on by itself when the device is back online and saves the screens and titles first; since
  round 21 it skips the country lessons of countries the family does not have (a lesson of another
  country opened online still loads).
- **Pictures:** the 286 cards are original diagrams drawn from the lesson text with English words
  baked into the image; in Hindi and Gujarati the app draws them as text instead, from the lesson's
  translated sections, now with the step's key words, a common mistake and something to say; the
  place-value item reuses its step's card.
- **Search** finds activities by title and summary and, since round 18, by their Basic materials
  (What you need), and the child's books and careers; careers in Hindi and Gujarati too since round 18,
  books since round 19. Since round 22 a Hindi or Gujarati word typed without the nuqta or the
  chandrabindu, with the other e or o sign, a long or short i or u, or a half nasal still finds the
  lesson's spelling. It does not search the rest of the lesson text (that would add about 228 KB
  gzip to the English search alone).
- **Class ladder overview and class letter** count only children of the family's own groups on this
  device; the school calendar syncs, the class report's period choice does not (it is per visit).
- **Native apps** were bundle-checked in round 4, not run on a device. Passkeys still web-only.
- **Professional review** (medical, first aid, languages) is still open.

## Open questions for the owner

1. **Language review.** Who can review the Hindi and Gujarati text? `npm run i18n:export hi` (or gu) makes the files to send them; `docs/TRANSLATION_REVIEW.md` is the guide.
2. **Medical and first-aid review.** Still open. Every health lesson is labelled *Awaiting review by a medical professional*.
3. **Expert checks** flagged in round 1 (abdominal thrusts for 12-17, raise their legs, low blood
   sugar timings, seizure wording, puberty age ranges, water safety, the be-a-tree dog advice, food
   chilling, horse feeding, carbon factors, naming Take It Down).
4. **Ladder order.** Is the maths order right for the owner's children (for example place value
   before adding two-digit numbers)? `docs/LADDERS.md` lists every step.
5. **Review edition access.** It is public but unlisted and not indexed. Should it sit behind
   Cloudflare Access so only the owner can open it?
6. **Tutor notes.** Decided in round 16: new notes are marked New and counted in the app, on the
   device (D-137); round 17 kept that (D-145). Still open: should the marks follow the parent across
   devices (that needs a small server table), or should a parent also get an email?
7. **English wording for the reviewer** (D-140, D-144): strawberries cheaper in summer, greetings in
   Hindi in the India project, the slanted capitals chant, steam called water vapour, the spectrum
   poster's risk, the India project's 22 languages, can not for cannot, stones in a pot for drainage,
   and the other slips listed in TRANSLATION_REVIEW.md (round 18 adds three small ones: the rain gauge
   in mm with a ruler in cm, a toddler activity planned with an adult, collect signs; round 19 adds
   five: five foods and kitchen items in the culture project, a family vote with 3 or 4 options ranked
   1, 2, 3, the community project's substitutions for things its lists do not have, the sound and
   blending examples that only work in English, and a lantern emoji for lighting lamps; round 20 adds
   a few: algae called sea plants, ten values called a week and a half, turmeric juice, five thousand
   years from Harappa, slavery legal until 1865 in the US (several Northern states ended it earlier),
   historians disagree strongly in the Reconstruction hook, five questions with four prompts; round 21
   adds four: the Tropic of Cancer at 23.4 degrees in the UAE lessons and 23.5 in the Indian ones, a
   rule for the child in the Mississippi adult note, the left-hand L of the bazaar check, and the heart
   lesson's 20 star jumps in the hook and 30 seconds in the steps).
8. **Ladder order and the class book.** The class-book research found steps the strong boards teach a
   band earlier (maths: the 3, 4 and 8 tables, comparing unit fractions and perimeter at 6-8; negative
   numbers, ratio sharing, expressions, powers and the order of operations and volume of prisms at
   9-11; sequences at 12-14). The class book already teaches them there; should the ladders move too?

## Next session prompt

HOME TUTOR - BUILD ROUND 49 (one session; rounds 12 to 48 ran on the owner PC, this one runs on the PC too). Left over from round 48: (a) the item page reads aloud with the voice of the child primaryLanguage, so a Hindi or Gujarati text can be read by the wrong voice; (b) grapes and raisins in the home things of lessons for 6 and older carry no reminder to cut them, and in sc-1214-cup-phone-waves the list says an adult helps with the skewer while the lesson has the adult make the holes; (c) a group edited on another device after it was deleted comes back empty (D-270); (0) on a phone the projector screen cuts a long lesson name in its list of lessons: let it wrap; (d) docs/STATUS.md is over 2,600 lines, most of it history; (e) a splash in the eye: the notes of sf-l-equations and sf-l-reactions say rinse, not when to get help (the medical review decides); (f) the reviewer items of the Round 24 to 48 sections of docs/TRANSLATION_REVIEW.md wait for a person; (g) the English line of science 9-11 chapter 12 lesson 4 about a bulb marked about the battery's voltage, or more, is kept (D-232) unless the owner says to drop or more; (h) the class book is complete in English, Hindi and Gujarati: all 280 chapters of the 20 books in full in each (D-248, D-251), the lessons have no pictures (board notes in text), the books are served split (D-174: contents first, a chapter part when it opens; none precached); (i) the class book is not yet offered in the projector presentation mode or in Teach together (the class book opens on one screen only; a later round may add it, the owner decides); (j) the class-book research suggests moving some ladder steps a band earlier (open question 8), the class book already teaches them there and the ladders stay as they are until the owner says otherwise; (k) the native-speaker review of the Hindi and Gujarati text (it needs a person), the English wording slips that wait for the owner's word (open question 7), the per-device New marks on tutor notes (open question 6) and health and first aid in English until the medical review (open question 2); nutrition, disease and immunity, medicines and anything on puberty or reproduction stay out of the class book (the health module; a recheck must look for them, and a history chapter on a disease is taught as history only, D-182, D-187). Never ask questions, decide yourself and record each decision with its reason in docs/DECISIONS.md, and push your branch after every finished step (a save point at least every 15-20 minutes). Read docs/STATUS.md, docs/PLAN.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/LADDERS.md, docs/CURRICULUM.md, docs/SYLLABUS.md and docs/TRANSLATION_REVIEW.md first, then the brief docs/brief/MASTER_PROMPT_V2.md where needed. Work on a new claude/ branch from main. Up to 5 parallel helper agents are fine for research and content; you integrate and verify their work, and have an independent helper recheck every chapter, every maths answer, every translated number and date and every safety line you touch (a century such as the 1800s is a सदी / સદી, never a decade; millions without a digit are दसियों लाख / કેટલાય મિલિયન, never लाखों / લાખો, D-178, tested across the class book since round 28, while hundreds of thousands may be लाखों / લાખો; Gujarati addresses the child in the તમે forms; a Gujarati electric lamp is લૅમ્પ, never દીવો; integers are पूर्णांक / પૂર્ણાંક where negatives are meant; a season is ऋतु / ઋતુ, never the word for weather, across the whole Hindi app since round 30 (D-203); autumn पतझड़ / પાનખર; seaweed समुद्री शैवाल, never समुद्री घास, D-195; a Gujarati coral reef is પરવાળાનો ખડક, never bare ખડક; no question may give its answer away by grammar, a verb or adjective that agrees with only one option or a plural that only one option has, D-200, D-202, nor by a key word that shows its own meaning: then ask with the English word and gloss the English once on the page, D-206; a decade is N के दशक / Nના દાયકા and only a decade ending in 00 is N वाले दशक / Nવાળા દાયકા, so that it never reads as a century, D-207, D-212, tested; the adult in a Hindi safety line or tip is कोई बड़ा / किसी बड़े, singular, your grown-up is तुम्हारे बड़े / अपने बड़े with a plural verb, and the books for ages 6 to 17 say तुम in safety lines, D-211, D-254, tested; Hindi hot is गर्म, never गरम, in the whole app, a megacity मेगासिटी / મેગાસિટી, Tomás तोमास / તોમાસ, Gujarati Sara સારાહ and Ana અના, Hindi Ana एना, a goat kid छौना, D-255, tested; a Hindi leaf is पत्ती, never पत्ता / पत्ते; Hindi alkali क्षार and base क्षारक as NCERT, never घुलनशील क्षार, D-222, and Gujarati weak in chemistry નિર્બળ as GSEB, everyday weak નબળો, D-223, both tested; Ling is लीना / લીના, D-228, tested, and Hindi Lena stays लीना too, because लेना is the verb to take, while Ling and Lena never meet in one lesson, D-238, tested; Gujarati settlement words પુલ-સ્થળ, સૂકું સ્થળ, નેસડો and a solid face સપાટી, Hindi percussion ताल वाले, D-229, tested; Gujarati renewable પુનઃપ્રાપ્ય, never નવીનીકરણીય, D-234, tested; a switch in Hindi खुला / बंद with ऑन / ऑफ़ and in Gujarati બંધ (જોડાયેલી), બંધ કરો (જોડો), અટકે, because everyday बंद करो / બંધ કરો means switch off, D-232, and an appliance switched off is ऑफ़ in Hindi; the Berbers are अमाज़ीग़ (बर्बर) / અમાઝીગ (બર્બર) at the first mention in a lesson, because बर्बर alone reads barbarian; Hindi ampere एम्पियर; the Hindi cost key word लागत, with ख़र्च only for money spent; Gujarati current વિદ્યુતપ્રવાહ, never bare પ્રવાહ; Gujarati acrylic ઍક્રિલિક; Gujarati real વાસ્તવિક or ખરેખરનું, never સાચું, which reads correct, in every book, D-252, tested; Gujarati about is one word per book (આશરે, or લગભગ in history 9-11, maths 9-11 and science 3-5), and Hindi units after a digit one form per book and unit, D-252, tested; an errors-only recheck reports only real errors and a fix it brings is rechecked by the next pass, which reads in full the chapters that changed, D-253, D-256; a translated lesson lives in one file, D-257, and a missing text is a build error, D-258; the gloss of an answer option never says whether it is right, an option keeps the native script (an English term by sound with the English in brackets), and an English sentence a lesson works on keeps its meaning beside it, D-260, tested; Not quite in a game is never लगभग / લગભગ, which reads approximately, a Hindi nickname is निकनेम, never उपनाम, and a closed switch is बंद (ऑन) / બંધ (જોડાયેલી), D-261, D-262, tested; the numbers of a line stay in the English order, tested by the validator; the frustum in Gujarati always in full, શંકુનો આડછેદ; m/s² is मी/से² / મી/સે²; Gujarati axis is અક્ષ for a graph or a lens, ધરી for the Earth and ધરી રાષ્ટ્રો for the Axis powers (house glossary); a Hindi table column is कॉलम and a Hindi liquid तरल; a Gujarati table column is સ્તંભ (house glossary), and કૉલમ only in a chapter where સ્તંભ is also a pillar or a sea stack, D-242, D-244; Gujarati billion is અબજ; tens of thousands दसियों हज़ार / કેટલાય દસ હજાર, D-255; Hindi permission अनुमति in a chapter that already uses it, D-249; Gujarati map key સૂચિ and north arrow ઉત્તર દિશાનું તીર, as the geography books write them, D-249; Gujarati categories પ્રકારો and map or histogram classes વર્ગો, D-249; a Gujarati galaxy is the key word તારાવિશ્વ and the Milky Way આકાશગંગા, D-246; a quoted barbarian is असभ्य / અસભ્ય (barbarian), never bare बर्बर / બર્બર, D-238, D-244; a merge builds each chapter from its translated parts, so a fix goes into the parts; science 15-17 in Hindi writes उलटा, D-238; every Sun safety line whole in every language (never look at the Sun, not even through dark glasses, sunglasses, binoculars, a telescope, a camera or a phone, and never through a lens or in a mirror), D-236, D-237, tested; a formula option carries a label only when every option of its set carries the same one, D-200; before a helper finishes it searches its parts for the forms the app tests refuse, D-210). Helpers can hit the account's usage limit at any time: have each one save every finished file at once, merge only files that were rechecked, and commit after each merge; never let a helper delete files outside its own work folder; before the push of every merge run npm run -s content and the whole npx vitest run and commit only if both pass (D-180, D-191; on a busy PC give vitest --testTimeout=240000 --maxWorkers=3, timeouts only, never change a test to pass); after translating chapters, search the e2e and unit tests for chapter ids that assume a chapter is still untranslated (a chapter shown in English) and run them before the push (D-185, D-197, D-247). How the chapters are written and checked is in D-168, D-169, D-175, D-177, D-181, D-182, D-186, D-187, D-192, D-193, D-198, D-199, D-204, D-205, D-208, D-209, D-213, D-214, D-218, D-219, D-225, D-226, D-231, D-232, D-235, D-236, D-239, D-243 and D-248, how they are translated in D-170 to D-173, D-178, D-183, D-184, D-188, D-189, D-194, D-195, D-200, D-203, D-206, D-207, D-210, D-211, D-212, D-215, D-216, D-220, D-221, D-222, D-223, D-227, D-228, D-229, D-230, D-233, D-234, D-237, D-238, D-240, D-242, D-244, D-246, D-249, D-250, D-251, D-252, D-253, D-254, D-255, D-256, D-257, D-258, D-259, D-260, D-261, D-262, D-263, D-264, D-265, D-266, D-267, D-268, D-269, D-270, D-271, D-272, D-273, D-274, D-275, D-276 and D-277 (scripts/course-i18n.ts lessons-skeleton, check-draft, which also runs the house glossary since D-179, and merge; the key-word list of scripts/key-words.ts; the house glossary; new English chapters need their contents translated before the build passes; an English slip a translator or recheck finds is fixed in the English first and the skeleton made again, D-196, D-202; when a recheck changes a word that the chapter's translated contents or an earlier merged chapter also use, change those lines too and test the one spelling), how the books are served in D-174; the notes are in docs/research/course-checks/; the validator (scripts/validate-course.ts and the class-book checker) must pass. Both editions are deployed from the owner's PC with bash scripts/deploy.sh and bash scripts/deploy.sh unlocked; do not deploy inside the build round, keep everything deployable from the PC, keep D1 migrations additive (0001 to 0005 exist) and add a new Durable Object migration tag for any class change. Every new write of a row keyed by an account id must stay conditional on the account existing in the same statement (D-114). Sign-up is rate-limited to 10 per hour per IP, so keep the number of e2e sign-ups per run where it is or lower. The review edition database holds the owner's own real account (with a passkey and progress records): no test, script or clean-up may touch accounts that are not example.org test accounts, and the no-leftovers route must only count or delete example.org test accounts. Unit tests must keep passing on Windows too (forward slashes, CRLF ignored). Goals in order: (1) Read aloud on the item page in the language of the text on the page (lessonTextLang, as the projector does since D-275), and look for the same mistake on every other screen that reads aloud; test it. (2) Add the cutting reminder (grapes lengthways into quarters) and the choking rule wherever grapes, raisins, nuts, popcorn or hard sweets are a home thing of a lesson a younger child may share, in three languages, make the skewer line of sc-1214-cup-phone-waves the same in the list and the lesson, and have an independent helper recheck every line. (3) Keep a deleted group deleted when another device edits it later, without losing anything of a group that was not deleted; additive only, and an older app version must still work. (4) Move the history of rounds 1 to 44 from docs/STATUS.md to docs/STATUS_HISTORY.md word for word, so that STATUS.md holds the present state, and check that no test, script or doc link breaks. (5) Read the home things of 100 lessons picked at random, in both languages, beside the whole lesson text, and correct what does not match; report the error rate honestly. (6) Keep a book quick to open: each contents file at most 30 KB gzip and each chapter part at most 60 KB (check:bundle), the books out of the precache, Download all lessons still saving every part; keep the web entry at 185 KB gzip or less and the precache at 800 KB gzip or less. Keep the rule that every e2e test that signs up deletes its account (the no-leftovers check must pass and must only ever count or delete example.org test accounts), keep all tests green, add tests for new work, keep CI passing, update docs/STATUS.md with test numbers, content counts per subject and band, the class-book counts in English, Hindi and Gujarati, what the owner should open in the review edition and a new Next session prompt with no double quotes in it (put anything left over at the top of it), then fast-forward main to your branch and push both. When you have finished and pushed main, stop; the owner's PC deploys and runs the live e2e. Never commit secrets, account IDs, database ids, personal data or the owner name or email; the repo is public. Do not add a licence. Do not call any paid AI API; the AI tutor stays off and hidden.
