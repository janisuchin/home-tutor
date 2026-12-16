# Recheck notes: maths ages 3-5 chapters ma-35-c07 and ma-35-c08, ages 6-8 chapters ma-68-c07 and ma-68-c08 (round 25)

Checker: independent helper. Method: I backed up the four chapter files first. I worked every question
and every worked example myself before looking at the answer, then compared. A small script also
evaluated every "a + b = c" and "a - b = c" in the files (394 sums) and every "Work out a + b" question
(51), and a second script recomputed the "10 more / 100 less", rounding, place-value, sign and
"which is bigger" questions (74). Their only hits were the wrong sums in the tutor "mistakes" lines and
in "what went wrong" examples, which are wrong on purpose. I read every page, board line, activity,
safety line and tutor line, checked that every column sum lines up in the app's even-width font (a
board line is shown in that font only if it starts with a space or has two spaces between parts), and
checked every line of the writer's doubts list.

- Questions recomputed: 296 (ma-35-c07: 62, ma-35-c08: 62, ma-68-c07: 87, ma-68-c08: 85). My answer
  matched the answer index on all 296, and every explanation agrees with its answer.
- Worked examples recomputed: 54 (12 + 12 + 15 + 15), plus the 18 tutor stretch answers. All right.
- Every carried and exchanged digit on the boards sits in the right column: the carried 1 under the tens
  or hundreds column, and the exchanged rows (4 12, 3 12 12, 3 9 13) right-aligned over their columns.
- Wrong answers found: 0.
- Syllabus: id, number, title, big idea, learn list, plan, boards, needs and steps are exactly as in the
  book; the plan equals the lesson titles. ma-35-c07 adds "(an adult watching)" to the teaching tip.
  ma-68-c07 adds the key word placeholder (9 words). ma-35-c08 is back to its 10 syllabus words (fix 10).
- References to earlier chapters match what those chapters teach: the ten-cup egg box and the ten-sheet
  floor track (ma-35-c03), "do not count the box you start on" (ma-35-c06), sorting into groups
  (ma-35-c01), 7 between 6 and 8 (ma-35-c03), straw bundles and the signs < and > (ma-68-c01),
  partitioning and checking with the inverse (ma-68-c03), bar models (ma-68-c04), rounding and money
  pieces (ma-68-c07).
- Checker run: check-chapter.ts prints ok for all four files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous question or options: 4 (5 questions)
- Wrong fact: 7
- Safety: 2
- Wording, house rules, board layout: 12

## Fixes (chapter, where, what was wrong, what I changed)

### ma-35-c07 (numbers to 20 and counting on)
1. Key word "teen". Wording. "A number from 11 to 19" did not say that eleven and twelve do not end in
   teen. Now: "in maths lessons the teen numbers are 11 to 19: one full ten and some more ones, like 13.
   Only thirteen to nineteen end in teen".
2. Lesson 1, page 3 text. Wording. "All of them are called teen numbers" is now "Eleven and twelve have
   their own special names and do not end in teen, but they are ten and some more too. In maths we call
   all the numbers from 11 to 19 the teen numbers."
3. Lesson 1, page 3 board. Board layout. The fifth line "ten and 5 → fifteen" had no leading space and
   no double space, so the app showed it in the ordinary font while the four lines above it were in the
   even-width font, and it did not line up with them. All five lines now start with a space.
4. Lesson 2, hook. Wrong fact. "Look at a calendar or a clock. You will see numbers like 11, 12, 15 and
   20": a clock face shows only 1 to 12. Now "Look at a calendar."
5. Lesson 4, together question (27, 28, 29, what are the next two numbers?). Ambiguous for the age. The
   wrong option "210, 211" is a three-digit numeral children of 3 to 5 have not met, and an adult reading
   it aloud says "two hundred and ten", not the "twenty-ten" slip it stands for. The options are now
   words: "thirty, thirty-one", "twenty-ten, twenty-eleven", "twenty, twenty-one", and the explanation
   says twenty-ten is a clever guess but the ten ones fill a new ten. (Saying twenty-ten after
   twenty-nine is a well-known slip, so the page 2 check keeps "twenty-ten" as a word option.)

### ma-35-c08 (shapes and where things are)
6. Square. Wrong fact. The key word, lesson 1 page 3 text and board, and the remember box said a square
   has "4 sides all the same length, and 4 corners". A diamond shape that is not a square has that too.
   Each now says "4 square corners".
7. Rectangle. Wrong fact (a rule that is not true). Lesson 1 page 3 check explained "4 sides with 2 long
   and 2 short make a rectangle", and lesson 1 practice 7, lesson 2 page 1 check, lesson 2 examples 1
   and 3, lesson 2 practice 3 and test 4 gave "2 long and 2 short" as the reason a shape is a
   rectangle. Having 2 long and 2 short sides does not make a shape a rectangle, and a square is a
   rectangle too. The reason is now "4 straight sides and 4 square corners" everywhere; "2 long and
   2 short" stays only as "often" or as a description of a real door, book or box, with "so it is not
   a square". Page 3 now explains square corners first (like the corners of a book or a door), then the
   rectangle, then the square (4 square corners too, and all 4 sides the same length). The tutor line
   "a square is a special rectangle" was already there. Lesson 1 example 2, lesson 2 page 2 and the
   lesson 3 warm-up now count "4 square corners" as well. No question offers "rectangle" as a wrong
   option where the answer is a square.
8. Lesson 1, example 3 ("4 sides, all the same length, turned to stand on a corner: a square").
   Ambiguous. Such a shape can be a diamond that is not a square. The problem now adds "and 4 square
   corners".
9. Lesson 1, practice 5 (a window with 4 sides all the same length). Wording. Added "4 square corners"
   for the same reason; only "a square" fitted among the options, so the answer was not wrong.
10. Key words. House rule. The writer added cylinder and cone, making 12 words; the brief allows 4 to 10
    and no written chapter has more than 10. The list is back to the 10 syllabus words, which already
    have their translations. Lesson 3 still teaches and defines both shapes on its pages and board.
11. Lesson 3, page 2. Wrong fact. "A cube is shaped like a dice or a square box": a box with a square
    top is often not a cube. Now "like a dice. Some toy blocks are cubes too."
12. Lesson 3, page 3. Wording (writer's doubt). Added "or a traffic cone" as a second everyday cone,
    for homes without a party hat.
13. Lesson 3, page 4 text and board (roll, stack or slide). Wrong fact: the results were stated as
    always true, but they depend on the ramp, and a cylinder lying lengthways down a ramp does not roll.
    Now "On most ramps, curved parts roll", "a cylinder lying on its side across the ramp rolls straight
    down", "a cone on its side usually rolls round in a curve", and "flat faces do not roll: they usually
    stay still on a gentle ramp, and may slide on a steep, smooth one". Board: "usually rolls" and
    "cone on its side".
14. Lesson 3, practice 6 ("A cylinder lies on its curved side at the top of a ramp. What does it do?").
    Ambiguous for the same reason. Now "across the top of a ramp. What does it usually do?" Activity
    step 4 now says "lying on its side across the ramp".
15. Lesson 3, activity and tutor prepare. Safety. The lesson names a dice as the everyday cube and a
    tutor step shows matches from home, but a dice, a marble or a small ball can choke a child under 5.
    The safety line now uses the book's rule (only things too big to fit through a toilet-roll tube),
    names dice, marbles and small balls, and says an adult holds a dice to show it and puts it away
    after. Materials and prepare now ask for "a cube-shaped block or box" (a "small square box" may not
    be a cube), each too big to fit through a toilet-roll tube.
16. Lesson 2, activity safety (shape hunt). Safety. "Do not touch hot things like a cooker, plug sockets
    or sharp things like knives" read as if plug sockets were hot things. Now "keep away from hot things
    like the cooker, from plug sockets, and from sharp things like knives".
17. Lesson 4, page 1 board. Wording. "under → lower down, with it over you" is now "with something over
    it", as in the remember box.

### ma-68-c07 (hundreds, tens and ones: numbers to 1000)
18. Lesson 5, page 2. Wrong fact (overstatement). "The usual rule, used in schools everywhere, is that
    halfway rounds up" is now "The rule taught in most schools is that halfway rounds up". Every halfway
    example (45, 65, 75, 265, 285, 350, 450) rounds up, as the house rule says.
19. Lesson 1, tutor mistake 3. Wording. "Thinking 1000 comes after 900 and 999 is not a number" was
    unclear. Now "Thinking 1000 comes straight after 900, forgetting the numbers 901 to 999 in between".
20. Lesson 4, activity (score keeper). Wording. Starting from 500 with cards of plus or minus 100 for six
    turns, a score could go below 0 or above 1000, outside the chapter. Added "If a card would take your
    score below 0 or above 1000, put it back and turn over another."
21. Lesson 2, tutor prepare (bank game). Wording. With two players, each can hold 9 pieces in a column
    and roll up to 6 more before swapping, so 20 pieces of a kind could run out. Now about 30 each.

### ma-68-c08 (column addition and subtraction)
22. Lesson 2, page 2 and lesson 4, page 2. Wording (four names for one idea). "Carrying, exchanging and
    regrouping are three names for the same idea" and the same for borrowing gave a 6 to 8 year old four
    names on two pages. Each page now gives one main name and the others as school names: "This book
    calls this step carrying. Many schools call it exchanging, and some call it regrouping. It is one
    idea with different names ... Use the name your school uses." The same for borrowing. Both names the
    brief asks for stay (carrying = exchanging, borrowing = exchanging), and regroup stays a key word, as
    in the syllabus.
23. Lesson 5, page 1. Wrong fact (teaching claim). "If you got 5113 or 523, the estimate would warn you
    straight away": 523 is only 77 away from the estimate of 600, and an estimate to the nearest hundred
    can easily be that far out, so it would not warn reliably. Removed 523 and added "A small slip can
    still land near the estimate, so we also check with the inverse, as you will see soon."
24. Lesson 5, page 5 check and lesson 5 practice 3. Ambiguous. "Which sum finds how much is left?" (the
    answer is 750 - 325) and "Which sum checks 274 + 359 = 633?" (the answer is 633 - 359): a child who
    has learnt that a sum is an addition may pick the addition. Both now say "Which calculation".
25. Lesson 4, activity materials and tutor prepare. Wording. "take-away sums" and "sum cards" are now
    "take-away calculations" and "take-away cards".

## The writer's doubts, line by line

- ma-35-c07 teaching tip "(an adult watching)": kept; it matches the round 23 fix in ma-35-c03.
- ma-35-c07 meaning of teen: settled in fixes 1 and 2 (11 to 19 kept for counting, said plainly).
- ma-35-c07 "twenty-ten": a real and common slip; kept as a word option, the numeral 210 removed (fix 5).
- ma-35-c08 cylinder and cone added as key words: taken out again to keep 10 words (fix 10).
- ma-35-c08 rectangle wording: settled in fixes 6 to 9.
- ma-35-c08 ramp results: now said as what usually happens (fixes 13 and 14).
- ma-35-c08 party hat the only cone: a traffic cone added (fix 12).
- ma-68-c07 placeholder added: kept. 9 words in all, the meaning is clear for ages 6 to 8, and the
  chapter leans on it. The translations need this one new word.
- ma-68-c07 1000 without a comma, number names with "and": kept. Both notes ("some books write 1,000",
  "some people say two hundred forty-three") are right.
- ma-68-c07 halfway rounds up: right, and every halfway example follows it (see fix 18).
- ma-68-c08 carried digits below the answer line: kept. It is the usual formal method in England and
  matches the later chapter; the page says many schools write the carry at the top instead and to follow
  the school. Every carried 1 sits under the right column in the even-width font.
- ma-68-c08 exchanged digits as an extra row above the sum: kept. The rows "4 12", "3 12 12" and
  "3 9 13" are right-aligned over their columns, and the text says to cross out and write the new digit
  above, which matches.
- ma-68-c08 too many names: settled in fix 22.
- All four, answers at index 0: fine, the app mixes the order. No explanation names an option by its
  place.
- All four, place figures and prices: they are made-up word-problem numbers, not stated as facts. The
  only real facts (a kilogram is 1000 grams, a litre is 1000 millilitres) are right.

## Other things checked and left as they are

- Safety for under-5s in ma-35-c07: the egg-box and button activity has the book's full small-parts line
  and the tutor prepare says buttons only for children who no longer put things in their mouths; the
  floor track has the taped-down, no-socks, clear-space line. The other two activities use big things.
- No out-of-scope topics (health, nutrition, medicines, puberty, reproduction, drugs) in any chapter.
  Families are "your grown-up" or "the adult" throughout. Money is always written with {cur}.
- "Just after" and "just before" are used wherever more than one option could come after or before.


## The writer's doubts (all answered by the recheck above)


- ma-35-c07: teachTip polished only, by adding "(an adult watching)" after "loose buttons". The meaning is unchanged.
- ma-35-c07: the meaning of the key word "teen" counts 11 and 12 as teen numbers ("a number from 11 to 19: one full ten and some more ones"), as many schools do. In plain English "teen" starts at thirteen, and a reviewer may prefer "13 to 19, and we learn 11 and 12 with them".
- ma-35-c07: crossing 29 to 30 is taught with the "twenty-ten" mistake as a wrong option ("210, 211"). Please check that this is a common slip in the target schools and not a confusing distractor for age 3-5.
- ma-35-c08: key words cylinder and cone were ADDED, making 12 in all. Lesson 3 (solid shapes: roll, stack or slide) uses tins and party hats, and the syllabus list had only cube and sphere.
- ma-35-c08: a rectangle is described as "4 straight sides and 4 square corners, often 2 long and 2 short". A tutor step says a square is a special rectangle. No question offers "rectangle" as a wrong option where the answer is square. Please confirm that this matches the school's line.
- ma-35-c08: ramp page: flat faces "slide on a steep, smooth ramp or stay still on a gentle one", and a cone on its side "rolls round in a circle". Both are true of real objects, but results depend on the surface.
- ma-35-c08: a party hat is the only everyday cone used (meaning, pages, questions). Some homes may not have one; a reviewer may want a second example (e.g. a traffic cone picture).
- ma-68-c07: key word "placeholder" was ADDED, making 9 in all. The chapter leans on "the 0 keeps the tens place" (305, 509, 607), and the syllabus list had no word for it.
- ma-68-c07: 1000 is written without a comma, with a note "(some books write 1,000)". Number names use "and" (three hundred and fifty-two), with a note that some say it without "and".
- ma-68-c07: halfway rounds up (65 to 70, 450 to 500, 265 to 270), as the house rule says.
- ma-68-c08: carried digits are written small BELOW the answer line, which matches ma-911-c04 later in the app. Many schools write carries at the top. The page says to follow your school's way.
- ma-68-c08: in subtraction, exchanged digits are shown as an extra row above the sum (e.g. "4  12") rather than crossed-out digits, because the board cannot draw a strike-through.
- ma-68-c08: naming: the main words are carrying (addition) and borrowing (subtraction); pages and tutor steps say each is "also called exchanging or regrouping", and all of carry, borrow, exchange and regroup are key words (syllabus list). Please check that this is not too many names for ages 6-8.
- all four: every question has its answer at index 0, as in the rest of these books (the app mixes the order).
- all four: place figures and prices in questions (school of 523 children, about 300 trees in a park, a bike for {cur}412, a plane ticket for {cur}685, etc.) are made-up examples, not facts.
