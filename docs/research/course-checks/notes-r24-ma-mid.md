# Recheck notes: maths ages 9-11 chapters ma-911-c04, c05 and ages 12-14 chapters ma-1214-c04, c05, c06 (round 24)

Checker: independent helper. Method: I backed up the five chapter files first. I printed every question
with its options and worked each one out myself (long multiplication, bus-stop and long division with
remainders, ratio shares, unit prices, currency conversions, percentages and reverse percentages, simple
and compound interest, speeds, distance-time graphs, density, unit conversions, rounding). I compared my
answer with the answer index, and checked that every wrong option is really wrong and that every
explanation quotes the right option text and shows correct working. Then I read every page, board line,
worked example, activity, safety line and tutor script line by line, and recomputed every worked example
and every tutor stretch answer. A small script also evaluated every "a op b = c" in the five files
(1,594 equalities). Its only hits were the deliberate wrong sums in questions and tutor mistakes,
division with remainders, and lines such as "30 × 7 = 21 tens". I checked every column layout, grid,
bus stop, long division, table, bar and the distance-time graph character by character in an even-width
font, and checked which board lines the app draws in the even-width font.

- Questions recomputed: 349 (ma-911-c04: 62, ma-911-c05: 63, ma-1214-c04: 78, ma-1214-c05: 80,
  ma-1214-c06: 66). My answer matched the answer index on all 349.
- Worked examples recomputed: 66 (12 + 12 + 15 + 15 + 12), plus the 23 tutor stretch answers. All numbers
  are right.
- Wrong answers found: 0. In the three 12-14 chapters, where a script had moved the right options to
  different places, all 224 answer indexes point at the right option, and every explanation names the
  right option text and the usual slip behind each wrong option.
- Every chapter follows its syllabus entry: id, number, title, big idea, learn list, boards, needs, steps,
  hard part and teach tip are exactly as in the book. The plan equals the lesson titles in all five. The
  one change from the book is the ma-911-c04 lesson 3 title (see the writer's doubts below).
- Checker run: check-chapter.ts prints ok for all five files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous options: 0 (one weak option set was improved; it is counted under wording)
- Wrong fact: 2
- Safety: 0
- Wording, layout and house rules: 7

## Fixes (chapter, where, what was wrong, what I changed)

### ma-911-c05 (division: short, long and remainders)
1. Lesson 2, page 5 board (5,736 ÷ 6 as a bus stop). Layout. The first carry is written with the
   superscript 5, a character outside the basic set that some phones and computers draw from another font,
   which can push the columns out of line. The board did not say the carries in words. Added the line
   "carries: the 5 makes 57, then 3 makes 33, then 3 makes 36" under the layout.
2. Lesson 3, page 1 board (437 ÷ 4 = 109 r 1 as a bus stop). Layout. The carry into 37 was only shown
   as a small 3. Added the line "3 ÷ 4 does not go → write 0, carry 3 to make 37" under the layout.
3. Lesson 4, page 1 board (multiples of 18). Layout. The first row read "18 × 1 = 18  × 2 = 36 ..." and
   the next rows began with "× 4 = 72", so the rows did not line up and a row did not say what was being
   multiplied. Each entry now reads "18 × 4 = 72" and the three columns line up.

### ma-1214-c04 (ratio, proportion and scale)
4. Lesson 3, practice 4 explanation. Wrong fact. It said the two tables that are neither direct nor
   inverse "add a fixed number". That is not true of y = 5, 11, 17 (that is double x and add 1). It now
   shows that neither y ÷ x nor x × y stays the same (4 ÷ 2 = 2 but 7 ÷ 5 = 1.4; 5 ÷ 2 = 2.5 but
   11 ÷ 5 = 2.2). The answer is unchanged.
5. Lesson 4, page 4 text. Wording. "A scale written as 1 : n is the standard form" clashes with standard
   form (a × 10^n), which chapter 2 of the same book teaches. Now "Writing a scale as 1 : n is the usual way,
   because it makes the scale easy to use."
6. Lesson 4, practice 1 (9 cm on a 1 : 50 000 map). Weak option set. Two wrong options, "450 m" and
   "0.45 km", were the same length written two ways, so a child could rule both out without any maths.
   "0.45 km" is now "450 km" (the slip of reading 1 cm as 50 km). The answer, 4.5 km, is unchanged.
7. Lesson 5, tutor stretch. House rule (money). "Rounded to the nearest cent" assumes one currency, but the
   app puts in the family's currency. Now "rounded to 2 decimal places". The answer, {cur}1.07, is unchanged.

### ma-1214-c05 (percentages: change, reverse and interest)
8. Lesson 4, page 2 text. Wording. "A common mistake is to multiply by 0.8 or 1.2 the other way, which
   takes the percentage of the new amount" was muddled and could suggest a wrong move. Now "A common
   mistake is to work forwards from the new amount instead, for example 48 × 1.2 = 57.60, which adds 20%
   of the new amount, not of the original."
9. Lesson 5, page 3 text (three T-shirt deals). Wrong fact. It said that for one T-shirt "'25% off' is
   better". But "20% off, then a further 10% off" is 28% off, which beats 25% off: {cur}8.64 against {cur}9
   for a {cur}12 T-shirt. Now "If he needs just one, '3 for 2' does not help, and '20% off, then a further
   10% off' is the best deal: 12 × 0.72 = {cur}8.64, which beats 12 × 0.75 = {cur}9."

## Writer's doubts, decided

1. ma-911-c04 lesson 3 title. The book's syllabus says "multiply by the tens, then the ones"; the chapter
   says "multiply by the ones, then the tens". KEPT. Ones first is the usual written order in most schools,
   the page says that some schools write the tens row first and that the order does not matter because the
   rows are added, and the plan equals the lesson titles. The book's syllabus entry takes this title when
   the chapter is merged.
2. Bus-stop layouts with small carry digits. Every bus stop lines up in an even-width font: each roof digit
   stands over the digit it comes from, and each small carry sits just before the digit it joins. The app
   draws these lines in its even-width font (they start with spaces). Four of the six bus stops already
   said the carries in words under the layout; I added the words to the other two (fixes 1 and 2).
3. Mixed numbers and decimals in ma-911-c05 before chapters 6 and 8. KEPT. The syllabus asks for "Write a
   remainder as a fraction or a decimal". The lesson stays light: halves, quarters and thirds only, the
   words "mixed number" are explained, and the decimals are only 0.5, 0.25 and 0.75, shown with money.
4. Currency conversion in ma-1214-c04 lesson 5. Every rate is called an example (AED 1 = INR 23,
   1 euro = 1.10 dollars, 1 pound = 1.25 dollars, 1 dollar = INR 83), and the page says that rates change
   every day. Every conversion is right, including each "multiply one way, divide the other" check. Named
   currencies appear only in this lesson; every other money amount uses {cur}.
5. Simple interest in ma-1214-c05 lesson 5. Every interest sum is right, and the compound-interest wrong
   options are right too ({cur}463.05, {cur}1049.76, {cur}397.98). The rates are called examples. The one
   wrong statement on the deals page is fixed (fix 9).
6. ma-1214-c06 facts. All are right as rounded school values: water about 1, ice about 0.92, aluminium 2.7,
   iron about 7.9, silver about 10.5, gold about 19.3, olive oil about 0.9 and candle wax about 0.9 g/cm^3;
   a top sprinter's 100 m in about 10 s (10 m/s = 36 km/h); light about 300 000 km/s; the Sun about
   150 million km away, so about 500 s (8 min 20 s). The snail is called imaginary.
7. Text drawings. The distance-time graph (lesson 2, page 1) is drawn to scale across: 6 characters for the
   30-minute ride out, 12 for the hour-long stop and 4 for the 20-minute ride home, and the line home is
   steeper, as 18 km/h against 12 km/h should be. The time labels sit under the corners. The two walking
   bars in ma-1214-c05 lesson 1 have 20 squares each, 15 filled (75%) and 14 filled (70%). The block bar
   models in ma-1214-c05 lesson 4 have equal blocks, and the "= 100%" and "= 80%" labels line up. The
   grids, column sums, long divisions and ratio tables all line up.
8. Example data. Surveys, towns, populations, tax rates, interest rates and exchange rates are all
   called examples.
9. Rounding. Halfway rounds up everywhere (68.75% to 68.8%; the wrong option 56.3 km/h from 56.25).
   Division by a fraction is written with brackets, such as 42 ÷ (35/60) and 8 ÷ (1/3).
10. Moved answer positions in the 12-14 chapters: all checked (see the summary at the top).

## Checked and correct (no change)

- Cross-references: "the question we did on a grid in lesson 1" (4 × 238, ma-911-c04 lesson 1 page 4),
  "534 ÷ 3 from the last lesson" and 252 ÷ 4 (ma-911-c05 lesson 1), "one unit first, just like the
  unitary method" (ma-1214-c04 lesson 2), and "like percentages" (ma-1214-c05). All match what those
  lessons teach. Column addition is in the 6-8 book (ma-68-c08), which ma-911-c04 lists as a need.
- Placeholder: "some books mark the empty ones place with a cross instead of a 0" is kept; some schools
  do teach a small cross there, and the page makes clear that the 0 does the same job.
- Money is always written with {cur}, as amounts or as pieces worth an amount ("seven {cur}10 pieces").
  Families: a grandparent shares money and "a grown-up at home" remembers old prices; no mother or father
  is assumed. There are no out-of-scope health topics.
- Safety: food colouring (an adult helps, cover the table, do not drink), cooking (an adult does knives and
  heat), scissors, real coins, small counters, beans and stones near young children, water near plugs,
  timed walks and a real trip (with an adult, away from traffic) and a rolling ball (clear the floor) all
  have sensible safety lines.
- Steps never start with their own number, and no explanation names an option by its place.
- Board lines are at most 140 characters and at most 8 lines, which the app's checks allow.
