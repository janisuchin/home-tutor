# Recheck notes: maths ages 3-5, chapters ma-35-c01, c02, c03

Checker: all three files print `ok` (4 lessons, 16 pages, 8 test questions each).

Recomputed: 177 questions (c01 58, c02 59, c03 60: warm-ups, page checks, together, practice, test)
and 36 worked examples (12 per chapter). I worked each answer before looking at the index. I counted
every dot in board lines, question text, options and explanations with a script
(recheck/dots-ma35.js) and by hand: all dot counts and ten frames were right (for example
5 + 2 = 7, 5 + 1 = 6, 5 + 4 = 9, 1 + 2 + 3 + 4 + 5 = 15 spoons, 7 + 3 = 10).

Wrong answers found: 0. Every answer index pointed at the right option.

## Fixes by kind

- Wrong answer: 0
- Ambiguous options or question: 10
- Wrong or unsupported fact: 1
- Safety: 12
- Wording / teaching / board layout: 22

## Ambiguous options or questions (10)

1. c02 L1 page 1 check "What comes after two?" (options one, three, four): four also comes after two.
   Now "What comes just after two?"
2. c02 L1 practice 1 "What comes after three?" (two, four, five): five also comes after. Now "just after".
3. c03 L1 page 1 check "What comes after seven?" (six, nine, eight): nine also. Now "just after".
4. c03 L1 practice 1 "What comes after eight?" (seven, nine, ten): ten also. Now "just after".
5. c03 L3 practice 1 "Which number comes after 6?" (5, 7, 8): 8 also. Now "just after".
6. c03 L3 practice 2 "Which number comes before 3?" (2, 4, 1): 1 also. Now "just before".
7. c03 L4 warm-up "Which number comes after 2?" (1, 3, 4): 4 also. Now "just after".
   (Left as they were: c02 L2 warm-up "after four?" (three, five) and c03 L1 practice 2 "after nine?"
   (ten, eight): only one option comes after.)
8. c01 L4 page 3 check "Big, small, big, big. Which one is the mistake? first / last": changing the first
   one gives small, small, big, big, which is a real AABB pattern, so "the first one" is also defensible.
   Now "Big, small, big, small, big, big" (pattern set up before the mistake).
9. c01 L4 page 2 check "Clap, stamp, clap, clap. What should the last one be?": with four items the
   pattern is not yet set up. Now "Clap, stamp, clap, stamp, clap, clap".
10. c02 L3 practice 4 "Your grown-up holds up three fingers on one hand. How many fingers?" with 5 as an
    option: a child can read it as "fingers on the hand" (5). Now "How many fingers are up?"

## Wrong or unsupported fact (1)

- c03 L1 tutor mistakes: "Skipping a number name, often seven": I could not confirm that seven is the number
  children usually skip, so I made it general: "(for example six, eight, missing out seven)".

## Safety (12)

1. c01 L1 activity (tipping out the toy box): the line only covered under-threes. It is now the full
   small-parts line: small toys and toy cars whose wheels can come off; toilet-roll-tube rule; only for
   over-threes who no longer mouth things; adult watching closely; big blocks or large toys for younger children.
2. c01 L3 activity (pattern necklace): added a cord warning: wear it only with an adult nearby, and take it off
   before naps and bedtime. The bead/pasta small-parts line was already complete.
3. c01 L3 tutor step (jump, jump, sit pattern): added "in a clear space away from furniture".
4. c01 L3 tutor prepare: toy cars, so added "(big blocks if your child still puts toys in their mouth)".
5. c01 L4 activity (toy cars): replaced the short line with the full small-parts line.
6. c02 L1 activity (toy cars + jumps): added the toilet-roll-tube rule, over-threes only, adult watching,
   and "away from furniture and sharp corners" for the jumping.
7. c02 L2 tutor prepare (5 toy cars): added the big-blocks note.
8. c03 teachTip ("fill cups with buttons"): added "(an adult watching)".
9. c03 L1 activity and tutor: egg box is now "clean, dry".
10. c03 L3 page 1 (make a paper number track on the floor): now "ten sheets of paper taped down".
11. c03 L3 activity (number track hop): added "Clear a space around the track, away from furniture and sharp
    corners" (taped down / no socks was already there).
12. c03 L4 activity (toy-car race): replaced the short line with the full small-parts line.
   Checked and fine already: c02 L3 quick-look cards (dice: full line, big foam dice), c03 L1 egg box (buttons and
   pasta: full line), c03 L2 rocket jump (clear space). Activities with only socks, spoons, cups, plates, crayons
   or a teddy need no small-parts line.

## Wording, teaching and board layout (22)

Numeral writing (one common way, not the only way):
1. c02 L4 page 2 text: added "This is one common way; some schools teach another way, and that is fine." and a
   board line "one common way (schools may differ)". The 4 ("down, across, long line down") and 5
   ("down, round, hat on top") descriptions are kept as the one common way.
2. c02 L4 tutor step: "If your child's nursery or school teaches a different way to write a numeral (4 and 5
   often differ), use the school's way."
3. c03 L2 page 2 text: same "one common way" sentence and board line. The 8 ("make an S, go back up") is kept as
   one common way. The text is trimmed to stay near the length for this age (now about 75 words).
4. c03 L2 tutor step: same school's-way note (8 often differs).

Board drawings (checked in even-width font, `isAlignedLine` rule in src/core/course.ts):
5. c02 L3 page 2 dice faces: four and five were stacked (2 rows, then 3 rows) with no gap, so the five lines read
   like one column of dots. Now side by side as real 3x3 dice faces:
   `four:      five:` / `●   ●      ●   ●` / `             ●` / `●   ●      ●   ●` (middle dot of five centred).
6. c03 L2 page 3: two ten frames were stacked (4 rows read as one 20-frame). Now side by side with "= 6" and
   "= 9" centred under each frame. Checked 5 + 1 = 6 and 5 + 4 = 9, and each frame has 10 spaces.
7. c01 L1 page 4: lined up "socks:  ● ● ●  = 3" / "cups:   ● ●    = 2".
8. c02 L1 page 3: lined up the "waiting | counted" bar.
9. c02 L3 page 1: lined up "= 1 / = 2 / = 3".
10. c02 L4 page 3: lined up the arrows.
11. c02 L4 page 4: lined up the arrows ("(nothing)  → 0").
12. c03 L2 page 1: numbers right-aligned (" 6  six" ... "10  ten").
   The c03 L1 page 2 ten frame (" ● ● ● ● ●" / " ● ● ○ ○ ○" = 7) and every other drawing already read correctly.
   I kept c02 L2 page 3 "←  1 2 3 4 5": writing "5 4 3 2 1" there could be read aloud as counting down.

Egg-box ten frame:
13. c03 L1 activity materials + tutor prepare: "one cup at the end of each row covered" could cover opposite
    ends, which leaves the rows out of line. Now "the cup at the same end of each row covered ..., so you have
    two rows of five".

Patterns and matching:
14. c01 L4 page 2 text and board, example 3 and tutor step 3: lengthened Teddy's patterns to six items
    (red, blue, red, blue, red, red; big, small, big, small, big, big) so they match the fixed checks.
15. c01 L4 page 4: pattern examples from other countries are now described accurately and kindly:
    "rangoli drawn with coloured powder or flowers in India, kente cloth woven in Ghana and tile patterns in Morocco".
16. c01 L2 tutor step 3: "Show: the cup and the saucer, the toothbrush and the shoe" read as if toothbrush and
    shoe were a pair. Now a mixed row: "Which two go together? (the cup and the saucer) What goes with the shoe? (a sock)".
17. c01 L2 tutor prepare: added the three spoons that step 4 uses.
18. c01 L3 tutor prepare: blocks "in three colours" (step 5 shows a red, yellow, blue pattern).
19. c01 L3 activity materials: "big blocks laid in a line" for younger children (blocks cannot go on a lace).
20. c01 L2 activity: "count the balls together" (up to 6 pairs; keeps the early counting light, as chapter 1
    should). The rest of chapter 1's counting stays at 3 or less (dots ● ● ● and ● ●, two groups, two pairs).

Other:
21. c02 L3 practice 6: "Three fingers up on one hand and two up on the other. How many fingers are up?"
22. c03 L4 activity: "roll down one at a time, or all at once" cannot give a race order if the cars go one at a
    time. Now "let them go at the same time"; teddies or toy animals are for the queue.

## Checked and correct (no change)

- Every sorting, odd-one-out (birds: hen, duck, goose; fruits; animals) and pair question has one right answer.
- Every "what comes next" pattern question has one sensible next item (AB, ABB, AAB, ABC repeats set up at
  least once fully before the gap).
- One more and one less: 3→4, 4→5, 6→5, 5→4, 7→8 and 6, 9→10, 10→9, 7→8; between 2-4, 4-6, 8-10, 3-5.
- First/second/third/last: every line has one clear front; "the third duck" = 1 duck.
- Dice facts: 4 = a dot in each corner, 5 = corners + middle, 3 = diagonal line. A whole hand with the thumb
  tucked in = 4. Zero = none.
