# Architecture

## Overview

```
 Phone / tablet / desktop / projector browser (PWA)        Android / iOS (later, same code)
 ┌──────────────────────────────────────────────┐          ┌───────────────────────────┐
 │ Expo Router screens (src/app)                │          │ same screens, content     │
 │ UI kit + Sprout mascot (src/ui)              │          │ bundled in the app        │
 │ Device store + sync queue (src/data)         │          └─────────────┬─────────────┘
 │ Core engine, pure TS (src/core)  ◄──────────────── shared ────────────┤
 │ Service worker: app shell + content cache    │                        │
 └───────────────┬──────────────────────────────┘                        │
                 │ same origin                                           │ HTTPS + bearer token
 ┌───────────────▼───────────────────────────────────────────────────────▼─────┐
 │ Cloudflare Worker "home-tutor" (api/src/index.ts)                           │
 │  /api/*  auth, passkeys, sync, tutors, Progress Keys, export, delete, AI stub│
 │  else    static assets (dist/) from the edge, SPA fallback                  │
 │  D1: accounts, sessions, records, progress_keys, snapshots, rate_limits,    │
 │      tutor_links (0002), passkeys + webauthn_challenges (0003),             │
 │      tutor_notes (0004, edited_at 0005)                                     │
 └─────────────────────────────────────────────────────────────────────────────┘
```

- **One codebase.** Expo SDK 58 + React Native Web + Expo Router. Routes live in `src/app`.
  Non-route code lives in `src/core` (pure logic, shared with the Worker and the tests), `src/data`
  (device store, API client, sync), `src/content` (content loaders), `src/ui` (design system) and
  `src/i18n`.
- **One Worker.** It serves the PWA and the API, so the API is same-origin and there is only one
  deploy. See DECISIONS D-004.
- **Offline-first.** The whole family state lives on the device (AsyncStorage, which is
  localStorage on the web). Changes are queued as "dirty" record keys and sent when the family is
  signed in and online.

## Data model (the brief's "Learning OS")

`Child → Development Profile → Core Curriculum → Skills → Interests → Projects → Competencies →
Assessments → Languages → Health → Physical Development → Portfolio`

| Brief concept | Where it lives |
|---|---|
| **Child** | `Child` in `src/core/model.ts`: a first name or nickname, an avatar, birth year and month only |
| **Development profile** | The `Child` fields for country, languages, education level, learning environment, equipment, outdoor space, supervision, learner types, strengths, growing areas, learning styles and physical notes |
| **Core curriculum** | Content `AreaPack`s (17 areas) in `content/areas/*.json`; the parent can switch areas off with `Child.areasOff`; `Family.settings.intensity` and `weeklyHours` set the pace |
| **Skills** | `SkillTree` with ordered nodes; items advance nodes through `ContentItem.skills` |
| **Interests** | `Child.interests` (tags), matched to item interest tags and `Pathway`s |
| **Projects** | `ContentItem.kind = project / world-project`, each with Basic/Better/Advanced versions |
| **Competencies** | `Competency` catalogue (Life Competency Passport) with targets, e.g. "cook 10 meals". Stages are Knows → Understands → Can demonstrate → Can apply → Can teach |
| **Assessments** | `check` questions and `simulation` decision trees, stored as `check` / `simulation` events with a score |
| **Languages** | `Child.languagesSpoken`, `studyLanguages`; `VocabPack` per study language; `ContentItem.languageHooks` weave the vocabulary into lessons |
| **Health** | `Child.health.modules` (all off by default) and `Child.health.guidance` (parent / tutor / private); gated `healthModule` items |
| **Physical development** | The `physical-education` area, its skill trees (swimming, skating, martial arts, fitness, cycling) and `Child.physicalNotes` |
| **Portfolio** | `ProgressEvent` log, built into a `PassportSnapshot` (`src/core/engine/passport.ts`) |

### Progress is an event log

`ProgressEvent` records are append-only: completed, check, simulation, stage, evidence, question,
book, minutes and attendance. Everything else is derived from them by `deriveProgress()`: levels per
subject, competency stages, evidence counts, skill-tree nodes and achievements. Because events
never change, sync never has a conflict on progress. Two devices can both work offline and simply
take the union of their events.

### Records and sync

Every synced thing is a `SyncRecord { kind, id, updatedAt, deleted?, data }` (`src/core/sync/merge.ts`).

- **Mutable records** (`family`, `child`, `group`, `assignment`, `attendance`) merge (a deleted group or child always stays deleted, D-279, D-283) last-writer-wins on
  `updatedAt`. If two writes have the same time, the deletion wins, and otherwise a stable
  comparison of the content decides, so every device ends up the same.
- **Events** are immutable: the first write wins.
- **Server:** the client sends dirty records and its cursor. The server keeps the winners, gives
  each one a per-account sequence number, and returns every record after the cursor.
- **Deleting a child** cascades to their events, passport snapshot and Progress Keys.

### Progress Key

The parent's device generates a random 12-character code without look-alike letters. The server
stores only `SHA-256(code)` with the child id, an expiry and a revoked flag. After each sync the
device uploads a `PassportSnapshot` (first name, age, capabilities, levels, skill trees, projects,
books and languages) for every child that has an active key. `GET /api/passport/:code` returns the
snapshot while the key is valid, and is rate limited per IP. The printable passport (`/print/:id`)
uses the same view and works offline without an account.

### Attendance records (round 2)

One `attendance` record per group per day: id `groupId:day`, data `{ groupId, day, childIds }`,
last-writer-wins. The class report (`src/core/engine/class-report.ts`) is built from attendance and
the event log on the device.

### Tutor accounts (round 2)

```
 parent account ──invite code (hash only, 7 days, one use)──► tutor_links row ◄── tutor account
        │                                                          │ child_ids (shared)
        └── records (family, children, events, ...)                │
                      ▲  read: shared live children + their events  │
                      └──  write: new events (by = tutor) and 6 learning fields of shared children
```

- Parent routes: `POST/GET /api/tutors`, `PUT/DELETE /api/tutors/:id` (only the parent's own links).
- Tutor routes: `POST /api/tutor/accept`, `GET /api/tutor/links`, `POST /api/tutor/links/:id/sync`.
- Session notes (round 14, D-129, `api/src/tutor-notes.ts`): `POST/GET /api/tutor/links/:id/notes`
  (the tutor writes and reads the link's notes for children still shared), `GET /api/tutor-notes` and
  `DELETE /api/tutor-notes/:id` (the parent). Rows in `tutor_notes` are keyed by the parent account and
  the link, never by the tutor's account id; one `INSERT ... SELECT ... WHERE` checks both accounts,
  the link, the child's sharing and the child record (D-114). The parent's copy is cached per account
  in `src/data/tutor-notes.ts`; the tutor's unsent notes wait in the tutored family (`pendingNotes`).
- Round 15 (D-136): `PUT/DELETE /api/tutor/links/:id/notes/:noteId` let the tutor change (texts and
  steps) or delete their own note until 24 hours after the server stored it; one `UPDATE` or `DELETE`
  checks the link, the 24 hours, both accounts and the child's sharing. Changes wait on the tutor's
  device in `noteOps` and are sent in order after `pendingNotes`; `edited_at` (migration 0005) marks a
  changed note for the parent.
- The server never returns the family record (it holds the PIN hash) to a tutor, rejects deletes and
  any other record kind, and overlays only `levelOverrides`, `interests`, `goals`, `strengths`,
  `growingAreas` and `learningStyles` onto the parent's child record. A removed link answers 403 and
  the tutor's device forgets that family. Tutored families live in their own device store
  (`src/data/tutoring.ts`).

### Passkeys (round 2)

Optional extra sign-in on the web with `@simplewebauthn/server` in the Worker and
`@simplewebauthn/browser` (lazy) in the app. Discoverable credentials, attestation `none`, relying
party = request host, the page origin must match it, single-use 5-minute challenges, public keys
only. Password and recovery key keep working.

### Editions (round 3)

`EXPO_PUBLIC_EDITION=unlocked` builds the review edition into `dist-unlocked/`; `scripts/deploy.sh
unlocked` deploys it as Worker `home-tutor-unlocked` with D1 `home-tutor-unlocked` and
`EDITION=unlocked`. `src/core/edition.ts` is the only place that reads the flag. In the review
edition `visibilityFor()` opens everything (Amber/Red keep their adult flags), there is no PIN, a
banner shows on every screen, and `/review` has Browse everything and View as (`src/core/engine/review.ts`).
View-as learners (`viewas-*`) and the `strict` option keep the normal gates. `index.html` is
`noindex`, `robots.txt` disallows all.

### Live classroom (round 3)

```
 projector (teacher) --POST /api/class/rooms--> Worker --> Durable Object ClassroomRoom (one per code)
 student phones ------/api/class/rooms/:code--> Worker -->   poll, ballots (1 per device id), questions
                     every 2 s (HTTPS)                        deleted after 12 hours
```

Room rules are pure functions (`src/core/classroom-room.ts`) used by the Durable Object
(`api/src/classroom.ts`), the local test server and unit tests (`api/test/do-memory.ts`). The host key
is stored only as a hash; students have a random device id and no name.

### Teach together and WebSocket push (round 4)

```
 adult (signed in) --POST /api/class/rooms {kind:'lesson'}--> Worker --> ClassroomRoom (kind lesson)
 adult  --POST lesson/view|pair|hint|praise (x-host-key)-------------->   child view, devices, answers
 child  --POST lesson/join|answer|signal (device id)------------------>
 both   <==== WebSocket /rooms/:code/ws (hibernation, one view per socket tag) ====
        (fallback: GET every 2 s, socket retried after 20 s)
```

The adult's device keeps the whole item (steps, adult notes, safety notes, answer key) and publishes
only a sanitised *child view* (`src/core/lesson-plan.ts` builds it; `src/core/lesson-room.ts`
`sanitizeView` strips anything else again on the server). Sockets are push-only; every saved change
sends each socket its own view (`viewForTag`): the host sees all devices and answers, a device sees
only its own pairing, the view, the hint and its praise. The host key travels in the WebSocket
subprotocols (`ht, hk.<key>`). Progress is written on the adult's device as normal events for each
paired child and synced as usual. The local server (`scripts/serve-dist.ts`) bridges `ws` sockets into
the in-memory room. The live classroom uses the same push.

### Curriculum, looks and countries (round 4)

- `content/curriculum/spine.json` (milestones) and `content/curriculum/<subject>.json` (items) are
  merged into the core-academics pack by `scripts/content-source.ts`; the web build writes one lazy
  file per subject (`core-academics--<subject>.json`, `ItemMeta.part`). `scripts/validate-curriculum.ts`
  enforces milestones, nodes, hooks, home objects, checks and coverage.
- Looks (`src/ui/looks.ts`): palettes and look flags; `src/ui/theme.ts` holds one live `colors`
  object that `applyLook()` switches in the root layout before screens render (the screen tree is
  keyed by look id). The stage reached is stored on the child (`lookReached`) and only rises.
- Countries (`src/core/places.ts`): currency tokens, regions, home and heritage country. Gating hides
  other countries' native items; the engine prefers native, then heritage, items per milestone.
- Item translations: `content/i18n/<lang>.json` (title and summary), a lazy chunk per language
  (`src/i18n/items.ts`).

### Ladders: foundations first (round 5)

- `content/curriculum/ladders/<subject>[-n].json`: ordered steps per core subject from the very first
  idea (needs, words, mistakes, how to teach, what to say, starting-check probe, milestone and node,
  lessons, practice). `content/curriculum/foundations/<subject>[-n].json`: LEARN IT lessons with a
  young (3-8) and an older (9-17 and adults) framing, expanded by `scripts/content-source.ts` into
  ordinary core items (`item.learn`), shipped as `core-academics--<subject>-foundations` parts.
  `scripts/validate-ladders.ts` checks them; `docs/LADDERS.md` is generated (`npm run ladders:doc`).
- The catalogue carries a light ladder index (`Catalog.ladders`); the full ladders are the lazy
  `ladders.json` (`useLadders`, localised for the learner's currency).
- Engine: `src/core/engine/ladder.ts` (status: secure, assumed, placed, next, one step back after two
  failed mastery checks), `placement.ts` (the adaptive starting check), and the ladder terms in
  `recommend.ts`. Placement and Start from the beginning are `step` progress events
  (`start:<subject>:<stepId>`), so they sync with no server change.
- Screens: child ladder (`/learn/<child>/ladder/<subject>`), starting check
  (`/learn/<child>/start/<subject>`), adult ladder with teaching notes (`/parent/ladder`), LEARN IT
  in the item player (`src/ui/LearnIt.tsx`), ladder steps in Browse everything.
- Spaced review (`review-plan.ts`): passed ladder steps on growing gaps and skill-tree nodes not
  practised for 45 days bring a refresher back (at most one review a day in Today).
- Lesson translations: `content/i18n/<lang>-lessons.json` mirrors the English shape of the steps
  and checks and is laid over the item (`src/i18n/lessons.ts`), one lazy chunk per language.

### Class mode and step timer (round 5)

A lesson room has `mode` family (D-067) or class (`POST /lesson/mode`, adult only). In class mode up
to 30 devices join with the code and are paired at once as anonymous numbers; nothing is written to
any child's record. The host view adds `chart` (devices per option for the current question). The
step timer is part of the published view (`timer.endsAt`) only while the adult shows it.

### Photos and books (round 3)

- `content/photos.json`: every photo's credit (source page, author, licence and URL, changes),
  alt text and the content ids it illustrates. Files are WebP in `public/photos/` (at most 800 px,
  60 KB; thumbnails 16 KB), served by the Worker itself (never hotlinked), `loading="lazy"`, cached
  by the service worker after the first view. The credits file is a lazy content file, so photos add
  nothing to the entry bundle. Health lessons never get photos. The validator fails on a missing
  credit, a disallowed licence, a missing or oversized file or an unknown link.
- `content/books.json`: real books only, each with an Open Library work key, band, type, genre,
  interests, areas, a why-read-it line, content notes and optional free legal reading links.
  `src/core/engine/books.ts` suggests books (band and the band below, interests, goals, languages
  spoken, parent approval, fiction/non-fiction balance); parents hide or approve books
  (`Family.settings.bookPrefs`); a book read is a `book` event with `bookId`, so it reaches the passport.

## The engines (src/core/engine)

- **gating.ts** decides what a child may see:
  - health modules show only when switched on and only within their own age bands;
  - switched-off areas are hidden;
  - other items are limited to the child's age band and one band either side;
  - the worldview setting is respected;
  - Amber and Red items are flagged as needing an adult or a professional.
- **recommend.ts** is the what-next engine. It scores each visible item for:
  - age band;
  - closeness to the child's level in that subject;
  - whether it is already done, and whether a failed check should be retried;
  - recent struggle in the subject;
  - interest and goal matches;
  - balance across areas;
  - being the next node in a skill tree the child has started;
  - language hooks, culture (world projects) and health modules;
  - supervision and outdoor space;
  - physical activity every day.

  Each score comes with readable reasons. `todayPlan()` picks a balanced, time-boxed plan, at most
  one item per area and always with some movement; the plan is then frozen for the day.
  `currentMission()` picks a project.
- **progress.ts** builds the event log into levels, stages, evidence and skill nodes.
- **insights.ts** gives tutor and parent suggestions: rapid progress, connecting an interest to a
  lesson, competency gaps and safety warnings. It also scores group compatibility (health lessons
  are never shared) and works out achievements for effort, curiosity, persistence, mastery,
  cooperation and real-world skills. There are no streaks.
- **passport.ts** builds the Learning Passport snapshot.
- **spaced.ts** (round 3): spaced review of mastered items (3, 7, 21, 60, 120 days), one a day in the plan.
- **equipment.ts** (round 3): the family equipment inventory; items needing gear the family has move up, missing gear moves them down.
- **books.ts**, **review.ts**, **tutor-activity.ts** (round 3): reading suggestions, the review edition, a parent's view of each tutor's sessions and notes.

## Content

- `content/areas/<area>.json` holds one `AreaPack` per area, with its items, skill trees,
  competencies and pathways. The schema is in `src/core/content-types.ts`.
- `scripts/validate-content.ts` fails the build on:
  - missing safety ratings, project versions, substitutions or age bands;
  - missing sources on health, first-aid and Amber/Red items;
  - a missing medical-review label on health items;
  - a missing certification note on practical first aid;
  - broken references, duplicate ids, and any area without items for every age band.
- `scripts/build-content.ts` writes `public/content/` for the web and `src/content-generated/` for
  native builds:
  - a 238 KB catalogue: the light index the engine needs;
  - the full area packs, fetched on demand;
  - emergency numbers, careers and vocabulary packs.

## PWA and performance

- **Web export.** `expo export -p web` produces a single-page app with route-level code splitting,
  so each screen is a small lazy chunk.
- **Offline support.** `scripts/postbuild-pwa.ts` adds:
  - a manifest and icons;
  - a service worker that precaches the app shell and catalogue, serves content packs
    stale-while-revalidate, caches hashed bundles cache-first and never caches `/api`; since round 13
    the Hindi and Gujarati translation chunks are left out of the precache (see Round 13 below);
  - print styles.
- **Small downloads.** The dyslexia-friendly font downloads only when a family switches it on.
  Non-English UI languages are lazy chunks.
- **Web router shim (round 2).** On the web, Metro maps `expo-router` imports from `src/` to
  `src/nav/expo-router.web.tsx` (see `metro.config.js`), and the web entry is `index.web.js`. The shim
  supports what the app uses (push, replace, back, canGoBack, useLocalSearchParams, Stack, Slot,
  Link) on top of the History API, with an explicit lazy route table (`src/nav/routes.web.ts`, kept
  in step with `src/app` by a unit test). Android and iOS use the real Expo Router (`index.js`). The
  entry is about 158 KB gzip; CI fails above 200 KB (`npm run check:bundle`).
- **Granular chunking (round 5).** `app.json` sets `experiments.chunking.mode` to `granular`, so code
  shared by several lazy screens goes into shared lazy chunks instead of the eagerly loaded common
  chunk; Sprout's drawing (react-native-svg) loads lazily behind a same-size placeholder.

## Security and privacy

- **Passwords:** PBKDF2-SHA256 with 100,000 iterations (the Workers maximum) and a 16-byte random
  salt; comparisons are constant-time.
- **Email:** stored only as `SHA-256("home-tutor:email:" + normalised email)`. No email is ever
  sent.
- **Sessions:** random 256-bit tokens, stored hashed, lasting 90 days.
- **Recovery key:** one random 20-character key, stored hashed and rotated on each use; using it
  signs out every session.
- **Rate limits** (fixed windows in D1; round 2 adds tutor-invite accepts, 10 per account and 30 per IP
  per hour, and passkey sign-in options, 30 per IP per hour):
  - signup: 10 per IP per hour;
  - login: 5 per account per 15 minutes and 30 per IP per hour;
  - recovery: 5 per account and 20 per IP per hour;
  - passport reads: 60 per IP per hour.
- **Privacy notice** (round 46, D-264): `src/app/privacy.tsx`; `tests/round46.test.ts` lists every table, column, record
  kind, field and device key with its line in the notice, and fails when a new one has none.
- **Deleted records** (D-265): `src/core/sync/tombstone.ts` blanks them on the device and in the Worker. Rate-limit rows
  older than a day go with the next counted request, expired sessions with the next sign-in.
- **Deleted groups** (round 47, D-270): a group's marker takes its assignments, attendance and class notes with it, in the Worker (`blankGroupStmt`, same
  transaction; later additions are refused) and on every device (`withoutDeletedGroups` in `src/data/store.ts`). A day in `attendanceAt` without a list is
  the marker of a deleted day. Markers from before round 46 are blanked when their own account syncs (`blankOldMarkers`, D-271).
- **Adult notes and Teach together** (D-269): `adultNote` sits beside `learn` in the translated lesson files; `src/app/teach.tsx` takes the translated lesson
  in the young framing (`inFraming`).
- **Parent PIN:** an iterated, salted SHA-256 hash stored on the device. It is a soft lock that
  keeps children out of the parent areas on a shared device; it is not account security. The
  unlock lasts 15 minutes and is kept in memory only.
- **Headers:** `_headers` sets nosniff, no-referrer, a Permissions-Policy that denies camera,
  microphone and geolocation, and DENY framing.

## AI tutor seam (off)

There is an `AiTutor` interface (`src/core/ai-tutor.ts`), a stub route `/api/ai-tutor` that always
answers 501, and `FamilySettings.aiTutor` typed as `false`, so it is hidden. No provider is called
and no key exists.

## Native builds (later)

- **Native content:** `src/content/loader.ts` (native) bundles all content.
- **Exports:** `src/ui/download.native.ts` writes to the cache and opens the share sheet
  (expo-sharing); the web version downloads a file.
- **API address:** `src/data/api.ts` uses `app.json` `extra.apiBase` or the default Workers URL.
- **Store builds:** these need the owner's Apple and Google accounts and an EAS project. Bundle
  ids are already set (`app.hometutor`).

## Round 7 additions

- **Class notes** (`src/core/class-notes.ts`, D-094): `makeClassNote()` turns the class summary rows
  into a dated note with texts and counts only. Stored in `AppState.classNotes` and synced as record
  kind `classNote` (accepted by `/api/sync`; the records table is generic, so no migration). Screens:
  Save as a class note on the class summary (`src/app/teach.tsx`), `/classroom/notes`.
- **Class ladder overview** (`src/core/engine/class-ladder.ts`, D-096): `classLadder()` runs
  `ladderStatus()` for each learner of a group and returns counts per step. Screen `/classroom/ladder`.
- **Ladder report summary** (`reportSummary()` in `src/core/engine/ladder-report.ts`, D-095) and the
  `&layout=page` one-page layout; when printing it adds a print-only zoom so it fits one A4 sheet.
- **9-11 lesson chunks** (D-093): `content/i18n/lessons/<lang>-<file>-911.json`, loaded with the
  subject's round-6 chunk by `src/i18n/lessons.ts`; checked by `scripts/lesson-i18n.ts`.
- **Content scripts:** `scripts/merge-practice.py` merges new practice items and links them to their
  ladder step (D-097); `scripts/make-step-cards.py` draws step and activity cards and links them
  (D-098); `npx tsx scripts/lesson-i18n.ts band <band> <dir>` writes English skeletons to translate.

## Round 8 additions

- **Teen maths ladder** (D-099): `content/curriculum/ladders/mathematics-3.json` and
  `foundations/mathematics-3.json` continue the maths ladder after `mathematics-2` (the loader joins
  `<subject>-N` files in name order). No engine change.
- **12-14 lesson chunks** (D-100): `content/i18n/lessons/<lang>-<file>-1214.json` (maths:
  `mathematics-3-1214`). `chunksFor(id, bands)` in `src/i18n/lessons.ts` now picks the chunk by the
  lesson's band (base chunk for 3-5 and 6-8, `-911`, `-1214`; none for 15-17); without a band every
  chunk of the subject loads. The validator requires every 12-14 lesson in Hindi and Gujarati.
- **Class notes trend** (`noteTrend()` in `src/core/class-notes.ts`, D-101) drawn by
  `src/ui/TrendLine.tsx` (react-native-svg) on `/classroom/notes`.
- **Teach a step** from `/classroom/ladder` (D-102): `/teach?item=<lesson>&mode=class&group=<id>`;
  `group` pre-selects the class note's group and sets Back.
- **Progress letter** (`src/core/engine/progress-letter.ts`, D-103): `progressLetter()` combines
  `reportSummary()` with the last seven days of events; screen `/parent/letter?child=`, a print-only
  zoom keeps it to one A4 sheet.

## Round 10

- **Practice chunks** (D-110): `content/i18n/practice/<lang>-<subject>-911.json` hold the title,
  summary, steps, hook and check of the practice items of the 9-11 ladder steps. `src/i18n/lessons.ts`
  registers them as `practice-<subject>` beside the lesson chunks; `practiceChunkFor(item)` picks the
  subject's chunk for an ordinary core item of the 6-8 or 9-11 band (never for a LEARN IT lesson), and
  `useLessonText()` lays it over the English with `overlay()`. Checked by `scripts/practice-i18n.ts`
  (run by the validator); `npx tsx scripts/practice-i18n.ts skeleton <dir>` writes what is left to translate.
- **Class progress letter period** (D-111): `classLetter(..., period)` with `days30` or `term`;
  `termStart()` gives 1 January, 1 May or 1 September; the screen draws the trend with `ui/TrendLine`.
- **Month view** (D-112): `progressMonth()` in `src/core/engine/progress-letter.ts`; the progress
  letter screen shows it for `?week=month` (Four weeks chip).

## Round 11

- **Writes keyed by an account (D-114).** Every insert of a row keyed by an account id checks, in the
  same statement, that the account still exists (`ACCOUNT_LIVE` in `api/src/http.ts`:
  `INSERT ... SELECT ... WHERE EXISTS (SELECT 1 FROM accounts WHERE id = ?)`). The parent and tutor
  syncs run the seq update and the record writes in one batch whose inserts select from the account
  row (`seq - k FROM accounts WHERE id = ?`), so a sync in flight when the account is deleted writes
  nothing. `tests/sync-race.test.ts` deletes the account right before the writes and checks every table.
- **Practice chunk tiers (D-115).** `PRACTICE_TIERS` (app and checker): `practice-<subject>` for 6-8
  and 9-11 items, `practice-<subject>-1214` for 12-14 and 15-17 items.
- **School calendar (D-116).** `Group.calendar` (optional, synced with the group record);
  `termStart(now, calendar)` in `src/core/engine/class-letter.ts`.
- **Steps in the month view (D-117).** `stepsPassed()` in `src/core/engine/progress-letter.ts`, from
  `ladderStatus().passes` (first passed mastery check in the four weeks).

## Round 13

- **Precache without translations (D-125).** `scripts/pwa-precache.ts` names every Hindi and
  Gujarati translation chunk from its JSON file (`content/i18n/**/<lang>-*.json` and
  `src/i18n/locales/<lang>.json` become `/_expo/static/js/web/<base>-<hash>.js`). `planPrecache()`
  keeps them out of `PRECACHE` and lists them per language in `LANGS` inside `sw.js`. The worker
  serves a translation chunk cache-first from its own cache `ht-lang-v1` (filled on first use, pruned
  of older builds' chunks on activate). When the UI language is Hindi or Gujarati, `setLanguage()`
  posts `{ type: 'cache-language', lang }` to the worker, which fetches the rest of that one language
  in the background, one file at a time, so the whole course still works offline in it. Offline
  before a chunk was cached, the `import()` fails, every loader catches it, and the English text stays.
  `npm run check:bundle` fails if the precache passes 800 KB gzip or holds a translation chunk; the
  first visit of an English family is about 0.56 MB gzip (it was about 2.5 MB).
- **Young practice tiers (D-126).** `practice-<subject>-35` and `practice-<subject>-68`
  (`content/i18n/practice/<lang>-<subject>-35.json` and `-68.json`) hold the practice items of the
  3-5 and 6-8 steps, appended after the older tiers in `PRACTICE_TIERS` (app and checker), so a 3-5
  item loads only its 3-5 chunk. `practiceIds()` puts an item in the first tier whose steps list it
  and whose chunk the app loads for the item's band, and `practiceChunkFor()` names the chunk after
  the core subject (a biology item on the science ladder loads `practice-science-35`); a test checks
  that every item of every practice chunk asks for that chunk.
- **Translation review (D-127).** `scripts/i18n-review.ts`: `export <lang>` writes one CSV per area
  (ui, titles, lessons, practice, steps; UTF-8 with a byte-order mark) with the English source, the
  translation, a note column and the file and JSON pointer of each text; `import <csv> [--dry-run]`
  replaces existing texts only, checks each change in memory (file is a translation file, pointer is a
  text, English unchanged since export, tokens, numbers, script, and for lessons and practice the
  validator's `checkLessonTranslation()`; for the screens the locale rules), then writes, runs
  `validateAll()` and puts the old files back on any error. The reviewer's guide and the checklist of
  open terms are in `docs/TRANSLATION_REVIEW.md`. All translation JSON files use one format
  (`JSON.stringify(x, null, 2)` and a newline), so an import changes only the corrected lines.
- **Class report on one A4 page (D-128).** While the report is open, a print-only style scales the
  page (zoom 0.72, like the class letter), tightens the table rows and sets the learning areas in three
  columns; an e2e test prints a class of 30 to a PDF and counts one page.

## Round 14

- **Tutor session notes (D-129).** See the tutor section above: migration `0004_tutor_notes.sql`,
  helpers in `src/core/engine/tutor-notes.ts` (cleaning, step choices, notes per child and period),
  shown by `src/ui/TutorNoteLines.tsx` on the child page, the progress letter and the Tutors page.
- **Language status (D-130).** The service worker source is `scripts/sw-source.ts` (used by
  `scripts/postbuild-pwa.ts`, run by a unit test against a fake cache store). Besides the plain
  `cache-language` message it answers on a `MessageChannel` port: `language-status` gives
  `{ saved, total, saving }` for a language from `ht-lang-v1` and `LANGS`; `cache-language` with a
  port replies `{ ok }` when the one shared run for that language ends. `src/data/language-offline.ts`
  wraps both for Family settings.
- **Catalogue titles (D-131).** `content/i18n/catalog/<lang>-catalog-<subject>.json` hold the title and
  summary of every core item that is not a LEARN IT lesson, not on a ladder step and not among the top
  items; `scripts/catalog-i18n.ts` computes that set and checks the chunks (run by the validator).
  `src/i18n/items.ts` loads a subject's chunk the first time an untranslated item of it is shown (and
  the item's practice or lesson chunk through `loadItemTitleChunks()`), then redraws every screen that
  uses `useItemText()`.

## Round 15

- **Teach together (D-133).** `follow()` in `src/data/lesson.ts` re-reads the room when the socket
  opens, every 15 s while it is open and 1.5 s after a new device appears; views carry the room's
  version so an older read never replaces a newer push.
- **Cards in Hindi and Gujarati (D-134).** `src/i18n/cards.ts` builds a card's texts from existing
  translations (step: title, lesson summary, see, together; activity: title, hook and summary, first
  check); `src/ui/CardText.tsx` (`PictureOrCard`) draws them in the card's subject colours and falls
  back to the English image while a chunk is missing. `scripts/card-i18n.ts` checks all 286 cards per
  language in the validator.
- **Search (D-135).** `scripts/search-index.ts` (run by `npm run content`) writes
  `src/content-generated/search/<lang>-search-<group>.json` (not in git); `src/i18n/search.ts` loads
  them on the first search; `src/core/search.ts` matches and ranks (pure). Hindi and Gujarati search
  chunks are translation chunks of the language (`LANGS`); English ones are kept by the worker after
  first use (`onFirstUse` in `scripts/pwa-precache.ts`). The worker's `/content/` route falls back to
  the precache.
- **Tutor note changes and linked steps (D-136).** See the tutor section above; the ladder report
  lists the steps tutors linked (`notedSteps` in `src/core/engine/tutor-notes.ts`) from the parent's
  copy of the notes, or the tutor's own with `&link=`.


## Round 16

- **New tutor notes for the parent (D-137).** Pure helpers in `src/core/engine/tutor-notes.ts`
  (`noteStamp` = the server's createdAt or editedAt, whichever is later; `isNewNote`, `newNoteCounts`,
  `markChildSeen`) compare each note with a per-child watermark. `src/data/tutor-notes.ts` keeps the
  watermarks on the device under `home-tutor:tutor-notes-seen:v1` as `{ accountId: { childId: stamp } }`
  (only server stamps, so a wrong device clock cannot hide a note); `useNewTutorNotes(childIds)` gives
  the counts for the parent home and the Tutors page, and `useChildNotesSeen(childId, notes)` marks
  the child's notes seen when the child's page opens, keeping the marks of that visit. Sign-out keeps
  the marks; deleting the account or wiping the device forgets them. No server data, no push.
- **Titles outside the core subjects and tree names (D-138).** `content/i18n/areas/<lang>-area-<area>.json`
  (17 per language) and `<lang>-trees.json`; `src/i18n/items.ts` loads an item's area chunk through
  `loadAreaTexts()` (keys `<lang>:area:<area>`) from the same `request()` path as the catalogue chunks;
  `src/i18n/trees.ts` (`useTreeNames()`) lays the tree and node names over the learner's home, the
  skills screen and the passport. `scripts/area-i18n.ts` checks both (run by the validator); the
  search index reads the area chunks too.
- **Step fields (D-139).** `content/i18n/steps/<lang>-step-fields-<subject>.json` (6 per language);
  `src/i18n/steps.ts` adds `loadStepFields()`, `stepFields()` (per-list fallback to English) and
  `useStepFields(subject)`, used by `LadderView` for adults; `cardFields()` in `src/i18n/cards.ts`
  picks the card's key words (first 10), first mistake and first say line without a token, the same
  rule as `scripts/make-step-cards.py`, and `CardText` draws them. `scripts/step-fields-i18n.ts`
  checks all 305 steps per language (run by the validator); `scripts/card-i18n.ts` checks the card's
  picks. The review export puts them in the steps file at `/steps/<id>/<field>/<n>`.

## Round 17

- **Idea and how to teach it (D-141).** `content/i18n/steps/<lang>-step-teach-<subject>.json` (6 per
  language), apart from the step fields so the drawn card does not load them; `src/i18n/steps.ts` adds
  `loadStepTeach()`, `stepTeach()` (each text falls back to English on its own) and
  `useStepTeach(subject)`, used by `LadderView` (the idea for the adult and for the child's current
  step, the How to teach it notes for the adult) and the starting check's result.
  `scripts/step-teach-i18n.ts` checks all 305 steps per language (run by the validator; `check-file`
  checks a draft outside the repo). The review export puts them in the steps file at
  `/steps/<id>/idea` and `/steps/<id>/teach`.
- **Activity text (D-142).** `content/i18n/activities/<lang>-activity-<area>.json` for life-skills and
  projects, registered in `src/i18n/lessons.ts` as chunks `activity-<area>` and found by
  `activityChunkFor(item)`; `useLessonText()` loads it on the item page only (`pageChunksFor`), and
  `lessonText()` lays it over the item with `overlay()`, which replaces strings and keeps every
  non-string (rating, answers, correct flags) and every list length. `scripts/activity-i18n.ts`
  (`activitySkeleton()`, `checkActivityChunks()`) checks the full shape; the review workflow has a
  sixth area, `activities`, with the same skeleton for its English and its import check.
- **Books and careers in search (D-143).** `bookSearchTexts()` and `careerSearchTexts()` in
  `src/core/search.ts` build English search texts for the existing `searchActivities()`; the explore
  screen loads `/content/books.json` and `/content/careers.json` on the first search and filters them
  as the books and careers pages do (`booksFor`, the child's band).
- **Four more activity areas (D-146).** Round 18 adds nature-animals, physical-education, environment
  and financial-literacy to `ACTIVITY_AREAS` (both in `scripts/activity-i18n.ts` and
  `src/i18n/lessons.ts`, kept equal by a test); nothing else changes.
- **Careers in Hindi and Gujarati (D-147).** `content/i18n/careers/<lang>-careers.json`
  (`{ language, careers: { <id>: { title, description, tryAtHome } }, families, subjects, interests }`,
  the last three keyed by the English word) is loaded by `src/i18n/careers.ts` (`useCareerChunk`,
  `loadCareerTexts`); `careerText()` lays a career over the English one, `familyLabel()` and
  `subjectLabel()` give the heading and the pills, and `localCareerSearchTexts()` gives the explore
  search its local texts. `scripts/career-i18n.ts` (`checkCareerChunk()`, run by the validator) checks
  it; the review workflow has a seventh area, `careers` (`/careers/<id>/...`, `/families/<word>` and so on).
- **Search by materials (D-148).** A search entry may have a fourth element, `uses` (the Basic
  version's materials; `usesText()` in `scripts/search-index.ts`, English from the packs, Hindi and
  Gujarati from the activity chunks). `searchActivities()` matches it like a summary word and returns
  `uses` on a hit found only through it; an exact title match gets a bonus so it comes first.
- **Four more activity areas (D-150).** Round 19 adds technology-ai, civics-social, languages and
  philosophy-worldviews to `ACTIVITY_AREAS` (both lists, kept equal by a test); nothing else changes.
- **Books in Hindi and Gujarati (D-151).** `content/i18n/books/<lang>-books.json`
  (`{ language, books: { <id>: { why, contentNotes? } }, genres: { <genre>: text } }`) is loaded by
  `src/i18n/books.ts` (`useBookChunk`, `loadBookTexts`); `BookCard` lays each book over the English one
  (`bookText()`, `genreLabel()`), so the child's books screen, the parent's reading list and the search
  results all show it; `localBookSearchTexts()` gives the explore search its local texts (plus the type
  pill and interest words from the UI strings). `scripts/book-i18n.ts` (`checkBookChunk()`, run by the
  validator) checks it; the review workflow has an eighth area, `books` (`/books/<id>/why`,
  `/books/<id>/contentNotes`, `/genres/<word>`).
- **Language save order and resume (D-152).** `planPrecache()` takes the ranks from
  `languageSaveRanks()` (`LANGUAGE_SAVE_ORDER` in `scripts/pwa-precache.ts`, matched on each translation
  file's repo path), so the worker's `LANGS` lists are in save order; `src/i18n/index.ts` adds one
  `online` listener that posts `cache-language` again for the language in use.
- **The last four activity areas (D-154).** Round 20 adds special-interests, arts-creativity, careers
  and independent-learning to `ACTIVITY_AREAS` (both lists, kept equal by a test). `activityChunkFor()`
  now returns nothing only for health and first-aid.
- **Country history lessons (D-155).** `content/i18n/catalog-lessons/<lang>-<subject>-<cc>.json`
  (`{ language, items: { <id>: <activity skeleton> } }`, the same shape as the activity chunks) hold the
  lesson text of the core items that have no LEARN IT lesson, are on no ladder step and are not top
  items: so far `history` for AE, GB, IN, PK and US. `src/i18n/lessons.ts` registers them as chunks
  `catalog-<subject>-<cc>` (`CATALOG_LESSON_SUBJECTS`, `CATALOG_LESSON_COUNTRIES`); `catalogLessonChunkFor(item)`
  reads the country from the id (`hi-<cc>-`) and `pageChunksFor()` adds it, so only the item page loads it.
  `translationOf(item, lang)` (split out of `lessonText()`) looks in the top, LEARN IT, practice,
  activity and country chunks in that order. `scripts/catalog-lessons-i18n.ts` (`catalogLessonIds()`,
  `catalogLessonItems()`, `checkCatalogLessonChunks()`; CLI `skeleton`, `check`, `check-file`) works out
  the items, requires one known country per item, and checks shape, script, tokens and numbers; the
  validator runs it (`catalogLessons:<lang>`). In the save order (`LANGUAGE_SAVE_ORDER`) they rank with the
  practice items (3). The review workflow has a ninth area, `country-lessons`, which uses the activity
  skeleton for its English and its import check. A new subject is one more entry in the two subject
  lists, its skeletons and its chunks.
- **Lesson language notice (D-156).** `lessonLanguage(item, lang)` in `src/i18n/lessons.ts` returns
  `translated`, `loading` (a chunk the item needs is still loading), `offline` (that load failed:
  `useLessonText()` records the failure per language and item, clears it when a later load works),
  `medical` (health and first-aid) or `later` (no chunk has its text), and nothing for English. The item
  page shows `InEnglishNote` (a `Notice` with `testID="lesson-in-english"`) for the last three.
- **Geography country lessons and the core chunk (D-158, D-159).** Round 21 adds `geography` to both
  subject lists, with `CATALOG_LESSON_PREFIX` (history `hi-`, geography `ge-`): `catalogLessonChunkFor()`
  reads the country only when the id starts with its subject's prefix. The core items without a country
  whose lesson text is in no other file go in one chunk per language, `content/i18n/catalog-lessons/<lang>-core.json`
  (chunk `catalog-core`, checker key `core`): `coreLessonIds()` in the script works them out, the app
  lists the same ids (`CORE_LESSON_IDS`, a test keeps them equal) and `catalogLessonChunkFor()` returns
  `catalog-core` for them. `catalogLessonChunkName(lang, subject, cc?)` names both kinds; the review
  export's file pattern and the checker's file-name check accept `<lang>-core.json`. The skeleton CLI
  also writes each item's subject and takes the money items' titles from the core-academics area chunk.
- **Country-aware language save (D-160).** `familyCountries(family, children)` (`src/core/places.ts`)
  gives the lower-case countries of the family and every child (home and heritage); `RootLayout` passes
  them to `setLanguageCountries()` (`src/i18n/index.ts`; none in the review edition), which re-asks the
  worker when they change while Hindi or Gujarati is in use; `keepLanguageOffline()`,
  `languageStatus()` and `saveLanguageNow()` (`src/data/language-offline.ts`, via `languageCountries()`)
  add `countries` to their messages. In the worker, `wanted(path, countries)` skips the country lesson
  chunks (`COUNTRY_CHUNK`: `<lang>-(history|geography)-(ae|gb|in|pk|us)-<hash>.js`) of other countries;
  `KEEP[lang]` holds the latest save request's list, and `cacheLanguage()` makes one more pass when it
  changes during a run. Messages without a list save and count every chunk.
- **House glossary (D-162).** `content/house-glossary.json` holds, per language, `terms` (a house form
  `use`, the forms to `avoid`, a reason, optional `where` (a regex on file and JSON path), `except`
  phrases, `gloss` and `join` for the Gujarati endings written joined) and `spellings` (avoided form to
  house form). `scripts/house-glossary.ts`: `houseRules()` flattens a language, `glossaryProblems()`
  checks the glossary itself, `findSlips()` splits a text into words (a Latin run and an Indic run are
  two words, so UAEમાં is found) and looks one-word forms up in a set, with one regex only for the
  forms of more than one word; a form right after the house form inside brackets (a gloss) or inside an
  `except` phrase is allowed. `houseFiles()` lists the Hindi or Gujarati lesson and catalogue chunks,
  the app strings, the language words and the game files (a game line is read only when it is in that
  language's script). `checkHouseGlossary()` runs in `validateAll()` (stats `houseForms:<lang>`);
  `npx tsx scripts/house-glossary.ts --fix` writes the house forms and keeps CRLF or LF.
- **Search folding (D-163).** `foldSpelling()` and `matchForm()` in `src/core/search.ts` fold the
  nuqta, the chandrabindu, the open e and o, long i and u, a half nasal before a consonant and ये after a
  vowel, for the query and the texts alike; `normalise()` is unchanged and the shown texts are never
  folded.

## Rounds 23 to 25: the class book

- **Books (D-166).** `content/course/<subject>-<band>.json`: one book for each of maths, science,
  history and geography per age band (20 books, 280 chapters in school order). A chapter has its
  contents (title, big idea, what the child will learn, plan, key words, boards with links, the
  chapters it builds on, the ladder steps that practise it) and, once written, `lessons` (pages with
  board notes, worked examples, questions done together, practice, a remember box, an activity with a
  safety line and a tutor guide) and a chapter `test`. `scripts/validate-course.ts` checks every book in
  the validator; `docs/SYLLABUS.md` is generated from them (`npm run syllabus:doc`).
- **Loading.** The build copies the books to `public/content/course/`; the web app fetches a book
  when it is opened (`loadCourseBook` in `src/content/loader.web.ts`), the service worker keeps it
  (stale-while-revalidate, never precached) and Download for offline saves them all. Engine helpers
  (ids, status, the next lesson or test) are in `src/core/course.ts`, the screens in `src/ui/Course.tsx`.
  Progress is ordinary progress events (two per lesson, one per test), so nothing new is stored.
- **Hindi and Gujarati (D-170, D-172).** `content/i18n/course/<lang>-<subject>-<band>.json` (`intro`,
  `chapters: { id: text }`) is copied to `public/content/course/<lang>/` and fetched with the book when
  the family language is Hindi or Gujarati (`loadCourseBookText`); the native build bundles them.
  `translateBook()` in `src/i18n/course-text.ts` lays it over the English book: a string replaces a
  string, a list keeps its length, answers, ids and links are never in the file, and a chapter is shown
  translated only when all its lessons and its test are (otherwise its contents only, with a notice).
  These files are not translation chunks: the precache plan (`scripts/pwa-precache.ts`) and the
  background language save leave them out. `scripts/course-i18n.ts` checks them in the validator and
  gives translators skeletons, a draft check and a merge.
- **Served split (D-174, round 25).** The build (`scripts/course-split.ts`) writes each book as its
  contents (`public/content/course/<book>.json`: every chapter without lessons and test, with an
  `outline` for each written chapter: lesson ids, titles, minutes, goals and the test size) and one part
  per written chapter (`public/content/course/<book>/<chapter id>.json`), and each translation the same
  way (`<lang>/<book>.json` with an outline for each chapter translated in full, `<lang>/<book>/<chapter
  id>.json`). The book screens read the outline (`lessonOutlines`, `testCount`, `isWritten`); the chapter
  and lesson screens call `useCourseBook(subject, band, country, chapterId)`, which loads that chapter's
  part (and its translated part) and lays it in (`bookWithPart`) before the overlay. Download for
  offline saves every part (`courseOfflinePaths`); the native build bundles them (`courseParts`,
  `courseTextParts` in the generated index). The source files stay whole, so the tools are unchanged.
- **One word per key word (D-171).** `scripts/key-words.ts` collects every English key word of the
  ladder steps and the class book with its Hindi and Gujarati word; the validator refuses a key word
  written two ways unless each meaning is listed under `<lang>.senses` in `content/house-glossary.json`.
- **Downloads that fail** (round 48, D-273): `src/core/keep-trying.ts` tries again (1, 3, 8, 15, then every 30 s, and when the device is online again), `src/core/fetch-json.ts` stops a download that stands still for 15 s, and `src/ui/ContentTrouble.tsx` (in the root layout) shows the line and Try again. Use `keepTrying(load, set)` in an effect for any new content file; it returns the clean-up.
- **The language of a shared lesson** (D-276): `LessonView.lang`, whitelisted by `sanitizeView`; `lessonTextLang(item)` gives the language an item's steps are really shown in.
