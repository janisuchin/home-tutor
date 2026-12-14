# Recheck notes: sc-1214-c01, c02, c03 (science, ages 12-14, round 23)

I checked these as an independent helper. Backups of the files as written are in
`recheck/backup-sc1214/`. For every question I worked the answer out myself, then compared it
with the `answer` index and read the explanation. I recomputed all the arithmetic by script:
means, ranges, ratios, magnifications, mm/µm/nm conversions, pulse ×4, heartbeats and breaths per
day, and the biceps lever force. I also checked the 35 °C graph reading against two smooth fits.

- **Questions recomputed:** 179 (c01 60, c02 59, c03 60). Every answer index is right. No option
  set has a second right answer. Every explanation agrees with its answer, but two of them named
  options by position (fixed).
- **Worked examples recomputed:** 36 (12 per chapter). All final answers are right.
- **Checker:** `check-chapter.ts` prints `ok` for all 3 files. The tests have 12 questions each;
  the brief says 8-10, but the checker accepts 12, so I left them.
- **Fixes:** 22 in total. Wrong answer 0, ambiguous options 0, wrong fact 6, safety 8, wording 8.

## Figures and points confirmed correct (no change needed)

- **Sugar-cube means:** 126, 96, 75, 59 and 46 s at 10-50 °C. The 40 °C row (58, 60, 83) gives
  59 s without the anomaly and 67 s with it. "About 66 s at 35 °C" fits the data: a smooth curve
  through the five means gives 66.5 s, and an exponential fit gives 66.7 s. The claim "all other
  ranges 4 s or less" matches the table (4, 4, 2, 2, 2). The page 3 prediction "the time will at
  least halve" also fits (126 → 46).
- **Bouncing ball:** 31/50 = 0.62, 121/200 = 0.605 ("about 60 %"). 121/31 = 3.9 ("about four times").
- **c02 sizes and magnification:**
  - Onion cell 250 µm, ×100 → 25 mm.
  - Light microscope best about ×1500; electron microscope ×1 000 000 or more.
  - Bacteria 1-5 µm, viruses 20-300 nm (1 µm = 1000 nm). Red blood cell about 7 µm.
  - About 30 million million cells of more than 200 kinds.
  - Hooke 1665, cork, Latin *cella*. Van Leeuwenhoek 1670s. Schleiden and Schwann 1838-39.
  - Hundreds of millions of bacteria in a teaspoon of soil.
  - A nerve cell from the bottom of the spine to the toes.
  - Viruses are described as not cells. No vaccines, medicines or antibiotics anywhere.
- **c03 figures:**
  - Small intestine about 6 m. 300-500 million alveoli, 50-75 m².
  - Breathed-out air 16 % oxygen and 4 % carbon dioxide (5/21 = 0.24, "about a quarter").
  - Heartbeats: 70 × 1440 = 100 800 ("about 100 000 a day"). Breaths: 12-20 a minute gives
    17 280-28 800 a day ("around 20 000").
  - Newborn about 270-300 bones; adult 206.
  - Biceps lever: 10 N × (30 to 35 cm)/(4 to 5 cm) = 60-87.5 N, which fits "about 60-90 N".
  - Resting pulse 60-100 at 12-14, worded as "says little about anyone's health or fitness".
  - The iodine and Benedict's tests are described only as school lab tests, with eye protection,
    not at home. No reproductive system.
  - No `learn` line promises nutrition or food tests. `plan` equals the lesson titles in all three
    chapters.
- **Safety already present:**
  - Pulse activity: stop if dizzy, sick or very short of breath; skip if a doctor has said no hard
    exercise.
  - Chewing: a food the child already eats safely.
  - Model-lung balloons: choking and latex.
  - Microscope: slides and cover slips by the edges, an adult clears broken glass, never point a
    mirror at the sun.
  - c01 lessons 2 and 4 hot water: an adult pours it, 50 °C or below, mugs on a tray.

## Fixes (file, where, what was wrong, what I changed)

### sc-1214-c01 (working scientifically)

1. **L1 page 3 check, explanation:** "The first option is a hypothesis ... The third is a fact".
   The app shuffles options, so on screen this could point at the wrong one. It now says "The
   sentence with 'because' is a hypothesis ... 'Light is a form of energy' is a fact". (wording)
2. **Test 1, explanation:** "The second is a fact and the third is too vague". It now says "'Bread
   is made from flour' is a fact, and 'something will happen' is too vague to test". (wording)
3. **L1 activity, step 2 and safety:** the child poured the hand-warm water, and the safety line
   only said an adult "runs it and checks it". Step 2 now says "The adult pours 100 mL of
   hand-warm water into the other." The safety line now says "well below 50 °C; an adult runs it,
   checks it and pours it". (safety)
4. **L1 activity, materials:** the cups were "2 clear glasses or plastic cups"; glass can break.
   Now "2 clear plastic cups (or sturdy glasses)", and the L1 tutor prepare line says the same.
   (safety)
5. **L2 activity, step 2:** it now ends "...and pours it into the mug", so it is clear the adult
   pours. The safety line already said the adult pours all the water. (safety)
6. **L2 page 1:** "Most school investigations use at least five values..." was a claim about the
   world that cannot be checked. It now says "In a school investigation, aim for at least five
   values of the IV and three repeats of each". (wording)
7. **Kofi's results labelled as made-up example data:**
   - L3 page 1 now calls the table "a set of example results made up for this chapter (your own
     numbers will be different)".
   - L3 page 5 now says "Kofi's example means".
   - The L3 activity materials, the L3 tutor prepare, the L4 activity materials and the L4 tutor
     prepare now say "Kofi's class example results". (wording / made-up data labelled)
8. **L3 example 2, step 1:** the step began "3.1 cm does not fit...", which on screen reads like
   "1. 3.1" (a sub-step number). It now says "The 3.1 cm plant does not fit...". (wording)
9. **L4 example 2, steps 1-2:** they began "Problem 1:" and "Problem 2:", so the step started with
   its own number and would show "1. Problem 1: ...". Both now say "Problem: ...". (wording)

### sc-1214-c02 (cells, tissues and microorganisms)

10. **L1 hook:** "Your hand ... is made of millions of living cells" was a large understatement (a
    hand has tens of billions of cells). It now says "billions". (wrong fact)
11. **L2 page 2:** "Only cells that get light have chloroplasts: leaf cells have many" was not
    right, because most leaf surface (epidermis) cells have none. It now says "Only parts of a plant
    that get light have chloroplasts: many leaf cells are packed with them, but root cells and the
    onion skin ... have none." (wrong fact)
12. **L2 page 4, text and board:** "Only plant cells have a cell wall..." contradicted page 3, which
    says fungi and most bacteria have walls too. The text now says "Of the two, only plant cells
    have a cell wall...". The board now says "PLANT ONLY (not in animal cells): ...". (wrong fact /
    consistency)
13. **Test 5, question:** "Which three parts are found only in plant cells?" clashed with the same
    point (fungi and bacteria have walls). It now asks "...found in plant cells but not in animal
    cells?" The answer is unchanged. (wording)
14. **L2 activity (cell model), safety:** the water-filled balloon had a choking line but no latex
    line. Added "Anyone with a latex allergy uses a latex-free balloon." (safety)
15. **L2 tutor prepare:** the warm-water diffusion demonstration had no note on who pours. It now
    says "(you pour the warm water, well below 50 °C)". (safety)
16. **L3 page 4:** "The heart ... contains ... nerve tissue to control the beat" was wrong, because
    the heart's own pacemaker (specialised muscle) starts each beat and nerves only change the rate.
    It now says "nerve tissue that carries messages to speed the beat up or slow it down". (wrong
    fact)
17. **L4 activity (yeast), step 3 and safety:** the child added the warm water, and the safety line
    only said "checked by an adult". Step 3 now says "The adult adds 100 mL of hand-warm water...".
    The safety line now says "An adult runs, checks and pours the warm tap water: no hotter than a
    comfortable bath and never above 50 °C. Never use boiling water...". (safety)

### sc-1214-c03 (human body systems)

18. **L2 page 3, text and board, and the tutor mistakes line:** "The lungs themselves have no
    muscles" was wrong, because the airway walls contain smooth muscle. It now says "The lungs
    cannot move by themselves" (board: "The lungs cannot move by themselves: they follow the
    chest"; mistakes line: "the lungs cannot move on their own"). (wrong fact)
19. **L2 activity (model lung), step 3:** the child cut the balloon, though the materials say
    "scissors (adult only)". It now says "Tie a knot in the neck of the second balloon; the adult
    cuts off its wide end." (safety)
20. **L3 activity (pulse), safety:** stepping on the bottom stair had no fall line. Added "and hold
    the banister if you step on a stair". (safety)
21. **L4 page 3:** "Tendons do not stretch" is not quite right; tendons stretch a little. It now
    says "Tendons hardly stretch". (wrong fact, minor)
22. **L4 practice 2, explanation:** "a cup in the shoulder" now says "a cup in the shoulder blade".
    The shoulder is the joint; the cup is in the shoulder blade. (wording)

Count, 22 fixes: wrong fact 6 (10, 11, 12, 16, 18,
21), safety 8 (3, 4, 5, 14, 15, 17, 19, 20), wording 8 (1, 2, 6, 7, 8, 9, 13, 22).

## Looked at and left as written

- **"(a)", "(b)", "(c)" at the start of example steps** (c01 L2 ex2, L3 ex3; c02 L4 ex1; c03 L4
  ex2). They label the parts of the problem, not step numbers.
- **c02 L2 page 5, tea bag in hot water given as diffusion.** This is the usual school example,
  though convection also helps in hot water. Example 3 and the tutor demonstration use the cleaner
  food-colouring test.
- **c02 L2 page 3, "some nerve cells are more than a metre long".** True for the longest adult
  sensory nerve cells.
- **c03 L4 page 1, bone marrow "such as the hip bones and the thigh bone".** The upper thigh bone
  keeps red marrow, and children have more of it.
- **c03 L2 page 4, "a little smaller than a badminton court".** A doubles court is about 82 m², so
  this fits 50-75 m².
