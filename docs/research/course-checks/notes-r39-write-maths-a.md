# Round 39 writer notes: batch maths-a

Chapters written: ma-911-c16, ma-1214-c16, ma-1517-c16 (files in WORK/en/). check-en prints ok for all three.
Every sum, probability, trace and iteration was worked twice (by hand and again with a small node calculation,
nothing saved in the repo). The scans for equal-value options (such as 6/20 and 3/10) and long right answers
were run on all three files, and the issues they found were fixed.

## ma-911-c16 Data and chance: graphs, pie charts, averages and likelihood

Lessons: Tables, bar graphs and line graphs | Pie charts | Averages: the mean as a fair share, the median and
the mode | How likely? From impossible to certain | Probability as a number.
Counts: 5 lessons, 25 pages, 92 questions, 15 worked examples. Shape of ma-911-c15: 3 options, answer 0.

Changes from the plan:
- Lesson 1 title is now "Tables, bar graphs and line graphs" (the brief asks for tally charts and frequency
  tables). Lesson 3 title is now "Averages: the mean as a fair share, the median and the mode" (the brief asks
  for the median, mode and range). Learn lines rewritten to match. Words: 14 with meanings (frequency, median,
  mode, range and even chance added; the plan's list had 9).
- Pie charts use halves, quarters and eighths. Angles appear on one page only (360° ÷ 2, 4, 8), because
  ma-911-c10 teaches full turns of 360°. Working out angles for any fraction is left for ma-1214-c15.
- Hard part and tip extended (median before ordering; bigger slice not always more people).

Chance work: coins, dice, spinners, cards and counters in a bag only. No game prize, bet or money. The "who
goes first" example (Zara and Leo) is about fairness of a rule only. All data is labelled made-up or example.
Safety lines: small parts (cubes, counters, dice, coins); only the grown-up uses scissors (paper plates need none).

Look at: L1 example 3 air temperatures of a made-up town (made-up, labelled). L5 page 5 experiment results are
labelled made-up (11 heads in 20, 52 in 100).

## ma-1214-c16 Probability: outcomes, experiments and Venn diagrams

Lessons: The probability scale | Listing outcomes and sample spaces | Probabilities that add to 1 |
Experiments and relative frequency | Venn diagrams and two-way tables.
Counts: 5 lessons, 25 pages, 92 questions, 15 worked examples. Shape of ma-1214-c15: 4 options, answer index
mixed (0 to 3).

Changes from the plan: title, plan and lesson titles kept. Words: 13 with meanings (probability, mutually
exclusive, trial, expected frequency and biased added). Learn lines: 6 (addition rule and expected frequency
added, as the brief asks).

Set notation: none. The book's ma-1214 chapters use no ∩, ∪ or ξ, so the Venn lesson uses the words both, only,
A or B (or both) and neither, with one line that set symbols come in later years (ma-1517-c15 teaches them).
The addition rule is taught for mutually exclusive events only; overlapping events are found by listing (the
general rule P(A or B) = P(A) + P(B) − P(A and B) is not taught, it belongs to ma-1517-c15).
Venn and two-way tables use number cards and counters with or without a printed star only (the brief allows
only coins, dice, spinners, cards and counters), not survey data about people.
Spinners with unequal sections use angle ÷ 360° (ma-1214-c15 teaches pie-chart angles).
L3 page 5 and example 3 use an equation with x, linked to ma-1214-c08 (the balance method).

Look at: L4 made-up relative frequency table (10, 50, 100, 200 trials: 5, 18, 32, 61 reds; true 0.3);
L4 page 5 biased-dice test (82 sixes in 300, 0.273 against 0.167, both to 3 d.p.); L4 example 3 combined
estimate 52/220 = 0.236..., given as 0.24 to 2 d.p.

## ma-1517-c16 Algorithms, iteration and logic

Lessons: What is an algorithm? Steps and flowcharts | Euclid's algorithm for the HCF | Iteration to solve
equations | Networks and shortest routes | Logic: if-then statements and converses.
Counts: 5 lessons, 25 pages, 97 questions, 15 worked examples. Shape of ma-1517-c15: 4 options, answer 0,
9 practice.

Changes from the plan:
- Teaching tip: the plan's "steps for making a cup of tea" became "putting a row of books in order of height",
  so no kettle or hot water appears anywhere (house rule: only an adult uses a kettle).
- Words: 14 with meanings (pseudocode, trace table, converge, weight, statement and truth table added).
- Lesson 1 adds a linear search, a binary search and a bubble sort, traced by hand (the brief names them).
  The binary search rounds the middle position DOWN; the book says "in this book" because boards differ.
- Lesson 3 uses the change of sign to locate roots and to confirm the rounding (GCSE style). Bisection and
  decimal search are not taught as methods, because the plan does not name them.
- Lesson 5 teaches statements, NOT, AND, OR (inclusive), truth tables, if-then (false only when P true and
  Q false), counter-examples and converses. No logic gates (the plan does not name them). The contrapositive
  appears only in the tutor stretch.
- Every algorithm is traced on paper; no programming language, account, app, download or website (the tutor
  prepare lines say so in lessons 1 and 4). Calculators: "many calculators have an ANS key" every time.

Facts to check (I am confident, but a rechecker should look):
- The word algorithm comes from al-Khwarizmi, who worked in Baghdad in the 800s CE (standard histories).
- Euclid's algorithm is in Book 7 of Euclid's Elements, written in Greek about 300 BCE (Propositions VII.1-2;
  the book already dates the Elements to about 300 BCE).
- Dijkstra's algorithm: Edsger Dijkstra, Dutch computer scientist, published 1959 (Numerische Mathematik).
- De Morgan's laws: Augustus De Morgan, British, wrote about them in the 1800s (given only as "the 1800s").
- n^2 + n + 41 is prime for n = 0 to 39 and 1681 = 41 × 41 at n = 40.

Iteration values (all to 6 d.p., full calculator values carried): x(n+1) = ∛(3 − x(n)), x(0) = 1:
1.259921, 1.202790, 1.215812, 1.212868, 1.213535, 1.213384, 1.213418; root 1.21 (2 d.p.) from x(4), x(5);
1.213 (3 d.p.) from x(6), x(7); f(1.205) = −0.045310, f(1.215) = 0.008613. x(n+1) = 2 + 1/x(n), x(0) = 2:
2.5, 2.4, 2.416667, 2.413793, 2.414286 (2.41). x(n+1) = ∛(2x(n) + 5), x(0) = 2: 2.080084, 2.092351, 2.094217
(2.09); f(2.085) = −0.106, f(2.095) = 0.005. x(n+1) = (x(n)^2 + 3)/5, x(0) = 1: 0.8, 0.728, 0.705997, 0.699686,
0.697912 (0.7 to 1 d.p.; 0.70 to 2 d.p. in the test). √(x + 1) from 1: 1.4142, 1.5538, 1.5981, 1.6118, 1.6161,
1.6174 (1.62). x^2 − 1 from 1.6: 1.56, 1.4336, 1.0552, 0.1135, −0.9871 (does not converge to 1.618).
Network 2 (A–B 4, A–C 2, B–C 1, B–D 5, C–D 8, C–E 10, D–E 2, D–F 6, E–F 3): labels A 0, C 2, B 3, D 8, E 10,
F 13, route A–C–B–D–E–F; without E–F, F = 14 (A–C–B–D–F); without B–C, F = 14 (A–B–D–E–F).

## Doubts

1. ma-1517-c16: the binary-search rounding rule (round down) is stated as this book's rule. Some boards round
   up; a rechecker may want a line that both are fine if used every time.
2. ma-1517-c16 L5: an if-then statement with a false 'if' part is counted as true. This is standard logic but
   unusual for students; it is explained in words ("the statement makes no promise") rather than with a full
   truth table for if-then.
3. ma-911-c16 L2 page 3 links pie-chart slices to 360° from ma-911-c10. If the lead prefers no angles at all
   at 9-11, that page can become a page on reading slices by folding.
4. ma-1214-c16 L4 page 1 calls a home-made card spinner possibly uneven; it is described, never made with a
   pencil point or cut by the student.
