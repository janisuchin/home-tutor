# Round 37 English recheck: batch masc-b

Independent second reading of ma-1517-c14, sc-68-c14 and sc-911-c14. Every question and worked example was worked
again from the question text before the answer was read. The originals are kept as `WORK/en/<id>.orig.json`.
check-en prints ok for all three after the fixes.

## ma-1517-c14 Statistics: sampling, spread and comparing data

Rechecked: 97 questions (5 warm-ups, 25 page checks, 10 together, 45 practice, 12 test) and 15 worked examples.
Wrong answer indexes: 0. Two right options: 0. Sums recomputed: L1 random picks (087, 145, 019; 187, 056, 009, 230),
stratified 16/14/10, 12 + 8, 14.4/9.6/6 → 14/10/6, 9 + 6, 10, 9.75/20.25 → 10/20. L2 1.3 (4.33 = 13/3), 870 ÷ 40 =
21.75, running totals 6, 18, 32, 37, 40, 13th of 25 in 20-30, densities 2, 6, 8, 2.5, 0.5 (areas add to 50), 1.2 × 25
= 30, 0.8 × 20 = 16 → 8, 128 ÷ 30 = 4.27, calls 10/20/16/14 = 60 and 8 + 14 = 22, 300 ÷ 20 = 15, 1.5 × 20 = 30, 5.6,
17th of 33, 1.4, 12 → 4, stretch 670 ÷ 40 = 16.75. L3 cf 5, 20, 40, 60, 75, 80; median 60, LQ 40, UQ 80, 50 s → 30;
bus list LQ 25, median 30, UQ 36, IQR 11, range 34; 1.5 × 11 → 8.5 and 52.5; sunflowers 100/70/130 by straight-line
reading; quiz 4, 9, 12, 15, 19, limits 0 and 24; box plot 38, 14, 55. L4 Route B 19/26/38; 4, 5, 5, 6, 30 mean 10;
tomatoes IQR 15/10, ranges 45/50; batteries 21.5 and 23, ranges 5 and 12; seedlings 15/16, ranges 7/11; runs 17;
limit 70. L5 sums 208 and 384 → (26, 48); the line 3t - 30 leaves residuals 0, -1, +1, -1, +1, -1, +1, 0; r = 0.998
(computed) and the car data r = -0.995 (stretch says close to -1); 54, 42, 60, 0, 66, -15; mean points (6, 18) and
(25, 10). Test 15, 16, 3, 30, IQR 11, 20.

Fixes:
- L1 activity step 5, translation risk (idiom): "the 20 words that catch your eye first" now "the 20 words that you
  notice first".
- L3 hook, translation risk: "compared at a glance" now "compared quickly".
- L5 hook, wording: "scatter graphs can also fool people" now "mislead people".

Writer's doubts:
- No cross-reference to ma-1214-c15: confirmed. The text never names it; the warm-ups teach the median, range and
  mean again. Only the unchanged `needs` field holds the id.
- Quartile methods: every list has n = 7, 11 or 15, so leaving out the median, the (n + 1)/4 positions and the
  textbook method all give the same quartiles; the inclusive (Tukey hinge) values are not among the options, so no
  question has two defensible answers. Page 3 says books differ. Graph positions use n/4, which the page states.
- Median class with (n + 1)/2: in every table n/2 and (n + 1)/2 fall in the same class (checked 40, 25, 30, 33).
- 1.5 × IQR is called "one common rule": kept.
- All data is labelled example data; no public figures; no group of people compared (L4 page 5 says so). The ruler
  drop compares the student's own two hands only, with a safety line.

## sc-68-c14 Rocks, soil and fossils

Rechecked: 90 questions (5 warm-ups, 25 page checks, 10 together, 40 practice, 10 test) and 15 worked examples.
Wrong answer indexes: 0. Two right options: 0. Dates recomputed: Great Pyramid about 2560 BCE → about 4,500 years;
Red Fort 1639-1648 and Taj Mahal 1632-1653 → the 1600s; Mary Anning 1799-1847.

Fixes:
- L2 page 1, fact wording: "Scientists at the ... FAO have said that it can take up to about 1,000 years to make a
  layer of soil 1 centimetre thick (2015)" now "In 2015, the International Year of Soils, the United Nations Food and
  Agriculture Organization (FAO) wrote that it can take up to about 1,000 years to form a layer of soil 1 centimetre
  thick." This is the FAO International Year of Soils line ("up to 1,000 years to form 1 cm"); "up to" keeps it
  hedged. Board line unchanged.
- L2 page 3, fact (cut if in doubt): "A handful of garden soil can hold more tiny living things than there are
  people on the Earth" now "A single handful of garden soil holds millions of tiny living things". Millions is
  certainly true; the comparison with the world's people depends on the soil and the size of the handful.
- L3 page 5, wording: "Today cliffs are dangerous, because rocks can fall" now "Cliffs are dangerous, because rocks
  can fall from them" (they were dangerous in Anning's time too).
- L1 hook, translation risk: "Some drink up water" now "Some soak up water".
- L4 hook, wording: "builders do not use any rock for any job" now "do not use the same rock for every job".
- L5 page 4, translation risk (wordplay): "When the wind drops, it drops its sand and makes dunes" now "When the wind
  slows down, the sand falls and makes dunes."

Writer's doubts:
- FAO soil line: reworded and dated (above).
- Handful line: cut back to "millions" (above).
- Mary Anning: 1799-1847, Lyme Regis; Joseph's skull 1811, Mary the rest of the ichthyosaur over the next year; first
  complete plesiosaur skeleton 1823; the first pterosaur found in Britain 1828 (Dimorphodon). All correct and the
  same as science-9-11 chapter 7.
- Hardness: fingernail scratches chalk; a coin scratches limestone and marble (calcite, 3); granite neither; the coin
  streak rubs off. Kept.
- Red Fort, Great Pyramid, Taj Mahal, Ganges-Brahmaputra delta ("one of the biggest", hedged), cement and asphalt:
  correct as written.
- Safety: every soil activity line says never lick, taste or eat soil, rock or sand, and wash hands; only the
  grown-up digs, own garden or pot; no hammer or breaking; look and leave fossils; plastic jar (glass only held by
  the adult). Confirmed.

## sc-911-c14 Energy: forms, changes and resources

Rechecked: 91 questions (5 warm-ups, 25 page checks, 10 together, 40 practice, 11 test) and 15 worked examples.
Wrong answer indexes: 0. Two right options: 0. Sums recomputed: 1 J ≈ 0.1 kg × 9.8 × 1 m = 0.98 J; 3 kJ = 3,000 J;
50 = 30 + 20 J, 100 - 20 = 80, 20 - 12 = 8, 40 - 25 = 15, 60 - 45 = 15; stretch LED 60 J and bulb 90 J wasted;
labels 1,600 → 800 and 480 kJ, 2,000 → 1,000, 1,500 → 600 kJ = 600,000 J, 800 → 200, 1,200 → 2,400, 1,500 ÷ 300 = 5,
1,000 → 300, 2,100 ÷ 4.2 = 500 kcal; Ember 2024 34 + 22 + 3 = 59, 14 + 8 + 7 + 3 = 32, 59 + 32 + 9 = 100; 60 × 60
= 3,600 J, 8 × 60 = 480 J, saving 3,120 J; 86,400 J = 86.4 kJ; 5 × 10 = 50 J; 40 - 6 = 34, 60 - 8 = 52; 52 × 14,400 =
748,800 J; tutor 600 J and 80 J.

Fixes:
- L4 page 2, quotation (marked paraphrase): "Scientists of the United Nations' climate panel, the IPCC, reported in
  2021 that people burning fossil fuels and adding other such gases are the main cause of the Earth warming since the
  1800s." now "In 2021 the United Nations' climate panel of scientists, the IPCC, published a big report. Put in our
  own words (this is not their exact wording), it said that the gases people add to the air, mostly by burning fossil
  fuels, are the main cause of the Earth warming since the 1800s." Board line now "IPCC (2021), in our words: people's
  gases, mostly from fossil fuels, are the main cause of the warming since the 1800s".
- L4 together 2 explanation and the remember line, same paraphrase marking ("said, in short", "the IPCC's 2021 report,
  in short").
- L4 page 3, wrong fact (too strong): "Iceland ... makes much of its electricity and warms many homes this way" now
  "makes about a quarter to a third of its electricity this way in recent years (most of the rest comes from
  hydroelectric power), and warms most of its homes with heat from underground." Practice 4 explanation matches.
- L3 page 3 and practice 5, fact: coal from swamp plants "hundreds of millions of years ago" now "many millions of
  years ago" (much coal is younger than 100 million years).
- L4 example 3, translation risk: "the wind sometimes drops" now "stops".
- L5 page 5, practice 6 option and explanation, hedge: the washing machine full-load line now says "many washing
  machines" (some machines sense the load).

Writer's doubts:
- IPCC 2021: now a marked paraphrase (above).
- Iceland: worded as the lead asked (above).
- Ember figures (2024 from the Global Electricity Review 2025; 2025 renewables about 34 passing coal about 33 from
  the 2026 review): the same as the rechecked geography-9-11 chapter 13; kept. Norway mostly hydro and France about
  two thirds nuclear in 2024: kept.
- US DOE LEDs at least 75% less energy, India BEE star labels from 2006, aluminium recycling about 95% (industry
  estimate), Joule in the 1840s, "tested for more than 150 years", "a fan often uses much less electricity than an
  air conditioner": all correct and hedged as written.
- Food: a chemical store only; made-up labels in kJ per 100 g read as numbers; no diet, healthy food, how much to
  eat or body use. The tutor prepare says so. Confirmed.
- The child heats nothing: every activity safety line and every tutor prepare say so; only cells of 1.5 to 9 V or a
  small solar toy; the adult alone uses the drawing pin. Confirmed.

Nothing for the lead to decide.
