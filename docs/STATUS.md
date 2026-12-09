# Status

**Round 11** (unattended cloud run, 2026-12-09). Branch: `claude/sync-race-orphan-fix-krea6t`,
fast-forwarded to `main`. Round 10 was deployed on both editions from the PC (main fe589c6, live e2e
128 of 128). Rounds 1 to 10 are summarised below.

## Live links

- **App and API (normal edition):** https://home-tutor.german-journey.workers.dev
  (Worker `home-tutor`, D1 `home-tutor`).
- **Review edition (owner only, everything unlocked, not indexed):** https://home-tutor-unlocked.german-journey.workers.dev
  (Worker `home-tutor-unlocked`, its own D1 `home-tutor-unlocked`).
- Round 11 is **not deployed yet**: this cloud environment has no Cloudflare keys. From the PC run
  `bash scripts/deploy.sh` (normal) and `bash scripts/deploy.sh unlocked` (review). There is **no new
  D1 migration** (0001 to 0003 still) and **no new Durable Object migration tag**: the Worker's SQL
  changed (D-114) but no table and no Durable Object class changed. Then:
  `E2E_BASE_URL=https://home-tutor.german-journey.workers.dev npx playwright test` and
  `E2E_UNLOCKED_URL=https://home-tutor-unlocked.german-journey.workers.dev npx playwright test --project=unlocked`.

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

## Test results (last local run)

| Check | Result |
|---|---|
| Content validator | **passed**: 1387 items, 989 core, 206 milestones, 305 ladder steps and LEARN IT lessons, 729 pictures, 389 books, every LEARN IT lesson of every band and every 9-11 step practice item in Hindi and Gujarati, 0 errors |
| TypeScript (`tsc --noEmit`, strict) | **passed**: 0 errors |
| Unit tests (Vitest) | **291 / 291 passed** in 31 files; round 10 adds 19 (class letter period and term 3, month view 2, practice chunk choice 1, science, reading and writing ladders 9, practice translations 4) |
| E2E (Playwright, Chromium) | **128 / 128 passed**: phone 69, projector 19, desktop 20, tablet 15, review edition 3, run set-up 1, no-leftovers check 1 |
| Accessibility (axe, WCAG 2 A/AA, serious and critical) | **0 violations**, now also on the month view and on the class letter with its period chips and chart |
| Print | the one-page ladder report, the progress letter (this week, last week and the four-week month view) and the class progress letter (last 30 days and this term, with the chart) each printed with print emulation to an A4 PDF: exactly 1 page |
| Web bundle (`npm run check:bundle`) | entry **162.1 KB gzip** (budget 185 KB), both editions; 178 lazy chunks, the largest 46.6 KB; the twelve practice chunks are 7.7 to 14.0 KB each |

E2E clean-up: every test that signs up deletes its account, and the run fails if any is left. The
no-leftovers check only counts, and only ever looks at example.org test addresses; no test or script
touches any other account. Round 10 adds no sign-ups.

## Content now

- **1405 items**, 1007 of them core. 23 simulations, 42 projects, 46 skill trees, 389 books, 729
  pictures (443 photos and diagrams plus 286 step and activity cards), 20 games, 55 careers,
  emergency numbers for 66 countries.
- **Core subjects, items per band** (LEARN IT lessons included):

| Subject | 3-5 | 6-8 | 9-11 | 12-14 | 15-17 | Ladder steps |
|---|---|---|---|---|---|---|
| Maths | 34 | 40 | 47 | 42 | 38 | 97 |
| Science | 26 | 28 | 32 | 34 | 32 | 49 |
| Reading | 27 | 26 | 23 | 22 | 22 | 45 |
| Writing | 19 | 31 | 24 | 22 | 23 | 42 |
| History | 31 | 42 | 47 | 48 | 46 | 36 |
| Geography | 32 | 39 | 46 | 48 | 42 | 36 |

- **Ladder steps per band** (3-5 / 6-8 / 9-11 / 12-14 / 15-17): maths 20 / 26 / 23 / 14 / 14, science
  9 / 11 / 10 / 10 / 9, reading 16 / 11 / 6 / 6 / 6, writing 10 / 14 / 6 / 6 / 6, history
  5 / 7 / 7 / 9 / 8, geography 5 / 7 / 8 / 9 / 7: **305 steps**. Every milestone of every band is
  served by a step of its band in all six subjects; every step of science, reading, writing, history and
  geography, and every 9-17 maths step, has a LEARN IT lesson, a probe and at least two practice items
  of its own (tested).
- **Country-native history and geography items per band** (3-5 / 6-8 / 9-11 / 12-14 / 15-17):
  India 6 / 9 / 9 / 8 / 8, UAE 6 / 8 / 9 / 9 / 6, UK 8 / 8 / 10 / 10 / 10, US 8 / 9 / 11 / 12 / 12,
  Pakistan 8 / 10 / 10 / 10 / 10.
- **Translations:** Hindi and Gujarati titles for 186 items each, full lesson text for 34 top items
  each, **all 305 LEARN IT lessons of every band**, **all 98 practice items of the 9-11 steps** and
  **all 108 practice items of the 12-14 steps** (lazy per subject and tier). Other practice items stay
  English.

## What to open in the review edition (after deploying)

1. **Hindi or Gujarati 12-14 practice:** switch the language in Family settings, then with the
   13-year-old (or View as 13) open a 12-14 ladder step and one of its practice activities, for
   example a map-scale or equation activity (maths), a latitude and longitude activity (geography) or a
   source activity (history): title, steps, hook and check are in the language.
2. **School calendar:** Classroom, a group, Class letter for families, This term: pick the month and day
   your school year starts and the term length; the period line changes; reopen the letter on another
   device after a sync and it is the same. Print preview: one A4 sheet, the calendar picker hidden.
3. **Steps in the month view:** parent area, a child, Progress letter, Four weeks: under the lessons
   table, the ladder steps passed in those weeks per subject. Print preview: one A4 sheet.
4. **Young history and geography practice:** with a 4-year-old or 7-year-old (or View as), open the
   History or Geography ladder and a step such as Then and now, Position words or Seasons: each now has
   two practice activities.
5. **Account delete during a sync:** nothing to see; the live e2e plus the D1 command under Not done
   confirm no orphan rows.

## Not done or partly done (honest list)

- **Not deployed from here** (no Cloudflare keys); see Live links.
- **The orphan classNote record from the round 10 live e2e is still in the normal database.** No
  script removes it, because nothing may touch accounts that are not example.org test accounts and an
  orphan has no address to check. If the owner wants it gone, from the PC (normal edition only):
  `npx wrangler d1 execute home-tutor --remote --command "DELETE FROM records WHERE account_id NOT IN (SELECT id FROM accounts)"`
  (it removes only rows whose account no longer exists). Running the same with `SELECT COUNT(*) FROM
  records WHERE account_id NOT IN (SELECT id FROM accounts)` first shows how many there are.
- **Translations need a native speaker:** UI strings, 186 titles, 34 item lessons, all 305 LEARN IT
  lessons and the 206 practice items per language were drafted by helper agents with gender-neutral
  wording. Terms to check this round: mean and average (maadhya and ausat; madhyak and sarasari), the
  card suits, 100 million years kept as million, the English passages and quoted options in the 12-14
  reading and writing items (kept in Latin letters with a gloss), Hindi first-person glosses written as
  both forms (karta or karti), and the earlier lists (chance words, sequence and common difference,
  discriminant, gradient and intercept, provenance and corroboration, tricolon and anaphora and so on).
- **Practice items** of the 3-8 and 15-17 steps (other than the 34 top items) are still English only;
  the 9-11 and 12-14 ones are translated.
- **Step titles** on the letters (the month view's steps passed, the ladder summary) are in English
  even when the UI is Hindi or Gujarati.
- **Pictures:** the 286 cards are original diagrams drawn from the lesson text (English only), not
  photographs; free photo sites still throttle the sandbox.
- **Class mode, class notes, Teach together and the class letter** are tested locally (in-memory
  Durable Object and SQLite), not on Cloudflare in this round; class mode needs the teacher signed in.
- **Class ladder overview and class letter** count only children of the family's own groups on this
  device.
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

HOME TUTOR - BUILD ROUND 12 (unattended cloud run). Left over from round 11: the native-speaker review of the Hindi and Gujarati text; practice items of the 3-8 and 15-17 ladder steps are still English only; ladder step titles on the letters stay English in Hindi and Gujarati; the orphan classNote record of the round 10 live e2e may still be in the normal database (the owner can remove it with the D1 command in docs/STATUS.md, no script may). Nobody is watching: never ask questions, decide yourself and record each decision with its reason in docs/DECISIONS.md, and push your branch after every finished step (a save point at least every 15-20 minutes). Read docs/STATUS.md, docs/PLAN.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/LADDERS.md and docs/CURRICULUM.md first, then the brief docs/brief/MASTER_PROMPT_V2.md where needed. Work on a new claude/ branch from main. Up to 5 parallel helper agents are fine for research and content; you integrate and verify their work, and have an independent helper recheck every maths answer. Both editions are deployed from the owner's PC with bash scripts/deploy.sh and bash scripts/deploy.sh unlocked; this cloud environment has no Cloudflare keys, so do not deploy, keep everything deployable from the PC, keep D1 migrations additive (0001 to 0003 exist) and add a new Durable Object migration tag for any class change. Every new write of a row keyed by an account id must stay conditional on the account existing in the same statement (D-114). Sign-up is rate-limited to 10 per hour per IP, so keep the number of e2e sign-ups per run where it is or lower. The review edition database holds the owner's own real account (with a passkey and progress records): no test, script or clean-up may touch accounts that are not example.org test accounts, and the no-leftovers route must only count or delete example.org test accounts. Goals in order: (1) Translations: Hindi and Gujarati titles, summaries, steps, hooks and checks for the practice items linked from the ladder steps of the 15-17 band (a third tier of lazy per subject chunks next to the 9-11 and 12-14 ones, each under 60 KB gzip, validated by scripts/practice-i18n.ts, laid over the English so answers never change). (2) Hindi and Gujarati ladder step titles where the letters and the ladder screens show them (a small lazy chunk per language, not in the entry). (3) Maths ladder: check every 3-8 maths step has a LEARN IT lesson, a probe and two practice items of its own, as rounds 10 and 11 tested for the other subjects; add what is missing. (4) Teacher tools: show the school calendar term dates (start and end) on the class report as well as the class letter. (5) Keep the web entry at 185 KB gzip or less. Keep the rule that every e2e test that signs up deletes its account (the no-leftovers check must pass and must only ever count or delete example.org test accounts), keep all tests green, add tests for new work, keep CI passing, update docs/STATUS.md with test numbers, content counts per subject and band, ladder steps per subject, what the owner should open in the review edition and a new Next session prompt with no double quotes in it (put anything left over at the top of it), then fast-forward main to your branch and push both. When you have finished and pushed main, stop; the owner's PC deploys and runs the live e2e. Never commit secrets, account IDs, database ids, personal data or the owner name or email; the repo is public. Do not add a licence. Do not call any paid AI API; the AI tutor stays off and hidden.
