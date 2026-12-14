# Recheck notes: sc-911-c04, sc-911-c05, sc-911-c06 (round 24)

Checker: independent helper. Method: I backed up the three chapter files first. Then I read every
page, board line, example, activity and tutor script, line by line. I dumped every question with its
options but without the answer marks, wrote down my own answer for each one, and compared my
answers with the answer index by script. I recomputed every number in the worked examples and the
pulse sums. I compared each chapter with its syllabus entry in the science 9-11 book, and checked
every "chapter n" or "lesson n" reference against what that chapter or lesson really teaches.

- Questions recomputed: 219 (sc-911-c04: 68, sc-911-c05: 69, sc-911-c06: 82). My answers matched
  the index on all 219. Every explanation agrees with its answer. After the fixes, no option set has
  a second right answer.
- Worked examples recomputed: 39 (12 + 12 + 15). Two needed fixing (fixes 9 and 10 below). All the
  others are correct.
- Checker run: check-chapter.ts prints ok for all three files after the fixes.

## Fixes (file, where, what was wrong, what I changed)

### sc-911-c04 (how plants make food and move water)
1. Lesson 1, page 1 text and board, page 1 check (option and explanation), example 1 (problem and a
   step), and test 10 explanation: van Helmont's soil was said to have lost "about 60 g". In the
   usual account the soil lost about 2 ounces, which is about 57 g. All six places now say about
   57 g. The other figures are right: about 2 kg growing to about 77 kg (5 lb to 169 lb 3 oz) is a
   gain of about 75 kg, and 57 g is still "less than a tenth of a kilogram". (wrong fact)
2. Lesson 4 activity (bottle garden), safety: added "do not put plants or compost in your mouth".
   A money plant cutting is one of the suggested plants, and it is mildly poisonous if chewed. (safety)

### sc-911-c05 (human body: digestion, heart and lungs)
3. Lesson 1 hook: "its journey through you usually takes between one and three days". Sources give
   different figures, from about one day up to five days. It now says the journey "takes many hours,
   often a day or more", which is true whichever figure you use. (wording: an uncertain figure made
   simpler)
4. Lesson 2 hook: "about once a second ... more than 100,000 times a day". Once a second is 86,400
   beats a day, and an adult resting at 60 beats a minute does not reach 100,000. It now says "about
   100,000 times a day". (wording)
5. Lesson 3, page 3 text and board, tutor mistake 2 and test 7 explanation: "Your lungs have no
   muscles of their own". The airways in the lungs do have some muscle, so the sentence was wrong.
   It now says the lungs "cannot move by themselves to pull air in", and the diaphragm and rib
   muscles do the work. (wrong fact)
6. Lesson 4, example 1 (Priya) and together question 1 (Hassan): these before-and-after pulse figures
   are made-up results, but they were not labelled. Both are now called example results, like the
   other pulse results in the chapter. (wording: made-up results labelled)

### sc-911-c06 (food webs, adaptation and survival)
7. Lesson 1, page 1 text and board: "A food chain always starts with a green plant". The pond web in
   the practice questions and the test starts with algae, and chapter 2 does not class algae as
   plants. It now says a food chain starts with "a producer, usually a green plant". (wording:
   consistency)
8. Lesson 1, page 4: when the snakes are killed, the page said "More rats eat more rice, so the
   farmers lose part of their crop". But the same page then says the grasshoppers decrease, and they
   eat rice too. It now says rats are a serious pest of rice, so the farmers "may" lose part of their
   crop. (wording)
9. Lesson 1, example 2: when the owl population grows, the worked answer said "a better rice crop"
   because fewer rats eat rice. But owls also eat frogs. Fewer frogs means more grasshoppers, and the
   grasshoppers eat rice, so the web does not support a definite answer about the rice. The example
   now asks about the rats, the frogs, the grasshoppers and the snakes. One step is now "With fewer
   frogs eating them, the grasshoppers may increase". The answer is now "Fewer rats and frogs, more
   grasshoppers, and less food for the snakes." (wrong answer in a worked example)
10. Lesson 1, example 3 (savannah web), last step: "The lion is the top predator here: nothing in
    this web eats it". Nothing in that web eats the cheetah either. It now says the lion and the
    cheetah are the top predators. (wrong fact in an example step)
11. Lesson 2 activity (rot in a bag), last step and safety: the child was told to turn over a log or a
    large stone. In many places scorpions or other stinging or biting animals hide under logs and
    stones. Now an adult turns the log or stone over slowly and puts it back, and the child looks
    without picking anything up. The safety line says why. (safety)
12. Lesson 3, practice 4 ("Why do many desert animals come out only at night?"): the wrong option
    "Their prey sleeps in the day" could seem partly right for night hunters, which made the choice
    less clear. It is now "It is hotter at night", which the lesson shows is false. The right answer
    is unchanged. (ambiguous options)
13. Lesson 4, example 3 (a step) and practice 8 (explanation): "Fish cannot leave the water". Page 3
    of the same lesson teaches that African lungfish survive in the mud, so both now say "Most fish
    cannot leave the water". The answers are unchanged. (wording: consistency)
14. Lesson 4 activity (woodlouse choice chamber), materials and safety: now an adult lifts the log or
    stone, and the child does not touch any other animals found under it. This is the same reason as
    fix 11. (safety)

Fixes by kind: wrong answer 1 (fix 9). Ambiguous options 1 (fix 12). Wrong fact 3 (fixes 1, 5 and
10). Safety 3 (fixes 2, 11 and 14). Wording 6 (fixes 3, 4, 6, 7, 8 and 13, which include one
uncertain figure made simpler, one set of made-up results labelled, and three consistency fixes).

## Special points

- Scope of sc-911-c05: the title is "Human body: digestion, heart and lungs". The plan has four
  lessons: digestion, heart and blood, lungs and breathing, exercise and the pulse. The syllabus
  lesson "Nutrients and a balanced diet" and the word "nutrient" are left out, as the scope decision
  says. No page, question, example or activity teaches nutrients, diet, disease, infection, immunity,
  medicines, puberty or reproduction. Starch, sugar and fats come up only to say what saliva and bile
  do during digestion. "Health condition" appears only in the exercise safety line ("ask your adult
  before exercising"). That is a safety line, not medical advice, and I kept it. I also kept one
  sentence on the results page, "regular active play helps to keep it strong". It is a general
  statement about exercise and gives no medical or diet advice. The England entry in the boards list
  still says "diet and exercise", because the boards list must stay exactly as in the syllabus. It is
  a reference, not teaching. The steps (sf-body-systems, sf-healthy-body) are kept exactly.
- Van Helmont: the soil loss is now about 57 g everywhere (fix 1). No other chapter mentions it.
- Pulse: it is felt only at the wrist, with two fingertips (not the thumb), counting for 15 seconds
  and multiplying by 4, or counting for a full minute. The neck is never mentioned. I checked every
  pulse sum. Counts for 15 seconds: 20 × 4 = 80, 22 × 4 = 88, 19 × 4 = 76, 25 × 4 = 100,
  18 × 4 = 72, 21 × 4 = 84, 30 × 4 = 120, 28 × 4 = 112 and 23 × 4 = 92. A full-minute count of
  72 stays 72. Rises: 116 − 84 = 32, 120 − 84 = 36, 104 − 76 = 28, 124 − 88 = 36 and
  110 − 80 = 30. Recovery times: Sipho about 3 minutes (86 against a resting 84), Fatima 4 minutes
  and Ben 3 minutes. The wrong options built from usual slips (adding 15, or times 2, 3 or 4 at the
  wrong time: 35, 34, 40, 75, 288, 18, 33, 43, 56, 38, 69, 180, 212) are all wrong, as intended.
  No normal pulse range is given, which keeps to the house rule on place figures.
- Syllabus: id, n, boards, needs and steps are exactly as in the syllabus for all three chapters.
  The plans of sc-911-c04 and sc-911-c06 are exactly the syllabus plans. The plan of sc-911-c05
  follows the scope decision. Every syllabus word is taught, except "nutrient" in sc-911-c05, which
  is left out on purpose.
- Cross-references checked: sc-911-c04 lesson 1 warm-up (chapter 3, the seed's food store, its
  "packed lunch") is right. sc-911-c04 lesson 4 page 5 (chapter 3, seeds spread in droppings and on
  fur; sunbirds as pollinators) is right. sc-911-c04 lesson 1 page 5 points to lesson 4 (respiration)
  and lesson 2 page 1 points to lesson 3 (water vapour): both are right. sc-911-c05 lesson 3 page 5
  (respiration in plants, chapter 4) is right. In sc-911-c06: lesson 1 page 1 (photosynthesis,
  chapter 4), lesson 2 warm-up (mushrooms are fungi, ferns and mosses make spores, chapter 2),
  lesson 2 practice 5 ("like seeds": water, warmth and air, chapter 3), lesson 3 page 1 (chapter 7
  is evolution) and the two "rice field web from lesson 1" references are all right.
- House rules: no step starts with its own number. No explanation names an option by its place. No
  money appears. Made-up results are labelled (fix 6 did the last two). Centuries are written as
  "the 1600s" and "the 1800s" and are right. Families: only "a family member" and "the family",
  with no parent assumed. The only "parents" are animal parents passing on adaptations.

## Writer's doubts: what I decided

1. Van Helmont: the figures are about 2 kg to about 77 kg in 5 years (5 lb to 169 lb 3 oz), in the
   1600s, in what is now Belgium. All right, except the soil, which lost about 2 ounces, about 57 g,
   not 60 g (fix 1).
2. Carbon dioxide at about 4 parts in every 10,000 of air (about 420 parts per million): right.
   Some greenhouse growers add carbon dioxide and lamps: right.
3. Trees taller than a 25-storey building: right. 25 storeys is about 75 to 85 m, and the tallest
   coast redwoods are over 110 m. "Often more than 9 litres in every 10" lost by transpiration:
   right (usually given as 95 to 99 percent).
4. "Scientists think" about half of our oxygen comes from tiny ocean life: right as written, with the
   hedge. Priestley, 1771: his mint sprig let a candle burn again some days later (his own account
   gives ten days): right. He did not know about oxygen yet (he found it in 1774): right.
5. A heart beating about 100,000 times a day: the wording changed from "more than" (fix 4). About
   5 litres of blood in an adult: right. Millions of red cells in a tiny drop (about 5 million in a
   cubic millimetre): right. The air sacs would cover a large classroom floor (about 50 to 75 square
   metres): right. The small intestine is several metres long: right. The food journey is now made
   simpler (fix 3).
6. No normal pulse range: right, and it keeps to the house rules. Every pulse figure is an example
   result or part of a sum.
7. Lesson 4 safety line (stop and tell an adult if dizzy, unwell or in pain; ask your adult before
   exercising if you have a health condition): fine, and kept. It is about safety, not medical
   advice. The active-play sentence is also kept (see Special points).
8. Latex allergy line on the model lung: good. The balloon choking line is also there.
9. Leaf discs: a syringe with no needle, an adult sets up the lamp, water is kept away from the lamp,
   its plug and its wire, nobody drinks the water, and hands are washed. All good.
10. The mould bags are never opened, and an adult bins them still sealed: good. Blubber glove: hands
    in the icy water for no more than 20 seconds, with an adult watching, and out at once if it
    hurts: good.
11. Tigers and Asian elephants are Endangered and all orangutans are Critically Endangered. "All
    three are now endangered" uses the everyday meaning given in the word list ("in danger of
    becoming extinct"), so it is right. Kaziranga has about two thirds of the world's one-horned
    rhinos (about 2,600 of about 4,000): right. The Arabian oryx was gone from the wild by 1972,
    returned to Oman from 1982, and later to Saudi Arabia, the UAE and others, and wild herds live in
    several countries of the Arabian Peninsula: right. Cane toads were brought to Australia in 1935:
    right.
12. The dodo was extinct by the end of the 1600s (the last widely accepted sighting was in 1662):
    right. Most dinosaurs died about 66 million years ago, "probably" after a rock from space hit the
    Earth: right. The Arctic tern makes the longest known migration: right. African lungfish can stay
    in the mud for months: right. Some pines drop seeds only after a fire (for example lodgepole pine
    and jack pine): right.
13. A polar bear has dense underfur under longer guard hairs, so "two layers of thick fur" is right.
    The stomata of a water lily are on top of the floating leaf: right.

## Three most serious problems found
1. sc-911-c06 lesson 1 example 2 (fix 9): when the owls increase, the worked answer said the rice
   crop does better. But the same web shows that fewer frogs means more grasshoppers eating rice, so
   the answer did not follow from the web the child is taught to read. Page 4 had the same one-sided
   claim about the rice (fix 8).
2. sc-911-c04 van Helmont (fix 1): the soil loss was given as about 60 g in six places (text, board,
   check, worked example and a test explanation) instead of about 57 g.
3. sc-911-c06 lessons 2 and 4 activities (fixes 11 and 14): the child turned over logs and stones
   alone, and in many of the app's regions stinging animals hide there. Now an adult lifts the log or
   stone, and the child looks without touching. (The board line "The lungs have no muscles" in
   sc-911-c05, fix 5, came close: it was a small wrong fact taught as a rule.)

No answer index was wrong. Only the three chapter files were edited. Nothing in the home-tutor
folder was changed.
