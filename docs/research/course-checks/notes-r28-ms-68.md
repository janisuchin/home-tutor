# Recheck notes: maths ages 6-8 chapter ma-68-c09 and science ages 6-8 chapter sc-68-c09 (round 28)

Checker: independent helper. Method: I backed up both chapter files first. I worked every question, worked
example and tutor stretch answer myself before looking at the answer index, then compared. A small script also
checked every "a × b = c" and "a ÷ b = c" fact and every doubling, halving and double-double-double chain in the
maths chapter, counted the words on every page (all within 50 to 110), and flagged option sets where the right
answer was much longer than every wrong one. I read every page, board line, key word, activity, safety line and
tutor line, compared each chapter with its syllabus entry, checked every reference to an earlier chapter against
that chapter's written text, and checked every line of the writer's doubts list.

- Questions recomputed: 161 (ma-68-c09: 74, sc-68-c09: 87). My answer matched the answer index on all 161, and
  every explanation agrees with its answer.
- Worked examples recomputed: 27 (12 + 15), plus the 9 tutor stretch answers. All right.
- Wrong answers found: 0.
- Syllabus: id, number, title, big idea, learn list, plan, boards, needs, steps, hard part and teaching tip are
  exactly as in the book, and each plan equals the lesson titles. ma-68-c09 keeps its 7 syllabus key words.
  sc-68-c09 keeps its 8 syllabus key words and adds one, "reversible" (taught on lesson 5, page 1; used in the
  last learn line and in the NGSS board line). No title or plan line was changed.
- References to earlier chapters match what those chapters teach: partitioning into tens and ones (ma-68-c03),
  turning an array a quarter turn and getting division facts from times facts (ma-68-c05), tables up to 12
  because some schools go that far (ma-68-c06), object, material and property, and squash, bend and stretch
  (sc-68-c08), and the first look at melting and freezing ice (sc-35-c07).
- Round 28 chapter rules: the times tables use real objects (tricycle wheels, chair legs, spider legs), two-digit
  by one-digit uses partitioning only (no long multiplication), and every scaling question says what is scaled
  (3 times as long, 8 times as many, 4 times as tall, 3 times as much). The multiply sign is ×, as in chapters 5
  to 8 of this book. In the science chapter the adult handles all warm water (from the tap, checked, never
  boiling), the freezer is opened by or with the adult, spills are wiped at once, nothing is eaten unless the
  adult says it is clean food and safe for this child, there is no dry ice, and air is shown to take up space.
- Checker run: check-chapter.ts prints ok for both files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous question or option set: 2
- Wrong fact (including an example result that did not look sensible): 2
- Safety: 1
- Wording and house rules: 6

## Fixes (chapter, where, what was wrong, what I changed)

### sc-68-c09 (solids, liquids and melting)
1. Lesson 5, tutor step 6. Safety. The step let the adult boil a kettle while the child watched from across the
   room. No boiling kettle is used anywhere in this book, not even by the adult. The step now says: do not boil
   a kettle or a pan; on a cool day the adult may pour hot water from the tap into a mug and the child looks from
   a step back for a faint mist, without touching the mug; or describe the white cloud in words, or watch a short
   video from a school or science museum. The page still describes a kettle in words only.
2. Lesson 3, together question 2. Wrong fact (example not sensible). "Butter melted in 15 minutes in the sun
   and in 45 minutes in the shade." Butter melts at about 30 to 35 °C, so in the shade on an ordinary day it
   only goes soft; a child who tried it would not see it melt. Now a small ice cube melts in 15 minutes in the
   sun and 45 minutes in the shade. The answer (30 minutes) is unchanged.
3. Lesson 5, page 3 text and board, and practice question 4. Wrong fact. The page said factories make pans by
   melting metal and pouring it into moulds, and the practice question asked how factories make metal pans.
   Most pans are pressed or spun from sheets of metal; only some, such as cast-iron pots, are poured into
   moulds. The page now says "bells, statues and some cooking pots", the board line says "metal bells, statues
   and some pots", and the practice question asks how a factory makes a big metal bell (bells are poured into
   moulds).
4. Lesson 2, practice question 5. Option set. Two wrong options said the same thing in different words ("The
   tray has less water than the vase had" and "The vase had more water than the tray has"). The second is now
   "The tray has more water than the vase had", so the three options are less, more and the same.
5. Test question 9. Option set. The options were "Water vapour", "Ice" and "Juice"; the right answer was much
   the longest and "Juice" was not a sensible choice. The wrong options are now "Melted ice" and "Smoke", and
   the explanation says why each is wrong.
6. Lesson 4, page 2 text and board. Wording (a negative number at ages 6 to 8). "About 18 degrees below 0,
   written −18 °C" is now "about 18 degrees below zero. That is colder than freezing", and the board line says
   "freezer: about 18 degrees below zero". No minus sign is used in the chapter's temperatures.
7. Test question 6. Wording. "18 degrees below 0 ... 4 degrees above 0" is now "below zero ... above zero", to
   match the page.
8. Lesson 5, practice question 5. Wording. It repeated the page 5 check word for word ("What is water
   vapour?"). It now asks "Can you see water vapour?" (No, it is a gas you cannot see), which also tackles the
   mix-up between water vapour and the white cloud.

### ma-68-c09 (times tables of 3, 4 and 8)
9. Lesson 1, activity materials and tutor preparation. Wording (translation). "Lolly sticks" is now
   "ice-cream sticks".
10. Lesson 2, activity title and tutor step 8. Wording (translation). "Double-decker towers" is now "Towers of
    2, towers of 4".
11. Lesson 3, hook. Wording. "The hardest of today's tables" is now "the hardest of the three tables in this
    chapter".

## The writer's doubts, checked

- ma-68-c09, the multiply sign: chapters 5 to 8 of this book use ×, so × stays. The learn line "Use the fact
  that 3 x 4 = 4 x 3" is kept word for word, as it is already translated.
- sc-68-c09, the added key word "reversible": kept, with a meaning a 6 to 8 year old understands.
- sc-68-c09, example results: all are labelled "Example results" and look sensible for a home kitchen: ice in
  the sun 30 minutes, in the shade 50 minutes, in the fridge more than 2 hours; a liquid race of water 2 seconds,
  oil 8 seconds, honey more than 60 seconds; 50 mL of water frozen after 2 hours and 200 mL after 4 hours in a
  home freezer. I also checked the others (ice in a warm kitchen 40 minutes and a cool hallway 70 minutes; sun 25
  and shade 55 minutes; a lolly mould of water 3 hours and of juice 4 hours; chocolate setting in the fridge in
  about 30 minutes). Only the butter-in-the-shade example needed changing (fix 2).
- sc-68-c09, facts: all right. Water freezes and ice melts at 0 °C. A fridge is usually a few degrees above
  0 °C (about 3 to 5 °C). A home freezer is usually about 18 degrees below zero (now said in words, fix 6). Fruit
  juice has to get a little colder than water to freeze, because of the sugar in it. Water takes up about a
  tenth more space when it freezes, so a full glass bottle can crack. Chocolate melts a little below the warmth
  of the body, so it melts in a warm hand. Metal and glass melt only at very high temperatures. The white cloud
  over a kettle is tiny drops of water, and people often call it steam. Salt makes ice melt a little below 0 °C.
- sc-68-c09, safety choices: hot tap water only, run and checked by the adult; the adult opens the freezer or
  opens it with the child; plastic cups, never glass, not filled to the top; no plastic bag over the head or
  face; spills wiped at once; nothing eaten unless the adult says it is clean food and safe for this child. All
  kept. The kettle step was changed (fix 1).
