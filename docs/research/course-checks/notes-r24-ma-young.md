# Recheck notes: maths ages 3-5 chapters ma-35-c04, c05, c06 and ages 6-8 chapters ma-68-c04, c05, c06 (round 24)

Checker: independent helper. Method: I backed up the six chapter files first. I dumped every question
with its options but without the answer marks, wrote down my own answer for each one, and compared my
answers with the answer index by script. Then I read every page, board line, worked example, activity,
safety line and tutor script line by line. I recomputed every worked example and every tutor stretch
answer. A small script also evaluated every "a + b = c", "a and b make c", "double a is b",
"half of a is b" and "a groups of b" in the files. Its only hits were wrong options and the wrong sums
in the tutor "mistakes" lines, which are wrong on purpose. I counted every dot in the question pictures
and every square and bar in the board drawings, and checked that the columns line up in an even-width font.

- Questions recomputed: 403 (ma-35-c04: 60, ma-35-c05: 73, ma-35-c06: 61, ma-68-c04: 67,
  ma-68-c05: 75, ma-68-c06: 67). My answer matched the answer index on all 403. Every explanation agrees
  with its answer. Every dot count in a question matches its explanation.
- Worked examples recomputed: 78 (12 + 15 + 12 + 12 + 15 + 12), plus the 26 tutor stretch answers.
  All numbers are right.
- Wrong answers found: 0.
- Every chapter follows its syllabus entry: id, number, title, big idea, learn list, plan, boards, needs
  and steps are exactly as in the book. The plan matches the lesson titles. The teach tips have only small
  added safety or money words. Each chapter adds one key word that it explains: left over,
  part-whole picture, number sentence, two-step problem.
- Checker run: check-chapter.ts prints ok for all six files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous question or options: 3
- Wrong fact (money pieces): 10
- Safety: 4
- Wording / house rules: 6

## Fixes (chapter, where, what was wrong, what I changed)

### ma-35-c04 (more, fewer and the same)
1. Lesson 1, tutor prepare. Wording. It listed "5 unbreakable cups or plates", but tutor step 5 needs 6 cups
   in a long row and the together question needs 5 plates and 3 cups. Now "6 unbreakable cups,
   5 unbreakable plates and 6 spoons".

### ma-35-c05 (number bonds: parts of 5 and 10)
2. Lesson 2, hook. Wording. "Yesterday we split real blocks" assumed the lessons fall on two days in a row.
   Now "Last time we split real blocks".
3. Lesson 3, tutor prepare (egg-box ten frame with 10 counters). Safety. Counters are small parts for
   under-5s, and only the alternative was given. Now "counters are small: stay close while they are out,
   and use a big ten frame drawn on paper with big blocks if your child still puts things in their mouth".
4. Lesson 3 activity (bottle skittles), safety. Safety. Added "Screw the lids on tightly: a loose lid is
   small enough to choke on." The plastic-not-glass, soft ball and clear space lines were already there.

### ma-35-c06 (adding and taking away to 10)
5. Lesson 1 activity (picnic stories). Safety. The materials were "up to 10 pieces of fruit, toy fruit or
   big blocks" with no safety line, for children aged 3 to 5. Grapes and berries are a well-known choking
   risk. Added a safety line: use big fruit such as apples or oranges, large toy fruit or big blocks;
   grapes, cherry tomatoes, nuts and small toy pieces stay out of the game, and an adult stays close.
   The tutor prepare line now says "big fruit such as apples (not grapes or berries), large toy fruit or big blocks".
6. Lesson 3 activity (Teddy's market stall, "big blocks or pieces of toy fruit"). Safety. There was no
   safety line. Added the full small-parts line used elsewhere in the book (the toilet-roll-tube rule,
   only for over-threes who no longer mouth things, an adult watching closely, big blocks or large toys
   for younger children).
7. Lesson 2, page 3 check: "To add 1 and 8, which number do you start with?" (options 8 and 1). Ambiguous.
   You can start at 1 and count on 8; it is only slower. Now "which number is quicker to start with?".
8. Lesson 2, practice 3: "To add 2 and 7, which number do you start with?" Ambiguous for the same reason.
   Now "quicker to start with".
9. Test 3: "To add 2 and 5, which number do you start with?" Same fix.

### ma-68-c04 (word problems with bar models)
10. Lesson 1, page 3 text. Wording (overstatement). "with big numbers it is impossible" (to draw every
    square) is not true: it is only slow. Now "with big numbers it is far too slow".
11. Lesson 4, example 1 (Hassan). House rule. The steps began "Step 1:" and "Step 2:", but the screen numbers
    the steps itself. Now "First find what he spent: 18 + 9 = 27." and "Then take it away from what he had:
    50 - 27 = 23." The answer, {cur}23, is unchanged.
12. Lesson 4, example 2 (farmer's eggs). Same house rule: now "First, after selling ..." and "Then, after
    the hens lay more ...". "She sold 20 and got back 16" suggested the eggs came back, so it now says
    "she sold 20 and gained only 16". The answer, 41, is unchanged.
13. Lesson 4, example 3 (Kai and Rina). Same house rule: now "First, a comparison bar ..." and "Then a
    part-whole bar ...". The answer, 37, is unchanged.

### ma-68-c06 (times tables of 2, 5 and 10)
The house rule is "a coin or note worth {cur}10". In many currencies a 5 or a 10 is a note and not a
coin, or a coin and not a note. So the text must not say which one it is.
14. Lesson 2, page 4 text and board: "6 coins worth {cur}10" is now "6 coins or notes worth {cur}10".
15. Lesson 2, page 4 check: "How many notes worth {cur}10 make {cur}70?" is now "coins or notes"; the
    explanation now ends "7 of them". The answer, 7, is unchanged.
16. Lesson 3, example 2 (Ana): "6 coins worth {cur}5" is now "6 coins or notes worth {cur}5". {cur}30 unchanged.
17. Lesson 3, practice 7 (Lerato): "9 coins worth {cur}5" is now "coins or notes". {cur}45 unchanged.
18. Lesson 3, tutor prepare and ifStuck: "coins worth {cur}5" is now "coins or notes worth {cur}5".
19. Lesson 4, page 3 text: "Many countries have coins or notes worth {cur}2, {cur}5 and {cur}10". Once the app
    puts in the family's currency, this names one currency, and some currencies have no 2. Now "Prices of
    {cur}2, {cur}5 and {cur}10 are easy to work with, so these tables help with shopping."
20. Lesson 4, example 3 (Diego): "{cur}60 in notes worth {cur}10" is now "in coins or notes worth {cur}10
    each". The steps say "of them" instead of "notes", and the answer is "6 coins or notes; {cur}40 left".
21. Lesson 4, practice 8 (Asha and Ben): now "8 coins or notes worth {cur}5" and "3 coins or notes worth
    {cur}10". The answer (Asha, {cur}40) is unchanged.
22. Test 8: "How many coins worth {cur}5 make {cur}30?" is now "coins or notes". The answer, 6, is unchanged.
23. Test 10: "pays with a note worth {cur}20" is now "pays with {cur}20". The answer ({cur}4 change) is unchanged.

## Writer's doubts, decided

- Every answer index is 0 (true for four chapters; about half of ma-35-c04 and two questions in ma-35-c05 use
  other places). This is allowed: the app's
  course screen shows the options in a fixed mixed order, so the right answer is not always first. I checked
  every one honestly: the option at the index is the only right one in all 403 questions.
- 3 × 4 read as 3 groups of 4: used the same way throughout ma-68-c05 and ma-68-c06. The tutor note says some
  schools read it the other way and to follow the school. No question offers the swapped fact as a wrong
  option (for 3 + 3 + 3 + 3 the options are 4 × 3 = 12, 3 × 3 = 9 and 4 + 3 = 7). Kept.
- Times tables to 12 with "many schools stop at 10": kept, it is true (some boards stop at 10 × 10, England goes to
  12 × 12). Even numbers as counting in 2s, pairs with none left over: correct.
- Bar model "used in Singapore schools and many others": kept, true. An egg box "often" 2 rows of 6 and a muffin
  tray "might" be 3 rows of 4: kept, they are worded as examples and are common.
- Coins or notes worth {cur}2, {cur}5 and {cur}10: reworded (fix 19), and the coin-only or note-only places fixed
  (fixes 14 to 23).
- Clock: minute hand on 1 = 5 past, 3 = 15, 6 = 30, 8 = 40, 9 = 45, 11 = 55; 35 minutes = 7. All correct. A hand has
  5 fingers counting the thumb: correct.
- Cross-references, all checked against the written chapters: ma-68-c05 "the bar model from the last chapter"
  (ma-68-c04 is the bar-model chapter) and "adding fact families in chapter 2" (ma-68-c02 lesson 4 has fact
  families); ma-68-c06 "doubles from chapter 2" (ma-68-c02 lesson 3) and "in chapter 1 you bundled sticks into
  tens" (ma-68-c01 lesson 1). In the 3-5 book: "the floor number track from chapter 3" (ma-35-c03 lesson 3, ten
  sheets taped down), "the egg-box ten frame from chapter 3" (ma-35-c03 lesson 1), "move each thing to the side
  as you count it, as in chapter 3" (ma-35-c03 lesson 1, page 3) and "one less, as in chapter 3" (ma-35-c03 lesson 3,
  page 4). All match.
- ma-35: domino with 4 or 5 dots on each half (double-four and double-five dominoes exist) and a six-egg box as 2 rows of 3:
  correct. "Fewer" for things we count and "less" for amounts we pour, with "3 is less than 5" for numbers: correct
  for this age.
- Safety lines: the small-parts lines for under-5s, washable paint, rubber bands, the split pin (adult pushes it),
  coins, and counting windows from inside are all sensible. I added the four safety fixes above. The sock activity
  (ages 6-8) needs no safety line.
- Board drawings: every drawing lines up in an even-width font. I checked the dot rows, ten frames, the side-by-side
  arrays (3 rows of 4 next to 4 rows of 3), the part-whole circles, the fact triangle, the tens and ones chart,
  the times-table columns and the bars. The comparison bars are drawn to scale: Kemi 24 and Ali 15; Tom 50 and
  Sara 32 at half scale; Ben 27 and Ana 27 + 14. The "?" and "14" marks sit under the part that sticks out.
- Number ranges: in ma-68-c05 multiplication stays within 40 (the biggest is 5 × 6 = 30) and division within 30,
  plus 40 ÷ 10 once. Fine for the band.

## Checked and correct (no change)

- Age fit for 3-5: every lesson says to read the questions aloud, and the counting uses real objects, fingers,
  ten frames and dot pictures. Numbers stay within 10 (the doubles stretch goes to double 6 = 12).
- Families: the text says "your grown-up" or "the adult" all through; no mother or father is assumed. Names come
  from many countries.
- Money is always written with {cur}. There are no out-of-scope health topics.
