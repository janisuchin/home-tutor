# Recheck notes: maths ages 15-17, chapters ma-1517-c07 and ma-1517-c08 (round 26)

Checked chapters: ma-1517-c07 (Sequences and series) and ma-1517-c08 (Growth, decay and money). Both files were
backed up before any edit.

## What was recomputed

- 170 questions worked out from scratch before the answer index was read (85 in ma-1517-c07, 85 in ma-1517-c08):
  every warm-up, page check, together question, practice question and test question. The right answers had been
  moved between option places by a script, so for every question I checked that the option at the answer index is
  the one right answer, that no other option is also right, and that the explanation agrees with it and quotes the
  option text rather than its place. All 170 answer indexes are right.
- 30 worked examples (15 per chapter), every step and final answer, plus the 10 tutor stretch answers, the tutor
  answers for the activities and every number in the page texts and board lines.
- Where two methods were possible I used both: nth terms checked at two positions, AP sums by both formulas,
  geometric sums by the formula and by adding the terms, compound interest by the multiplier and year by year,
  depreciation forwards and backwards, real pay change by dividing multipliers. A short script recomputed the
  powers and the month-by-month card tables (cleared in month 11 with 91.62 of interest; 24 months and 197.84 at
  50 a month; 82 months and about 1032 at 25 a month and 2%; 4 months and 22.48 in the 1% example), the job-offer
  tables (B first pays more in year 7; B's total first beats A's after 10 years), 1.038^10 and 1.5^3.45.

## Fixes made

1. ma-1517-c07, lesson 5, together question 2 (town of 40 000 growing by 2% a year). Wrong number in a wrong
   option and its explanation: the option "About 47 799" was said to be the population after 9 years, but
   40 000 × 1.02^9 = 47 803.7. The option is now "About 47 804" and the explanation shows the working. The right
   answer, about 48 760, is unchanged.
2. ma-1517-c07, contents. Syllabus coverage: lesson 3 teaches the sum of a geometric series (one page, one
   together question, two practice questions and one test question), which the big idea promises ("formulas give
   any term and the sum") but no learn line named. The sum is correct and fits the chapter, so it is kept and the
   learn list gains a line: "Find the sum of the first n terms of a geometric series".
3. ma-1517-c07, lesson 5, worked example 2 (bouncing ball). Method not taught: the step used the form
   a(1 - r^n)/(1 - r), which the chapter never shows. It now uses the taught form a(r^n - 1)/(r - 1), with each
   value shown, and checks the answer by adding 1.2 + 0.72 + 0.432. The answer, 6.704 m, is unchanged.
4. ma-1517-c07, lesson 2 hook. Wording for translation: "the story may have grown in the telling" is an idiom.
   It now reads "Some details of the story may not be true, but his trick is real".
5. ma-1517-c07, lesson 4, page 4. Over-general statement: a geometric sequence with r greater than 1 rises
   faster and faster only when its first term is positive. Now says "with a positive first term and r greater
   than 1".
6. ma-1517-c07, lesson 5, page 4, board line 3. House rule: four money amounts in the year 6 and year 7 pay
   figures were written without the currency token. They now carry {cur}.
7. ma-1517-c07, key word "quadratic sequence". Meaning made exact: "has an n^2 in it" would also fit a cubic.
   Now "a sequence whose nth term has n^2 as its highest power, such as n^2 + 3; ...".
8. ma-1517-c08, lesson 5, page 4 (income tax in bands). Fact stated carefully: "some have no tax on wages at all"
   now reads "A few, such as some Gulf states, have no income tax on wages at present. Bands and rates differ
   widely and change over time, so here is a made-up system."
9. ma-1517-c08, lesson 2, page 2. Wrong fact: "real half-lives range from tiny fractions of a second to billions
   of years" set a top limit that is not true (some are far longer). Now "can be anything from a tiny fraction of
   a second to billions of years or more".
10. ma-1517-c08, lesson 3, worked example 1 (2 × 1.5^x = 8). Method: the answer was rounded to 1 decimal place
    without testing the halfway value. A step now tries x = 3.45 (2 × 1.5^3.45 = 8.10, above 8), so x lies between
    3.4 and 3.45 and is 3.4 to 1 decimal place. The answer is unchanged.
11. ma-1517-c08, lesson 3, page 1 check explanation. Wording: "(0, 15) is where x = 1 would be" was muddled. Now
    "The point (0, 15) uses 5 × 3 = 15, which is the value at x = 1, not at x = 0."
12. ma-1517-c08, lesson 1, tutor stretch. Wording for translation: "the rule of thumb" is an idiom. Now "A quick
    estimate, called the rule of 72, divides 72 by the rate: 72 ÷ 7 is about 10.3 years."

Fixes by kind: wrong answer 0; wrong number in a wrong option and its explanation 1 (fix 1); ambiguous options 0;
wrong or over-general fact 3 (fixes 5, 8 and 9); syllabus coverage 1 (fix 2); method 2 (fixes 3 and 10);
safety 0; wording, idioms and house rules 5 (fixes 4, 6, 7, 11 and 12).

## The writer's doubts, one by one

- ma-1517-c07 notation (Tn, Sn, a and d, a and r, capital A, B and C for the quadratic): clear and used the same
  way throughout. Kept.
- ma-1517-c07 Gauss story: fair as told ("a well-known story"); the idiom was replaced (fix 4).
- ma-1517-c07 chessboard and rice: 2^64 - 1 is about 1.8 × 10^19 grains. At a few hundredths of a gram a grain
  that is hundreds of billions of tonnes, hundreds of times a year's world harvest, so "far more rice than the
  whole world grows in a year" is right and gives no figure that can go stale. "An old story, told in India and
  Persia" is fair for a legend. Kept.
- ma-1517-c07 sum of a geometric series: correct and in line with the big idea; kept, with a new learn line
  (fix 2). The sum to infinity stays in the tutor stretch only.
- ma-1517-c07 Moon distance: about 384 000 km is right (the average is about 384 400 km). 42 folds of a 0.1 mm
  sheet give 2^42 × 0.1 mm, about 440 000 km, which passes it. Kept.
- ma-1517-c07 "many calculators read -3^4 as -(3^4)": follows the house rule. Kept.
- ma-1517-c08 Islamic banking sentence: neutral and accurate (in one common method the bank buys the item and
  sells it at an agreed higher price paid in instalments). Kept.
- ma-1517-c08 APR and the yearly equivalent rate: kept general, with no country named; right. Kept.
- ma-1517-c08 carbon-14 half-life "about 5700 years": right (often quoted as 5730). Kept; the sentence beside it
  was corrected (fix 9).
- ma-1517-c08 tax bands, payslip deductions and the provident fund: every band, rate and deduction is labelled
  made-up or "in this example"; the sentence about countries without tax on wages is now careful (fix 8).
- ma-1517-c08 rule of 72: kept as a quick estimate; the idiom was replaced (fix 12).
- ma-1517-c08 real change in pay by dividing multipliers: correct, and the page also says that subtracting the
  rates is close but not exact, which is what exams accept at this level. Kept.
- ma-1517-c08 references: simple interest is in ma-1214-c05; "the gallery of graph shapes" is a lesson of
  ma-1517-c05; "the models" and their limits are in ma-1517-c06; fractional powers and the halving column are in
  ma-1517-c01. All match.
- Answer places moved by a script in both chapters (21/21/21/22): every question was checked after the move.

## Other checks, no change needed

- Syllabus: id, number, title, big idea, plan, key words, boards, needs, steps, hard part and teaching tip are as
  in the syllabus entries (the only contents changes are the new learn line in fix 2 and the key-word meaning in
  fix 7); the plans equal the lesson titles; every learn line is taught.
- References to earlier chapters match what those chapters teach (functions in chapter 5, simultaneous equations
  in chapter 4, quadratics and parabolas in chapter 3, chapter 7's geometric sequences in chapter 8).
- Tables in board lines line up in the even-width font. Halfway values round up (10 440.125 to 10 440.13,
  928.725 to 928.73). Money always carries {cur}; every rate is an example rate or part of a made-up example.
- Safety: the coins activity has a small-parts line; the other activities use paper, straws, a lid, a calculator
  or a spreadsheet. No out-of-scope topics. Names come from many countries and families are described neutrally.
- No explanation names an option by its place, and no step starts with its own number.
- check-chapter prints ok for both chapters after the fixes.
