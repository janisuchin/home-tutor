# Recheck notes: maths ages 3-5 chapter ma-35-c09 and science ages 3-5 chapter sc-35-c09 (round 27)

Checker: independent helper. Method: I backed up both chapter files first. I worked every question and every
worked example myself before looking at the answer index, then compared. I read every page, board line,
key word, activity, safety line and tutor line, compared each chapter with its syllabus entry, checked every
reference to an earlier chapter against that chapter's written text, and checked every line of the writer's
doubts list. A small script also counted the words on every page (all are within 30 to 70 words) and flagged
option sets where the right answer was much longer than every wrong one.

- Questions recomputed: 143 (ma-35-c09: 79, sc-35-c09: 64). My answer matched the answer index on all 143,
  and every explanation agrees with its answer.
- Worked examples recomputed: 27 (15 + 12), plus the 9 tutor stretch answers. All right.
- Wrong answers found: 0.
- Syllabus: id, number, title, big idea, learn list, plan, boards, needs and steps are exactly as in the book;
  each plan equals the lesson titles. ma-35-c09 keeps its 10 syllabus key words. sc-35-c09 adds the key word
  "light source" (9 words); it is the title of lesson 1 and is taught there.
- References to earlier chapters match what those chapters teach: the five senses (sc-35-c01), seeing your
  shadow on a sunny day (sc-35-c06), a bigger push making a ball go further (sc-35-c08), and first and last
  in a line (ma-35-c03, used in a warm-up).
- Board lines meant to line up (the ribbon bars, the full-to-empty list, the order words, the parts of the
  day, the yesterday-today-tomorrow table) all start with a space or use two spaces, so they line up in the
  app's even-width font.
- Checker run: check-chapter.ts prints ok for both files after the fixes.

## Fixes by kind

- Wrong answer: 0
- Ambiguous question or option set (including option sets where the right answer stood out as the longest
  or the only detailed one): 20
- Wrong fact: 2
- Safety: 5
- Wording and house rules: 2

## Fixes (chapter, where, what was wrong, what I changed)

### ma-35-c09 (measuring, time and money in daily life)
1. Teaching tip. House rule. The price labels were written "1, 2 and 5" with no currency. Now "price labels
   of {cur}1, {cur}2 and {cur}5". The writer's "(an adult watching)" is kept.
2. Lesson 1, page 5 text. Wording. "Here is a big empty box and a small tin" is now "Look at a big empty box
   and a small tin".
3. Lesson 1, activity (sock balance). Safety. A tin in a sock pegged to a coat hanger on a door handle can
   pull free and fall on toes, and the list of things to compare (a book, a shoe) did not fit in a sock. The
   materials now ask for things that fit in a sock (an apple, a potato, a big spoon, a soft toy, a rolled-up
   pair of socks). The safety line now says to put only light things in the socks, never a tin, and uses the
   book's choking rule: anything that fits through a toilet-roll tube is only for children over three who no
   longer put things in their mouths, with an adult watching closely.
4. Lesson 1, practice 3. Option set. The right answer was the only detailed option. The wrong options are
   now "Look at the colours of the ribbons" and "Count how many ribbons there are".
5. Lesson 2, "which holds more" questions. Ambiguous. Pouring a full container into a second one only tells
   which holds more if the second one starts empty, and the page, board and most questions did not say so.
   "Empty" is now added on page 3 (text and board), page 3 check, page 4 text, examples 2 and 3, practice 4,
   5 and 6, test question 5, the pouring station step and the tutor step.
6. Lesson 2, practice 7. Ambiguous. "The tall glass must hold more" did not say more than what. Now "more
   than the wide bowl". The wrong options are now "Look at the colours of the glass and bowl" and "Guess
   again without pouring", so the right one does not stand out.
7. Lesson 5, page 1 check. Ambiguous. "What is a coin made of?" with "paper" as a wrong option, in a lesson
   whose play coins are cut from card. Now "What are real coins made of?", and the explanation says "A real
   coin".
8. Test question 1. Option set. The wrong options are now "Look at the colours of the two sticks" and "Pick
   the stick that looks thicker".
9. Test question 10. Option set. The right answer was the only long option. All three are now written the
   same way: "a coin worth {cur}2 and a coin worth {cur}1", "a coin worth {cur}1 and a coin worth {cur}1",
   "a coin worth {cur}2 and a coin worth {cur}2". The explanation already matched.

### sc-35-c09 (light, dark and sounds)
10. Teaching tip. Safety. "In a dark room play shadow puppets" did not match the chapter's safety lines
    (keep the room dim, not fully dark, and clear the floor). Now "In a dim room".
11. Lesson 1, activity (the dark box). Safety. The child looks through the peephole while the grown-up
    shines the torch into the box, so the torch could shine through the hole into the child's eye. The
    step now says the grown-up shines the torch in at the toy, not towards the hole. The safety line also
    asks for a torch with its battery cover shut tight, as in lesson 2.
12. Lesson 1, tutor step 3. Wrong fact. The hunt for light sources listed "the window where the Sun's light
    comes in" as a light source. It now names the Sun, says the window is not a light source, and repeats
    never to look at the Sun.
13. Lesson 2, page 4 check explanation. Wrong fact. "The shadow falls behind you" is only true when you face
    the Sun. Now "your shadow falls on the side of you away from the Sun", as on the page.
14. Lesson 3, example 1 (the bee). Safety. "She looks, without touching" is now "She looks from a safe
    distance, without touching".
15. Lesson 3, practice 6. Safety. The wrong option "Push things into your ears to hear better", read aloud
    to a young child, gave a reason to do what the rule forbids. It is now "Keep your hands over your ears
    all day".
16. Option sets where the right answer was the only long or detailed option. The wrong options were made
    as long as the right one, without changing which is right, in: lesson 1 page 2 check, lesson 1
    together question, lesson 1 practice 3 and 5, lesson 2 warm-up, lesson 2 page 2 check, lesson 2
    practice 1, 2 and 7, lesson 3 warm-up, lesson 3 together question, lesson 3 practice 7, lesson 4
    practice 7 and test question 7 (14 option sets).

## The writer's doubts, line by line

### ma-35-c09
- Teaching tip "(an adult watching)": kept; it matches ma-35-c03 and ma-35-c07. The labels now carry {cur}
  (fix 1).
- Play coins worth {cur}1, {cur}2 and {cur}5 cut from card, "or real coins like these, if your money has
  them": kept. "A coin worth {cur}5" inside the play shop follows the house rule (a piece worth an amount).
- "With real money too, a small coin can be worth more than a big one": true in many currencies, and said
  as "can be". Kept.
- "The number or the word on each coin": right, some coins show the value only in words. Kept.
- Coin safety (card coins too big to fit through a toilet-roll tube; real coins counted out and back in,
  an adult watching, nothing in the mouth, hands washed after): present in the activity, the tutor
  preparation, the tutor steps, the page and the remember box. Kept.
- Tall glass and wide bowl said as "often" and "in this example", with the adult trying their own first:
  right. Kept.
- Parts of the day with "many people" and "most people", no claim about sunrise: right. Kept.
- Days listed Monday to Sunday with the note that calendars start the week on different days and the
  order never changes; no weekend days named: right. Kept.
- Coat-hanger balance hung by the adult: kept, with no tins in the socks and sock-sized things (fix 3).
- A shoe heavier than a sock, a feather lighter than a book: everyday facts. Kept.

### sc-35-c09
- Key word "light source" added at the end of the list: kept. The translations need this one new word.
- Never look at the Sun, even for a moment and even with sunglasses: the right safety message. Kept.
- Cats see much better than people in dim light, but no eyes can see with no light at all: right. Kept.
- Candle flame and the oil lamps lit at Diwali named as light sources, with "only grown-ups light them" and
  no flame in any activity: right. Kept.
- "The Sun is our biggest light source": right for everyday life (and the Sun is also the biggest thing in
  our solar system). Kept.
- The Moon has no light of its own and sunlight bounces off it: the usual wording at this age. Kept.
- Shadows: closer to the torch bigger, closer to the wall smaller, same dark shadow for a red and a blue
  ball, the shadow on the side away from the Sun, faint on a cloudy day: right. One explanation said
  "behind you" (fix 13).
- Shadow puppets in Indonesia, China, India and Turkey for hundreds of years: right (wayang kulit, Chinese
  shadow play, Indian leather shadow puppets, Turkish Karagoz). Kept.
- Sounds come from things that move quickly to and fro or shake, without the word "vibrate": right for the
  age. The humming, the tapped pan and the bee's wings are fine. Kept.
- Big pots usually sound lower, said as "usually" and "in this example", with the adult trying their own
  pots first: right. Kept.
- Low sounds (a cow's moo, thunder, a big drum, a lion's roar, a cat's purr) and high sounds (a bird's
  tweet, a mouse's squeak, a whistle): right; a purr is low and quiet. Kept.
- Safety lines (torches, button batteries, a dim room, the listening walk, nothing in ears, loud sounds
  kept away from ears, the rice shaker, cold pots): all present. Added the torch direction in the dark box,
  the battery cover there too, the bee at a safe distance and a safer wrong option on ears (fixes 11, 14
  and 15).
- Cross-references to sc-35-c01, sc-35-c06 and sc-35-c08: checked against those chapters; all match.

## Changes to the contents (for the translations)

- ma-35-c09 teaching tip: now "Stand two toys side by side on the same starting line to compare them, and
  run a pretend shop with real or play coins (an adult watching) and price labels of {cur}1, {cur}2 and
  {cur}5." (The writer added "real or play" and "(an adult watching)"; this check added {cur}.)
- sc-35-c09 teaching tip: "In a dark room" is now "In a dim room".
- sc-35-c09 key words: "light source" added by the writer (meaning: something that gives out its own light,
  like the Sun, a lamp or a torch that is switched on).
- No change to any title, plan line, learn line or hard part.

## A note for the Hindi and Gujarati translations of sc-35-c09

Lesson 4 teaches that high and low (how squeaky or deep a sound is) are not the same as loud and quiet. In
Hindi and Gujarati, a "high voice" (unchi awaaz, uncho avaaj) usually means a loud voice. Please translate
high and low with words for a thin, sharp sound and a deep, heavy sound (or high and low notes), never with
the everyday words for a raised voice, or the lesson's main point is lost.
