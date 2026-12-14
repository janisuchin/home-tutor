# Recheck notes: ma-1517-c01, c02, c03 (maths ages 15-17)

Checker: independent recheck helper, round 23.
Files: `chapters/ma-1517-c01.json`, `ma-1517-c02.json`, `ma-1517-c03.json` (edited in place).
Originals backed up in `recheck/backup-ma1517/`. Edit script: `recheck/tools-ma1517/apply-fixes.js`.

## Method

- Printed every question with its options but without the answer index (`tools-ma1517/dump.js`), and
  worked all 215 questions from scratch. Only then compared with the answer index (`keys.js`): **all 215
  indices matched my own answers.** Then read every `explain` (`ex.js`).
- Recomputed all 36 worked examples step by step, every board line and every number in the page texts
  (bounds, surd decimals, discriminant decimals, check-by-substitution lines, the tables of values).
- Read every "which line has the first mistake" question line by line (c01 L3 pr8, test 10; c02 L3 tog2,
  L4 pr4, test 11; c03 L3 pr7, test 8). In each one the lines after the first error follow correctly from
  it, so the keyed line is the first mistake.
- Scanned all strings for notation that could be misread (`scan.js`): unbracketed negative or fractional
  powers, a power followed straight away by a letter, `k/nx` denominators, options referred to by position.

## Fixes (file, where, what was wrong, what changed)

| # | File | Where | Kind | Problem | Change |
|---|------|-------|------|---------|--------|
| 1 | c02 | L2 page 1 check (factorise fully 9x^2 + 6x) | ambiguous options | x(9x + 6) and 3(3x^2 + 2x) are equal in value to the answer: a child could see two or three right answers | Replaced them with 3x(3x - 2) (sign slip) and 3(3x + 2) (lost x). Answer 3x(3x + 2) unchanged |
| 2 | c02 | L2 page 1 check explain | wording | Said "the second and third options", but the app shuffles options on screen | Rewrote it: shows the HCF, expands to check, and says why each wrong option is wrong |
| 3 | c02 | L2 practice 2 (factorise fully 15x^2 + 10x) | ambiguous options | 5(3x^2 + 2x) and x(15x + 10) were partial factorisations, equal in value | Replaced them with 5x(3x - 2) and 5(3x + 2). Answer 5x(3x + 2) unchanged |
| 4 | c02 | L2 practice 2 explain | wording | Same "second and third options" reference | Rewrote it the same way as fix 2 |
| 5 | c02 | L2 page 1 text + board line 3 | notation | `10a^2b` could be read as 10a^(2b) | Wrote `10a^2 b` (the same spacing c01 uses for `6a^5 b^2`) |
| 6 | c02 | test 4 question + explain | notation | `14x^2y` could be read as 14x^(2y) | Wrote `14x^2 y` |
| 7 | c02 | L3 page 5 check explain | wording | "n = 1 gives 4, 4 and 8" did not say which expression gives which value (options are shuffled) | Names each expression and says none of the values is a multiple of 3 |
| 8 | c03 | L2 practice 8 (harbour) | wrong fact / context | d = t^2 - 8t + 20 was presented as if it modelled a real harbour | Now begins "In a made-up model, ..." and adds "(Real tides follow a different pattern.)" Numbers unchanged: (t - 4)^2 + 4, so 4 m at 04:00 |
| 9 | c03 | L3 example 2, step 4 | wrong number (check line) | Wrote 1.828^2 = 3.343 and 2(1.828) = 3.657, but these figures come from 1.8284, not 1.828 (1.828^2 = 3.342, 2 × 1.828 = 3.656) | Now reads "1.828 (3 d.p.) ... = 3.342 + 3.656 - 7 = -0.002, which is 0 apart from the rounding." |
| 10 | c03 | test 7 explain | wording | Listed four discriminants without naming their equations (options are shuffled) | Names each equation with its discriminant |
| 11 | c01 | L1 page 2 check explain (9^0) | wording | Said "the halving column" for powers of 9 | Now says "In a column of powers of 9, each step down divides by 9 ..." |

Totals: wrong answer 0; ambiguous options 2 questions (4 options); wrong fact or context 1; wrong number in
a worked-example check line 1; notation 2; wording 5; safety 0.

## Points the writer raised (my decisions)

- **"Factorise fully" partial options:** replaced (fixes 1-4). I checked every other "factorise fully"
  question: c02 L2 pr1 (12x - 18), L2 pr8 (3x^2 - 6x - 24), L3 pr4 (3x^2 - 75) and test 4 (14x^2 y - 21xy^2).
  None has an option equal in value to the answer, so nothing else needed changing.
  - Related case kept on purpose: c01 L2 warm-up (45 × 10^3, 0.45 × 10^5) and L2 pr3 (35 × 10^7) have options
    equal in value but not in standard form. The question asks for standard form, the lesson's own page-1
    check is built on exactly this rule (1 ≤ A < 10), and each explanation says why. I left them because
    they test the form being taught. Change them only if the owner wants one rule for every question.
- **Brahmagupta (628) and al-Khwarizmi (Baghdad, about 820):** correct. The Brahmasphutasiddhanta (628 CE)
  states a rule for quadratics in verse, and al-Khwarizmi's al-jabr book (Baghdad, c. 820) solves them in
  words and geometry. "In words rather than symbols" is a fair simplification. Kept as written.
- **Formula sheet sentence:** "Learn the formula by heart: some exams print it on a formula sheet, but many do
  not." It is vague and true (England GCSE does not print it; some boards, such as Singapore O-Level, do),
  and it tells the child to learn it. Kept.
- **Estimates:** a phone about 7 cm wide is closest to 10^(-1) m as a power of ten; many bacteria are 1-5
  micrometres, so "about 10^(-6) m" is right as an order of magnitude. Both say "roughly"/"about". Kept.
- **Harbour model:** now flagged as made-up (fix 8).
- **y = ax² board entry:** fine. It sits only in the `boards[].where` reference, not in child-facing maths.
- **Safety lines:** the tape measure (c01 L4: "let it roll back slowly: the edge can nip fingers"), the
  scissors (c02 L1 algebra tiles: "An adult helps with the scissors; cut on a table") and the thrown ball
  (c03 L4: soft ball, clear space, away from windows, roads and faces, adult watches) are all present and
  sensible. The paper-folding activity (c01 L1) needs none. In c03 L2 the tutor cuts squared paper with
  scissors as a "Show:" step, so the adult does the cutting; for ages 15-17 this needs no extra line.

## Checked and found correct (no change)

- c01: index laws, the 2^n halving column, 16^(-3/4) = 1/8, (27/8)^(-2/3) = 4/9, 32^(3/5) = 8 (8^5 = 32^3 =
  32 768), (2x^3)^4 × x^(-5) = 16x^7 (x = 2 gives 2048). Standard-form sums: 1.2 × 10^13, 7.5 × 10^4, 4.6 × 10^(-3),
  Sun distance 1.5 × 10^11 m, 500 sheets. 360 = 2^3 × 3^2 × 5, HCF 12 and LCM 2520 (product 30 240), 72 and 120
  give HCF 24 and LCM 360. The √2 proof, the surd simplifications and checks, 14/(3 + √2) = 6 - 2√2. Bounds:
  46.75 and 33.75 cm^2, speeds 83.67 and 76.47 km/h, 17.04 km/h, the 6.44 m accuracy example, 4.05^3 = 66.430 125.
  Earth's mass written out has 25 digits (5.97 × 10^24 kg). Carbon atom about 2 × 10^(-23) g.
- c02: every grid and expansion (checked by substitution), (x + 1)^4, the ac-method lines, the
  6x^2 + 5xy - 6y^2 stretch, the difference of two squares number tricks (2499, 1200, 5000, 9999), the 7 by 7
  minus 3 by 3 into 10 by 4 strip cut, the odd-square proof, and all algebraic fractions (each answer
  re-tested at two values of x).
- c03: all factorised roots, the completed-square forms, -3 ± √7 = -0.354 or -5.646, 2 ± √(5/2) = 3.58 or 0.42,
  2(x - 2)^2 - 5, the formula decimals (0.85 or -2.35, 2 ± √7 = 4.65 or -0.65, 0.30 or -3.30, 4.30 or 0.70,
  0.19 or -2.69, 0.39 or -1.72), the discriminant cases, the y = x^2 - 2x - 3 table, the projectile
  (-5(t - 1)^2 + 20, lands at t = 3), the 5-12-13 triangle, and the pen stretch (200 m^2 at x = 10). The fraction
  notation `√6/2` and `6√3/3` is consistent (√ applies to the number right after it; compound roots are
  always bracketed, e.g. √(5/2)). Fraction products in c02 L4 that lack an outer square bracket on the second
  fraction (`[...]/[...] × (x + 2)/(x - 3)`) give the same value however they are read, so I left them.
- No worked-example, activity or tutor step starts with its own number. The numbered lists in c03
  (L1 page 2 board, L4 page 3 board) are board lines, which the rule allows.

## Checker

`npx tsx .../tools/check-chapter.ts` run from the home-tutor folder:
c01 ok (4 lessons, 20 pages, 12 test questions); c02 ok (4 lessons, 17 pages, 12 test questions);
c03 ok (4 lessons, 19 pages, 12 test questions). Nothing inside the home-tutor folder was edited.
