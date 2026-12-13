# Recheck notes: maths 6-8 c01-c03 and 9-11 c01, c02, c03, c06 (round 23)

Checked line by line: every question worked out before reading the answer index, every worked
example recomputed, every page, board line, activity, safety line and tutor script read. A small
script (recheck/tools-ma/eqcheck.js) also evaluated every "a op b = c" in the files; it found no slip
(its only hits were deliberate wrong sums in "mistakes", remainders and word-number lines). The
picture boards (lines and dots, ten frames, the 15 and 8 brick towers, the 42 bar) were counted too.

- Recomputed: 435 questions (warm-ups, page checks, together, practice, tests; 433 remain after 2 test
  questions were dropped from ma-911-c06) and 81 worked examples, plus every tutor stretch answer.
- Wrong answer indexes found: 0. Every `answer` points at the one right option, no other option is
  also right, and every `explain` shows correct working.
- Checker: all 7 files print `ok` after the fixes.
- Nothing inside the home-tutor folder was edited.

## Writer points, decided

- {cur}10 notes and {cur}1 coins (ma-68-c01 L2): fixed (fixes 1-2), and the same in ma-911-c02 (fix 17).
  ma-68-c03 already said "pieces worth {cur}10 and {cur}1", kept.
- "Children in Singapore, Japan and many other countries learn make ten" (ma-68-c02 L2 hook): KEPT. It is
  clearly true: making ten is in Singapore's Primary 1 syllabus and Japan's Grade 1 course (the "cherry"
  method of splitting to 10).
- "Many shopkeepers count out change in just this way" (ma-68-c03 L3 p4): softened (fix 7).
- 100 square layout: now stated where directions matter (fixes 3, 4, 8).
- ma-911-c01 loose facts: Moscow "can show 10 degrees below zero" kept (worded as "can", true); Dubai
  "is warm" softened (fix 12); Ladakh and Ottawa reworded as examples (fixes 13, 14); Dead Sea shore more
  than 400 m below sea level kept (about 430 m); home freezer about -18 C kept; Moon about 384,000 km kept
  (average 384,400 km); lakhs and crores in India, Pakistan, Bangladesh, Nepal and Sri Lanka kept (all use
  them); many clocks with IIII kept (true, an old clockmakers' habit); Eratosthenes in Alexandria more than
  2,000 years ago kept (3rd century BC, head of the Alexandria library); primes keeping "bank cards safe
  online" softened (fix 21).
- Rounding: halfway rounds up everywhere (45 -> 50, 2,650 -> 2,700, 6,509 -> 7,000, 845 -> 850, 4,550 -> 4,600);
  the "mathematicians agreed" wording softened (fix 11). One billion = 1,000 million (c01 stretch) correct.
  Mixed numbers are written with a space (2 3/4) everywhere in ma-911-c06.
- ma-911-c06 lessons 1-2 (from the model chapter): checked as strictly; all numbers right. Three small
  fixes (23, 24, 26).

## Fixes

### ma-68-c01
1. L2 example 3 (Amara). **Wrong fact (currency).** "{cur}10 notes and {cur}1 coins" is false in many
   currencies (a 1 can be a note, a 10 can be a coin). Now "money pieces worth {cur}10 and {cur}1 (coins or
   notes)"; steps say "{cur}10 pieces" and "{cur}1 pieces". Answer {cur}64 unchanged.
2. L2 practice 8 (Omar). **Wrong fact (currency).** Same: "five money pieces worth {cur}10 each and eight
   pieces worth {cur}1 each". Answer {cur}58 unchanged.
3. L3 page 1 text. **Wording.** Added "The usual one starts with 1 in the top-left corner. The first row, at
   the top, is 1 to 10. The second row is 11 to 20, just under it", so "just below 23 is 33" and "just above
   70 is 60" are true for the square described.
4. L3 activity step 1. **Wording.** Home-made square filled "row by row, starting with 1 in the top-left
   corner", so the colour patterns and the moves match the page.

### ma-68-c02
5. L2 activity step 1 (make-ten race with cards 2-9). **Wording.** Nine card pairs make less than 10
   (2 and 3 ...), where "move counters to fill the first frame" cannot work. Added "(If they make less than
   10, just add them, then turn over two more.)"
6. L3 activity (doubles dice). **Safety.** Added "Dice are small: keep them away from babies and toddlers."
   (the other three activities in the chapter already had a small-parts line).

### ma-68-c03
7. L3 page 4. **Fact softened.** "Many shopkeepers count out change in just this way" became "Some
   shopkeepers count out change this way: they start at the price and count up to the money you gave them."
8. L4 page 1. **Wording.** "On a 100 square, one square down then one square left" now says "On the usual
   100 square, with 1 in the top-left corner" (on a bottom-up square the moves are different).
9. L2 activity step 1 (4 cards make two 2-digit numbers). **Wording.** Cards such as 9, 8, 7, 6 give totals
   like 98 + 76 = 174, past the chapter's range to 100. Added "(If the two tens digits add up to more than 8,
   the total would pass 100: turn over new cards.)" (tens up to 8 keeps the total at most 97).
10. L1 activity (money box). **Safety.** Materials allow real coins; added "If you use real coins, keep them
   away from babies and toddlers, and count them back in at the end."

### ma-911-c01
11. L2 page 1. **Fact softened.** "Mathematicians agreed on a rule: a number exactly halfway rounds up"
   became "The usual rule, used in schools everywhere, is that a number exactly halfway rounds up" (other
   rounding rules exist, for example in banking and computing).
12. L3 hook. **Fact softened.** "in Dubai the same morning is warm" became "on the same morning in Dubai it
   is well above zero" (a Dubai winter morning is mild, about 15 C, which a child may not call warm).
13. L3 page 4 (Ladakh). **Fact worded as an example.** "a March night can be -6 C and the afternoon 4 C"
   became "one March night might be -6 C and the next afternoon 4 C". Difference 10 degrees unchanged.
14. L3 example 1 (Ottawa). **Fact worded as an example.** Now "One winter morning in Ottawa, Canada, the
   temperature at 6 am is -7 C". Answer 2 C unchanged.
15. L3 activity step 1. **Wording.** The thermometer line ran only from -10 to 10, but step 3 clips "today's
   temperature where you live" (often 20-40 C in India, the Gulf and Africa). Now -20 to 40, a mark for every
   degree, a number every 5 degrees.
16. L1 page 5. **Wording.** After "if the groups to the left of the last three digits have two digits each,
   it is the Indian system" added "(Up to 99,999 both systems write a number the same way.)", because 12,345
   fits the rule but is written the same in both.

### ma-911-c02
17. L4 tutor ifStuck. **Wrong fact (currency).** "ten {cur}1 coins ... ten {cur}10 notes" became "ten {cur}1
   pieces make {cur}10, and ten {cur}10 pieces make {cur}100".
18. L1 page 4. **Fact softened.** "Most children find three facts the hardest" became "Many children ...".

### ma-911-c03
19. L1 page 2. **Fact made precise.** "Multiples of 9 make a slanting line ... 9, 18, 27, 36" is only true up
   to 81 (90 sits at the end of row 9 and 99 in row 10), and the activity asks the child to colour all the
   multiples of 9. Now "a slanting line from 9 down to 81".
20. L3 page 2 (sieve). **Wording that would give a wrong list.** "cross out every other multiple of 2" can be
   read as "alternate multiples" (4, 8, 12 ...), which leaves 22, 26, 34, 38 ... uncrossed and looking prime.
   Now "cross out all the other multiples of 2" (the activity already said "all the other").
21. L3 hook. **Fact softened.** "sieve them out of the numbers to 100" (the sieve works for any range) and
   "primes help keep messages and bank cards safe online" became "sieve them out from the other numbers, and
   today very large primes help keep messages and payments safe on the internet" (true: RSA-style codes).
22. L2 activity (rectangle hunt, 24 buttons, coins or beans). **Safety.** Added "Keep buttons, coins and dried
   beans away from babies and toddlers in the house." (L4's activity already had one.)

### ma-911-c06
23. L1 page 4. **Wrong fact (small).** "'noon' and '12 o'clock' are two names for the same time": 12 o'clock
   can also be midnight. Now "'half past two' and '2:30'".
24. L1 activity materials. **Wording.** Step 4 says "Stick the strips under each other" but no glue was
   listed. Added "glue or sticky tape and a big sheet of paper".
25. Test. **Format.** 12 test questions (the brief allows 8-10, not copies of practice). Dropped test 1
   ("Which fraction is equal to 1/2? 4/8", a near copy of L1 practice 1) and test 5 ("1/5 or 1/3?", a near
   copy of L1 practice 3). Lesson 1 is still tested by the Asha 2/4 question and the equivalent-list question.
26. L2 remember 2. **Wording.** "divide by the biggest common factor until only 1 divides both" mixed the
   one-step and repeated methods. Now "divide by common factors until only 1 divides both; the biggest common
   factor does it in one step."

## Tally

- Wrong answer: 0
- Ambiguous options: 0
- Wrong or unsure fact (fixed or softened): 12 (fixes 1, 2, 7, 11, 12, 13, 14, 17, 18, 19, 21, 23)
- Safety: 3 (fixes 6, 10, 22)
- Wording / format: 11 (fixes 3, 4, 5, 8, 9, 15, 16, 20, 24, 25, 26)
- Total: 26

## Checked and kept (no change needed)

- All four 6-8 tutor stretches and all 9-11 stretches recomputed (63; 74; 85 and 35; 13 and 5; 15 and 23;
  30 and 31; 9+9 family of two facts; 86 and 90; 95; 64; 86 and 85; 100 lakh and 1,000 million; 4,950 and
  5,049; 24 degrees and -3 C; MMMDCCCLXXXVIII 15 letters; 420; 693; 180 and 275; 36 boxes and 250,000;
  60; 48 with ten factors and 36 with nine; twin primes below 50; 1+3+...+11 = 36; 6 and 4 twelfths;
  3/5, 2/3, 7/10; 23/6 = 3 5/6 and 49/12, 4 1/3, 4 1/2).
- Facts: 1,000,000 seconds is about 11.6 days; 25 primes to 100; composites to 100 all have a factor 7 or
  less; 78 different facts on the 12 x 12 grid (66 pairs + 12 on the diagonal); finger trick for 9s.
