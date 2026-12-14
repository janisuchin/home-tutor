# Recheck notes: sc-911-c01..c03 and ma-1214-c01..c03 (round 23)

Checker: independent helper. Method: dumped each chapter without the answer marks
(recheck/tools-sm/dumpall.js), worked every question myself and wrote my answers to
recheck/tools-sm/my-*.json, then compared them with the answer index by script (compare.js).
After that I read every explanation, then rechecked the arithmetic claims with a short node script
(46 sums: means, BIDMAS lines, prime factorisations, HCF/LCM, standard form, the rug, estimates,
fuel cost, Earth/Moon ratio and so on).

- Questions recomputed: 382 (sc-911: 59 + 63 + 64; ma-1214: 67 + 65 + 64). My answers matched the
  index on all 382. No option set had a second right answer. Every explanation agrees with its answer.
- Worked examples recomputed: 72 (12 per chapter). All final answers correct.
- Checker run: `check-chapter.ts` prints ok for all 6 files.

## Fixes (file, where, what was wrong, what I changed)

### sc-911-c01 (fair tests and the mean)
1. L1 example 3 (method steps): each step started with "1. ", "2. ", "3. ", and the app already
   numbers example steps (src/ui/Course.tsx), so it would show "1. 1. Lean a board...". Removed the
   inner numbers. (wording)
2. L3 page 1: the ramp table (means 25, 51, 76, 100 cm) was not called example data. Now "a table of
   example results ... (your own numbers will be different)". (wording / made-up data labelled)
3. L3 page 5 text and board: Kofi's floors (carpet 40, wood 95, tiles 110 cm) are now called his
   example results. (wording / made-up data labelled)

### sc-911-c02 (classifying living things, keys)
4. L2 page 2: "Amphibians, such as frogs, toads and newts, have smooth, moist skin". Toads have
   bumpy, warty skin, so "smooth" is wrong for one of the named examples. Now "have moist skin with no
   scales" (frog questions that say "smooth, moist" for a frog are fine and unchanged). (wrong fact)
5. L4 example 2 (sparrow/goat/frog/cobra key): steps began "1. Does it have feathers?" etc. and would
   display as "2. 1. Does it have feathers?". Now "Question 1: ... go to question 2." and so on.
   (wording)

### sc-911-c03 (life cycles)
6. L3 page 4: Arjun's cress results (A 18/20, B 0/20, C fridge 2/20, D light 19/20 after 5 days) are
   now called example results, and the page says the child's own numbers will differ. The results
   still give one clear answer for water, warmth and light. (wording / made-up data labelled)
7. L2 page 5 text and board: the remember box says "bulbs, runners, tubers or cuttings", but the word
   "tuber" was never taught. Page 5 now says "A potato is a tuber, a swollen underground stem, and
   its 'eyes' sprout..."; the board line now reads "Tubers: potato 'eyes' sprout into new plants".
   (wording)
8. Test 10 explanation: "Mammal young are born and fed on their mother's milk" said that all mammals
   give birth, which clashes with the platypus in chapter 2. Now "In most mammals the young are born
   and then fed on their mother's milk". (wrong fact, explanation only)

### ma-1214-c01 (integers)
9. L4 page 2: "Scientific calculators follow this rule ... Most scientific calculators have a special
   (-) key" said every calculator works this way. Now "Many scientific calculators follow this rule ...
   Many scientific calculators have a special (-) key ... Calculators differ, so test yours with (-3)^2
   and -3^2." Board line now starts "on many scientific calculators:". (wording / calculator claim)
10. L4 tutor step "type (-3)^2 and -3^2 on the calculator": added that many scientific calculators
   show 9 and -9 but some phone calculators do not follow the rule, which is why the brackets matter.
   (wording)

### ma-1214-c02 (primes, powers, standard form)
11. L4 page 6: "Calculators use standard form when an answer is too long" is now "Many scientific
   calculators switch to standard form when ...". The 4.5E12 line already said "may appear". (wording)
12. L4 activity card: the virus was 1 × 10^-7 m on the card but "about 0.000 000 12 m" (1.2 × 10^-7)
   in test 9. Card now says "a virus about 1.2 × 10^-7 m". The card order is still clear (virus <
   red blood cell < hair < sand < person < Everest < Earth < Sun distance). (consistency)

### ma-1214-c03 (fractions, decimals, rounding, rational/irrational)
13. L1 page 2: "A calculator rounds its last digit, so 2/3 shows as 0.6666666667" is now "Many
   calculators round the last digit they show, so 2/3 may appear as ..." (some cut the digits off and
   show 0.6666666). The activity line a2 now says the same. (wording / calculator claim)
14. L4 hook: "the ancient Greeks ... looked at the diagonal of a square with sides of 1 metre. Its
   length, √2 m" used metres, which the ancient Greeks did not have. Now "a square with sides of length
   1. Its length, √2, ...". (wrong fact, small)

Fixes by kind: wrong answer 0; ambiguous options 0; wrong fact 3 (4, 8, 14); safety 0;
wording 11 (1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 13; this includes labelling made-up data, calculator
claims and one consistency fix).

## Writer's points: what I decided

Science
- Made-up results: ramp means 25/51/76/100 cm (the steps 26, 25, 24 are right; "about 60 cm" for 12 cm
  is right, the line gives 61), Kofi's floors (110 ÷ 40 = 2.75, so "nearly three times" is fair) and the
  cress dishes all add up and give one clear answer. All three are now labelled as example results.
- "About two million named species": OK (catalogues list roughly 2 million; "millions more" unknown).
- "More than 9 in 10 kinds of animal are invertebrates": OK (about 95-97 percent).
- "Hundreds" of bacteria across a full stop: OK (a full stop is about 0.3-0.5 mm; bacteria are about
  0.5-2 micrometres wide, so a few hundred).
- Coconut drifting for weeks or months; bursting pods a few metres; mint or money plant cuttings
  rooting in 1-2 weeks; chicken egg about 21 days; sea turtle about 100 eggs: all OK.
- Fungi more closely related to animals than to plants: OK. Lily pollen poisonous to cats: OK (the
  safety line is good).
- "Most mammals give birth to live young" with the platypus as an egg-layer: OK; fixed the one
  explanation that said all mammal young are born (fix 8).
- Leaf key: pine (needle) → neem (many leaflets on one stalk, a compound leaf) → hibiscus (toothed
  edge) vs mango (smooth edge). Neem leaflets are toothed too, but neem is caught at question 2 first, so
  each leaf has exactly one path. OK.
- Lilies: "(In lilies, the sepals look just like the petals.)" is right (they are called tepals);
  no change needed.
- Yeast balloon: the safety line already has an adult checking the water is only warm, like a bath, plus
  a balloon choking warning. OK.
- Cress "sold for sprouting", with a warning about coated garden seed and not eating the sprouts: OK.
- Reproduction: plants (flower parts, pollination, fertilisation as "part of the pollen grain joins with
  the ovule") and animal life cycles only. Nothing on humans. "In most mammals the young grow inside the
  mother" is at animal level (cat, calf, foal). OK.

Maths
- Dead Sea shore about -430 m, Everest 8 849 m: OK.
- Red blood cell 7 micrometres, bacterium 2 micrometres, hair 80 micrometres, sand grain 5 × 10^-4 m,
  Earth diameter 1.3 × 10^7 m, Moon 384 400 km, Sun 1.5 × 10^8 km (and 1.5 × 10^11 m on the card),
  light 3 × 10^5 km/s, Jupiter 7.8 × 10^8 km (7.8 ÷ 1.5 = 5.2): all OK.
- Virus: made consistent at about 1.2 × 10^-7 m (fix 12).
- Earth 6 × 10^24 kg and Moon 7.3 × 10^22 kg: 6 ÷ 7.3 = 0.82, so about 82 times. OK.
- Calculator descriptions now say "many" (fixes 9, 10, 11, 13). The 4.5E12 page already said "may".
- Recurring decimals: the book writes 0.333... and "0.3 recurring", and names dots (England, Singapore)
  and bars (USA, India). OK. BIDMAS, BODMAS and PEMDAS are all named (c01 L4 p1). Powers use ^ in all
  three maths chapters, √ and ∛ for roots. OK.

## Three most serious problems found
1. sc-911-c02 L2 page 2 said toads have smooth skin (fix 4): a small wrong fact taught as a rule.
2. sc-911-c03 test 10 explanation said all mammal young are born (fix 8), which clashes with the
   platypus taught in chapter 2.
3. ma-1214-c01 L4 page 2 and ma-1214-c03 L1 page 2 presented one calculator's behaviour as true for all
   (fixes 9 and 13). On a phone calculator a child could see -3^2 give 9 and be confused.
(The double-numbered example steps in sc-911-c01 L1 ex3 and sc-911-c02 L4 ex2 were the most visible
display problems.)

No wrong answers and no ambiguous option sets were found in these six chapters. Nothing was edited
inside the home-tutor folder (its git status is clean).

## After the restart (2026-12-14)
The recheck was already complete before the restart. I confirmed that all 14 fixes are in the six chapter files, re-ran check-chapter.ts (ok for all six files) and confirmed that the home-tutor git status is still clean. No further changes.
