# Recheck notes: science ages 15-17, chapters 1-3 (round 23)

Files fixed in place, all in `C:\Users\DELL\AppData\Local\Temp\claude\s\553758514181\scratchpad\r23\chapters\`:
`sc-1517-c01.json`, `sc-1517-c02.json`, `sc-1517-c03.json`.
Originals backed up in `C:\Users\DELL\AppData\Local\Temp\claude\s\553758514181\scratchpad\r23\recheck\backup-sc1517\`.
Fix script: `C:\Users\DELL\AppData\Local\Temp\claude\s\553758514181\scratchpad\r23\recheck\tools-sc1517\apply-fixes.js` (+ `fix2.js`).
The files were saved with standard 2-space JSON formatting (the writer had put small objects on one line); content, ids and shape are unchanged except for the edits below.

Checker: `check-chapter.ts` prints `ok` for all three (c01 4 lessons, 20 pages, 12 test questions; c02 4 / 21 / 12; c03 4 / 23 / 12).

## What was recomputed

- 186 questions worked from scratch before looking at the answer index (c01 63, c02 62, c03 61: warm-ups, page checks, together, practice, test).
- 36 worked examples, every step and answer (12 per chapter).
- Every calculation on teaching pages, board lines, activities and tutor stretch questions: means, half-range uncertainties, 1.45 ± 0.03 s per swing, standard form (1.5 × 10¹¹, 8 × 10⁻⁶, 4.5 × 10⁻⁴ m = 450 µm, divisions with powers), significant figures (0.0503, 0.004 562, 23 487, 0.028 739, 0.006 049, 100 ÷ 12.6), gradients (0.7, 0.85, 2, 4, 8, 0.5 cm³/s), magnifications (×400, ×40, ×400, 90 µm, 60 µm, ×25 000, 12 mm = 1.2 × 10⁻² m, 50 µm, 30 µm, 20 mm, ×20 000, ×50 000, 2.5 mm ribosome image), 2ⁿ cell counts (16, 32, 64, 512), % in mitosis (6 %, 8 %, 5 %, 72 min, 2 h), SA:V (6:1, 3:1, 2:1, 1.5:1, 1.2:1, 1:1, 64 cubes 6:1 and four times the area), % change in mass (+12 %, −15 %, −10 %, +15 %, −12 %, +9 %), enzyme rates 1 ÷ t (0.025, 0.0083, 0.033, 0.011, 0.02 per s), pulse and breathing rates (84, 76, 76, 88, 68 bpm; 20 and 18 breaths/min), 5040 cm³/min, 7.5 L/min, potometer and mass-loss rates (9, 5, 15, 7 mm/min; 1.2 and 1.5 g/h; 4 mm³/min).
- Pendulum figures are physically consistent: 20 cm gives about 9.0 s and 60 cm about 15.5 s for 10 swings (T = 2π√(L/g)).
- No answer index pointed at a wrong option. Every option set now has exactly one right answer.

## Facts checked against the brief (all already correct unless listed under fixes)

Light microscope about ×1500 and about 200 nm; electron microscope below 1 nm and over ×1 000 000; ribosome about 25 nm; red blood cell 7-8 µm (c02 example uses 8 µm; c01 hook 0.000 008 m); bacterium 1-5 µm; villi up to about 1 mm; alveoli hundreds of millions and over 50 m²; about 100 000 heartbeats a day; inhaled 21 % O₂ and 0.04 % CO₂, exhaled about 16 % and 4 %; often over 90 % of water lost by transpiration; trees over 80 m; chromosome numbers 46, 14, 78; veins look blue because of how skin absorbs and scatters light. Hooke 1665 cork is right. Bile made in the liver, stored in the gall bladder; amylase from salivary glands, pancreas and small intestine; stomach protease optimum about pH 2.

Scope: nothing on reproduction, embryos, medical uses or health advice. White blood cells appear only as "part of the body's defence system" (c03 L3). Stem cells: bone marrow and meristems only, no medical uses.

Enzymes: c02 `learn`, `words`, `bigIdea`, `hardPart` and `teachTip` no longer mention enzymes; c03 `learn`, `words` (enzyme), `bigIdea`, `hardPart` (heat does not 'kill' enzymes) all match the lessons. `plan` equals the lesson titles in all three files.

Potato osmosis practical: no crossing point is stated as a fact anywhere; the activity asks the student to find their own. (For information only, not added to the chapter: a level teaspoon of salt is about 6 g, so the cups are roughly 0, 0.6, 1.2, 2.4 and 4.8 g per 100 mL.)

## Fixes

### Ambiguous options (2)
- c01 L2 practice 4: "mean of 21, 23, 22, 24 g" keyed 22.5 g, but page 4 teaches "give the mean to the same decimal places as the readings", so 23 g (also an option) was just as defensible. Changed the data to 20, 23, 22, 23 g (mean exactly 22 g); options 22.5 g / 22 g / 88 g / 23 g, answer still index 1; explain updated.
- c01 L2 practice 6: same problem (31.5 s keyed, 32 s offered). Changed the last reading 33 → 31 s (mean without the anomaly exactly 31 s; with it 164 ÷ 5 = 32.8 s); options 32.8 s / 35 s / 31 s, answer still index 2; explain updated.

### Wrong fact or method (5)
- c01 L4 activity step 2: said reading a paused video avoids parallax. What avoids parallax is holding the camera level with the ball; reworded.
- c02 L2 hook: "A few years later ... Leeuwenhoek saw living bacteria" (bacteria first seen in 1676, 11 years after 1665): now "About ten years later".
- c02 L3 page 5: "Growers clone ... a favourite apple variety or bananas ... this way" (by cuttings). Apples are grafted and bananas grown from suckers or tissue culture: now "from cuttings or other small pieces of the parent plant".
- c03 L1 activity: the step said to place a piece of pineapple on the jelly "in each labelled cup", which put fruit on the control cup too. Now: fresh piece in its cup, tinned piece in its cup, nothing on the control.
- c03 L3 page 1: "If a blood sample is left to stand, or spun fast..., the cells sink" (blood left to stand clots). Now only the spinning version.

### Safety (8)
- c03 pulse, at every place it appeared:
  - `teachTip`: "at wrist and neck" → "at the wrist (the radial pulse) with two fingers".
  - L2 page 4: "at the wrist or the neck" → "such as the radial artery at the wrist".
  - L2 page 6: removed the neck instruction and the claim that the thumb has its own pulse. It now says to use two fingers (not your thumb), just below the base of the thumb (the radial pulse), and to stop and sit down if dizzy.
  - L2 activity steps: the neck readings are replaced by a second wrist set (15 s × 4 compared with 30 s × 2, which also keeps the uncertainty comparison).
  - L2 activity safety: now "wrist only; if you feel dizzy at any time, stop and sit down".
- c03 L4 activity (celery and fan): an adult sets up and plugs in the fan; glasses of water kept away from the fan, cable and socket; never touch them with wet hands.
- c01 L2 activity (pendulum): an adult now checks that the support cannot tip, slip or fall (L1 already had this).
- c02 L1 activity (model cell): balloons and burst balloon pieces added to the choking warning.

Other safety lines checked and fine: an adult cuts the potato cylinders (corer and knife) and the solutions must not be drunk; an adult cuts the herb cutting and the celery; an adult handles the kettle, hot jelly and knife; small parts (beads, peas, rice, seeds, sugar cubes and dice) are kept from young children; ball-drop activity says do not climb.

### Wording (10)
- Explanations that referred to options by position (the app shuffles options):
  - c01 L1 page 1 check ("The first ... the third ...");
  - c01 L1 practice 4 ("The first ... the third ...");
  - c03 test 7 ("The first statement ... the third ...").
  Each now names the content instead.
- Steps that opened with a number:
  - c01 L2 example 2 step 1 ("12.4 °C does not fit ...") now starts "The reading of 12.4 °C ...";
  - c01 L3 example 1 step 4 ("4.5 × 10² = 450." looked like "4.") now starts "Write it as an ordinary number: ...".
- c01 `hardPart`: used "reliable", a term the lessons do not teach; now says repeats show whether results are repeatable and reduce random error.
- c02 L4 page 5: the potato masses are now labelled as examples ("For example, ..." in the text, "Example:" on both board lines).
- c02 L4 tutor stretch: the crossing points 0.8 and 1.0 g per 100 mL are now marked "suppose (example values, not real data)".
- c02 L4 practice 3: the explanation said "a longer distance" but the option is "a thicker membrane"; it now says "a thicker membrane (a longer diffusion distance)".
- c03 L1 pineapple and jelly:
  - the materials now say gelatin comes from animals (the agar note is kept);
  - a new first step tells families who do not use gelatin to watch a video or use a labelled example result instead (runny jelly and fruit sunk a few mm under fresh pineapple; tinned and control stay firm);
  - the same note is in `tutor.prepare`.

## Left as is (for the caller)
- c02 `boards`: the Cambridge entry still lists "B5 enzymes". The writing brief says `boards` must be kept exactly, so I did not change it, even though the enzymes topic is now in c03.
- Superscripts (10⁻⁶, cm³, m²) are used throughout. That is normal in science, and the checker accepts them.
