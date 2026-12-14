# Recheck notes: sc-1517-c04, sc-1517-c05, sc-1517-c06 (round 24)

Checker: independent helper. I backed up the three chapter files before editing. Then I read every page,
board line, worked example, activity and tutor script line by line, and worked out every question and
every calculation myself before looking at the answer index. I compared each chapter with its syllabus
entry in the science 15-17 book, checked every "chapter n" and "lesson n" reference against what that
chapter or lesson really teaches (chapters 2, 3 and 7 of the book, and lessons inside each chapter),
and checked every item in the writer's doubts list.

- Questions recomputed: 199 (sc-1517-c04: 63, sc-1517-c05: 62, sc-1517-c06: 74), counting warm-ups,
  page checks, together, practice and test. My answers matched the answer index on all 199. No answer
  pointed at a wrong option, every explanation agreed with its answer, and no option set had a second
  right answer. No explanation names an option by its place.
- Worked examples recomputed: 39 (12 + 12 + 15). All were correct; one in sc-1517-c05 had its numbers
  changed to follow a safety fix (fix 16 below).
- Other numbers recomputed: the balanced equations for photosynthesis, aerobic respiration and
  fermentation (C 6, H 12, O 18; and C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂), inverse-square light intensities
  (0.01, 0.0025, 0.0044, 0.0011, factors of 4 and 9), rates (12, 4, 0.9, 0.6, 5, 12, 15 per minute;
  0.0083 and 0.0033 per s, a ratio of 0.4), the {cur} sums (+150, −50, −20), air per minute (7.5 L and
  45 L, six times), the ruler-drop table from t = √(2d/g) (5 cm 0.10 s, 10 cm 0.14 s, 15 cm 0.17 s,
  20 cm 0.20 s, 25 cm 0.23 s, 30 cm 0.25 s: all correct to 2 decimal places), mean distances (15 cm,
  10 cm), impulse speeds and times (100 m/s; 0.02 s and 1000 times), blood glucose sums (rise 40, 50 %,
  0.67 per minute, 30 %, 25 %), cooling rates, base pairing (TAACGTGC, CTAG, AATCG), bases and amino
  acids (300, 750), Punnett squares (1 TT : 2 Tt : 1 tt, 3 : 1, 1 : 1, all Tt), expected counts (10, 20
  and 10 of 40; 100 of 400; 6 and 2 of 8), Mendel's ratios (787 ÷ 277 = 2.84; 5474 ÷ 1850 = 2.96),
  (3/4)⁴ = 81/256 ≈ 0.32, leaf means and ranges (52 mm and 19 mm; 38 mm and 16 mm), percentages
  (10 % and 3 %; 15 %; 25 %) and the dice model (13.5 cm).
- Checker run: check-chapter.ts prints ok for all three files after the fixes (sc-1517-c04: 4 lessons,
  24 pages, 10 test questions; sc-1517-c05: 4, 22, 10; sc-1517-c06: 5, 28, 10).

## Fixes (chapter, where, what was wrong, what I changed)

### sc-1517-c04 (photosynthesis and respiration)
1. Lesson 1, page 3 text and board, and practice 8 explanation: van Helmont's tree "gained about 74 kg".
   The science 9-11 book says about 2 kg grew to about 77 kg, a gain of about 75 kg. All three places
   now use those figures (the soil still lost about 57 g). (wrong fact: made to agree with the 9-11 book)
2. Lesson 1 activity, safety: it said to keep the cups "well away from the lamp", but cup A stands under
   the lamp. It now says an adult puts the lamp on a firm surface where it cannot tip into the cup and
   keeps the cable and socket well away from the water, and to dry your hands before touching the lamp. (safety)
3. Lesson 2 activity, safety: the same contradiction (the cup is 10 cm from the bulb). Same rewording. (safety)
4. Lesson 4 tutor step 4 (optional breath count after gentle jogging on the spot): it does not ask for
   fast or deep breathing on purpose, so I kept it, but it now says "only if the student feels well",
   "in a clear space", "breathing normally", and to stop and sit down if dizzy or unwell. (safety)
5. Lesson 1 activity, last step: it named "light, and carbon dioxide" as one independent variable. It now
   says cups A and B differ only in light and cups A and C only in carbon dioxide. (wording)
6. Lesson 2 activity, first step: discs waiting for the 20 cm and 30 cm runs would start to float in room
   light. They now wait in a dark cupboard. (wording: method)
7. Lesson 2 example 1 (pondweed bubbles), lesson 2 tutor stretch (disc times) and lesson 4 example 1
   (yeast bubbles): made-up results are now labelled "(example results)". (wording: house rule, 3 places)
8. Lesson 3, page 1: "animals, plants, fungi and bacteria, including fish and plants, which have no lungs"
   repeated plants. It now says fish and plants have no lungs, yet every one of their cells respires. (wording)
9. Lesson 3 activity, step 6: added that if the boiled-bean jar also changes after a long time,
   microorganisms on the beans may be respiring, which is why the laboratory version uses disinfectant. (wording)
10. Lesson 4, page 4: "at rest and straight after exercise, as in chapter 3". Chapter 3 measured only a
    resting pulse and resting breathing rates, so it now says "using the counting methods from chapter 3". (wording: cross-reference)

### sc-1517-c05 (body control: nerves, hormones and homeostasis)
11. Boards: the England entry said "health, disease and the development of medicines; coordination and
    control" and the Cambridge entry "B10 diseases and immunity; B13 coordination and response". They now
    name only what this chapter teaches: "coordination and control: the nervous system, hormones and
    homeostasis" and "B13 coordination and response". The board names and links are unchanged. (wording: scope, 2 places)
12. Lesson 3, page 1: the definition of homeostasis followed a syllabus sentence almost word for word. Now
    in plain own words: keeping the conditions inside a cell or an organism at the best level for its cells
    to work, whatever changes happen inside or outside the body. (wording)
13. Lesson 3, page 6: "the peak comes once insulin has started to act". Insulin starts working as soon as
    glucose rises; the peak is where removal catches up with absorption. The text and board now say so. (wrong fact)
14. Lesson 3, page 6 board: "0.67 per minute" had no units. It now says 0.67 mg per 100 cm³ per minute. (wording)
15. Lesson 4 activity (two cups and sweat): warm tap water "about 45 °C" is hotter than "comfortably warm".
    It is now water that is only comfortably warm to touch, about 40 °C. The safety line says an adult runs
    the tap, pours the water and checks it is like a warm bath and never hot, and never uses water from a kettle. (safety)
16. Lesson 4 example 2: changed to match the activity. The cups now cool from 40 °C to 30 °C (wet cloth) and
    from 40 °C to 35 °C (dry cloth), giving 1.0 and 0.5 °C per minute, still twice as fast (example results). (wording)
17. Lesson 4 practice 7: "a cup of warm water cooled from 50 °C". It now starts at 40 °C and ends at 28 °C.
    The answer is still 1.5 °C per minute; the wrong option 4.75 is now 3.5 (28 ÷ 8). (wording)

### sc-1517-c06 (inheritance, variation and evolution)
18. Lesson 1, page 1 text and board: "the two chromosomes of a pair carry the same genes in the same order,
    because one chromosome of each pair came from each parent". That is the wrong reason. The page also tied
    inheritance to humans, which is out of scope here. The text now gives the chromosome counts (pea plant 14,
    dog 78, human 46, as in chapter 2) and says the two chromosomes of a pair carry the same genes. Separately,
    it says that in a plant or animal with two parents, one chromosome of each pair came from each parent. (wrong fact and scope)
19. Lesson 1, page 4: "the height of a person" was the example of a characteristic controlled by many genes.
    It is now the milk yield of a cow or the grain yield of a wheat plant. (wording: scope)
20. Lesson 1 practice 4: "How many chromosomes are there in a human body cell?" is now about a pea plant
    (7 / 14 / 28, answer 14; same answer position). (wording: scope)
21. Lesson 1 remember, point 5: "Human body cells have 23 pairs; one of each pair comes from each parent" is
    now about plants and animals with two parents (7 pairs in a pea plant). (wording: scope)
22. Lesson 1, page 2: the school DNA extraction with ice-cold ethanol now says a teacher handles the
    chemicals, so it does not read as a home practical. (safety)
23. Lesson 4 hook: "Darwin ... noticed that small birds on different islands had differently shaped beaks".
    In 1835 he collected the finches, but they were sorted into species only later, back in England. It now
    says he collected small birds with beaks of many different shapes. (wrong fact)
24. Lesson 4, page 6 text and board: it said Linnaeus used kingdom, phylum, class, order, family, genus and
    species. Linnaeus himself used fewer ranks; phylum and family were added later. It now says he built a
    hierarchy of groups inside groups and that today's version of his system uses those seven ranks. (wrong fact)
25. Lesson 4, page 6: Archaea were called "primitive bacteria" in the same paragraph that says they are very
    different from bacteria. They are now "single-celled organisms that look like bacteria". (wrong fact)
26. Lesson 5, page 3 text and board: the breathing problems of flat-faced dogs were given as the example of
    inbreeding pairing up harmful recessive alleles. Those problems come from selecting for the flat face
    itself. The two points are now separate: inbreeding makes harmful recessive alleles more likely to pair
    up, and selecting too hard for one feature can also harm animals (a new board line). (wrong fact)
27. Lesson 5, page 3: the Irish famine of the 1840s was caused by "a mould". It now says potato blight,
    caused by a water mould. (wrong fact: more exact)
28. Lesson 5 practice 2 explanation: "Carrots and potatoes are not related to cabbage" (all plants are
    related). It now says they were not bred from wild cabbage. (wrong fact)

## Fix counts by kind
- Wrong answer: 0
- Ambiguous options: 0
- Wrong fact: 9 (fixes 1, 13, 18, 23, 24, 25, 26, 27, 28)
- Safety: 5 (fixes 2, 3, 4, 15, 22)
- Wording, scope and house rules: 17 (fixes 5, 6, 7 three places, 8, 9, 10, 11 two places, 12, 14, 16, 17, 19, 20, 21)
- Total: 31

## The writer's doubts, one by one
- c04 kept 4 lessons, with "uses of glucose" folded into lesson 1 (page 6 and example 3). The syllabus learn
  point is fully covered, and `plan` equals the lesson titles. Accepted.
- c05 retitled, with a new bigIdea, learn, words, hardPart and teachTip. Nothing on disease, infection,
  immunity, vaccines, medicines, antibiotics, diabetes, diet, weight, puberty or reproduction remains
  anywhere in the chapter (searched word by word), and there are no "covered elsewhere" notes. The main
  glands are the pituitary, thyroid, adrenals and pancreas only. "Gland" is explained on lesson 2, page 1. Accepted.
- c05 boards: reworded (fix 11).
- c06 teachTip (paper DNA model and 40 coin tosses), evidence for evolution (fossils, peppered moths,
  finches, pesticide resistance, no antibiotics) and inheritance with peas and mice only: accepted. The
  genotype options carry labels such as "TT (homozygous dominant)", so no two options differ only in letter case.
- Leaf-disc solution: an eighth of a teaspoon of bicarbonate in 300 mL of water with one drop of
  washing-up liquid is the usual recipe. Correct.
- Yeast optimum "often somewhere between 30 °C and 40 °C": safe as worded.
- Van Helmont: made to agree with the 9-11 book (fix 1). Published after his death in 1648, so "in the 1600s" is right.
- "Plants from hot places usually have higher optimums": correct as a general statement.
- Inverse-square numbers: all correct (see above).
- Red cabbage and bicarbonate indicator with soaked mung beans: the blue-green indicator moves back towards
  purple as carbon dioxide builds up in a closed jar, so it works over some hours. A note about microorganisms
  on the boiled beans was added (fix 9).
- Breath counting: kept with clearer safety wording (fix 4). It involves no fast or deep breathing on purpose.
- Reaction time "often about 0.2 s", impulses "over 100 m/s in some neurones", an axon "sometimes about a
  metre" and a pituitary "about the size of a pea": all correct. The ruler-drop table is correct.
- Blood glucose values (80 to 120 mg per 100 cm³): clearly labelled as example values of a controlled level.
  They mention no illness. Correct.
- Fennec fox ears: large thin ears with many blood vessels lose energy to the surroundings. Correct.
- Warm water: lowered to about 40 °C, comfortably warm, and checked by an adult (fix 15). An adult makes the
  holes in the leaking-cup model (lesson 3 activity, materials, step 1 and safety). Correct.
- Mendel's counts (787 : 277 for stem length, 5474 : 1850 for seed shape), published 1866, rediscovered 1900
  (he died in 1884): correct. Brno, 1850s and 1860s: correct.
- Whale relatives about 50 million years old from Pakistan and India (Pakicetus, Indohyus): correct.
- Bt cotton approved in India in 2002 and now most of its cotton: correct. Pink bollworm resistance to early
  Bt cotton: correct.
- "Much of" cheese chymosin from GM microorganisms: correct.
- Irish famine: made more exact (fix 27). Flat-faced dogs: corrected (fix 26).
- Peppered moth: first dark form recorded near Manchester in 1848, most dark by the end of the 19th century,
  pale forms back after clean-air laws in the 1950s and 1960s: correct. The 1800s are called the 19th century.
- The Grants' 1977 drought on Daphne Major and the deeper beaks of the next generation: correct.
- Ice-cold ethanol appears only in a description of a school laboratory practical, now with a teacher (fix 22).
  No home activity uses rubbing alcohol or any other solvent.
- Money: only in sc-1517-c04 lesson 2, always with {cur}. Made-up results: now all labelled (fix 7).

## Other checks
- Every activity that uses heat, water near a lamp, cutting, small parts or the outdoors has a safety line,
  and an adult does the risky part. The starch test and the DNA extraction are school laboratory descriptions,
  not home activities. Home chemicals are kitchen ones only: bicarbonate of soda, washing-up liquid, red cabbage
  water, yeast, sugar and food colouring.
- Pulse is felt at the wrist (sc-1517-c04 lesson 4). Families are not assumed. No steps start with their own number.
- Cross-references checked and correct: chloroplasts and mitochondria (chapter 2), nerve cells (chapter 2),
  osmosis (chapter 2), plasmids (chapter 2), ribosomes (chapter 2), xylem and phloem (chapter 3), enzymes,
  denaturing and 37 °C (chapter 3), digestion and the pancreas's enzymes (chapter 3), gas exchange (chapter 3),
  respiration (chapter 4, from chapter 5), the carbon cycle in chapter 7 (it is in chapter 7's syllabus), and
  every "lesson n" pointer inside the three chapters.

## Left as is (for the caller)
- Chapter 3 of this book (already written and merged) says on lesson 3, page 1 that white blood cells are part
  of the body's defence system "which you will meet in a later chapter". With the defence topics now left out
  of chapter 5, that half-sentence promises a chapter that does not exist. It should be trimmed in the book
  file. I did not edit the book file.
- sc-1517-c05 lesson 3 hook mentions a big plate of rice and a football match only to show blood glucose
  staying steady. It gives no diet advice, so I left it.
