# Status

**Round 5** (unattended cloud run, 2026-12-04). Branch: `claude/home-tutor-round-5-73r7s2`,
fast-forwarded to `main`. Rounds 1 to 4 are summarised below.

## Live links

- **App and API (normal edition):** https://home-tutor.german-journey.workers.dev
  (Worker `home-tutor`, D1 `home-tutor`).
- **Review edition (owner only, everything unlocked, not indexed):** https://home-tutor-unlocked.german-journey.workers.dev
  (Worker `home-tutor-unlocked`, its own D1 `home-tutor-unlocked`).
- Rounds 4 and 5 are **not deployed yet**: this cloud environment has no Cloudflare keys. From the PC run
  `bash scripts/deploy.sh` (normal) and `bash scripts/deploy.sh unlocked` (review). There is **no new
  D1 migration** (0001 to 0003 still) and **no new Durable Object migration tag**: class mode and the
  step timer are new methods and a new route on the same `ClassroomRoom` class (D-077); ladder
  placements are ordinary progress events (D-073). Then:
  `E2E_BASE_URL=https://home-tutor.german-journey.workers.dev npx playwright test` and
  `E2E_UNLOCKED_URL=https://home-tutor-unlocked.german-journey.workers.dev npx playwright test --project=unlocked`.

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

## Test results (last local run)

| Check | Result |
|---|---|
| Content validator | **passed**: 1048 items, 650 core, 206 milestones, 159 ladder steps, 430 photos, 389 books, 0 errors |
| TypeScript (`tsc --noEmit`, strict) | **passed**: 0 errors |
| Unit tests (Vitest) | **226 / 226 passed** in 23 files: ladders 24, games 24, API 24, engine 23, sync/crypto/content/i18n 19, round 4 18, tutors 10, Teach together 10, books and photos 8, class mode and timer 7, node levels 6, lesson translations 6, item translations 6, country packs 6, live classroom 6, review plan 5, spaced review 4, review edition 4, passkeys 4, locale 4, equipment 4, web router 3, tutor activity 1 |
| E2E (Playwright, Chromium) | **99 / 99 passed**: phone 45, desktop 17, projector 17, tablet 15, review edition 3, run set-up 1, no-leftovers check 1 |
| Accessibility (axe, WCAG 2 A/AA, serious and critical) | **0 violations**: key screens at 4 sizes, every look at 4 sizes, the starting check, child ladder, parent ladder and a LEARN IT lesson |
| Web bundle (`npm run check:bundle`) | entry **158.5 KB gzip** (budget 200 KB), both editions; 107 lazy chunks, the largest is the Hindi lessons at 37.3 KB |

E2E clean-up: every test that signs up deletes its account, and the run fails if any is left.

## Content now

- **1048 items**, 650 of them core. 23 simulations, 42 projects, 46 skill trees, 389 books, 430
  photos, 20 games, 55 careers, emergency numbers for 66 countries.
- **Core subjects, items per band** (LEARN IT lessons included):

| Subject | 3-5 | 6-8 | 9-11 | 12-14 | 15-17 | Ladder steps |
|---|---|---|---|---|---|---|
| Maths | 34 | 40 | 29 | 16 | 14 | 60 |
| Science | 22 | 24 | 15 | 16 | 18 | 20 |
| Reading | 23 | 18 | 7 | 6 | 6 | 28 |
| Writing | 16 | 20 | 8 | 6 | 7 | 25 |
| History | 27 | 38 | 34 | 32 | 30 | 13 |
| Geography | 27 | 34 | 31 | 30 | 28 | 13 |

- **Country-native history and geography items per band** (3-5 / 6-8 / 9-11 / 12-14 / 15-17):
  India 6 / 9 / 9 / 8 / 8, UAE 6 / 8 / 9 / 9 / 6, UK 8 / 8 / 10 / 10 / 10, US 8 / 9 / 11 / 12 / 12,
  Pakistan 8 / 10 / 10 / 10 / 10.
- Translations: Hindi and Gujarati titles for 146 items each, full lesson text for 30 items each.

## What to open in the review edition (after deploying)

1. **Starting check:** child home of the 4-year-old, Where shall we start? for Maths; answer a few
   questions (try Not yet), then see the ladder with the starting step marked. Try Start from the
   beginning for the 15-year-old: the first lessons show the older framing.
2. **A LEARN IT lesson:** open What is a number? for the 4-year-old and for the 15-year-old to compare
   the two framings, the worked example, together question and check.
3. **Parent ladder** (parent area, a child, Ladders: how to teach each step): every subject, which
   steps are secure, assumed or next, with the idea and what to say for each step.
4. **Class mode:** on a lesson, Teach together, then Start a class lesson; join from two other browsers
   or phones; watch the #1, #2 labels, ask a question and see the answer chart; show a 1-minute timer.
5. **Hindi or Gujarati:** switch the language in Family settings, open What is a number? and a top
   recommended lesson; the steps and checks are translated.
6. **Family settings, country UK, US or Pakistan:** History and Geography show the new native items
   first; set a heritage country and open Books (heritage region books).
7. **Photos:** open a few lessons and LEARN IT steps (clock, compass, ice) and tap a photo for its credit.

## Not done or partly done (honest list)

- **Not deployed from here** (no Cloudflare keys); see Live links.
- **Ladders for science, history and geography are short** (20, 13 and 13 steps) and cover the
  first ideas well, the later bands thinly; reading and writing items for ages 9-17 are still 6 to 8
  per band.
- **Translations need a native speaker:** UI strings, 146 titles and the 30 translated lessons were
  drafted by helper agents with gender-neutral wording.
- **Sources** for the GB, US and PK items could not be opened from the build sandbox; click through them.
- **Photos:** 14 items still have none (gf-l-room-map, hf-l-country-timeline, hf-l-my-family,
  hi-family-timeline, mf-l-subtraction-difference, sc-35-feely-bag, wf-l-big-marks, wr-rice-tray-marks,
  wf-l-capitals-straight, wf-l-paragraph-bridge, wr-story-mountain-dialogue, ge-gb-national-parks,
  ge-pk-karachi-port-trade, sc-1517-sealed-bag-mass). Doubtful ones are listed in D-083.
- **Class mode and Teach together** are tested locally (in-memory Durable Object), not yet on
  Cloudflare; class mode needs the teacher signed in and saves no records for the anonymous devices.
- **Native apps** were bundle-checked in round 4, not run on a device. Passkeys still web-only.
- **Professional review** (medical, first aid, languages) is still open.

## Open questions for the owner

1. **Language review.** Who can review `hi.json`, `gu.json` and the `content/i18n/*-lessons.json` files?
2. **Medical and first-aid review.** Still open. Every health lesson is labelled *Awaiting review by a medical professional*.
3. **Expert checks** flagged in round 1 (abdominal thrusts for 12-17, raise their legs, low blood
   sugar timings, seizure wording, puberty age ranges, water safety, the be-a-tree dog advice, food
   chilling, horse feeding, carbon factors, naming Take It Down).
4. **Ladder order.** Is the maths order right for the owner's children (for example place value
   before adding two-digit numbers)? `docs/LADDERS.md` lists every step.
5. **Review edition access.** It is public but unlisted and not indexed. Should it sit behind
   Cloudflare Access so only the owner can open it?

## Next session prompt

HOME TUTOR - BUILD ROUND 6 (unattended cloud run). Leftovers from round 5 first: 14 items without a photo (listed in docs/STATUS.md), a check of the GB, US and PK source links where the network allows, and reading and writing items for ages 9-17 (only 6 to 8 per band). Nobody is watching: never ask questions, decide yourself and record each decision with its reason in docs/DECISIONS.md, and push your branch after every finished step (a save point at least every 15-20 minutes). Read docs/STATUS.md, docs/PLAN.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/LADDERS.md and docs/CURRICULUM.md first, then the brief docs/brief/MASTER_PROMPT_V2.md where needed. Work on a new claude/ branch from main. Up to 5 parallel helper agents are fine for research and content; you integrate and verify their work. Both editions are deployed from the owner's PC with bash scripts/deploy.sh and bash scripts/deploy.sh unlocked; this cloud environment has no Cloudflare keys, so do not deploy, keep everything deployable from the PC, keep D1 migrations additive (0001 to 0003 exist) and add a new Durable Object migration tag for any class change. Goals in order: (1) Longer ladders: extend the science, history and geography ladders to at least 35 steps and reading and writing to at least 40, covering the 9-11, 12-14 and 15-17 milestones, each step with a LEARN IT lesson in two framings, probes and tests, keeping the graph acyclic. (2) Content: at least 10 more items per band for reading and writing in 9-11, 12-14 and 15-17, and maths 12-14 and 15-17. (3) Hindi and Gujarati: every LEARN IT lesson of the 3-5 and 6-8 bands, lazy per language, validated as in D-080. (4) A printable ladder report for parents and teachers per child and subject (secure, assumed, next, last reviewed), and a class summary at the end of a class-mode lesson (answer chart per question, no names). (5) Keep the web entry at 185 KB gzip or less. Keep the rule that every e2e test that signs up deletes its account (the no-leftovers check must pass), keep all tests green, add tests for new work, keep CI passing, update docs/STATUS.md with test numbers, content counts per subject and band, ladder steps per subject, what the owner should open in the review edition and a new Next session prompt with no double quotes in it (put anything left over at the top of it), then fast-forward main to your branch and push both. Never commit secrets, account IDs, database ids, personal data or the owner name or email; the repo is public. Do not add a licence. Do not call any paid AI API; the AI tutor stays off and hidden.
