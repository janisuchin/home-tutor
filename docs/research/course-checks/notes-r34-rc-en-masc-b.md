# Round 34 English recheck: batch masc-b (ma-1517-c11, sc-68-c11, sc-911-c11)

Independent second reader. Originals kept as `WORK/en/<id>.orig.json`. Every question and worked example was worked
from the question text before the answer was read. All answer indexes are 0, as is the book's custom; the screen shuffles them.

## ma-1517-c11 Trigonometry for any triangle and trig graphs

Rechecked: 97 questions (5 warm-ups, 25 page checks, 10 together, 45 practice, 12 test) and 15 worked examples.
Every value was recomputed in degrees with python, and the rounding was checked (lengths 3 s.f., angles 1 d.p.). Values
recomputed include: 8 sin 65°/sin 40° = 11.2797; sin B = 0.626462 -> 38.7895, C 71.2105; ambiguous 56.4427 / 123.5573;
9.3767; 26.5996; 55.7349 / 124.2651 with C 84.2651 / 15.7349; 11.3052; 36.8699 / 143.1301; 47.6127; 7.6818;
81.7868, 38.2132, 60 exactly; 127.1689; √171 = 13.0767; 106.0684; boat AC 16.2021, A 33.1645, bearing 083.2°; 7.0835;
87.2705; 24.1304; 68.94400; 48.5904 / 131.4096; 42.4264; 25.2374; 93.5307; 19.7178; 17.3205; 21.1430; 43.3013; 66.4218 /
293.5782; 216.8699 / 323.1301; 63.4349 / 243.4349; 143.1301 / 216.8699; AG 38 exactly, 18.4085; √194 = 13.9284, 59.4910,
67.3801; 39.4175; √50 = 7.0711, 25.1041; √68 = 8.2462, 46.6861; √241 = 15.5242, 14.9314; √125 = 11.1803, 26.5651;
35.2644; 70.5288; test 13.2893, 39.3766, 66.5953 / 113.4047, 7.7159, 102.6356, 55.6257, 53.1301 / 126.8699, 135 / 315,
√61 = 7.8102, 22.5885. All agree with the chapter. No answer sits on a half at its stated rounding. No climbing, no
Sun, degree mode said (many calculators, DEG, sin 30° = 0.5 test).

Fixes:
- L3 page 3 text and board: wrong figure (written as exact). "90 × 0.766044... = 68.944" -> "68.9439...", because the
  value is 68.94399...
- L1 tutor mistakes: wrong fact. "Leaving the calculator in radians, so the sine of an acute angle comes out negative"
  is not always true (sin 40 in radians is positive). Now: "so every sine comes out wrong. Test it first: sin 30° must
  give 0.5."
- L1 practice 8 (sin B = 1.25): the right option stood out by length. The other options now carry a reason as well
  ("B is 90°, the largest angle possible", and so on).
- L2 page 2 check (why x = b cos A): the right option stood out by length. The other options now have the same length
  and are plausible ("In triangle ADC, x is the side opposite A and b is the hypotenuse", and so on).
- L2 together 2 (two angles and side c): the right option stood out. The wrong options now name a method with a reason.
- L2 practice 6 (two angles and one side): the right option stood out. The wrong options now have matching wording
  ("The cosine rule, after finding the third angle if you need it", and so on).
- L2 hook: idiom. "meet this problem all the time" -> "often meet this problem".

Writer's doubts:
- The "many calculators" wording for cos⁻¹ and sin⁻¹/tan⁻¹ of negatives: correct for principal values and hedged. Kept.
- The proof pages use the acute case and say so: fine for the band.
- Lesson 4 unit circle page: it is taught clearly (the turn from (1, 0), x = cos, y = sin, it matches chapter 10 up to
  90°, a board table at 0/90/180/270/360). Kept, as the lead decided.
- The drawing activities in L1, L3 and L4 have no safety line. They use only paper, a ruler, a protractor and pencils,
  and the L1 ambiguous-case step uses a ruler, not compasses, so there is no point to put away. Nothing can hurt.

## sc-68-c11 Sound and hearing

Rechecked: 90 questions (5 warm-ups, 25 page checks, 10 together, 40 practice, 10 test) and 15 worked examples. Wrong
answer indexes: 0. Round 34 rules checked: no step puts anything in or near an ear (the string telephone cup rests on
the outside of the ear, the clock example sits next to the clock); every activity has a safety line (the adult makes
the holes, puts on the cling film and the bands, cuts the box and pours the water; plastic bottles; a glass bottle only
in the tutor stretch, tapped by the adult); there is no hearing-loss or medical advice ("ears are delicate" is the only reason given).

Fixes:
- L1 page 2: safety/volume. "Tap the side of the bowl or bang a pan near it" -> "Tap a pan gently near it". "Watch
  closely:" removed (trim).
- L1 example 2 (problem and two steps): safety/volume. "bangs / banging" -> "taps a pan gently / tapping".
- L1 page 3: trim. Removed "A radio is the source of music." The radio already appears later on the page.
- L2 page 2 and board: trim. Removed the cats-and-horses sentence and its board line. It is a side fact that was not
  tested.
- L2 page 2 check and test question 4 explanations: wording/accuracy. "the vibrations are passed on to the brain" -> "tiny
  parts behind it pass the vibrations on, and messages go to the brain" (as the page says).
- L2 page 4, board and practice 4: hedged fact. "the Moon is completely silent" / "Why is the Moon silent?" -> "two
  people standing on the Moon could not hear each other shout" / "no sound travels through the air there". The new
  question asks why they could not hear each other, and the explanation adds that astronauts use radio.
- L2 page 5: translation risk + trim. "an empty room sounds louder and more echoey than a room full of furniture" -> "so
  a room full of furniture has less echo than an empty one".
- L3 page 4: trim. Removed the opening sentence ("People have found many ways...").
- L3 page 5 check: the wrong options were silly ("Bang a drum next to your face first"). Now: "Whisper it in a quiet
  voice, close by but not into your ear" / "Shout it loudly, right into your ear" / "Shout it to you from the far side
  of the room". The explanation now says why each wrong option is wrong.
- L4 page 2: hedged fact. "A bigger, slower insect makes a lower hum" -> "Many bigger insects beat their wings more
  slowly and make a lower hum".
- L4 page 5: trim. Removed "A bird can sing high and loud, and a person can hum low and quiet."
- L5 page 3: trim. Removed "A good musician can play a high note softly or loudly..." (it repeats the sentence before).
- L5 page 4: trim. Removed the last sentence, which repeats the board line.
- L5 practice 7 explanation: hedged fact. Blowing harder across a bottle can make the note jump higher, so "Blowing
  harder only makes it louder" -> "mostly makes it louder, not higher".

Length: pages now average about 119 words (they were 123). The model chapter sc-68-c10 averages 88, and its longest page has 102 words. I trimmed only where
nothing taught or tested was lost. A further cut to about 90 words a page would mean dropping taught content (bats, the
voice page, instruments). That is left to the lead.

Writer's doubts:
- Page length: see above.
- Facts: the order of sound speeds (most solids, then water, then air), dog and elephant hearing, bats echolocating,
  tabla, djembe, the steelpan (Trinidad and Tobago, oil drums), the koto (movable bridges), the didgeridoo (Aboriginal
  peoples of northern Australia, buzzing lips), the bansuri and the sitar are all standard, with no dates. Confirmed.
- Tapping a glass bottle: more water usually lowers the note. This is correct for tapping, it is hedged "usually", and
  the adult does it. Kept.

## sc-911-c11 Forces: gravity, friction and simple machines

Rechecked: 90 questions (5 warm-ups, 25 page checks, 10 together, 40 practice, 10 test) and 15 worked examples. Wrong
answer indexes: 0. Recomputed: the weights (3, 2, 4, 0.5, 0.05, 5 and 6 kg at 10 N for each kg; Moon 2 × 1.6 = 3.2,
3 × 1.6 = 4.8, 5 × 1.6 = 8; Mars 10 × 3.7 = 37 against 100), the means (3.3/3 = 1.1, 7.5/3 = 2.5, 12.0/3 = 4.0,
4.5/3 = 1.5, 9.6/3 = 3.2), the extensions (2 cm for each N up to 13 cm; 3 cm for each N, 4 + 9 = 13; 5 × 2 = 10;
12 ÷ 3 = 4; 5 + 6 = 11), the scale readings (3.4, 2.7, 6.8, 4.3, 2.6, 4.6 N), the balances (12, 12, 200, 10, 300,
4 × 3 = 12 -> 6, 2 × 6 = 12 -> 4, 3 × 4 = 12 -> 2) and the gears (3, 2, 4, 3, 3; three gears in a row,
clockwise-anticlockwise-clockwise). All right.
Facts checked: about 9.8 N for each kg; Moon about 1.6 (1.62); Mars about 3.7; Newton 1643-1727 ("the 1600s and
1700s"); Galileo's falling and rolling work "more than 400 years ago" (about 1589-1638); David Scott, Apollo 15, the hammer and
the feather, 1971 (2 August 1971). Round 34 rules: every activity safety line has the table-height, no climbing, no
heavy lifting and nothing-dropped-above-the-table sentence; the pulley is held by the adult at table height; only light
things are used.

Fixes:
- L3 hook: lead decision (no pool). "Walk through the water at the edge of a pool..." -> "Move an open hand slowly
  through a bowl of water and you feel the water pushing back."
- L3 page 3: lead decision. The pool sentence -> "move an open hand slowly through a bowl of water, palm first, and the
  water pushes back on your palm. Turn the hand so that its thin edge goes first, and it moves much more easily."
- L3 page 3 check: follows the change. "walk through water" -> "move your hand through water"; one option -> "Air
  pushes your hand along from behind".
- L3 practice 3: no pool. Option "The weight of the water in a pool" -> "in a bowl". The word pool no longer appears in
  the chapter. Swimmers are still mentioned (their long, thin shape), with no place named.
- L2 hook: safety. The imperatives "Try to walk on a very icy path" and "Try to push a heavy box across a thick carpet"
  -> statements ("On a very icy path, feet slide about. A big box pushed across a thick carpet hardly moves.").
- L3 page 1: safety. "move it quickly across the room" -> "walk steadily across the room", which matches the activity
  ("walk slowly").
- L1 page 1 and board: accuracy. "Lifting a 1 kg bag of rice needs about 10 N" -> "Holding up". Lifting it needs a
  little more than its weight.
- L1 tutor ifStuck: wording. "(a light one, not heavy)" -> "(1 kg is light enough to hold easily)".
- L3 page 5: practical/consistency. A play-dough pancake does not fit through a bottle neck. The page now says "a tall
  clear plastic jug, or a plastic bottle with its top cut off", as the activity says (the adult cuts it).
- L5 tutor step 2: safety. The door push "near the hinges" -> "about halfway to the hinges, keeping fingers out of the
  gap by the hinges".

Writer's doubts:
- The pool mention: removed everywhere, as the lead decided.
- Example results: all labelled as made up. Fine.
- Length (my note, not the writer's): pages average about 147 words. Chapter 9 of the book averages 126 and chapter 10
  averages 104. All are within 30-220 and the lead asked for no trim here, so I left them. The lead may want a trim, as in sc-68.

## For the lead

- sc-68 is still longer than its model (about 119 words a page against 88). Decide whether a deeper trim is wanted.
- sc-911 pages are long too (about 147 words a page). No trim was asked for.
