# Round 35 writer notes: batch maths-a (ma-68-c12, ma-911-c12, ma-1214-c12)

The right answer is stored first in every question, as in the model chapters (the screen shuffles). Every sum was
worked twice (by hand, then by a second route or a check line in the text). An arithmetic scan of every
"a op b = c" in the three files found no wrong sum; the only hits were chains ({cur}20 = 10 + 10 = 10 + 5 + 5),
a deliberate slip shown as a mistake in the tutor box (50 - 36 = 24) and 8 ÷ 6 = 1.33... (recurring, written with dots).

Side files: while reading the model I saved a pretty-printed copy of ma-68-c11 as `notes/_mA-model68.json` and a
small scan script as `mA-scan.py` (outside WORK). Neither is a chapter; both can be ignored or removed by the lead.

## ma-68-c12 Time and money

check-en: `ok (5 lessons, 25 pages, 92 questions, 15 worked examples)`

Lessons (plan kept): O'clock and half past | Quarter past and quarter to | Telling the time to 5 minutes | How long
does it take? | Shopping: totals and change.

Changes from the plan: big idea reworded; learn lines split into 7 (quarters, 5 minutes and digital, am/pm with 60
minutes and 24 hours); key words got meanings, and hour hand, minute hand and price added (13 words); hard part adds
the change-by-taking-away slip; teaching tip says "pretend shop" and "made-up prices".

Round 35 rules kept: clocks only in words and board lines (no images); digital times 3:00, 3:30, 4:45 (the book's
colon style, a line says some clocks use a dot); am/pm defined from midnight and midday, no question on 12 am / 12 pm;
how long by counting on, with "jump to the o'clock first" for times that cross the hour (kept inside one or two
hours; durations across midnight and timetables stay in 9-11 c09); every price is {cur}N (the book's no-space style),
coins and notes are "pieces worth {cur}10" and page 1 of lesson 5 says a 10 is a coin in some countries and a note in
others; change by counting up to the next ten, checked by price + change = paid; only characters and a pretend shop,
never the family's money. Safety: the paper-plate clock (adult cuts the card and pushes the split pin; split pins kept
from young children); the oven line in lesson 4 page 3 (only an adult uses an oven); the pretend shop (paper money,
small objects and real coins kept from young children).

Look at: L4 page 1 "many clocks tick once every second" (most ticking clocks do; hedged "many"); L3 stretch 25 to 12 at
night + 30 minutes = 12:05 am (after midnight). Builds on c06 "Fives on the clock" (minute hand on 1 = 5 past),
c10 quarters and c03 mental adding.

## ma-911-c12 Percentages and money

check-en: `ok (5 lessons, 25 pages, 96 questions, 15 worked examples)` (one `check:` line for "Matching cards":
the regex matched the word "match"; paper cards only, nothing can hurt, no safety line added)

Lessons (plan kept): Percent means out of a hundred | Fractions, decimals and percentages | Finding a percentage of
an amount | Discounts, tax and interest | Planning a budget.

Changes from the plan: learn lines made 6 (the key facts named, "starting from 10% and building up", sales tax,
one year of simple interest); key words got meanings, plus hundred square and sale price (10 words); "saving" has two
meanings (in a sale, how much less you pay; money kept to use later); hard part gives the 20% of / 20% off numbers;
teaching tip uses a made-up flyer instead of real shop flyers (no real prices).

Round 35 rules kept: 1/2 = 0.5 = 50%, 1/4, 3/4, 1/10, 1/5 on one board (L2 p2); 10% then build up (L3); discounts with
"of" against "off" and two 50% discounts (L4 p2-3: {cur}80 -> 40 -> 20, 75% off, not free); sales tax "may be called
a sales tax, or VAT (value added tax)", set by each country and can change, so only example rates (5%, 10%, 20%) are
used, no real country's rate; simple interest for ONE year only, in words ({cur}200 at 5% -> {cur}10 -> {cur}210;
borrowing {cur}500 at 6% -> {cur}530); no compound interest; every budget is for a made-up club, party or trip, the
tutor prepare line says never the family's own money. No answer is rounded, so none sits on a half; decimals appear
only as exact money ({cur}4.50, {cur}38.50, {cur}1.50 each) and the L2 stretch 1/8 = 12.5% (exact, not rounded).
12-14 c05 (one amount as a percentage of another, multipliers, reverse, several years of interest) is not taught here.

Look at: L4 p4 "the government uses it to pay for things such as roads and schools" (general, no country named);
L2 p1 "percent comes from an old Latin phrase meaning for each hundred" (per centum; standard).

## ma-1214-c12 Transformations, congruence and similarity

check-en: `ok (4 lessons, 21 pages, 80 questions, 12 worked examples)` (one `check:` line for L3 "Can you draw a
different one?": the regex matched "match"; ruler, protractor and pencil only, no compasses, nothing can hurt)

Lessons (plan kept, 4 lessons): Reflections, rotations and translations (6 pages) | Enlargements and scale factors |
Congruent triangles | Similar shapes and missing lengths.

Changes from the plan: learn lines made 7 (mirror lines x = a, y = b, y = x; rotation with centre, angle and
direction; translation by a vector; fraction scale factors); 12 key words with meanings (object and image, vector,
corresponding and hypotenuse added); hard part adds the missing centre or direction and wrong matching sides; teaching
tip adds tracing paper and folding A4.

Round 35 rules kept: reflections in x = a, y = b and y = x worked in coordinates with a midpoint check; rotations
always with centre, angle and direction (clockwise = the way clock hands turn), rules about the origin given as
checks ((x, y) -> (y, -x) for 90° clockwise, (-y, x) anticlockwise, (-x, -y) for 180°), and a centre other than the
origin done with the move from the centre; vectors as ⟨3, -2⟩ = 3 right, 2 down, with the line that a column does not
fit on the screen (the same notation and wording as ma-1517-c09); enlargements with whole and fraction scale factors
(1/2, 1/4, 2.5), from the origin and from other centres; congruence with SSS, SAS (included angle), ASA (two angles
and a matching side; AAS named as "some books"), RHS, and AAA shown not to be a test; similar shapes with missing
lengths by the scale factor, two equal angles for similar triangles, the triangle-inside-a-triangle with the whole
side. The mirror activity uses only an unbreakable plastic or acrylic mirror or a shiny spoon, never glass (in the
materials, the safety line and the tutor prepare line).

Every coordinate and length was worked twice. Values a rechecker should look at:
- L1: (1, 4) in x = 3 -> (5, 4); in y = 1 -> (1, -2); (6, 2) in x = 4 -> (2, 2); (4, -1) in y = x -> (-1, 4) (midpoint
  1.5, 1.5); (2, 1) -> (1, -2) cw, (-1, 2) acw, (-2, -1) half turn; (4, 2) half turn about (2, 1) -> (0, 0);
  ⟨3, -2⟩: (1, 4) -> (4, 2); ⟨-5, 1⟩: (2, 0) -> (-3, 1); triangle (1,1), (3,1), (1,4) in x = 4 -> (7,1), (5,1), (7,4);
  triangle (1,0), (3,0), (3,2) 90° cw -> (0,-1), (0,-3), (2,-3); (2,5) -> (-1,1) = ⟨-3,-4⟩; (-1,-2) in y = 2 -> (-1,6);
  (5,3) half turn about (3,3) -> (1,3); stretch (2,1) -> (2,-1) -> (-2,-1).
- L2: (2,3) sf 3 from (1,1) -> (4,7); (6,4) sf 1/2 from (2,0) -> (4,2); (5,1), (9,1), (5,7) sf 1/2 from (1,1) ->
  (3,1), (5,1), (3,4); (4,3) sf 2 from (2,1) -> (6,5); (3,2) sf 3 from (1,0) -> (7,6); (6,6) -> (4,3) from (2,0) is
  sf 1/2; photo 10 by 15 to 25 wide -> 37.5; 7.5 ÷ 3 = 2.5.
- L3: example 3 (5, 8, 35° not between) is a real case: sin of the angle opposite 8 = 8 sin 35° / 5 = 0.918, so two
  triangles exist; the SAS triangle with 35° between has third side about 4.84 and a different angle opposite 5, so
  the two are in fact different (said in one bracket). Practice: 4, 5 with the right angle at P is a 3-4-5 triangle,
  hypotenuse QR = 5 (RHS, not SAS).
- L4: 6 ÷ 8 = 0.75, YZ 9, PR 10; AD 4, AB 10, AE 5 -> AC 12.5, EC 7.5; model 22 cm × 20 = 4.4 m; map 6 cm at
  1/50,000 = 3 km; photo 6 by 9 to 20 wide -> 30 cm; plan stretch 600 ÷ 3 = 200, 4.5 × 200 = 900 cm = 9 m.
- Activity facts: A4 is 210 mm by 297 mm and A5 is 148 mm by 210 mm (ISO 216); both ratios are about 1.41, so the
  sizes are similar. Standard, checked from memory of the ISO 216 sizes; the step says "A4 is made to be".

Doubts:
- The plan needs ma-911-c14 (symmetry, coordinates, moving shapes), which is not written yet; lesson 1 therefore
  teaches reflections and translations from the start, using only chapter 10 coordinates.
- Area scale factor (k squared) is left to 15-17 c12 and appears only in the lesson 2 stretch.
