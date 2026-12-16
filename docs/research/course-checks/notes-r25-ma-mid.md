# Recheck notes: maths ages 9-11 chapters ma-911-c07, ma-911-c08 and ages 12-14 chapters ma-1214-c07, ma-1214-c08 (round 25)

Checker: independent helper. Method: I backed up the four chapter files first. I printed every question
without its answer key and worked each one out myself (fractions with like and unlike denominators,
mixed numbers with exchanging, fraction times fraction, a fraction divided by a whole number, fractions
of amounts and whole-from-a-part bar models, decimal place value to thousandths, comparing and rounding
decimals, column addition and subtraction of decimals, multiplying and dividing decimals, writing and
simplifying expressions, expanding and factorising, substitution with negative numbers, changing the
subject, one-step to two-sided equations, equations with brackets and fractions, story problems and
inequalities). Only then did I compare my answer with the answer index, check that every wrong option is
really wrong, and check that every explanation names the right option text and describes the slip behind
each wrong option correctly. I then read every page, board line, worked example, activity, safety line,
key word and tutor line, and recomputed every worked example and every tutor stretch answer. A small
script also evaluated every "a op b = c" in the four files (246 equalities); its only hits were chained
sums it could not read and divisions with remainders, all of them right. I checked every bar model,
grid, place-value chart, column sum and number line character by character in an even-width font.

- Questions recomputed: 336 (ma-911-c07: 81, ma-911-c08: 85, ma-1214-c07: 85, ma-1214-c08: 85).
  My answer matched the answer index on all 336.
- Worked examples recomputed: 60 (15 in each chapter), plus the 20 tutor stretch answers. All right.
- Wrong answers found: 0.
- Answer places: the two 9-11 chapters keep the right answer first, as chapters 1 to 6 of that book do
  (the app mixes the order on screen). The two 12-14 chapters have the right answers spread over all four
  places (27/22/20/16 and 21/17/24/23), and every one was checked.
- Syllabus: id, number, title, big idea, learn list, boards, needs, steps, hard part and teaching tip are
  exactly as in the book. The key words are the syllabus words, with meanings added. The plan equals the
  lesson titles in all four chapters. Two lesson titles were changed (see fixes 1 and 9), each with the
  plan line at the same place.
- Checker run: check-chapter.ts prints ok for all four files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous or giveaway options: 2 (no option set had two right answers; in two sets the right option
  gave itself away by being much longer than the others)
- Wrong fact: 3 (two explanations described a slip that does not give the wrong option; one question
  gave a negative speed)
- Safety: 1
- Wording, titles and board layout: 7

## Fixes (chapter, where, what was wrong, what I changed)

### ma-911-c07 (calculating with fractions)
1. Lesson 4 title and plan line 4. Title. "Multiplying fractions: a fraction of a fraction" did not say
   that the lesson also teaches dividing a fraction by a whole number (page 4, two practice questions and
   a test question, as the learn line asks). Now "Multiplying fractions and dividing by a whole number",
   in the lesson title and in the plan.
2. Lesson 1, page 2 check (Mina says 1/4 + 1/4 = 2/8). Giveaway option. The right option "No, it is 2/4,
   which is 1/2" was much longer than "Yes, 2/8 is right" and "No, it is 1/8". The options are now
   "No: 1/4 + 1/4 = 1/2", "Yes, 2/8 is right" and "No: 1/4 + 1/4 = 1/8", and the explanation adds that
   1/8 is smaller than one of the quarters she started with.
3. Lesson 1, practice 8 (Ravi says 2/5 + 1/5 = 3/10). Giveaway option. "He added the denominators too;
   the answer is 3/5" is now "He added the denominators; it is 3/5", about as long as the other options.
4. Lesson 3, together 2 (6 - 2 3/5). Wrong fact in the explanation. It said the wrong option 4 3/5
   "takes 2 from 6 but forgets to take away the 3/5"; forgetting the 3/5 would give 4. Now "takes 2 from
   6 and then adds the 3/5 instead of taking it away". The answer, 3 2/5, is unchanged.
5. Lesson 3, activity (kitchen measures). Wording (writer's doubt). Many homes have no cup measures, and
   "pour 3 quarter cups" can be read as "three-quarter cups". The materials now say: no cup measures at
   home? Use a straight-sided plastic cup as the 1 cup, which an adult marks with a pen at half and at a
   quarter of its height. The step now reads "Pour 1 full cup of water into the empty jug, then 1 half
   cup, then 1 quarter cup three times." The sum, 1 1/2 + 3/4 = 2 1/4 cups, is unchanged.
6. Lesson 2, tutor prepare. Wording. "The times-table chart from chapter 2" is now "the 12 × 12
   multiplication grid from chapter 2", the name that chapter uses.
7. Lesson 5, page 4 board and text (Musa's {cur}60, then 1/4 of the rest). Board layout. The bar for
   "the rest" ({cur}40) was drawn longer than the bar for all {cur}60, so the bar model contradicted the
   numbers. The rest bar now sits under the two parts that are left and is just as long as them, cut into
   4 parts (checked in an even-width font: it starts under the first divider and ends under the end of
   the top bar). The text and the tutor step now say to draw the second bar under the 2 parts that are
   left.

### ma-911-c08 (decimals: tenths, hundredths and thousandths)
8. Lesson 3, activity safety (standing long jump; writer's doubt). Safety. A soft mat on a smooth floor
   can slide, and socks slip. Now "Jump on grass, or on a soft mat that cannot slide, in a clear space,
   away from furniture and roads, with an adult watching. Wear shoes with a good grip, not socks."

### ma-1214-c07 (algebra: expressions, brackets and formulae)
9. Lesson 3 title and plan line 3. Title (writer's doubt). "Expanding and factorising single brackets"
   did not say that the lesson also expands a pair of brackets (page 4, an example, a check, a practice
   question and a test question, as the learn line asks). Now "Expanding brackets and factorising", in the
   lesson title and in the plan. Factorising is still only by a common factor, which the new title does
   not overstate.
10. Lesson 4, page 3 check (v = u + at). Wrong fact. The page defines v as the speed of an object, but the
    check (u = 4, a = -2, t = 3) gave v = -2, a negative speed. Now u = 10, so v = 10 + (-2) × 3 = 4, still
    with a negative value to substitute. The wrong options are now 16 (treats a as +2), 24 (works out
    (10 - 2) × 3) and -6 (leaves out u), and the explanation says the object is slowing down.

### ma-1214-c08 (solving equations and inequalities)
11. Lesson 2, page 3 text ('change the side, change the sign'). Wording (writer's doubt). The page shows
    adding 2x to both sides first and then names the shortcut, which is right. It now also says the
    shortcut works only for terms that are added or subtracted: in 3x = 12 the 3 does not jump across as
    -3; you divide both sides by 3. This is the misuse the chapter's hard part warns about.
12. Lesson 3, tutor "if stuck". Wording. "Check each line with the answer from the back" refers to an
    answer section the app does not have. Now "When you have an answer, put it into the original equation
    to check it."
13. Lesson 3, page 3 check ((x - 2)/3 = 5). Wrong fact in the explanation. It said the wrong option 7/3
    "divides by 3 instead of multiplying"; dividing by 3 at that step gives 11/3. Now "7/3 adds 2 to the
    5 and then divides by 3 instead of multiplying". The answer, 17, is unchanged.

## The writer's doubts, line by line

- ma-911-c07 lesson 4 title: changed (fix 1), as the lead decided.
- ma-911-c07 cup measures: a marked plastic cup is now given for homes without cup measures (fix 5). The
  safety line (cold water, over the sink or a tray, wipe up spills) is right.
- ma-911-c08 "in many currencies one unit is split into 100 smaller units": kept. "Many" is right; the
  page never says all, and every amount uses {cur}.
- ma-911-c08 standing long jump: the safety line is improved (fix 8).
- ma-911-c08 kitchen-label hunt: kept. "Use food and drink packets only and do not open them; leave
  cleaning products alone" is clear and enough.
- ma-1214-c07 lesson 3 title: changed (fix 9), as the lead decided.
- ma-1214-c07 needs ma-911-c15 (not written yet): the recap of 3n, ab, n^2, n/4 and 1 × n in lesson 1
  is right and short. No line says the child has met something that only later chapters teach: "the order
  of operations you learned in chapter 1" and "the integer rules / sign rules from chapter 1" match
  ma-1214-c01 (which already uses F = 1.8C + 32 and substitution with negatives), the HCF "you met in
  chapter 2" matches ma-1214-c02, and D = St "from chapter 6" matches ma-1214-c06 (D = S × T). Equations
  are said to come "in the next chapter". "Do the same thing to both sides, just as when you solve an
  equation" in lesson 5 matches the balance method of ma-911-c15, and the page explains it again in full.
- ma-1214-c07 F = 1.8C + 32, -40 the same on both scales, "many calculators give -9 for -3^2": all right,
  and "many calculators" follows the house rule.
- ma-1214-c07 v = u + at and s = ut + 0.5at^2: kept as substitution practice. The 12-14 science book does
  not teach these formulas, but the page explains v = u + at in plain words, the units are metres and
  seconds, and the together question with s = ut + 0.5at^2 only asks for a substitution. Substituting into
  science formulas is usual at this stage. One check now avoids a negative speed (fix 10).
- ma-1214-c07 algebra-tile sizes (7 cm, 7 cm by 1.5 cm, 1.5 cm): fine; the pieces listed are enough for
  every step (at most 4 strips and 6 small squares at once, and 1 big square, 3 strips and 2 small squares
  for (x + 2)(x + 1)). The scissors safety line is right.
- ma-1214-c08 number lines with o and ●: kept. In every line the filled circle is the last mark of the
  drawing, so if ● shows wider than a letter only the label after it moves; the open circles, the arrows
  and the filled circles stay over the right numbers (o at 2, ● at -1, o at -1 and ● at 3, checked
  character by character). The page and the legend line explain both circles in words.
- ma-1214-c08 cups-and-counters small-parts line: right.
- ma-1214-c08 'change the side, change the sign': kept as a named shortcut, because the page first shows
  why (adding 2x to both sides); its limit is now stated (fix 11).
- ma-1214-c08 test question on 5 < 2x + 1 ≤ 11: kept. Lesson 5 page 2 shows two inequalities together and
  lesson 5 example 2 solves -1 ≤ 2x + 3 < 9 and lists the integers in the same way.
- Answer places (12-14 moved, 9-11 first): fine; all checked.
- Prices, phone plans, tickets, taxis and gyms are made-up word-problem numbers, not stated as facts.
- No title, plan or key word changed by the writer: correct. This recheck changed two lesson titles and
  their plan lines (fixes 1 and 9); no key word was changed.

## Other things checked and left as they are

- References to earlier chapters match what those chapters teach: the fraction wall, paper circles cut
  into quarters, simplifying and changing improper fractions into mixed numbers (ma-911-c06), common
  multiples (ma-911-c03), the multiplication grid and "every digit moves one place to the left" when
  multiplying by 10, 100 and 1000 (ma-911-c02), the bus-stop method (ma-911-c05), changing the subject
  and expanding brackets (ma-1214-c07, for ma-1214-c08) and the LCM (ma-1214-c02).
- Every place-value chart, column sum, carry line, the 2/3 × 3/4 shading grid, the bracket grids and the
  kite bar line up in the even-width font; all start with a space, so the app shows them in that font.
- Halfway rounds up everywhere (3.5 to 4, 18.65 to 18.7, 6.5 to 7). Rounding is always done from the
  original number, and 9.97 to 1 decimal place is 10.0.
- Money is always written with {cur} or as notes or pieces worth an amount. Families: a cousin, a
  grandmother, a grandparent and a grandchild; no mother or father is assumed. There are no out-of-scope
  health topics.
- Safety: scissors (an adult cuts, or draw instead), cold water over a sink or tray, small counters away
  from young children and the long jump all have sensible safety lines; the other activities use paper,
  cards, a tape measure or a calculator only.
- Steps never start with their own number, no explanation names an option by its place, every board line
  is at most 140 characters, and every page has 80 to 200 words.


## The writer's doubts (all answered by the recheck above)


- ma-911-c07: lesson 4 is titled "Multiplying fractions: a fraction of a fraction", but it also teaches dividing a fraction by a whole number (one page and some practice), because the learn line asks for it. The title was kept as in the plan.
- ma-911-c07: lesson 3's activity (kitchen measures) uses cold water and cup measures, with a safety line. Please confirm that cup measures (1/4, 1/3, 1/2, 1 cup) are common enough in the target homes; a marked jug is not needed.
- ma-911-c08: the money page says "in many currencies one unit is split into 100 smaller units". Some currencies use 1000 smaller units or none at all, so the page says "many" and not "all".
- ma-911-c08: lesson 3's standing long jump has a safety line (grass or a soft mat, clear space, an adult watching). Please check that it is enough.
- ma-911-c08: lesson 2's kitchen-label hunt says food packets only, do not open them, and leave cleaning products alone. Please check the wording.
- ma-1214-c07: lesson 3 keeps the plan title "Expanding and factorising single brackets", but its last page (and one example, one check and one test question) expands a pair of brackets, (x + 2)(x + 3), because the learn line asks for "Expand a pair of brackets". A title such as "Expanding and factorising brackets" may fit better. It was NOT changed, so the translations still match.
- ma-1214-c07: the chapter needs ma-911-c15 (letters and simple equations), which is not written yet, so lesson 1 recaps the conventions (3n, ab, n^2, n/4) itself. When ma-911-c15 is written, the recap may repeat it.
- ma-1214-c07: lesson 4 uses F = 1.8C + 32 and says "some countries still use" Fahrenheit, and that -40 is the same on both scales (true). It also says many calculators give -9 for -3^2 typed without brackets; this is true of most scientific calculators, but not all.
- ma-1214-c07: lesson 4 uses v = u + at and s = ut + 0.5at^2 from science as substitution practice, with all units in metres and seconds. Please check that this is not too early for the 12-14 science book.
- ma-1214-c07: lesson 3's algebra-tile activity sizes (7 cm squares, 7 cm by 1.5 cm strips, 1.5 cm small squares) are chosen so the x strips do not look like a whole number of small squares. It has a scissors safety line.
- ma-1214-c08: the number-line boards use "o" for an open circle and "●" for a filled circle, as the 15-17 book does. If the even-width font shows "●" wider than one letter, the circles on lines 3 and 4 of lesson 5 page 2 shift one place to the right.
- ma-1214-c08: lesson 1's cups-and-counters activity has a small-parts safety line (counters, buttons, dried beans).
- ma-1214-c08: lesson 2 describes "change the side, change the sign" as a shortcut and prefers "do the same to both sides". Please confirm that this matches the school's line.
- ma-1214-c08: the test question "Which integers satisfy 5 < 2x + 1 ≤ 11?" is a double inequality, which is a step above the practice. The rest of the test is at the level of the practice.
- ma-1214-c07, ma-1214-c08: the right answers were moved to varied places (by a fixed script), as in chapters 1 to 6 of the 12-14 book. ma-911-c07 and ma-911-c08 keep the right answer first, as chapters 1 to 6 of the 9-11 book do.
- all four: every price, phone plan, ticket, taxi and gym figure is made up for practice and is not a real price.
- No title, plan or key word was changed in any of the four chapters. Only the empty key-word meanings were filled in.
