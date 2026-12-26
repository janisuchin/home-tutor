# Round 33 English recheck: batch ma-older (ma-1214-c10, ma-1517-c10)

Independent second reader. Every question and worked example worked again from the question text before looking
at the stored answer; trig values computed with node in degrees. Originals kept as `en/<id>.orig.json`. Both
chapters print `ok` with check-en after the fixes.

## ma-1214-c10 Coordinates, straight-line graphs and simultaneous equations

Rechecked: 98 questions (5 warm-ups, 26 page checks, 10 together, 45 practice, 12 test) and 15 worked examples;
tutor stretches and activity numbers too. Recomputed: every quadrant and axis call, the squares and rectangles
(D(-4, 2), D(-2, 4), fourth corners (-2, -1), (-3, -4)), every midpoint and reverse midpoint (B(5, -6), B(5, -3),
stretch a = 1, b = -5), every table of values, every gradient and y-intercept (including rearranged 3x + 2y = 8,
4x + 2y = 6, 2y = 8x - 6, 3y = 6x + 12), the real-life rules (taxi 2d + 3, gym 15m + 40, plumber 25h + 20, hire
10h + 20, Shop Q 2m + 3, printing n = 100, tank t = 25, firms A/B/C all at (4, 11)), the speeds (15, 60, 4.8, 40
km/h), and every simultaneous pair put back into BOTH equations (all 25 pairs fit both; each distractor that "fits
one" was checked to fit exactly the one named). Cross-references checked against the book: ch 1 negatives, ch 4
direct proportion, ch 6 speed and distance-time graphs, ch 7 substitution / order of operations, ch 8 balance
method, ch 9 linear sequences; quadratic graphs are in 15-17 ch 3, as "your 15-17 book" says.

Wrong answers found: none. No two-right-option sets, no option that stands out by length.

Fixes:
- Lesson 2 page 4, wording (wrong cross-reference): "A flat line, such as y = 4 from lesson 1" - lesson 1 drew
  y = -1, not y = 4. Now "such as y = -1 from lesson 1".
- Lesson 2 activity step 5, wording: the axes are x -3 to 3, y -9 to 10, so y = 5x + 1 runs off the grid. Now adds
  "(draw the part of each line that fits on your axes)".

Writer's doubts:
- Road sign 10% "rises about 10 m for every 100 m across": fine as hedged (grade is rise over run; "about" covers
  signs that measure along the road).
- 1 mile = 1.609 km: right (1.609344 km exactly); 5 miles = 8.05 km, about 8; 20 miles = 32.2 km, about 32; 40 km =
  24.9 miles, about 25. All stated as about.
- F = 1.8C + 32: right; 0 °C = 32 °F, 100 °C = 212 °F at sea level (said); 20 °C = 68 °F. "Still used in a few
  countries such as the United States" is a fair hedge (the US and a few smaller countries and territories); no
  list needed.
- Figures in the doubts (square, midpoints, plumber, firms, printing, walk, café, farm, museum, stretch, activity
  11 and 18): all recomputed, all right.

## ma-1517-c10 Right-angled trigonometry

Rechecked: 96 questions (5 warm-ups, 25 page checks, 10 together, 44 practice, 12 test) and 16 worked examples;
stretches (rectangle area 38.3 cm², tower 27.3 m, diagonal 29.7°, tan 60° - tan 30° = 2√3/3) and activity values
(sin 35° = 0.574, 5√2 = 7.07, 4√3 = 6.93). Every sin, cos, tan and inverse recomputed in degrees; every stated
rounding (3 s.f. for lengths, 1 d.p. for angles) checked; every distractor's "what it does" checked against its
value (for example 4.02 = 13 sin 18°, 245 = 250 cos 12°, 81.8 = 80 ÷ cos 12°); radian symptoms checked (sin 30 rad
= -0.988, cos 60 rad = -0.952, tan 40 rad = -1.12). Exact values (half a square, half an equilateral triangle)
and every surd product checked. Safety: never climb / never look at the Sun appear in lesson 4 page 1, page 3,
the remember box, practice 8, the activity safety line (with the adult, away from roads, small weight kept from
young children) and the first tutor step; the tutor prepares by checking where the Sun is. SOH CAH TOA is said to
be English letters, with "remember the pairs or make your own aid". "Many calculators have a DEG mode" is said.

Wrong answers found: none (no wrong index, no two right options).

Fixes:
- Test 8, fairness (rounding boundary), as the lead asked: cos⁻¹(9/14) = 49.99479...°, a hair from the 49.95
  boundary, with 49.9° as a truncation trap. It is not wrong (every display rounds it to 50.0° correctly), but it
  tests a trap more than trigonometry. Now: adjacent 7 cm, hypotenuse 12 cm, cos⁻¹(7/12) = 54.31466...° = 54.3°,
  well away from a boundary; options 54.3° / 35.7° (sin⁻¹, the other angle) / 30.3° (tan⁻¹, 12 treated as
  adjacent) / 0.6° (the ratio itself).
- Lesson 3, same boundary reason but worse, because a 4-figure display rounds them the wrong way (33.749 shows as
  33.75, then 33.8; 34.8499 shows 34.85, then 34.9; 60.9454 shows 60.95, then 61.0):
  - page 2 and page 3 main example: opposite 5, hypotenuse 9 (sin⁻¹ = 33.74898...°) changed to opposite 4,
    hypotenuse 9: sin⁻¹(4/9) = 26.38779...° = 26.4°, other angle 63.6°, third side √65 = 8.06225..., cos⁻¹ check
    26.38779...°; board lines, tutor step, tutor mistake (sin⁻¹ 4 ÷ 9 without brackets) and ifStuck ("four
    ninths") changed with it. The page 3 check (33.7° given, other 56.3°) is a given value and stays.
  - example 2: adjacent 4, hypotenuse 7 (55.15009...° and 34.84990...°, both on a boundary) changed to adjacent 5,
    hypotenuse 8: 51.31781...° = 51.3° and 38.68218...° = 38.7°, sum 90.0 both ways.
  - practice 5: opposite 9, adjacent 5 (60.94539...°) changed to opposite 9, adjacent 7: tan⁻¹(9/7) = 52.12501...°
    = 52.1°; distractors 37.9° (upside down), 38.9° (cos⁻¹(7/9), 9 treated as the hypotenuse), 1.3° (the ratio).
- Wrong trailing digits in "..." values (wrong figure; the rounded answers were all right): test 4 9.85057 ->
  9.85058; test 5 13.71826 -> 13.71827; test 6 5.60481 -> 5.60477; test 9 14.85660 -> 14.85661 and 16.35660 ->
  16.35661; test 10 25.70668 -> 25.70666; lesson 4 page 5 board and text and practice 5: 14.99020 -> 14.99017
  (3 places), 13.49020 -> 13.49017 (2), 16.03087 -> 16.03085 (2); lesson 4 together 2: 36.50143 -> 36.50144.
- Lesson 4 tutor ifStuck, safety wording: "Put a tall object such as a cupboard in the middle of the room" could
  mean moving a cupboard. Now "Choose something tall in the room, such as a cupboard or a door, stand back from it".

Writer's doubts:
- Needs chapters ma-1214-c11/c12/c13 not written: each fact used (enlargement keeps angles, Pythagoras, alternate
  angles) is restated in the text, and those chapters are in the 12-14 plan, so "your 12-14 book" is fair.
- Test 8: changed (see above). Reason: a value 0.005° from a rounding boundary turns the question into a rounding
  trap; the lesson does not teach that trap.
- θ and φ explained in plain words: fine. sin⁻¹ with superscript characters: fine.
- "Never look at the Sun ... can harm your eyes": a safety reason, not health content; fine.
- L4 hook on surveyors is general and undated: fine (no figure or date claimed).
- Names Amara, Kenji, Lucía: fine.

## For the lead

Nothing to decide. Some other "..." values carry a rounded rather than truncated last digit (for example
3.05194 for 3.0519365, 13.66901 for 13.669009); I left those, because the digit shown is the nearest one and
every final answer is right.
