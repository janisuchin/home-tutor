# Mathematics: what the strongest boards teach, and what Home Tutor should teach

Round 23 research for Home Tutor (ages 3-17). Prepared 13 December 2026.

The companion file `syllabus-mathematics.json` is the chapter list that came out of this report:

| Band | Chapters |
|---|---|
| 3-5 | 9 |
| 6-8 | 14 |
| 9-11 | 16 |
| 12-14 | 16 |
| 15-17 | 16 |
| **Total** | **71** |

All 97 of the app's existing maths steps are mapped to at least one chapter.

The app's maths steps are spread across `content/curriculum/ladders/mathematics.json`, `mathematics-2.json` and `mathematics-3.json`. They break down by band like this:

| Band | Steps |
|---|---|
| 3-5 | 20 |
| 6-8 | 26 |
| 9-11 | 23 |
| 12-14 | 14 |
| 15-17 | 14 |

Each step is short and practical. The gaps below are judged against those steps and against the milestone spine in `docs/CURRICULUM.md`.

Everything here is written in my own words from the documents listed under Sources. A blank table cell means one of two things: the board does not teach that topic in this band, or I could not confirm it from a document I actually opened.

---

## 1. How the boards differ

**Singapore (MOE primary 2021, secondary 2020, O-Level 4052)**
- Its framework puts problem solving at the centre. It names Pólya's four problem-solving steps and the use of heuristics as the general strategies for unfamiliar problems.
- Content builds towards a handful of "big ideas": diagrams, equivalence, invariance, measures, notations and proportionality.
- Each primary level has few topics, taught deeply, with mental calculation listed level by level. Examples:
  - P1: within 20.
  - P2: a 3-digit number and ones, tens or hundreds.
  - P3: two 2-digit numbers.
- Its best-known tools come from Singapore's teacher-education research (the NIE paper in Sources), not from the syllabus wording:
  - **Model method (bar model):** part-whole bars and comparison bars, used for word problems from P1 to P6.
  - **CPA sequence:** concrete objects first, then pictures, then symbols.
- Topics arrive early by world standards. P5-6 already cover ratio, percentage with GST, discount and interest, rate, circle area, angle sums and simple algebra.

**England (National Curriculum, EYFS 2026, GCSE)**
- Content is fixed year by year from Year 1 to Year 6.
- Reception (EYFS) asks for:
  - a deep feel for numbers to 10;
  - subitising (seeing up to 5 at a glance);
  - bonds to 5 and some to 10;
  - doubles, odds and evens, and sharing equally.
- Written methods are named outright: column addition and subtraction (Y3), short multiplication and division (Y4-5), long multiplication (Y5), long division (Y6).
- All times tables to 12 x 12 by the end of Year 4, plus Roman numerals and imperial units.
- KS3 is a two- or three-year block (Y7-9). GCSE has Foundation and Higher tiers. Higher adds surds, circle theorems, vectors, sine and cosine rules, histograms, conditional probability, iteration and composite or inverse functions.
- The NCETM is England's maths-teaching centre. Its guidance stresses that concrete, pictorial and abstract work should run side by side, not as a strict ladder. A bar model is best introduced after, and alongside, real objects.

**Cambridge International (Primary, Lower Secondary, IGCSE 0580)**
- Three strands: Number; Geometry and Measure; Statistics and Probability.
- A fourth thread, "Thinking and Working Mathematically", runs across every stage.
- The primary brochure says the concrete-representational-abstract approach is used at every stage.
- Fractions build steadily:
  - Stage 1: halves.
  - Stage 2: halves and quarters.
  - Stages 3-4: adding with like denominators.
  - Stage 5: related denominators.
  - Stage 6: different denominators.
- Lower Secondary names mental strategies as a key skill.
- IGCSE has Core and Extended tiers. Extended includes surds, exponential growth, functions, circle theorems, vectors, the sine and cosine rules, cumulative frequency, histograms and conditional probability. Differentiation (E2.12) is an Extended-only extra; I left it out of the shared core.

**India (NCERT, new NCF-SE 2023 books: Joyful Mathematics, Maths Mela, Ganita Prakash, Ganita Manjari)**
- Chapters are told as stories in Indian settings: Raksha Bandhan, the Surajkund Fair, a vacation with Nani Maa, a dairy farm, a coconut farm.
- They weave in Indian mathematics:
  - the Baudhayana-Pythagoras theorem (Class 8);
  - Virahanka numbers (the Fibonacci sequence);
  - the Indian number system of lakhs and crores beside the international system (Class 7).
- The new Class 9 book is unusually modern. It includes "The World of Algorithms", "Propositions and their Converses" and "The Mathematics of Maybe" (probability).
- The foundational-stage learning outcomes (Balvatika 1-3 and Grades 1-2) set counting milestones: to 5, then 10, then 20, then 99. Sorting, patterns, shapes, measuring and money come early.

**United States (Common Core)**
- Few topics per grade, with high expectations of understanding.
- Grade 3 treats fractions as numbers on a number line. Ratios come in Grade 6 and functions in Grade 8.
- High school is organised as conceptual categories rather than years: Number and Quantity, Algebra, Functions, Modelling, Geometry, Statistics and Probability.
- Eight Standards for Mathematical Practice (such as "make sense of problems and persevere") run through every grade.

**Australia (Australian Curriculum v9)**
- Six strands: Number, Algebra, Measurement, Space, Statistics, Probability.
- Two features stand out:
  - Students "follow and create algorithms" from Year 3.
  - Mathematical modelling with financial contexts appears from Year 3 onward.
- Year 10 adds networks, logarithmic scales, growth-and-decay models and conditional probability.

**Japan (Course of Study, 2008 English translations)**
- The whole multiplication table is learned in Grade 2.
- The soroban (abacus) is used in Grades 3-4.
- "Per-unit quantity" comes in Grade 5 and speed in Grade 6.
- Lower secondary is built around proof: congruence proofs in Grade 8, then similarity, inscribed angles and Pythagoras in Grade 9.

**Ontario (2020 curriculum, Grades 1-8)**
- Has a strand for social-emotional learning and mathematical processes.
- Coding sits inside the algebra strand from Grade 1.
- Financial literacy is its own strand in every grade.

**What this means for Home Tutor**
- Singapore gives the best model for how to teach (CPA plus bar models plus named mental strategies).
- England and Singapore give the best model for when (clear year-by-year expectations).
- NCERT gives the best model for context (stories, local life, Indian mathematicians).
- Australia, Ontario and NCERT Class 9 show that algorithms, modelling and money belong in a modern course.

---

## 2. Teaching methods a non-teacher can use (these shape the lesson titles in the JSON)

### 2.1 Concrete, pictorial, abstract (CPA)

| Stage | What the child works with | Example |
|---|---|---|
| Concrete | Real objects | Buttons, straws in bundles of ten, egg-box ten frames, toy money, paper strips |
| Pictorial | Drawings of those objects | Dots, tens-and-ones sketches, number lines, bars |
| Abstract | Symbols only | Digits and signs |

Go back to objects whenever a child is stuck. The NCETM is clear that the stages overlap rather than run in a strict line.

### 2.2 Bar models (Singapore model method)

- **Part-whole bar.** One long bar for the whole, split into parts.
  - Finding the whole means adding.
  - Finding a part means subtracting.
- **Comparison bar.** Two bars one above the other. The extra piece is the difference ("how many more?").
- **Multiplicative bars.** Equal boxes in a bar. These are used later for:
  - fractions of amounts ("3/5 of 40");
  - ratio ("share in the ratio 2 : 3");
  - reverse percentages ("after 20% off it costs 64").

### 2.3 Mental strategies (name them, so the child can choose)

- Count on from the bigger number.
- Make ten: 8 + 5 = 8 + 2 + 3.
- Doubles and near doubles: 6 + 7 = 6 + 6 + 1.
- Bridge through ten on a number line.
- Partition into tens and ones: 34 + 25 = 30 + 20 + 4 + 5.
- Compensate: + 9 is + 10 - 1, and + 19 is + 20 - 1.
- Doubling and halving: 4 x 16 = 8 x 8.
- Use a known fact: 7 x 8 = 7 x 4 doubled.
- Multiply by 10 and 100 by shifting place value.

### 2.4 Written methods (Indian and English names side by side)

| Method | Indian classroom wording | English (UK) classroom wording |
|---|---|---|
| Column addition | carrying | exchanging / regrouping |
| Column subtraction | borrowing | exchanging / regrouping |
| Multiply by a 1-digit number | multiplication in columns | short multiplication |
| Multiply by a 2-digit number | long multiplication | long multiplication |
| Divide by a 1-digit number | division (often the long layout) | short division ("bus stop") |
| Divide by a 2-digit number | long division | long division (divide, multiply, subtract, bring down) |

The JSON lesson titles use both names, for example "Carrying (exchanging) in addition".

### 2.5 A lesson pattern for parents

Each chapter's lessons follow the same order:

1. Story or real object.
2. Drawing.
3. Symbols.
4. Short practice.
5. One "explain it to me" question.

Each chapter's `hardPart` names the usual mistake, and its `teachTip` gives one hands-on activity.

---

## 3. Topic tables and gaps by band

### How to read the tables

Each cell gives the school year in which that board teaches the topic.

| Board | Codes used |
|---|---|
| Singapore | K1-K2 = preschool (NEL framework); P1-P6 = primary; Sec 1-4 = secondary; O = O-Level 4052 |
| England | Rec = Reception (EYFS); Y1-Y6; KS3 = Years 7-9; GCSE-F / GCSE-H = Foundation / Higher tier |
| Cambridge | St 1-6 = Primary stages; St 7-9 = Lower Secondary stages; IG-C / IG-E = IGCSE Core / Extended |
| India (NCERT) | Balv = Balvatika (ages 3-6); Cl 1-11 = Class 1-11 |
| US (Common Core) | K = Kindergarten; G1-G8 = Grades 1-8; HS = high school |
| Australia v9 | F = Foundation; Y1-Y10 |
| Japan | G1-G6 = elementary; G7-G9 = lower secondary grades 1-3 |

**Two limits on the data:**
- **Cambridge Primary:** I could not open the full curriculum framework (it needs a login). Cambridge Primary cells are filled only where the public brochure confirms them.
- **Japan:** Japan's Course of Study starts at Grade 1, so its 3-5 column is blank.

### Band 3-5 (Nursery, Reception, KG, Balvatika)

| Topic | Singapore | England | Cambridge | India (NCERT) | US (CCSS) | Australia v9 | Japan |
|---|---|---|---|---|---|---|---|
| Counting objects to 10, last number = how many | K1-K2 | Rec | | Balv | K | F | |
| Subitising (seeing up to 5 at a glance) | | Rec | | | | F | |
| Counting to 20 and beyond | | Rec | | Balv-Cl 1 | K | F | |
| Comparing groups: more, fewer, same | K1-K2 | Rec | | Balv | K | F | |
| Number bonds / splitting numbers to 5 and 10 | | Rec | | Cl 1 | K | F | |
| Doubles, odds and evens, sharing equally | | Rec | | | | | |
| Adding and taking away within 10 | P1 | Rec (bonds) | | Cl 1 | K | F | |
| Sorting and classifying | K1-K2 | | | Balv | K | | |
| Repeating patterns | K1-K2 | | | Balv-Cl 1 | | F | |
| Naming 2D and 3D shapes | K1-K2 | | | Cl 1 | K | F | |
| Position words (above, behind, next to) | | | | | K | F | |
| Comparing length, mass, capacity | | | | Cl 1 | K | F | |
| Order of daily events, days of the week | | | | Cl 1 | | F | |
| Coins and money in play | | | | Cl 1-2 | | | |
| Simple data: count in categories, tally | | | | Cl 1 | K | F | |

**What the app already teaches at 3-5 (20 steps):**
- counting to 5, 10 and 20, numerals and zero;
- before and after, one more and one less;
- comparing groups, sorting, patterns;
- 2D shapes, comparing measures, the order of the day, coins;
- bonds to 5 and 10, adding and taking away.

This is close to the boards' core.

**Gaps at 3-5 (taught by several strong boards, missing or thin in the app):**
1. **Subitising.** Seeing small amounts at a glance (EYFS, Australia F). There is no step for quick-look dot patterns or fingers.
2. **3D shapes and position words** (Common Core K, Australia F, NCERT Class 1). The app's only shape step is 2D. Its 3D step sits at 6-8.
3. **Doubles, odds and evens, sharing equally.** These are named in the EYFS early learning goal and are missing at this age.
4. **A ten frame as a standard tool** for counting to 10 and teen numbers (implied by EYFS, Australia and NCERT's "Making 10"). This needs teaching tips, not new steps.
5. **Counting beyond 20** (EYFS, Common Core K counts to 100). The app stops at 20 until 6-8.
6. **Simple data.** Counting objects into categories and making a tally or picture count (Common Core K, Australia F, NCERT Class 1). The app's sort-and-count step covers part of this.

### Band 6-8 (Grades 1-3, P1-P3, Classes 1-3, England Y1-Y3)

| Topic | Singapore | England | Cambridge | India (NCERT) | US (CCSS) | Australia v9 | Japan |
|---|---|---|---|---|---|---|---|
| Place value to 100 (tens and ones) | P1 | Y1-Y2 | | Cl 1-2 | G1 | Y1 | G1 |
| Place value to 1000 | P2 | Y3 | | Cl 3 | G2 | Y2 | G2 |
| Numbers to 10,000 | P3 | Y4 | | Cl 4 | | Y3 | G2 |
| Facts within 20 (make ten, doubles) | P1 | Y1 | | Cl 1 | G1-G2 | Y1-Y2 | G1 |
| Mental add/subtract with 2-digit numbers | P2-P3 | Y2 | | Cl 3 | G2 | Y2 | |
| Column methods with carrying/borrowing | P2-P3 | Y3 | | Cl 3 | G2-G3 | | |
| Word problems with part-whole or comparison drawings | P1-P3 | Y1-Y2 | | | G1-G2 | Y2 | |
| Equal groups, arrays, sharing and grouping | P1 | Y2 | | Cl 1-2 | G2-G3 | | G2 |
| Times tables 2, 5, 10 | P2 | Y2 | | | G3 | Y2-Y3 | G2 |
| Times tables 3, 4, 8 | P2-P3 | Y3 | | | G3 | Y3 | G2 |
| Times tables 6, 7, 9 | P3 | Y4 | | | G3 | Y4 | G2 |
| Division with remainders | P3 | Y4-Y5 | | | G4 | | G3 |
| Halves and quarters | P2 | Y1-Y2 | St 1-2 | Cl 3 | G1-G2 | Y2 | |
| Unit fractions, fractions on a number line | P2-P3 | Y3 | St 3 | Cl 3-5 | G3 | Y3 | G3 |
| Standard units: cm/m, g/kg, ml/l | P1-P3 | Y2 | | Cl 3-4 | G2-G3 | Y3 | G2-G3 |
| Perimeter | P3 | Y3 | | Cl 6 | G3 | Y5 | |
| Time to 5 minutes, then to the minute | P1-P2 | Y2-Y3 | | Cl 3 | G2-G3 | Y2-Y3 | G1-G2 |
| Money: totals and change | P1-P2 | Y2 | | Cl 1-2 | G2 | Y3 | |
| 3D shapes: faces, edges, vertices | P2 | Y1-Y2 | | Cl 2 | K-G1 | | G2 |
| Line symmetry | P4 | Y2 | | Cl 4-5 | | Y4 | |
| Right angles, parallel and perpendicular lines | P3 | Y3 | | | G4 | | |
| Pictograms and bar graphs | P1-P3 | Y2-Y3 | St 1-6 (data) | Cl 1-4 | G2-G3 | | G2-G3 |

**What the app already teaches at 6-8 (26 steps):**
- place value to 100 and 1000;
- adding and subtracting within 20 and with 2-digit numbers, then column methods;
- equal groups, arrays, sharing and grouping, and the 2, 5 and 10 tables;
- halves and quarters;
- time to 5 minutes, money and change, units, 3D shapes, pictograms.

**Gaps at 6-8:**
1. **Bar-model word problems.**
   - Singapore teaches the model method for addition and subtraction stories from P1.
   - England and Common Core ask for pictures and drawings for one- and two-step problems.
   - The app has no step on drawing a problem before solving it. It is the single biggest teaching gap.
2. **Tables of 3, 4 and 8 come a year late.** The boards teach them at age 7-8 (Singapore P2, England Y3, Australia Y3). The app places them at 9-11.
3. **Unit fractions and fractions on a number line** (England Y3, Common Core G3, Singapore P2-3). The app's comparison step sits at 9-11. Thirds and non-unit fractions such as 3/4 are thin.
4. **Shape properties.** Lines of symmetry, right angles, turns (quarter and half), parallel and perpendicular lines, and position and direction on a grid. These are taught at England Y2-3 and Singapore P3, and are missing at this age.
5. **Measures depth.** The boards teach:
   - mass with scales and capacity with jugs;
   - reading scales with unnumbered marks;
   - temperature;
   - perimeter (Singapore P3, England Y3; the app's perimeter step is at 9-11).
6. **Smaller missing topics:**
   - Rounding to the nearest 10 and 100 (Common Core G3).
   - Odd and even numbers (England Y2).
   - Division with remainders (Singapore P3).
   - Named mental strategies: make ten, near doubles, compensation.
   - Bar graphs with a scale (Singapore P3, England Y3).

### Band 9-11 (Grades 4-6, P4-P6, Classes 4-6, England Y4-Y6)

| Topic | Singapore | England | Cambridge | India (NCERT) | US (CCSS) | Australia v9 | Japan |
|---|---|---|---|---|---|---|---|
| Numbers to a million and beyond; lakhs and crores | P4-P5 | Y5-Y6 | | Cl 4, Cl 7 | G4 | | G4 |
| Rounding large numbers | P4 | Y4-Y6 | | | G3-G4 | | G4 |
| Negative numbers | Sec 1 | Y4-Y6 | St 7 | Cl 6 | G6 | Y6 | G7 |
| All tables to 10 x 10 / 12 x 12 | P3 | Y4 | | Cl 4 | G3 | Y4 | G2 |
| Factors, multiples, primes | P4 | Y5-Y6 | St 7 | Cl 6 | G4, G6 | Y5-Y6 | G5 |
| Square and cube numbers | | Y5 | St 7 | Cl 8 | | Y6 | |
| Short and long multiplication | P3-P4 | Y4-Y5 | | | G4-G5 | Y5 | |
| Short and long division | P3-P4 | Y4-Y6 | | | G4, G6 | Y5 | G4 |
| Equivalent fractions, mixed numbers | P3-P4 | Y4-Y5 | | Cl 5-6 | G3-G4 | Y4-Y5 | G5 |
| Add/subtract unlike fractions | P4 | Y5-Y6 | St 5-6 | Cl 7 | G5 | Y5-Y6 | G5 |
| Multiply and divide fractions | P5-P6 | Y6 | | Cl 7 | G5-G6 | | G6 |
| Decimals: tenths and hundredths | P4 | Y4 | | Cl 7 | G4 | Y4 | G3 |
| Decimals to thousandths and operations | P4-P5 | Y5-Y6 | St 9 (x decimals) | Cl 7 | G5 | Y5-Y6 | G5 |
| Percentages: of amounts, discount, tax, interest | P5-P6 | Y5-Y6 | | | G6 | Y5-Y6 | G5 |
| Ratio and rate | P5-P6 | Y6 | | Cl 8 | G6 | | G5-G6 |
| Order of operations and brackets | P5 | Y6 | | Cl 7 | G5 | | |
| Letters for numbers, simple equations | P6 | Y6 | | Cl 7 | G6 | | G6 |
| Converting metric units; 24-hour clock | P3, P5 | Y3-Y6 | | Cl 4-5 | G4-G5 | Y5-Y6 | |
| Measuring angles in degrees | P4 | Y5 | | Cl 5-6 | G4 | Y5 | G4 |
| Triangle and quadrilateral properties, angle sums | P5 | Y4-Y6 | | Cl 6 | G4-G5 | Y7 | G4-G5 |
| Area of rectangles and composite shapes | P3-P4 | Y4-Y6 | | Cl 6 | G3 | Y5-Y6 | G4 |
| Area of triangles and parallelograms | P5 | Y6 | | | G6 | Y7 | G5 |
| Volume of cubes and cuboids | P5 | Y6 | | | G5 | Y7 | G5 |
| Circles: circumference and area | P6 | Y6 (parts only) | | | G7 | Y7-Y8 | G5-G6 |
| Line symmetry and nets | P4 | Y6 (nets) | St 4-6 (nets) | Cl 5-6 | | Y4 | G6 (symmetry) |
| Coordinates and transformations | | Y4-Y6 | | Cl 5 (maps) | G5 | Y6 | |
| Line graphs and pie charts | P4 | Y5-Y6 | St 1-6 (data) | Cl 5-6 | | Y5 | G4-G5 |
| Mean (average) | P6 | Y6 | | | G6 | Y7 | G6 |
| Chance and probability from 0 to 1 | | | | | G7 | Y3-Y6 | |

**What the app already teaches at 9-11 (23 steps):**
- tables of 3, 4, 6, 7, 8, 9, 11 and 12, and remainders;
- written multiplication and division;
- unit and equivalent fractions, tenths, percentages and percent of an amount;
- perimeter, area of rectangles, angles;
- bar and line graphs, budget, 24-hour timetables, chance.

**Gaps at 9-11 (the biggest of any band):**
1. **Factors, multiples, primes, squares and cubes.** All six boards with a placement teach these at ages 9-11. The app has no step.
2. **Calculating with fractions.** Adding and subtracting unlike denominators, mixed numbers, multiplying and dividing (Singapore P4-6, England Y5-6, Cambridge St 5-6, Japan G5-6). The app stops at equivalence.
3. **Decimals beyond tenths.** Hundredths and thousandths, comparing and rounding decimals, and multiplying and dividing decimals. The app's only decimal step is tenths.
4. **Long multiplication and long division** by 2-digit numbers (England Y5-6, Singapore P4, Japan G4). These need named lessons.
5. **Ratio, rate, order of operations and first algebra.** Singapore P5-6, England Y6 and Common Core G6 all teach these by age 11. The app's ratio, powers/order-of-operations and expressions steps sit at 12-14.
6. **Geometry and measures:**
   - triangle and quadrilateral properties and angle sums;
   - area of triangles and parallelograms, volume of cuboids;
   - circle circumference and area (Singapore P6, Japan G6);
   - nets and symmetry;
   - coordinates, translations and reflections;
   - converting metric units and decimal measures.
7. **Big numbers, rounding and negative numbers** (England Y4-6, Australia Y6). The app's negative-number step is at 12-14. Lakhs and crores beside millions is a strong addition for Indian families (NCERT Class 7).
8. **Statistics.** Pie charts and the mean (Singapore P4/P6, England Y6). The app's averages step sits at 12-14.

### Band 12-14 (Grades 7-9, Sec 1-2, Classes 7-9, England KS3)

| Topic | Singapore | England | Cambridge | India (NCERT) | US (CCSS) | Australia v9 | Japan |
|---|---|---|---|---|---|---|---|
| Operations with integers | Sec 1 | KS3 | St 7, St 9 | Cl 7 | G7 | | G7 |
| Prime factorisation, HCF and LCM | Sec 1 | KS3 | St 7 | Cl 6 | G6 | | G5 |
| Powers, roots, index laws | Sec 1 | KS3 | St 9 | Cl 8 | G8 | Y8 | |
| Standard form | O | KS3 | | | G8 | Y9 | |
| Rational and irrational numbers; significant figures | Sec 1 | KS3 | | Cl 9 | G8 | Y8-Y9 | G9 |
| Ratio, direct and inverse proportion, scale | Sec 1-2 | KS3 | | Cl 8 | G7 | Y7 | G6-G7 |
| Percentage change and reverse percentages | Sec 1 | KS3 | | | G7 | | |
| Speed and compound measures | Sec 1 | KS3 | | | G7 | | G6 |
| Expressions, expanding, factorising | Sec 1-2 | KS3 | St 7-9 | Cl 7-8 | G7 | Y9 | G7, G9 |
| Linear equations | Sec 1 | KS3 | | Cl 7, Cl 9 | G7-G8 | | G7 |
| Linear inequalities | Sec 2 | KS3 | | Cl 11 | G7 | Y10 | |
| Sequences and the nth term | Sec 1 | KS3 | St 7-9 | Cl 6, Cl 9 | | | |
| Straight-line graphs, gradient | Sec 1 | KS3 | | Cl 9 | G8 | Y9 | G8 |
| Simultaneous linear equations | Sec 2 | KS3 (by graph) | | Cl 10 | G8 | Y10 | G8 |
| Quadratic expansion and factorising | Sec 2 | KS3 | | Cl 9 | HS | Y9 | G9 |
| Angles, parallel lines, polygons | Sec 1 | KS3 | | Cl 7 | G7-G8 | Y7 | G8 |
| Constructions with ruler and compasses | Sec 1 | KS3 | | Cl 6-7 | G7 | | G7 |
| Transformations, congruence, similarity | Sec 2 | KS3 | | Cl 7 | G8 | Y7-Y9 | G8-G9 |
| Pythagoras' theorem | Sec 2 | KS3 | | Cl 8 | G8 | Y8 | G9 |
| Trigonometric ratios | Sec 2 | GCSE | | Cl 10 | HS | Y9 | |
| Circles: circumference and area | P6 | KS3 | | | G7 | Y8 | G6 |
| Prisms and cylinders: volume and surface area | Sec 1 | KS3 | | Cl 9 | G7-G8 | Y7-Y9 | G7 |
| Data displays and averages | Sec 1-2 | KS3 | | Cl 9 | G6-G7 | Y7 | G7 |
| Probability: outcomes and experiments | Sec 2 | KS3 | | Cl 9 | G7 | Y7-Y8 | G8 |
| Venn diagrams and two-way tables | O | KS3 | | Cl 11 | HS | Y8 | |
| Sampling | | KS3 | | | G7 | Y8 | G9 |

**What the app already teaches at 12-14 (14 steps):**
- negative numbers, powers and order of operations;
- ratio sharing, proportion and scale, percent change, unit price and interest;
- expressions, linear equations, straight-line graphs;
- circles, volume of prisms, Pythagoras;
- averages and range, probability.

**Gaps at 12-14:**
1. **The number system.** Prime factorisation with HCF and LCM, index laws, standard form, recurring decimals, significant figures, and rational versus irrational numbers.
2. **Algebra breadth:**
   - factorising;
   - inequalities on a number line;
   - simultaneous equations (Singapore Sec 2, Common Core G8, Japan G8);
   - the nth term of sequences (Singapore Sec 1, England KS3; the app's sequences step is at 15-17).
3. **Geometry is almost absent:**
   - angle facts at parallel lines and in polygons;
   - constructions and bearings;
   - transformations;
   - congruence and similarity (taught by every board here);
   - surface area of prisms and cylinders.
4. **Speed, density and other compound measures,** with distance-time graphs (Singapore Sec 1, England KS3, Japan G6).
5. **Statistics and probability depth.** Grouped frequency tables, stem-and-leaf diagrams, misleading graphs, relative frequency, Venn diagrams and two-way tables.

### Band 15-17 (Grades 10-12, Sec 3-4, GCSE/IGCSE/O-Level, Classes 10-12)

| Topic | Singapore | England | Cambridge | India (NCERT) | US (CCSS) | Australia v9 | Japan |
|---|---|---|---|---|---|---|---|
| Fractional and negative indices; surds | O | GCSE-H | IG-E (E1.7, E1.18) | Cl 9-10 | HS (N-RN) | Y9-Y10 | G9 (roots) |
| Bounds (limits of accuracy) | | GCSE | IG-E (E1.10) | | | | |
| Quadratics: formula, completing the square | O | GCSE-H | IG (E2.5) | Cl 10 | HS | | G9 |
| Simultaneous equations (incl. linear-quadratic) | Sec 2, O | GCSE-H | IG-E (E2.5) | Cl 10 | HS | Y10 | G8 |
| Inequalities and regions | Sec 2 | GCSE | IG-E (E2.6) | Cl 11 | HS | Y10 | |
| Functions: notation, composite, inverse | O | GCSE-H | IG-E (E2.13) | Cl 11 | HS (F) | Y10 (exponential) | |
| Graph shapes and transformations | O | GCSE-H | IG-E (E2.10-2.11) | | HS (F-BF) | Y10 | G9 (y = ax²) |
| Real-life graphs: gradients and areas | O | GCSE-H | IG (E2.9) | | HS | | |
| Arithmetic and geometric sequences | Sec 1 | GCSE | IG (E2.7) | Cl 10-11 | HS | | |
| Compound interest, growth and decay | O | GCSE | IG-E (E1.17) | | HS | Y10 | |
| Coordinate geometry: distance, midpoint, perpendicular lines | O | GCSE | IG-E (E3.4-3.7) | Cl 10-11 | HS (G-GPE) | Y9 | |
| Vectors | O | GCSE-H | IG-E (E7) | | | | |
| Right-angled trigonometry, exact values | Sec 2, O | GCSE | IG (E6.2-6.3) | Cl 10 | HS | Y9 | |
| Sine rule, cosine rule, ½ab sin C | O | GCSE-H | IG-E (E6.5) | Cl 11 | HS (+) | | |
| Circle theorems and geometric proof | O | GCSE-H | IG-E (E4.7-4.8) | Cl 9-10 | HS (G-C) | | G9 |
| Similarity incl. area and volume factors | Sec 2, O | GCSE | IG (E4.4) | Cl 10 | HS (G-SRT) | Y9 | G9 |
| Arcs, sectors, cones, spheres, pyramids | Sec 2, O | GCSE | IG (E5.3-5.5) | Cl 10 | G8, HS | Y10 | |
| Sampling, quartiles, box plots, cumulative frequency, histograms | O | GCSE (H for histograms) | IG-E (E9.6-9.7) | Cl 10 | HS (S-ID) | Y10 | G9 |
| Scatter graphs and correlation | | GCSE | IG (E9.5) | | G8, HS | Y10 | |
| Combined and conditional probability; sets | O | GCSE-H | IG-E (E1.2, E8.3-8.4) | Cl 10-11 | HS (S-CP) | Y10 | |
| Algorithms, iteration, networks | | GCSE-H (iteration) | | Cl 9 | | Y10 | |
| Differentiation (extra, not core) | | | IG-E (E2.12) | Cl 11 | | | |
| Matrices (extra, not core) | O | | | | | | |

**What the app already teaches at 15-17 (14 steps):**
- sequences;
- expanding and factorising, quadratic equations, functions, modelling graphs;
- trig ratios and heights;
- spread and sampling, scatter and correlation;
- tree diagrams, expected value;
- compound interest, loans and inflation, algorithms.

**Gaps at 15-17:**
1. **Number:** surds, fractional and negative indices, standard-form calculation, and bounds.
2. **Algebra:**
   - simultaneous equations (including one linear and one quadratic);
   - inequalities and regions;
   - algebraic fractions;
   - completing the square;
   - graph transformations;
   - geometric sequences and the sum of an arithmetic series (NCERT Class 10).
3. **Geometry:**
   - coordinate geometry and vectors;
   - the sine and cosine rules and ½ab sin C;
   - circle theorems and formal proof;
   - similarity with area and volume factors;
   - arcs, sectors, cones, spheres and pyramids.
4. **Statistics and probability:**
   - cumulative frequency, quartiles and box plots, histograms;
   - sets and Venn diagrams;
   - conditional probability.

These form the shared core of GCSE Higher, IGCSE Extended, O-Level and NCERT Class 10.

**Left out on purpose:** differentiation, matrices and radians appear on one or two boards only. They are university-entry extras, so they are not in the 15-17 core.

---

## 4. The five biggest gaps (all bands)

1. **No bar-model or "draw it first" problem solving at any band.**
   - Singapore builds every word problem on part-whole and comparison bars from P1. Later it uses the same bars for fractions, ratio and percentages.
   - England and Common Core ask for pictorial representations too.
   - The app jumps from a short idea to questions.
   - The JSON adds "Word problems with bar models" (ma-68-c04) and bar-model lessons in the fraction, ratio and percentage chapters.
2. **The 9-11 number core is missing:**
   - factors, multiples and primes;
   - calculating with fractions (unlike denominators, multiplying, dividing);
   - decimals to thousandths;
   - long multiplication and long division.

   Every strong board finishes these by age 11.
3. **Geometry breadth from 6 to 14 is thin:**
   - symmetry, turns and right angles;
   - angle facts, and triangle and quadrilateral properties;
   - nets, coordinates and transformations;
   - constructions and bearings;
   - congruence and similarity.

   The app has one angle step and one 2D/3D shape step each.
4. **Topics arrive one band late:**
   - ratio, rate, order of operations and first algebra are at 12-14 in the app but at 9-11 on the boards (Singapore P5-6, England Y6, Common Core G6);
   - the 3, 4 and 8 tables are at 9-11 in the app but at 6-8 on the boards;
   - negative numbers, volume and the mean are at 12-14 in the app but at 9-11 on the boards.

   The 12-14 band also lacks standard form, inequalities and simultaneous equations.
5. **The 15-17 shared core is less than half covered.** Surds and indices, simultaneous equations and inequalities, the sine and cosine rules, circle theorems, vectors, coordinate geometry, measuring solids, cumulative frequency and box plots, and conditional probability are all missing. These sit in GCSE Higher, IGCSE Extended, O-Level and NCERT Class 10-11 alike.

**Smaller gaps:**
- At 3-5: subitising, 3D shapes, position words, doubles and sharing.
- Across the bands: named mental strategies, odd and even, rounding, Roman numerals, metric conversions, pie charts.

## 5. How the JSON chapters answer the gaps

- **Step mapping.** Every existing step is used, and a step can appear in more than one chapter where it fits both. Chapters with no step yet show where new steps are needed:

  | Chapter id | Topic |
  |---|---|
  | ma-68-c04 | Word problems with bar models |
  | ma-911-c03 | Factors, multiples, primes |
  | ma-911-c07 | Calculating with fractions |
  | ma-911-c14 | Symmetry, nets, coordinates, transformations |
  | ma-1214-c03 | Number system |
  | ma-1214-c06 | Rates, speed and compound measures |
  | ma-1214-c11 | Angles, parallel lines, polygons, constructions |
  | ma-1214-c12 | Transformations, congruence, similarity |
  | ma-1517-c01 | Surds, indices, bounds |
  | ma-1517-c04 | Simultaneous equations and inequalities |
  | ma-1517-c09 | Coordinate geometry and vectors |
  | ma-1517-c11 | Sine and cosine rules, trig graphs |
  | ma-1517-c12 | Geometry and proof, circle theorems |
  | ma-1517-c13 | Arcs, sectors, solids |

- **Steps used outside their band.** Some steps sit in a different band from the chapter that uses them, because the boards teach them at a different age:
  - mf-table-3, mf-table-4, mf-table-8, mf-unit-fractions-compare and mf-perimeter (app band 9-11) are also used at 6-8;
  - mf-negative-numbers, mf-ratio-sharing, mf-expressions, mf-powers-order-operations and mf-volume-prisms (app band 12-14) are also used at 9-11;
  - mf-sequences (app band 15-17) is also used at 12-14.

  The owner may want to move these steps to the earlier band.
- **Lesson titles follow the methods in section 2:**
  - CPA (for example "Bundling sticks into tens (concrete)" and "From cubes to bars");
  - bar models (for example "Comparison bar models: how many more?" and "Reverse percentages with a bar model");
  - named mental strategies (for example "Make ten to add (8 + 5 = 8 + 2 + 3)" and "Adjusting: add 9 by adding 10 and taking 1");
  - written methods with both names (for example "Short division: the bus-stop method").
- **India-specific lessons:**
  - "Lakhs and crores: the Indian system side by side";
  - "Squares on the sides (the Baudhayana-Pythagoras theorem)";
  - "Special sequences: square, triangular, Virahanka-Fibonacci".
- **Prerequisites.** `needs` always points to earlier chapters, so the app can build a prerequisite path across bands.

---

## 6. Sources (every URL used, and what was taken from it)

The Singapore MOE and SEAB pages refused direct downloads (404 to automated fetches). I read the same official PDFs through Internet Archive copies; the archive URLs are given.

1. https://web.archive.org/web/2024/https://www.moe.gov.sg/-/media/files/primary/2021-primary-mathematics-syllabus-p1-to-p6.pdf
   - Singapore Primary Mathematics Syllabus P1-P6 (2021).
   - Took: the curriculum framework (problem solving at the centre, Pólya's steps and heuristics, the six big ideas) and the content of every level P1-P6 (numbers, mental calculation, tables, fractions, decimals, percentage, ratio, rate, algebra, measures, geometry, statistics). Used for every Singapore primary cell.
2. https://web.archive.org/web/2023/https://www.moe.gov.sg/-/media/files/secondary/syllabuses/maths/2020-express_na-maths_syllabuses.ashx
   - Singapore secondary Express/N(A) syllabuses (2020).
   - Took: Sec 1-2 content (primes, HCF/LCM, negatives, ratio, percentage, rate and speed, algebra, linear graphs, simultaneous equations, quadratics, congruence and similarity, Pythagoras, trigonometry, solids, statistics, probability) and the Sec 3-4 outline.
3. https://web.archive.org/web/2024/https://www.seab.gov.sg/files/O%20Lvl%20Syllabus%20Sch%20Cddts/2025/4052_y25_sy.pdf
   - SEAB O-Level Mathematics 4052 (2025).
   - Took: Sec 3-4 content (indices and standard form, quadratic formula, sets, matrices, circle properties, sine and cosine rules, bearings, arcs and sectors, coordinate geometry, vectors, cumulative frequency, box plots, standard deviation, combined probability, real-world tasks including finance and travel graphs).
4. https://nel.moe.edu.sg/la/numeracy/num/
   - Singapore Nurturing Early Learners numeracy page.
   - Took: preschool numeracy goals (number sense and counting, matching and sorting, patterns, shapes and simple spatial ideas).
5. https://repository.nie.edu.sg/entities/publication/457ac4ca-e8ca-434c-942d-8e60963b25df
   - NIE repository paper on the model method.
   - Took: background on the Singapore bar/model method (part-whole and comparison models) and its development for primary word problems.
6. https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study
   - England National Curriculum, mathematics programmes of study, KS1-KS3.
   - Took: year-by-year content Y1-Y6 and the KS3 strands. Used for every England cell from Y1 to KS3.
7. https://assets.publishing.service.gov.uk/media/6a5f8e4fb00f3323bf1a23a1/EYFS_group_and_school_based_from_September_2026.pdf
   - EYFS statutory framework (from September 2026).
   - Took: the Reception maths early learning goals (deep understanding to 10, subitising to 5, bonds to 5 and some to 10, doubles, odds and evens, equal sharing, counting beyond 20, comparing quantities).
8. https://assets.publishing.service.gov.uk/media/5a7cb5b040f0b6629523b52c/GCSE_mathematics_subject_content_and_assessment_objectives.pdf
   - GCSE mathematics subject content (DfE).
   - Took: all GCSE strands, including the Higher-only items (surds, circle theorems, vectors, sine and cosine rules, histograms, conditional probability, iteration, composite and inverse functions, gradients and areas under graphs).
9. https://ncetm.org.uk/classroom-resources/ca-the-bar-model
   - NCETM guidance on the bar model.
   - Took: how bar models follow and sit alongside concrete work. Shaped the "from cubes to bars" lesson order.
10. https://www.ncetm.org.uk/features/the-five-big-ideas-representation-and-structure/
    - NCETM "five big ideas: representation and structure".
    - Took: the point that concrete, pictorial and abstract work overlap rather than follow a strict ladder.
11. https://www.cambridgeinternational.org/Images/662466-2025-2027-syllabus.pdf
    - Cambridge IGCSE Mathematics 0580 syllabus (2025-2027).
    - Took: Core and Extended content headings E1-E9 (indices, standard form, bounds, exponential growth, surds, algebra, functions, differentiation, coordinate geometry, circle theorems, mensuration, trigonometry, vectors, probability, statistics). Used for the 15-17 Cambridge cells and the JSON "where" codes.
12. https://www.cambridgeinternational.org/Images/599345-cambridge-primary-brochure.pdf
    - Cambridge Primary brochure.
    - Took: the three maths strands plus Thinking and Working Mathematically, the CRA approach across all stages, and the stage placement of fractions (Stages 1-6), nets (Stages 4-6) and data (Stages 1-6).
13. https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/mathematics/
    - Cambridge Primary mathematics page.
    - Took: a confirmation of the strand names and the Thinking and Working Mathematically thread.
14. https://www.cienotes.com/wp-content/uploads/2020/03/80607-cambridge-lower-secondary-maths-curriculum-outline.pdf
    - A copy of the Cambridge Lower Secondary maths curriculum outline (third-party host of the Cambridge document).
    - Took: Stage 7-9 strands and examples (integers, primes and the sieve, squares to 20 x 20, directed numbers, index laws, multiplying by decimals, mental strategies as a key skill).
15. https://www.nj.gov/education/news/2014/standards/Math.pdf
    - Common Core State Standards for Mathematics (full text, New Jersey copy).
    - Took: K-8 grade content and the high-school conceptual categories (N, A, F, G, S-ID, S-CP), plus the Standards for Mathematical Practice. Used for every US cell.
16. https://www.thecorestandards.org/Math/Content/K/ (also /2/ and /3/)
    - Common Core grade pages.
    - They opened but returned only domain headings, not the standards text. I used source 15 instead.
17. https://www.australiancurriculum.edu.au/content/dam/en/curriculum/ac-version-9/downloads/mathematics/mathematics-scope-and-sequence-f-10-v9.docx
    - Australian Curriculum v9 mathematics scope and sequence F-10.
    - Took: content descriptions and achievement standards per year (subitising and partitioning in F, multiplication facts by year, fractions and decimals, algorithms from Year 3, financial modelling, Year 10 networks, log scales, growth and decay, conditional probability).
18. https://ecampusontario.pressbooks.pub/app/uploads/sites/2156/2021/11/Ontario-Math-Curriculum-2020_Expectations_All.pdf
    - Ontario Mathematics Curriculum 2020 expectations, Grades 1-8 (eCampus Ontario copy).
    - Took: the strand structure (social-emotional learning and processes, number, algebra with coding, data, spatial sense, financial literacy), and the placement of integers and of ratios and percents.
19. https://facultyweb.kennesaw.edu/twatanab/docs/COS2008.pdf
    - English translation of Japan's 2008 Course of Study for mathematics, elementary and lower secondary (hosted by a university faculty member).
    - Took: grade-by-grade content G1-G9 (full times table in G2, abacus, per-unit quantities, speed, proportion, linear functions, congruence proof, quadratics, inscribed angles, Pythagoras, sampling).
20. https://www.mext.go.jp/component/english/__icsFiles/afieldfile/2011/03/17/1303755_004.pdf
    - MEXT official English translation of the elementary-school arithmetic section of the Course of Study.
    - Took: a cross-check of the elementary grade content and the use of the soroban (abacus) in Grades 3-4.
21. https://ncert.nic.in/pdf/publication/otherpublications/Learning_Outcome_for_the_Foundational_Stage.pdf
    - NCERT learning outcomes for the foundational stage.
    - Took: Balvatika 1-3 and Grade 1-2 maths outcomes (counting to 5, 10, 20, then 99; sorting; patterns; shapes; measurement; money in Grades 1-2).
22. https://ncert.nic.in/textbook.php
    - NCERT textbook index.
    - Took: the file codes of the new maths books, for example that Class 9 Ganita Manjari is iemh1/iemh2.

**NCERT textbook front matter and contents pages** (chapter titles used in the tables and the JSON "where" fields):

23. https://ncert.nic.in/textbook/pdf/aejm1ps.pdf
    - Class 1 Joyful Mathematics: pre-number, shapes, numbers 1-9 and 10-20, adding and subtracting, measurement, 21-99, patterns (Utsav), time, multiplication, money, data.
24. https://ncert.nic.in/textbook/pdf/bejm1ps.pdf
    - Class 2 Joyful Mathematics: counting in groups, 3D and 2D shapes, lines, numbers to 100, adding and subtracting, measurement, grouping and sharing, time, money, data.
25. https://ncert.nic.in/textbook/pdf/cemm1ps.pdf
    - Class 3 Maths Mela: Double Century, House of Hundreds I and II, Fair Share, Filling and Lifting, Give and Take, Time Goes On and others.
26. https://ncert.nic.in/textbook/pdf/demm1ps.pdf
    - Class 4 Maths Mela: Shapes Around Us, Thousands Around Us, Measuring Length, Weigh it Pour it, Equal Groups, Fun with Symmetry, Ticking Clocks and Turning Calendar, Data Handling.
27. https://ncert.nic.in/textbook/pdf/eemm1ps.pdf
    - Class 5 Maths Mela: Fractions, Angles as Turns, Weight and Capacity, Symmetrical Designs, Racing Seconds, Maps and Locations, Data Through Pictures.
28. https://ncert.nic.in/textbook/pdf/fegp1ps.pdf
    - Class 6 Ganita Prakash: Patterns in Mathematics, Lines and Angles, Data Handling and Presentation, Prime Time, Perimeter and Area, Fractions, Symmetry, The Other Side of Zero.
29. https://ncert.nic.in/textbook/pdf/gegp1ps.pdf
    - Class 7 Ganita Prakash Part 1: Large Numbers Around Us, Arithmetic Expressions, A Peek Beyond the Point, Expressions using Letter-Numbers, Parallel and Intersecting Lines, A Tale of Three Intersecting Lines, Working with Fractions.
30. https://ncert.nic.in/textbook/pdf/gegp2ps.pdf
    - Class 7 Part 2: Geometric Twins, Operations with Integers, Another Peek Beyond the Point, Constructions and Tilings, Finding the Unknown.
31. https://ncert.nic.in/textbook/pdf/hegp1ps.pdf
    - Class 8 Part 1: A Square and A Cube, Power Play, We Distribute Yet Things Multiply, Proportional Reasoning-1.
32. https://ncert.nic.in/textbook/pdf/hegp2ps.pdf
    - Class 8 Part 2: Fractions in Disguise, The Baudhayana-Pythagoras Theorem, Proportional Reasoning-2, Algebra Play, Area.
33. https://ncert.nic.in/textbook/pdf/iemh1ps.pdf
    - Class 9 Ganita Manjari Part 1: coordinates, linear polynomials, The World of Numbers, algebraic identities, perimeter and area, The Mathematics of Maybe, Predicting What Comes Next.
34. https://ncert.nic.in/textbook/pdf/iemh2ps.pdf
    - Class 9 Part 2: Propositions and their Converses, Understanding Data, The World of Algorithms, Quadrilaterals, Two Variables One Line, Surface Area and Volume.
35. https://ncert.nic.in/textbook/pdf/jemh1ps.pdf
    - Class 10 Mathematics (older book, not yet replaced): Real Numbers, Polynomials, Pair of Linear Equations, Quadratic Equations, Arithmetic Progressions, Triangles, Coordinate Geometry, Trigonometry and its applications, Circles, Areas Related to Circles, Surface Areas and Volumes, Statistics, Probability.
36. https://ncert.nic.in/textbook/pdf/kemh1ps.pdf
    - Class 11 Mathematics: Sets, Relations and Functions, Trigonometric Functions, Linear Inequalities, Sequences and Series, Straight Lines, Statistics, Probability and others. Used only for 15-17 placements.

### Sources I could not open or did not use

| Source | What happened | What I did instead |
|---|---|---|
| Singapore MOE and SEAB live websites | Returned 404 to automated fetches | Read the same documents through the Internet Archive (sources 1-3) |
| CBSE 2025-26 secondary and senior-secondary maths curriculum PDFs | 404 | Used the NCERT textbooks |
| Cambridge Primary (0096) and Lower Secondary (0862) full curriculum frameworks | Behind a teacher login; third-party copies also 404 or returned web pages | Used the public Primary brochure and the Lower Secondary outline (sources 12-14). Cambridge Primary cells are blank where the brochure is silent. |
| thecorestandards.org grade pages | Opened, but showed headings only | Used the full NJ copy (source 15) |
| Ontario's official Curriculum and Resources site (dcp.edu.gov.on.ca) | Built by JavaScript; no content came back | Used the eCampus Ontario copy (source 18) |
| Twinkl progression page | Empty | — |
| Studylib progression grid | Rate-limited (429) | — |
| An esaral NCERT page | 404 | — |
| A math.mun.ca page on Singapore maths | Timed out | — |
| Japan's current Course of Study (2017) | Not read | Used the 2008 English translations. A few placements may have moved earlier in 2017, especially statistics. |
| Finland's core curriculum and the IB programmes | Not consulted | The brief needed two of the optional boards; I used Japan, Australia and Ontario |
