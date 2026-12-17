# Recheck: science 12-14, chapters 7 and 8 (round 26 checker)

I checked both chapters as an independent helper, after backing up the two files. I worked out every question before
looking at its answer index, recomputed every worked example and every sum in the tutor scripts, read every page, board
line, key word, activity, safety line and tutor script, compared both chapters with their syllabus entries and with
chapters 2 to 6 of the same book, and settled every line of the writer's doubts list.

- Questions recomputed: 151 (sc-1214-c07: 75, sc-1214-c08: 76). Worked examples recomputed: 30 (15 per chapter).
- Wrong answer indexes found: 0. After the writer moved right answers between option places, every `answer` still points
  at the one right option, and every explanation agrees with it. No option set has a second right answer, and no
  explanation names an option by its place.
- Fixes: 17. Wrong answer 0, ambiguous options 0, wrong fact 5, safety 1, wording 11 (several of the wording fixes make
  a claim more honest).
- Title, big idea, learn, plan, key words, hard part, teaching tip, boards, needs and steps are unchanged in both
  chapters, so their translations need no change. The plan equals the lesson titles.
- Checker: check-chapter.ts prints ok for both files after the fixes.

## sc-1214-c07 (particles and states of matter)

- Lesson 3, page 3 (wording, honesty): the warm and cold colour race was explained by diffusion alone. In a real cup, slow currents in the warmer water (convection) also carry the colour. The page now says so and points to chapter 13; "A classic school demonstration shows this, but it uses chemicals" was shortened to keep the page within its word limit.
- Lesson 3, example 1 (wording, honesty): added a step saying that currents in the warm water also help, and the answer now ends "currents in the warm water also help".
- Lesson 3 activity, step 4 (wording): the cold cup may take much longer than the 10 minutes of watching, so the step now says to look again every 10 minutes, and that the warm cup shows diffusion and currents together.
- Lesson 3, example 2, last step (wording, honesty): "air currents also play a part" understated it; smelling an orange a metre away within seconds is mostly moving air. It now says moving air carries much of the smell as well as diffusion.
- Test 6, explanation (wording): added that slow currents in the warmer water also help to spread the colour.
- Lesson 1 tutor stretch (wording): added that moving air in the house also carries the smell of cooking, as lesson 3 page 2 says.
- Lesson 2 tutor stretch (wrong fact, small): a pressure cooker was said to boil water at "about 120 °C" in Leh or La Paz. That figure is for sea level; high in the mountains it is lower. It now says "above 100 °C even high in the mountains".

## sc-1214-c08 (atoms, elements, compounds and the periodic table)

- Lesson 1, page 2 (wrong fact): "however you treat a piece of pure gold, you only ever get gold" is not true, because gold does form compounds. It now says that no chemical reaction can break pure gold down into anything simpler.
- Lesson 1, hook, page 2 text and board, and remember (fact that can change): the count of 118 known elements now carries a time: "so far" in the hook and the remember box, "by the mid-2020s" on page 2, and "(mid-2020s)" on the board.
- Lesson 1, page 3, and practice 7 (wording): natrium and kalium were called "old Latin names", but they are Latin-style names coined by chemists around 1800. Both now say "Latin names".
- Lesson 2, page 3 text and board (wrong fact): "steel" was listed as magnetic without a limit, but some stainless steel, used for many spoons and sinks, is not attracted to a magnet. The page now says "most steel" and names that exception, and the board says "(and most steel)".
- Lesson 2 tutor, step 4 (wrong fact, would mislead): the magnet was tried on a steel spoon, which may be non-magnetic stainless steel. It now uses a steel paper clip.
- Lesson 2 activity, step 4, and tutor mistakes line (wording): the step now warns that a stainless-steel spoon may not be attracted, and the mistakes line says "most steel".
- Lesson 2, page 4, and activity materials (wording, honesty): pencil graphite may light the bulb only dimly or not visibly at all. The page now says so and that a soft pencil (2B or softer) works best, and the materials ask for a soft pencil.
- Lesson 3, page 2 text and board (wrong fact, small): "A magnet can no longer pull iron out of it" is only true when all the iron has reacted. The page now says "Once all the iron has reacted" and that any leftover iron can still be pulled out; the board says a magnet cannot pull out the joined iron. The reaction stays described only, for a teacher or a video.
- Lesson 5 activity, steps 4 and 5, and safety (safety, honesty): the ice composite drop test was not tried, so the result is not certain. Step 5 now says "you may find" that the paper-and-ice block takes more drops and melts more slowly, and asks what could have made the test unfair if not. Step 4 now stops at 20 drops and tells the child to keep their face back; the safety line adds that small chips of ice can fly.
- Lesson 5 tutor stretch (wording): it asked the child to explain pykrete "using your results", which may not show a difference. It now says "using your results and what you know about fibres".

## The writer's doubts, and what I decided

- sc-1214-c07, water drop: "more than a thousand billion billion particles" in one drop is right for a drop of about 0.05 mL (about 1.7 × 10²¹). Kept.
- sc-1214-c07, air: particles about ten times their own width apart, a speed of about 500 m/s (faster than a passenger jet, about 250 m/s) and billions of collisions a second are all right at this level. Kept.
- sc-1214-c07, melting and boiling points: iron 1538 °C and 2862 °C, tungsten 3422 °C, oxygen about −218 °C and −183 °C, ethanol −114 °C and 78 °C, mercury −39 °C and 357 °C, substance Z −95 °C and 56 °C, sea water about −2 °C and dry ice about −78 °C are all right, and every "state at 20 °C" question was checked against them.
- sc-1214-c07, mountain boiling: water boils at about 88 °C in Leh and La Paz, so "below 90 °C" is right. The pressure cooker figure was fixed (see above).
- sc-1214-c07, Brownian motion: Robert Brown, a Scottish botanist, in 1827, grains from pollen, then dust and rock; Einstein 1905; Perrin's experiments soon after. Right.
- sc-1214-c07, colour race: convection also helps in the warm cup. This is now said on page 3, in example 1, in the activity and in test 6. The hot water is poured by an adult and kept at 50 °C or below. The ammonia and hydrogen chloride tube is described only, for a teacher or a video. Kept.
- sc-1214-c07, Mei's orange: labelled as example results; 70 ÷ 25 = 2.8, so "nearly triples" is right. The note on moving air was strengthened (see above).
- sc-1214-c07, air pressure: about 100 000 Pa at sea level is 10 N on each square centimetre, about the weight of a 1 kg bag, so the rice picture is right. The top of Everest at about a third is right (about 34 kPa). Von Guericke's half-spheres in the 1650s in Germany is right. Halving the volume roughly doubles the pressure, given as a rough rule. The can crush is described only. Kept.
- sc-1214-c07, balloon and freezer bottle: warming 500 mL of air from about 22 °C towards 50 °C adds roughly 30 to 50 mL, enough to lift and swell a limp balloon a little, and the page says "begins to lift and swell". Cooling to −18 °C lowers the pressure by about 14%, enough to dent a thin bottle. The safety line covers hot water, choking and latex. Kept.
- sc-1214-c07, densities: gold 19.3, iron 7.9, aluminium 2.7 and cork about 0.2 g/cm³; air about 1.2 kg/m³ (about 830 times less dense than water, so "roughly 800 times" is fair); ice about 0.92 g/cm³ and water expanding about 9% on freezing (1 ÷ 0.917 = 1.09); about nine-tenths of floating ice under water; Archimedes more than 2200 years ago (he died in 212 BCE) told as a story. All right.
- sc-1214-c07, density column: honey (about 1.4), water and oil (about 0.92) form layers in that order; a grape (a little denser than water) rests on the honey and cork floats on the oil. The child predicts and records. Kept.
- sc-1214-c08, atom size and gold leaf: about one ten-millionth of a millimetre across is the right size at this level, and gold leaf about 0.1 µm thick is a few hundred atoms thick. Kept.
- sc-1214-c08, element counts: 118 known and about 90 found in nature are right; the 118 now carries a time (see above).
- sc-1214-c08, composition: oxygen and silicon about 74% of the crust ("almost three-quarters") and oxygen, carbon, hydrogen and nitrogen about 96% of the body by mass are right. This is composition only, with no health content.
- sc-1214-c08, bulb test: the circuit uses two AA cells, with "AA cells or a 9 V battery, never mains" on the page and in the safety line. The pencil line was made honest (see above).
- sc-1214-c08, iron and sulfur: described only, for a teacher in a school laboratory or a video, never a home activity; the harmful fumes are named. The magnet line was fixed (see above). Sodium and chlorine are described only.
- sc-1214-c08, group 1 and halogens: melting points lithium 181 °C, sodium 98 °C, potassium 63 °C and rubidium 39 °C; lithium, sodium and potassium float on water; potassium burns with a lilac flame; halogen colours; noble gas boiling points helium −269 °C, neon −246 °C and argon −186 °C; most noble gases found in the 1890s. All right. The reactions with water are described only, or watched in a video.
- sc-1214-c08, history: Döbereiner 1829 (lithium, sodium and potassium was one of his sets of three), Newlands 1865, Mendeleev 1869 with 63 known elements, eka-silicon predicted about 72 and 5.5 g/cm³ against germanium 72.6 and 5.3 g/cm³ (found in 1886 in Germany), gallium 1875, scandium 1879, Moseley 1913, tellurium 127.6 before iodine 126.9 (52 and 53 protons), mendelevium element 101. All right. Example 3: (40 + 137) ÷ 2 = 88.5, and strontium is about 87.6, so "about 88" is right.
- sc-1214-c08, materials: space shuttle tiles held by their edges seconds after heating, pottery for more than 10 000 years, porcelain from China more than a thousand years ago, mud and straw bricks, bone as a natural composite, recycling aluminium saving about 95% of the energy, carbon-fibre composite about 1.6 g/cm³, and Geoffrey Pyke's pykrete in the 1940s. All right.
- sc-1214-c08, ice composite test: not tried by the writer; now a modest test with "you may find", a 20-drop limit and a face-back line (see above).
- sc-1214-c08, answer positions: I rechecked all 76 answers after the moves; all right.

## Syllabus and cross-references

- Both chapters follow their five-lesson plans and teach every learn line. The teaching tips are used: the hot and cold colour race, the balloon on a bottle in hot water, the honey, water and oil column, clay molecules, and the shine, sound, magnet and bulb tests.
- "Chapter 2" (diffusion from high to lower concentration, food colouring faster in warm water, lignin), "chapter 3" (oxygen diffusing in the lungs), "chapter 4" (stomata, flower scent, the photosynthesis equation's oxygen atoms, glucose, starch and cellulose), "chapter 5" (plastic litter lasting hundreds of years) and "chapter 6" (DNA) match what those chapters teach. Forward references to chapter 9 (separating mixtures), chapter 11 (alkalis), chapter 12 (pressure) and chapter 13 (convection) match the book's plan.
- Every key word in both chapters has a meaning a child of 12 to 14 understands.
- No health, disease, medicine, nutrition advice, puberty, reproduction or drugs in either chapter. No home activity uses reactive metals, strong acids or alkalis, flames or mains electricity.

## Looked at and left as written

- sc-1214-c07, lesson 4 page 1: "a gas pushes equally on every part of its container, which is why a balloon is round and not pointed". A usual simplification; kept.
- sc-1214-c07, lesson 2 page 1: "six" changes of state, with evaporation and boiling as two ways of the same change. The board makes this clear; kept.
- sc-1214-c08, lesson 2 page 5: "chlorine is added to drinking water and swimming pools to make them safe". It names no disease; kept.
- sc-1214-c08, lesson 3 page 1: "just as 26 letters can make all the words of the English language". A plain comparison that translates word for word; kept.
- In sc-1214-c07 the right answers sit at index 0, 1 and 2 (21, 33 and 21 times), and in sc-1214-c08 22, 27 and 27 times. The app mixes the options, so this is fine.
