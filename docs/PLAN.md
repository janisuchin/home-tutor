# Plan

Source brief: [docs/brief/MASTER_PROMPT_V2.md](brief/MASTER_PROMPT_V2.md) (42 sections).
Owner decisions: 2026-11-25. Progress is tracked in [STATUS.md](STATUS.md).

Legend: ✅ done (round 1 unless marked R2) · 🟡 partly done · ⬜ not started

## P0 Plan ✅
- ✅ PLAN, ARCHITECTURE (stack and data model), DECISIONS, STATUS, and a public README marked all rights reserved.

## P1 App shell ✅
- ✅ Expo SDK 58 + TypeScript strict + Expo Router; one codebase for web, Android and iOS.
- ✅ Design system: warm, bright, rounded, high contrast.
  - Age-adaptive look: picture-first for 3-5, simple for 6-9, fuller for 10-17.
  - Accessibility options: dyslexia-friendly font, large text, high contrast.
- ✅ Layouts for phone, tablet, desktop and projector.
- ✅ i18n: all strings in `src/i18n/locales/en.json`, RTL-ready, and a unit test for missing keys.
- ✅ Offline storage with a sync queue; PWA manifest, service worker and offline cache.
- ✅ Accessibility labels and roles on every control; axe checks in e2e.
- ✅ R2 Hindi UI (`hi.json`, lazy chunk) with a language picker at set-up and in settings; set-up follows the device locale.
- ✅ R3 Gujarati UI (`gu.json`, lazy chunk). ⬜ Native-speaker review of Hindi and Gujarati.

## P2 Families and modes ✅
- ✅ Family set-up: name, country, modes A-H, parent PIN, consent.
- ✅ Learner profile with every field in brief section 2.
- ✅ Parent PIN gate for the parent, tutor, classroom, account and print areas.
- ✅ Child home: current mission, today's learning, skills, projects, achievements, books,
  questions, interests and goals.
- ✅ Parent dashboard: everything in section 32 to see, plus controls for subjects, sensitive
  topics, worldview, language, hours, intensity, screen time and resources.
- ✅ Tutor dashboard: everything in section 33, with recommendations such as accelerating a strong
  subject or connecting an interest (for example fractions with recipes).
- ✅ R3 Family-level equipment inventory (set-up and settings), used by the engine.

## P3 Learning engine ✅
- ✅ A dynamic learning map per child, with levels separate from age.
- ✅ Competency stages from Knows to Can teach, with adult confirmation.
- ✅ Skill trees with visible progress (44 trees).
- ✅ The what-next recommender: age, development, knowledge, skill, interest, health, language,
  culture, environment, goals and performance, with reasons.
- ✅ Interest pathways: horse, bicycle, animals, swimming, cycling and first-aid helper.
- ✅ Life Competency Passport (156 competencies, with targets such as "cook 10 meals").
- ✅ Green/Amber/Red safety ratings, Basic/Better/Advanced versions and substitutions on every
  practical activity (enforced by the validator).
- ✅ Decision simulations: leaking sink, someone collapsed, and 17 more.
- ✅ Projects and world projects; career families (55 careers).
- ✅ Gamification for effort, curiosity, persistence, mastery, cooperation and real-world skills;
  no streaks; daily screen-time limits.
- ✅ R3 Spaced review of mastered items. ⬜ Richer level models per skill-tree node.

## P4 Starter content ✅
- ✅ All 17 areas × 5 age bands: 389 items, 19 simulations and 37 projects.
- ✅ Content schema and a validator that fails CI on any missing safety rating, source, age band,
  substitution, version or review label.
- ✅ First aid: Red Cross / ILCOR-style guidance; knowledge kept separate from certified
  competency; certification notes pointing to accredited local courses.
- ✅ Emergency numbers for 66 countries with sources (43 verified, the rest marked unverified).
- ✅ Animal communication teaches observation and safety. Martial arts never encourage street
  fighting. Worldviews are comparative and neutral, and the parent picks the approach.
- ✅ Health pathways (owner decision 4): off by default, in parent, tutor or private mode, cited,
  labelled "Awaiting review by a medical professional".
- ✅ Vocabulary packs for study languages: ja, de, ru, zh, ar, fr, hi, gu and es.
- ⬜ Professional review: medical (health), first-aid instructor, native speakers for the
  vocabulary packs.
- ✅ R2 18 more items for ages 3-5; 64 of 66 emergency numbers verified.
- ⬜ More items per band. Current spread: 3-5 has 103, 6-8 has 142, 9-11 has 156, 12-14 has 179
  and 15-17 has 136.

## P5 Accounts, sync and Progress Key ✅
- ✅ Worker API with D1:
  - email and password using PBKDF2, an email hash only, and a recovery key;
  - rate limits and sessions;
  - logout, export and delete account.
- ✅ Sync: a dirty queue, last-writer-wins records and an immutable event log, run when signing
  in, when the internet returns, after local changes and on a timer.
- ✅ Progress Key: code, link and QR, read-only passport, expiry, revoke and a hashed code.
- ✅ Printable passport that can be saved as a PDF.
- ✅ Tests for auth, sync conflicts, key revocation and expiry, and account deletion.
- ✅ R2 Passkeys (WebAuthn) as an optional extra sign-in on the web (migration 0003).
- ✅ R2 Tutor accounts: invite code, shared children only, no deletes, removable at any time (migration 0002).
- ⬜ Passkeys in the native apps (needs associated domains).
- ⬜ Merging two different families on one device.

## P6 Classroom ✅ (local-first)
- ✅ Groups (siblings, small group, classroom), attendance, group assignments and compatibility.
- ✅ Shared lessons that keep each child's own progress.
- ✅ Projector presentation mode with teacher controls, polls and collaborative questions.
- ✅ R3 Live polls and class questions from students' own devices (Durable Object rooms, join code).
- ✅ R2 Attendance synced to the cloud as records; printable class report.
- ⬜ Polls synced to the cloud.

## P7 Quality and release 🟡
- ✅ Unit tests (83 in R2), Playwright e2e at phone, tablet, desktop and projector sizes (50 runs in R2),
  axe accessibility checks, the content validator in CI, and a GitHub Actions workflow.
- ✅ Deploy script (`scripts/deploy.sh`): it creates D1, applies migrations and deploys one Worker.
- ✅ Live deploy from the owner's PC: https://home-tutor.german-journey.workers.dev (44/44 e2e passed live).
- ✅ R2 `deploy.sh` fixed (config next to `wrangler.jsonc`; works with OAuth); e2e tests delete the accounts they create.
- ✅ R2 Bundle-size budget in CI: entry 164 KB gzip (was 291 KB) via a web-only router shim and lazy screens.
- ✅ R2 Native share-sheet export (expo-sharing); the Android bundle builds.
- ⬜ Native store builds (they need the owner's Apple and Google accounts and EAS).

## Round 3 additions
- ✅ Unlocked review edition (own Worker and D1, Browse everything, View as, noindex).
- ✅ Real photos: openly licensed, self-hosted, credited (content/photos.json, Credits page).
- ✅ Reading list: real books per age band verified in Open Library, suggestions, parent hide/approve, passport.
- ✅ Tutor session notes and a parent view of tutor activity.
- ✅ E2E clean-up check: no account left behind by a run.

## Round 4 additions
- ✅ Six core subjects with a curriculum spine (206 milestones, docs/CURRICULUM.md), 300+ new core items with hooks and things at home.
- ✅ 20 small lazy games, no streaks.
- ✅ A look that matures with age and level and never goes back (5 stages, Chalkboard, Checked notebook, Kalam font).
- ✅ Country-native learning: heritage country, India and UAE history and geography packs, a neutral track, books by place (389 books).
- ✅ Teach together: adult and child screens synced over WebSockets (hibernation) with polling fallback.
- ✅ Level model per skill-tree node; cross-platform review-edition scripts; Android bundle check.
- ✅ Hindi and Gujarati titles and summaries for the 100 most recommended items (lazy).

## Round 6 additions
- ✅ Longer ladders for the older bands: science 49, history 36, geography 36, reading 45, writing 42 steps (maths 60), every later milestone served, each step with a LEARN IT lesson in two framings.
- ✅ 30 new reading and 30 new writing items for 9-17, 20 new maths items for 12-17.
- ✅ Hindi and Gujarati for every LEARN IT lesson of the 3-5 and 6-8 bands, lazy per language and subject.
- ✅ Printable ladder report per child and subject; class summary at the end of a class lesson.
- ✅ Diagrams for the last 14 items without a picture; GB, US and PK source links checked.

## Later rounds
1. ✅ Deploy, then run the e2e suite against the live URL (done from the owner's PC).
2. ✅ Hindi UI (R2); Gujarati UI next, plus translated content for the most-used items.
3. Professional reviews of content (medical, first aid, languages); ✅ a translation review workflow (R13: CSV export and checked import, docs/TRANSLATION_REVIEW.md).
4. ✅ Passkeys and tutor invite accounts (R2); ✅ tutor session notes the parent sees (R14).
5. ✅ Realtime classroom (R3 polls, R4 WebSocket push and Teach together); ✅ attendance sync and class reports (R2).
6. Native builds (Android first) with EAS; ✅ share sheet for exports (R2); native print.
7. AI tutor, only if the owner chooses a provider and budget (the seam is ready).

## Round 10 additions
- ✅ Hindi and Gujarati for the 98 practice items of the 9-11 ladder steps (lazy per subject).
- ✅ Science, reading and writing: every milestone served, two practice items on every step, band order (34 new young items).
- ✅ Class progress letter: last 30 days or this term, with the share-right chart; progress letter month view.
- ✅ A school calendar setting for terms (R11); practice items of the 9-17 steps in Hindi and Gujarati (R10 to R12).

## Round 12 additions (run on the owner's PC)
- ✅ Hindi and Gujarati for the 95 practice items of the 15-17 steps and all 305 ladder step titles (lazy).
- ✅ Maths ladder 3-8: a lesson, a probe and two practice items on every step (41 new young items), band order.
- ✅ Term dates on the class report and the class letter; a This term period on the class report.
- ✅ Practice items of the 3-8 steps in Hindi and Gujarati; a translation review workflow for a native speaker (R13).

## Round 13 additions (run on the owner's PC)
- ✅ Service worker: Hindi and Gujarati chunks are no longer precached (first visit about 0.56 MB, was 2.5 MB); cached on first use, and the family's own language in the background; precache budget in CI.
- ✅ Hindi and Gujarati for the 185 practice items of the 3-5 and 6-8 steps (two young tiers per subject): every practice item of every step is now translated and loads in the app; a 9-11 item moved off a 6-8 step and a new 6-8 place-value item took its place.
- ✅ Translation review: CSV export per language and area, a checked import, the reviewer's guide and the open-terms checklist.
- ✅ The class report prints on one A4 page with the term dates (a class of 30, e2e print check).
- ⬜ A native speaker to review with the new workflow; the medical and first-aid review.

## Round 14 additions (run on the owner's PC)
- ✅ Tutor session notes: practised, went well, next, linked to ladder steps; on the child page, the progress letter and the tutors page (migration 0004, server-side, private to the family).
- ✅ Family settings: whether Hindi or Gujarati is saved for use without internet, with Save now.
- ✅ Hindi and Gujarati titles and summaries for the other 199 core items (lazy per subject); lists show translated titles of practice items and lessons too.
- ✅ The five English wording slips from round 13 decided and fixed in three languages.
- ⬜ A native speaker to review with the workflow (about 770 titles per language now); the medical and first-aid review.

## Round 15 additions (run on the owner's PC)
- ✅ Teach together re-reads the room while the socket is open and after a device joins; the e2e waits are bounded so the clean-up always runs.
- ✅ Step and activity cards in Hindi and Gujarati, drawn by the app as text from the existing translations (286 per language, checked by the validator).
- ✅ Search in Explore, in English and the family's Hindi or Gujarati, from a small generated index; works offline for what is cached.
- ✅ A tutor may change or delete their own note for 24 hours (migration 0005); the ladder report shows the steps tutors linked.
- ⬜ A native speaker to review with the workflow; the medical and first-aid review.

## Round 16 additions (run on the owner's PC)
- ✅ The parent sees new tutor notes: a New mark on each unseen note, a count on the parent home and the Tutors page, kept on the device per account, cleared when the child's page opens.
- ✅ Hindi and Gujarati titles and summaries for the 375 items outside the core subjects and names for the 46 skill trees and their 326 nodes (lazy per area, checked, exported for review, searchable).
- ✅ Key words, common mistakes and things to say for all 305 ladder steps in Hindi and Gujarati, on the drawn step card and in the adult ladder view (checked, exported for review).
- ✅ Five English slips fixed (one was a wrong common mistake in unit prices; its card was drawn again).
- ⬜ A native speaker to review with the workflow; the medical and first-aid review; the step's idea and how to teach it in Hindi and Gujarati.

## Round 17 additions (run on the owner's PC)
- ✅ The idea and how to teach it of all 305 ladder steps in Hindi and Gujarati, in the ladder view (parent, tutor, and the child's current step) and the starting check (checked, exported for review).
- ✅ The activity text of the 34 life-skills and 17 projects items in Hindi and Gujarati: steps, safety lines, versions, substitutions, notes, checks and the simulation (checked, exported for review as a sixth file).
- ✅ Polish: the explore search also finds the child's books and careers.
- ✅ Nine English slips the translators found were fixed in three languages.
- ⬜ A native speaker to review with the workflow; the medical and first-aid review; New marks across devices (open question 6).

## Round 18 additions (run on the owner's PC)

- ✅ The activity text of the 33 nature and animals, 31 physical education, 18 environment and 17 financial literacy items in Hindi and Gujarati (150 items per language in all; checked, rechecked, exported for review).
- ✅ The 55 careers in Hindi and Gujarati with their families, subjects and interests: careers screen, explore search, a seventh review file.
- ✅ Polish: the explore search finds an activity by what it needs (its Basic materials) and says so; an exact title comes first.
- ✅ Five English slips fixed, two of them safety lines (D-149).

## Round 22 additions (run on the owner's PC)

- ✅ One spelling per term in Hindi and Gujarati: a house glossary the content validator checks, applied in every chunk (2,128 texts), the round 20 and 21 checklist items ticked (D-162).
- ✅ Polish: the explore search finds the house spelling from a keyboard spelling (D-163).
- ✅ Five older lines that called a century a decade, with a test (D-164).
- ⬜ A native speaker to review with the workflow (now with the house glossary); the medical and first-aid review, then health and first aid in Hindi and Gujarati; New marks across devices (open question 6).

## Round 21 additions (run on the owner's PC)

- ✅ The full lesson text of the 107 country geography items in Hindi and Gujarati, lazy per language and country like history (checked, rechecked, exported for review; D-158).
- ✅ The lesson text of the 19 other core items that were still English (science, writing, maths, reading, money, the world map) in one lazy chunk per language; every core item now has its lesson text, only health and first aid stay English (D-159).
- ✅ Polish: the background save of a language keeps only the family's own and heritage countries' lessons, and the family settings count only those (D-160).
- ✅ Nineteen English slips fixed in three languages, two of them safety lines (D-161).
- ⬜ A native speaker to review with the workflow; the medical and first-aid review, then health and first aid in Hindi and Gujarati; New marks across devices (open question 6).
