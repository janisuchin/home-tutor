# Science: how strong boards compare with Home Tutor (ages 3-17)

Research for round 23. The companion file is `syllabus-science.json` in the same folder: 71 chapters (3-5: 9, 6-8: 14, 9-11: 16, 12-14: 16, 15-17: 16). It reuses all 49 existing science steps. Six chapters have no step yet and need new ones.

## 1. Scope and method

- **Boards read:** Singapore MOE, England (EYFS, National Curriculum KS1-KS3, GCSE combined science), Cambridge International (Primary, Lower Secondary, IGCSE Co-ordinated Sciences), NCERT (the new Curiosity and Exploration books, Class 10), US NGSS, Australian Curriculum v9 and Japan's Course of Study. Finland is used where the TIMSS summary gives enough detail.
- **Table cells** give the earliest grade, year or stage where a source places the topic.
  - "—" means I did not find the topic at any age in the material I could read. It does not prove the board leaves it out.
  - "~" means the placement is inferred from a heading or a two-column grid, so it is approximate.
- **Year labels:** England's Year 1 is age 5-6, so the app's 6-8 band is roughly England Y2-Y4.
- **Late starters:** Singapore and Japan begin formal science at Primary 3 / Grade 3 (age 8-9). Their columns are blank in the early bands by design.
- **Upper limit:** at 15-17 the target is combined-science level (GCSE Combined Science, IGCSE Co-ordinated Sciences, Class 10), as the brief asked. A-level and other specialist courses are out of scope.
- **Left out on purpose:** puberty, human reproduction and drugs education, which belong to the separate parent-gated health module. Where boards teach them, I did not copy them into chapters:
  - England Y5 (puberty), Y6 (drugs), KS3 reproduction and health
  - NCERT Class 7 ch 6 Adolescence, plus the human parts of Class 9 ch 11 and Class 10 ch 7
  - Singapore lower secondary ch 16
  - IGCSE 0654 B14 and the human part of B15
  - Australia Y9 reproduction

  Plant and animal life cycles and plant reproduction are kept.
- **Practicals:** every chapter has a home practical in its teachTip. The rules:
  - An adult handles heat, sharp tools and any reagent such as iodine, rubbing alcohol or limewater.
  - Never taste chemicals, and wear eye protection where splashes are possible.
  - Use only AA or 9 V batteries, never the mains.
  - Anything unsafe at home (copper sulfate, acids with metals, radioactive sources) becomes a demonstration video, not a practical.

## 2. How the boards differ

- **Singapore (MOE):**
  - Primary science starts at P3 and is organised by five themes: Diversity, Cycles, Systems, Energy, Interactions. Topics are revisited at a higher level each time.
  - Inquiry practices sit alongside the content.
  - Lower secondary adds explicit "models": the cell, the particle, the atom and the ray model of light. It is taught as 16 short chapters.
  - From Sec 3 students take separate or combined O-level sciences, with heavy quantitative chemistry.
  - There is no rocks or Earth-science strand in primary.
- **England (National Curriculum and GCSE):**
  - Statutory topics year by year from Y1, with a separate "working scientifically" thread that builds from simple tests (KS1) to fair tests (lower KS2) to variables and repeat readings (upper KS2).
  - The guidance expects most learning to be first-hand and practical.
  - KS3 is split into biology, chemistry and physics headings.
  - GCSE Combined Science covers all three sciences with required practicals and set maths skills.
  - England is the most explicit board on what to teach in which year.
- **Cambridge International:**
  - Six strands from Primary to Lower Secondary: Biology, Chemistry, Physics, Earth and Space, Thinking and Working Scientifically, Science in Context. "Science in Context" makes students link science to everyday life and history.
  - IGCSE Co-ordinated Sciences (0654) is a broad double award with a practical paper or an alternative written practical paper.
  - Full current frameworks are restricted to Cambridge schools, so I used the public outline and an OUP mapping grid.
- **India (NCERT, books following NCF-SE 2023):**
  - The new Curiosity (Classes 6-8) and Exploration (Class 9) books are integrated and activity-based, with Indian contexts.
  - They open each year with a "world of science" chapter on how science works.
  - They bring in topics such as separation methods, temperature measurement, the reactivity of metals and astronomy (Keeping Time with the Skies) earlier than England or the US do.
  - Classes 3-5 science sits inside "Our Wondrous World" (The World Around Us).
- **United States (NGSS):**
  - Three dimensions: science and engineering practices, crosscutting concepts and disciplinary core ideas.
  - Topics are grouped by grade to Grade 5 and by grade band for middle and high school.
  - Engineering design runs through every band.
  - Earth science (weather, landforms, Earth's systems, human impact) is unusually strong from Kindergarten.
- **Australia (v9):**
  - Three strands: understanding, "science as a human endeavour" and inquiry.
  - Content is set year by year from Foundation, with Earth and space in every year and a strong chemistry thread from Y7 (separating mixtures, then elements and compounds, then reaction types and rates).
- **Japan (Course of Study):**
  - Science starts in Grade 3. Each grade is taught as a problem-solving process: compare (G3), relate (G4), control conditions (G5) and reason more broadly (G6).
  - Lower secondary has two "fields": matter and energy, and life and Earth.
  - Chemistry (atoms, molecules, ions) and Earth science appear early and in depth.
- **Finland (from the TIMSS summary):** integrated environmental studies in the early grades, then separate biology, geography, physics and chemistry by grades 7-9. Investigative work is stressed throughout.

**What this means for the app:** strong boards share three habits that Home Tutor only partly has:
1. A practical-skills thread that grows every year.
2. Earth and space science in every band.
3. A real chemistry strand from age 11-12: substances, separation, reactions, the periodic table and rates.

## 3. Band tables and gaps

Column key:
- **App** = existing step id ("none" if missing)
- **SG** = Singapore: P = Primary, LS = Lower Secondary chapter, O = O-level chemistry topic
- **ENG** = England: Rec = Reception, Y = Year, KS3, GCSE
- **CAM** = Cambridge: St = Primary stage (older framework, ~), LS = Lower Secondary, IGCSE codes
- **IN** = NCERT class and chapter
- **US** = NGSS: K, G1-G5, MS, HS
- **AU** = Australia v9: F, Y1-Y10
- **JP** = Japan: G3-G6 elementary, LS G1-G3
- **FI** = Finland grade range

### 3.1 Ages 3-5 (nursery, Reception, KG, Balvatika)

| Topic | App | SG | ENG | CAM | IN | US | AU | JP |
|---|---|---|---|---|---|---|---|---|
| Observing with senses, asking questions | sf-observe-with-senses, sf-ask-a-question | from P3 | Rec; Y1 | St1~ | — | K (practices) | F | from G3 |
| Living, once living, never living | none | P3 | Y2 | St1~ | — | K | F, Y3 | — |
| Body parts, senses, hygiene | sf-body-parts | — | Y1; Y2 (hygiene) | St1-2~ | Cl 3 (Staying Healthy) | G1 | — | G4 |
| Plants grow from seeds; what plants need | sf-plants-need | P4 | Y1-Y2 | St1~ | Cl 3 (Getting to Know Plants) | K | Y1 | G3 |
| Animals, homes, babies grow up | sf-animals-homes | P3 | Y1-Y2 | St1-2~ | Cl 3 (Plants and Animals) | K | Y1 | G3 |
| Weather and seasons | sf-weather | — | Rec; Y1 | — | — | K | Y1 | G4 |
| Materials; melting and freezing | sf-materials | P3; P4 | Rec; Y1 | St1-2~ | Cl 3 (This World of Things) | G2 | F; Y2 | G3 |
| Pushes and pulls | sf-push-pull | P6 | Y3 | St1-2~ | — | K | F; Y1 | G3 |
| Light, dark, shadows | sf-light-dark | P4 | Y3 | St2-3~ | — | G1 | Y5 | G3 |
| Sources of sound | none at 3-5 (sf-sound-vibrations at 6-8) | — | Y4 | St1-2~ | — | G1 | Y2 | G3 |

**Proposed chapters (9):**
1. Being a scientist
2. Living and non-living things
3. My body and keeping healthy
4. Growing plants
5. Animals and where they live
6. Weather and seasons
7. Materials and how they change
8. Pushes, pulls and moving things
9. Light, dark and sounds

**Gaps at 3-5:**
- Living, once living and never living has no step in any band, although England Y2, Singapore P3, Australia F/Y3 and NGSS K all teach it (new chapter sc-35-c02).
- Melting and freezing in the early years is in the EYFS goal on the natural world. The app's materials step only sorts objects by material.
- Healthy habits (washing, teeth, sleep, exercise) are taught by England Y2. sf-body-parts only names parts and their jobs.
- Simple growing up (babies grow into adults) is in England Y2 and NGSS. The current animals step covers habitats only.
- Sound sources and loud/quiet are taught by NGSS G1, Cambridge Stages 1-2 and Australia Y2. The app starts sound at 6-8.

### 3.2 Ages 6-8 (Grades 1-3, England Y2-Y4, Singapore P1-3, India Classes 1-3)

| Topic | App | SG | ENG | CAM | IN | US | AU | JP | FI |
|---|---|---|---|---|---|---|---|---|---|
| Predict, fair test, measure, record | sf-predict, sf-fair-test, sf-measure-and-record | P3 | Y1-Y2; Y3-Y4 | St4~ | Cl 6 ch 1 | G1-G3 | Y1-Y2 | G3 | G1-4 |
| Habitats; living, dead, never alive | sf-animals-homes | P3 | Y2 | St5~ | Cl 3 (Living in Harmony) | G2 | Y1; Y3 | G3 | G1-4 |
| Animal groups and diets | none | P3 | Y1 | LS St7 | Cl 6 ch 2, ch 10 | — | F; Y7 | G3 (insect body) | — |
| Plant parts, seeds, bulbs, water transport | sf-plant-parts, sf-plants-need | P4 | Y1-Y3 | St1-5~ | Cl 3 | K; G2 | Y1 | G3 | G1-4 |
| Life cycles | sf-life-cycles (9-11 only) | P3 | Y2; Y5 | St5~ | — | G3 | Y3 | G3 | — |
| Food chains | sf-food-chains | P6 | Y2; Y4 | St6~ | — | G5 | Y4 | G6 | — |
| Skeleton, muscles, teeth, food groups | sf-healthy-body | P4 | Y2-Y4 | St4~ | Cl 3 (Food We Eat) | — | — | G4 | G1-4 |
| Material properties and uses | sf-material-properties | P3 | Y1-Y2 | St1-2~ | Cl 3 (Making Things) | G2 | F; Y4 | G3 | G1-4 |
| Solids, liquids, melting, freezing | sf-ice-water-steam | P4 | Y4 | St4~ | Cl 6 ch 8 | G2 | Y3 | G4 | G1-4 |
| Forces, friction, magnets | sf-magnets, sf-push-pull | P3 | Y3 | St4~ | Cl 6 ch 4 | G3 | Y4 | G3 | G1-4 |
| Sound, vibration, pitch | sf-sound-vibrations | — | Y4 | St5~ | Cl 9 ch 10 | G1 | Y2 | G3 | G1-4 |
| Light, shadows, reflection, sun safety | sf-light-dark, sf-light-shadows | P4 | Y3 | St3; St5~ | Cl 7 ch 11 | G1 | Y5 | G3 | G1-4 |
| Day and night, Sun and Moon | sf-day-night | — | Y5 | St3~ | Cl 6 ch 12 | G1 | Y2 | G3; G4 | — |
| Rocks, soil, fossils | none (sf-rock-cycle at 12-14) | — | Y3 | St3~ | — | G2 | Y3 | G6 | — |

**Proposed chapters (14):**
1. Working like a scientist
2. Living things and their habitats
3. Sorting animals into groups
4. Plants: parts, seeds and growing
5. Life cycles
6. Food chains
7. My body: bones, muscles, teeth and healthy habits
8. Materials and their uses
9. Solids, liquids and melting
10. Forces and magnets
11. Sound and hearing
12. Light and shadows
13. Sun, Moon, day and night
14. Rocks, soil and fossils

**Gaps at 6-8:**
- Rocks, soils and fossils are taught at England Y3, Australia Y3, NGSS G2 and Cambridge Stage 3. The app has no Earth-materials step until the rock cycle at 12-14 (new chapter sc-68-c14).
- Sorting animals into mammals, birds, fish, reptiles, amphibians and insects, and by diet, is taught at England Y1, Singapore P3 and NCERT Class 6. No step exists in any band (new chapter sc-68-c03).
- Life cycles (butterfly, frog, plant) are taught at Singapore P3, NGSS G3 and Australia Y3. The app teaches them only at 9-11.
- Microhabitats, and how animals help plants by pollinating and spreading seeds, are in England Y2 and NGSS G2. They are not in the current habitat step.
- The Moon's changing shape is taught at NGSS G1 and Japan G4. The app leaves it to 9-11.

### 3.3 Ages 9-11 (Grades 4-6, England Y5-Y7, Singapore P4-6, India Classes 4-6)

| Topic | App | SG | ENG | CAM | IN | US | AU | JP |
|---|---|---|---|---|---|---|---|---|
| Variables, repeat readings, graphs | sf-variables | P4-6 | Y5-Y6 | St4-6~ | Cl 6 ch 1 | G4-G5 | Y5-Y6 | G4-G6 |
| Classification, keys, microorganisms | none | P3 | Y4; Y6 | St5~ | Cl 6 ch 2, ch 10 | — | Y7 | — |
| Plant and animal reproduction, life cycles | sf-life-cycles | P5 | Y5 | St5~ | — | G3; G4 | Y3 | G5 |
| Photosynthesis, water transport in plants | sf-life-cycles | P5; P6 | Y3; KS3 | LS St9 | Cl 7 ch 10 | G5 | — | G6 |
| Digestion, heart, lungs, diet and exercise | sf-body-systems, sf-healthy-body | P4; P5 | Y4; Y6 | — | Cl 6 ch 3; Cl 7 ch 9 | G4 | Y9 | G6 |
| Food webs, adaptation, human impact | sf-food-webs | P6 | Y4; Y6 | St6~; LS St7 | Cl 8 ch 12 | G5 | Y4-Y6 | G6 |
| Evolution, inheritance, fossils | none (sf-genetics at 15-17) | — | Y6 | LS St9 | — | G3 | Y10 | — |
| States of matter, water cycle | sf-water-cycle, sf-ice-water-steam | P4; P5 | Y4 | St4-5~ | Cl 6 ch 8 | G5 | Y4 | G4 |
| Heat, temperature, conductors and insulators | none | P4 | Y5 (thermal conductivity) | — | Cl 6 ch 7 | G4 | Y3 | G4 |
| Dissolving, separating, reversible and irreversible change | sf-reversible-changes | LS ch 4 | Y5 | St6~ | Cl 6 ch 6, ch 9 | G5 | Y6 | G5; G6 |
| Gravity, friction, springs, levers, pulleys, gears | sf-gravity-friction | P6 | Y5 | St4; St6~ | Cl 8 ch 5 | G3 | Y4 | G5; G6 |
| Circuits, conductors, electromagnets | sf-circuits | P5 | Y4; Y6 | St6~ | Cl 7 ch 3; Cl 8 ch 4 | G4 | Y6 | G4; G5 |
| Light: straight lines, seeing, refraction | sf-light-shadows | P4 | Y6 | St5~ | Cl 7 ch 11 | G4 | Y5 | G3 |
| Energy forms, conversions, resources | sf-energy (12-14 only) | P6 | KS3 | LS St7 | Cl 5 (Energy) | G4 | Y8 | G6 |
| Solar system, Moon phases, seasons | sf-solar-system, sf-day-night | — | Y5 | St5~ | Cl 6 ch 12; Cl 7 ch 12 | G5 | Y6 | G6 |
| Weathering, erosion, volcanoes, earthquakes | none (sf-rock-cycle at 12-14) | — | KS3 | — | Cl 5 (Journey of a River) | G4 | Y5 | G5; G6 |

**Proposed chapters (16):**
1. Planning investigations
2. Classifying living things
3. Life cycles and reproduction in plants and animals
4. How plants make food and move water
5. Human body: food, digestion, heart and lungs
6. Food webs, adaptation and survival
7. Evolution, inheritance and fossils
8. States of matter and the water cycle
9. Heat and temperature
10. Mixtures, dissolving and changes
11. Forces: gravity, friction and simple machines
12. Electricity and electromagnets
13. Light: how we see
14. Energy: forms, changes and resources
15. Earth, Moon and the solar system
16. Changing Earth

**Gaps at 9-11:**
- Classification with keys, including fungi, bacteria and other microorganisms: England Y4/Y6, Singapore P3, NCERT Class 6. No step exists (new chapter sc-911-c02).
- Evolution and inheritance, with fossils as evidence: England Y6, NGSS G3. The app waits until 15-17 (new chapter sc-911-c07).
- Heat and temperature (thermometers, conductors and insulators, expansion): Singapore P4, NCERT Class 6, Australia Y3, Japan G4. No step exists (new chapter sc-911-c09).
- Weathering, erosion, rivers, volcanoes and earthquakes: Australia Y5, NGSS G4, Japan G5-G6. Nothing in the app before the 12-14 rock cycle.
- Simple machines (levers, pulleys, gears) and springs: England Y5, Singapore P6, Japan G6. These are missing from sf-gravity-friction.
- Electromagnets: Japan G5. Missing from sf-circuits.
- Energy forms and renewable/non-renewable resources: Singapore P6, NGSS G4. The app's energy step starts at 12-14.
- Refraction and the colours of white light (Australia Y5), and seasons caused by Earth's tilt (Australia Y6), are not in the current light and solar-system steps.

### 3.4 Ages 12-14 (Grades 7-9, England KS3, Singapore Sec 1-2, India Classes 7-9)

| Topic | App | SG | ENG | CAM | IN | US | AU | JP | FI |
|---|---|---|---|---|---|---|---|---|---|
| Working scientifically | sf-scientific-method | LS ch 1 | KS3 | LS (TWS) | Cl 7-9 ch 1 | MS | Y7-Y8 | LS | 7-9 |
| Cells, tissues, microorganisms | sf-cells | LS ch 6 | KS3 | LS | Cl 8 ch 2; Cl 9 ch 2-3 | MS | Y8 | LS G2 | 7-9 |
| Human body systems (digestion, breathing, blood, skeleton) | sf-body-systems (9-11), sf-physiology (15-17) | LS ch 14-15 | KS3 | LS | Cl 7 ch 9 | MS | Y9 | LS G2 | 7-9 |
| Photosynthesis, respiration, plant reproduction | sf-life-cycles (9-11) | LS ch 15 | KS3 | LS St9 | Cl 7 ch 10 | MS | — | LS G2~ | 7-9 |
| Ecosystems, carbon and nitrogen cycles | sf-carbon-cycle | LS ch 12 | KS3 | LS St9 | Cl 8 ch 12 | MS | Y7; Y9 | LS G3 | 7-9 |
| Variation, classification, natural selection | sf-genetics (15-17) | — | KS3 | LS St7; St9 | Cl 9 ch 12 | MS | Y7 | LS G3 | 7-9 |
| Particle model, diffusion, density | sf-particles | LS ch 7 | KS3 | LS | Cl 8 ch 7 | MS | Y7 | LS G1~ | — |
| Elements, compounds, periodic table, metals | none | LS ch 3, ch 8 | KS3 | LS | Cl 7 ch 4; Cl 8 ch 8; Cl 9 ch 8-9 | MS | Y8 | LS G2 | 7-9 |
| Mixtures, solutions, separation techniques | sf-reversible-changes (9-11) | LS ch 4 | KS3 | LS | Cl 8 ch 9; Cl 9 ch 5 | — | Y7 | LS G1~ | — |
| Chemical reactions, conservation of mass, energy changes, reactivity | sf-reactions | LS ch 11 | KS3 | LS | Cl 7 ch 5 | MS | Y8; Y9 | LS G2 | 7-9 |
| Acids, alkalis, indicators, pH | sf-reactions | O topic 5 | KS3 | LS~ | Cl 7 ch 2 | — | — | LS G3 | — |
| Speed, forces, pressure, moments, Hooke's law | sf-speed | LS ch 9 | KS3 | LS | Cl 8 ch 5-6; Cl 9 ch 4, ch 6 | MS | Y7 | LS G1; G3 | 7-9 |
| Energy stores, work, conduction, convection, radiation | sf-energy | LS ch 9-10 | KS3 | LS | Cl 7 ch 7; Cl 9 ch 7 | MS | Y8 | LS G3 | 7-9 |
| Current, voltage, resistance, static, magnetism | sf-series-parallel | LS ch 13 | KS3 | LS | Cl 7 ch 3; Cl 8 ch 4 | MS | Y6 (circuits) | LS G2 | 7-9 |
| Sound and light waves, lenses, colour | sf-waves | LS ch 5 | KS3 | LS | Cl 8 ch 10; Cl 9 ch 10 | MS | Y9 | LS G1 | 7-9 |
| Earth's structure, plates, rock cycle, atmosphere | sf-rock-cycle | — | KS3 | LS (Earth and Space) | Cl 8 ch 6, ch 13; Cl 9 ch 13 | MS | Y8 | LS G1 | — |
| Seasons, eclipses, tides, gravity, light year | sf-solar-system (9-11) | — | KS3 | LS (Earth and Space) | Cl 7 ch 12; Cl 8 ch 11 | MS | Y7 | LS G3 | — |

**Proposed chapters (16):**
1. Working scientifically
2. Cells, tissues and microorganisms
3. Human body systems
4. Plants: photosynthesis, respiration and reproduction
5. Ecosystems and material cycles
6. Variation, classification and evolution
7. Particles and states of matter
8. Atoms, elements, compounds and the periodic table
9. Mixtures, solutions and separation
10. Chemical reactions
11. Acids, alkalis and indicators
12. Forces, motion and pressure
13. Energy, work and heat transfer
14. Electricity and magnetism
15. Waves: sound and light
16. Earth and space

**Gaps at 12-14:**
- Elements, compounds, symbols, formulae, metals and non-metals, and the periodic table are taught by every board at this age (England KS3, Singapore LS ch 3 and ch 8, NCERT Classes 7-9, Australia Y8, Japan LS G2). The app's only chemistry steps here are particles and a single acids-and-reactions step.
- Separation techniques (filtration, crystallisation, distillation, chromatography) and solubility: Singapore LS ch 4, NCERT Class 9 ch 5, Australia Y7. Not in any 12-14 step.
- Reaction types (combustion, oxidation and rusting, thermal decomposition), exothermic and endothermic changes, and the reactivity series: England KS3, NCERT Class 7. Missing.
- Thermal energy transfer by conduction, convection and radiation: Singapore LS ch 10, NCERT Class 7 ch 7. Missing from sf-energy.
- Pressure in liquids and gases, upthrust, moments and Hooke's law: England KS3, NCERT Class 8 ch 6. Missing from sf-speed.
- Static electricity, magnetic fields and electromagnets: England KS3, NCERT Class 8 ch 4. Missing from sf-series-parallel.
- There is no 12-14 step for human organ systems, photosynthesis and respiration equations, plant reproduction, or variation and natural selection. All are core KS3 and lower-secondary content.
- Seasons, eclipses and tides (Australia Y7, England KS3, NCERT Class 7) have no 12-14 step.
- Microorganisms and how infections spread (NCERT Class 8 ch 2-3) are missing.

### 3.5 Ages 15-17 (Grades 10-12, GCSE, Singapore Sec 3-4, India Classes 10-12)

Japan's and Finland's upper-secondary documents were not read. Japan LS G3 and Finland grades 7-9 overlap the start of this band and are noted in the gaps where they matter.

| Topic | App | ENG (GCSE combined) | CAM (IGCSE 0654) | SG (O-level chemistry) | IN | US | AU |
|---|---|---|---|---|---|---|---|
| Errors, uncertainty, data | sf-research | GCSE (working scientifically) | AO3 | topic 1 | — | HS | Y9-Y10 |
| Cells, mitosis, membranes, enzymes | sf-cells (12-14) | GCSE | B2, B3, B5 | — | Cl 9 ch 2 | HS | Y10 |
| Digestion, circulation, gas exchange, plant transport | sf-body-systems, sf-physiology | GCSE | B7, B8, B9, B11 | — | Cl 10 ch 5 | HS | Y9 |
| Photosynthesis and respiration | sf-physiology (part) | GCSE | B6, B12 | — | Cl 10 ch 5 | HS | — |
| Disease, immunity, nerves, hormones, homeostasis | sf-physiology (homeostasis only) | GCSE | B10, B13 | — | Cl 10 ch 6 | HS | Y9 |
| Inheritance, variation, evolution | sf-genetics | GCSE | B16, B17 | — | Cl 10 ch 8 | HS | Y10 |
| Ecology, biodiversity, human impact | sf-carbon-cycle, sf-climate | GCSE | B18, B19 | topic 12 | Cl 10 ch 13 | HS | Y9-Y10 |
| Atomic structure, periodic table, bonding | none | GCSE | C2, C8 | topics 2, 3, 8 | Cl 9 ch 8-9 | HS | Y9; Y10 |
| Equations, moles, energy changes, rates | sf-equations | GCSE | C3, C5, C6 | topics 4, 9, 10 | Cl 10 ch 1 | HS | Y9; Y10 |
| Acids, salts, metals, redox, electrolysis | sf-reactions (12-14) | GCSE | C4, C7, C9 | topics 5, 7 | Cl 10 ch 2-3 | — | Y10 |
| Fuels, organic chemistry, analysis, atmosphere | sf-climate | GCSE | C10, C11, C12 | topics 6, 11, 12 | Cl 10 ch 4 | HS | Y10 |
| Energy, power, efficiency, heat capacity, density | sf-energy, sf-power | GCSE | P1.4, P1.6, P2 | — | Cl 9 ch 7 | HS | Y9 |
| Electricity, mains, magnetism, motor effect | sf-series-parallel, sf-power | GCSE | P4 | — | Cl 10 ch 11-12 | HS | — |
| Forces, motion, Newton's laws | sf-newton, sf-speed | GCSE | P1.2-P1.5 | — | Cl 9 ch 4, ch 6 | HS | Y10 |
| Waves, light, electromagnetic spectrum | sf-spectrum, sf-waves | GCSE | P3 | — | Cl 10 ch 9-10 | HS | Y9 |
| Nuclear atom, radioactivity, space | sf-universe | GCSE | P5, P6 | — | — | HS | Y9; Y10 |

**Proposed chapters (16):**
1. Working scientifically: planning, uncertainty and data
2. Cells and transport
3. Organ systems
4. Photosynthesis and respiration
5. Disease, defence and body control
6. Inheritance, variation and evolution
7. Ecology, biodiversity and human impact
8. Atoms, the periodic table and bonding
9. Chemical reactions: equations, energy and rates
10. Acids, metals and electrolysis
11. Fuels, organic chemistry and the atmosphere
12. Energy and energy resources
13. Electricity and magnetism
14. Forces and motion
15. Waves and the electromagnetic spectrum
16. Atoms, radioactivity and the universe

**Gaps at 15-17:**
- Atomic structure, isotopes, electron arrangement, Group 1/7/0 trends and ionic, covalent and metallic bonding: GCSE, IGCSE C2/C8, Singapore O-level topics 2-3, NCERT Class 9 ch 8-9. No step exists.
- Moles, energy changes with reaction profiles, rates with collision theory, and equilibrium: GCSE, IGCSE C3/C5/C6, O-level topics 4/9/10. sf-equations stops at balancing and conservation of mass.
- Making salts, metal extraction, oxidation and reduction, and electrolysis: GCSE, IGCSE C4/C7/C9, NCERT Class 10 ch 2-3. No 15-17 step.
- Crude oil, alkanes and alkenes, polymers, chemical analysis (chromatography, gas tests) and air pollutants: GCSE, IGCSE C10-C12, NCERT Class 10 ch 4. Only the climate step touches this.
- Pathogens, immunity, vaccines and antibiotics, the nervous system and reflexes, and hormones such as insulin and adrenaline: GCSE, IGCSE B10/B13, NCERT Class 10 ch 6. sf-physiology covers homeostasis and food only.
- Enzymes, osmosis, active transport, mitosis and stem cells: GCSE cell biology, IGCSE B3/B5, Australia Y10. No 15-17 step.
- Ecological sampling with quadrats and transects, pyramids of biomass, and conservation: GCSE, IGCSE B18-B19. Missing.
- Specific heat capacity, latent heat, density and gas pressure: GCSE particle model, IGCSE P2. Missing.
- Mains wiring and safety, magnetic fields of currents, and the motor effect: GCSE, IGCSE P4, NCERT Class 10 ch 12. Only power cost is covered.
- The nuclear atom, alpha, beta and gamma radiation, half-life, fission and fusion: GCSE, IGCSE P5, Australia Y9, Finland grades 7-9. sf-universe covers stars and galaxies only.
- Transverse and longitudinal waves and the wave equation (GCSE, IGCSE P3) are not in the spectrum step.

## 4. The five biggest gaps

1. **Chemistry is thin from 12 to 17.** No steps exist for elements and compounds, the periodic table, separation techniques, reaction types and the reactivity series, bonding, moles and rates, salts and electrolysis, or organic chemistry and analysis. Every board read teaches these before age 16.
2. **Earth science is almost absent before 12.** Rocks, soil and fossils (England Y3, Australia Y3, NGSS G2), weathering, erosion and volcanoes (Australia Y5, NGSS G4, Japan G5-G6), and seasons, eclipses and tides at 12-14 are all missing.
3. **Diversity and classification are missing in every band.** Animal groups (England Y1, Singapore P3), keys and microorganisms (England Y4/Y6, NCERT Class 6) and evolution before 15 (England Y6, NGSS G3) have no steps.
4. **Thermal physics, pressure and magnetism are missing.** This covers heat and temperature at 9-11, heat transfer at 12-14, pressure and upthrust, specific and latent heat at 15-17, and electromagnetism after the 6-8 magnets step.
5. **GCSE-level biology and physics are missing.** This covers infection and immunity, nervous and hormonal control, enzymes and membrane transport, and radioactivity and the nuclear atom.

## 5. Sources (opened and used)

1. England, National Curriculum science programmes of study, KS1-KS3: https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study
   - Year-by-year statutory topics Y1-Y6.
   - KS3 biology, chemistry and physics headings.
   - The working scientifically progression and the first-hand practical guidance.
2. England, EYFS statutory framework from September 2026: https://assets.publishing.service.gov.uk/media/6a5f8e4fb00f3323bf1a23a1/EYFS_group_and_school_based_from_September_2026.pdf
   - The early learning goal on the natural world: observe and draw, contrasting environments, seasons and changing states of matter.
3. England, DfE GCSE combined science subject content: https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/800339/Combined_science_GCSE_updated_May_2019.pdf
   - Biology, chemistry and physics topic lists, working scientifically, maths skills and practical techniques.
4. Singapore MOE, Primary Science Syllabus 2023: https://www.moe.gov.sg/api/media/ba3562d3-5b31-4459-8693-45cde7b97273/Primary-Science-Syllabus-2023.pdf
   - P3-P6 topics under the five themes and the practices of science.
   - Science starts at P3.
5. Singapore lower secondary science chapter list (MOE teacher site): https://sites.google.com/moe.edu.sg/mr-ang-hy-learning-site/2a2-224-lower-sec-science
   - The 16 chapter titles of the current lower secondary course, from Scientific Endeavour to Transport Systems.
6. TIMSS 2015 Encyclopedia, Singapore science curriculum: https://timssandpirls.bc.edu/timss2015/encyclopedia/countries/singapore/the-science-curriculum-in-primary-and-lower-secondary-grades/
   - The five themes, and that lower secondary adds models (cell, particle, atom, ray).
7. Singapore MOE, O-Level Chemistry syllabus 2023 (updated 2024): https://www.moe.gov.sg/api/media/3d7b6e4b-4b12-444e-ab9f-57f5d4d2365f/2023-OLevel-Chemistry-Syllabus-Updated-2024.pdf
   - Sec 3-4 chemistry topics 1-12, from experimental chemistry to maintaining air quality.
8. SEAB, PSLE Science syllabus: https://isomer-user-content.by.gov.sg/334/24bb2fea-a0e0-4aaf-9a11-ae1ef1b8840e/0009_y26_sy.pdf
   - Exam format and assessment objectives only. No topics were taken from it.
9. Cambridge IGCSE Co-ordinated Sciences 0654, 2025-2027 syllabus: https://www.cambridgeinternational.org/Images/664572-2025-2027-syllabus.pdf
   - Topics B1-B19, C1-C12 and P1-P6.
   - The practical paper and the alternative to practical.
10. Cambridge Lower Secondary Science curriculum outline (2019 version, hosted by a third party): https://www.cienotes.com/wp-content/uploads/2020/03/80617-cambridge-lower-secondary-science-curriculum-outline.pdf
    - Strands and substrands.
    - Stage 7 and Stage 9 examples (classification, renewable energy, photosynthesis word equation, inheritance, Darwin).
11. Cambridge Lower Secondary science page: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-lower-secondary/curriculum/science/
    - The six current strands, including Earth and Space and Science in Context.
12. Cambridge Primary science page: https://cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/science/
    - The same six strands at primary.
13. Oxford University Press, Cambridge Primary Science mapping grid (older framework): https://cdn.oxfordowl.co.uk/2018/07/19/13/03/43/724/OIPS_Cambridge_mapping_grid.pdf
    - Substrands, and the approximate stage of each primary topic. Placements are marked ~ because the layout made stages hard to read.
14. NCERT Class 6 Curiosity (contents): https://ncert.nic.in/textbook/pdf/fecu1ps.pdf
    - The 12 chapter titles: diversity, food, magnets, measurement, materials, temperature, states of water, separation, living creatures, nature's treasures, beyond Earth.
15. NCERT Class 7 Curiosity (contents): https://ncert.nic.in/textbook/pdf/gecu1ps.pdf
    - The 12 chapter titles: acids and bases, circuits, metals and non-metals, physical and chemical changes, heat transfer, time and motion, life processes, light, Earth-Moon-Sun.
16. NCERT Class 8 Curiosity (contents): https://ncert.nic.in/textbook/pdf/hecu1ps.pdf
    - The 13 chapter titles: microorganisms, health, magnetic and heating effects, forces, pressure and winds, particles, elements-compounds-mixtures, solutions, mirrors and lenses, keeping time with the skies, ecosystems, Earth.
17. NCERT Class 9 Exploration, 2026-27 (contents): https://ncert.nic.in/textbook/pdf/iesc1ps.pdf
    - The 13 chapter titles: cell, tissues, motion, mixtures, forces, work and energy, atom, atomic foundations, sound, diversity, Earth as a system.
18. NCERT Grade 9 secondary-stage syllabus announcement: https://ncert.nic.in/pdf/announcement/Syllabus_Secondary_Stage_Phase_I_Grade_9_Part_2.pdf
    - Cross-check of the Grade 9 outline only. Nothing is cited from it that is not also in source 17.
19. NCERT Class 10 Science (contents): https://ncert.nic.in/textbook/pdf/jesc1ps.pdf
    - The 13 chapter titles: reactions and equations, acids-bases-salts, metals, carbon compounds, life processes, control and coordination, heredity, light, the eye, electricity, magnetic effects, environment.
20. NCERT Class 3 "Our Wondrous World" chapter list (third-party listing): https://competishun.com/ncert-book/our-wondrous-world/
    - Chapter titles only: plants, animals, water, food, health, things and making things, waste.
21. NCERT Class 5 "Our Wondrous World" chapter list (third-party listing): https://www.vedantu.com/syllabus/cbse-class-5-the-world-around-us-syllabus
    - Chapter titles only: water, journey of a river, food, energy, rhythms of nature, Earth.
22. NGSS topic arrangements: https://www.nextgenscience.org/overview-topics
    - Topics by grade (K-G5) and grade band (middle school, high school).
23. NGSS three dimensions: https://www.nextgenscience.org/three-dimensions
    - The practices, crosscutting concepts and core ideas structure.
24. Australian Curriculum v9 science scope and sequence F-10 (docx): https://v9.australiancurriculum.edu.au/content/dam/en/curriculum/ac-version-9/downloads/science/science-scope-and-sequence-f-10-v9.docx
    - The year of every science understanding content description, from its AC9S code.
25. Japan MEXT, Course of Study for elementary schools, science (English): https://www.mext.go.jp/content/20220405-mxt_kyoiku02-000005241_003.pdf
    - G3-G6 contents and the problem-solving emphasis.
26. Japan MEXT, Course of Study for lower secondary schools, science (English): https://www.mext.go.jp/content/20220405-mxt_kyoiku02-000005242_003.pdf
    - The two fields and their G1-G3 contents.
27. TIMSS 2015 Encyclopedia, Finland science curriculum: https://timssandpirls.bc.edu/timss2015/encyclopedia/countries/finland/the-science-curriculum-in-primary-and-lower-secondary-grades/
    - Integrated environmental studies in the early grades.
    - Grades 7-9 biology, physics and chemistry topics, including radioactivity, fission and fusion.

## 6. Sources I could not open

- **Singapore MOE (old paths):** the lower secondary 2021 syllabuses, the older primary path, the N(T) syllabus and the combined science chemistry, physics and biology syllabuses all returned 404.
- **Singapore SEAB:** the O-level 5086/5087/5088 and 5078 PDFs returned 404. Several school-hosted copies also returned 404.
- **Singapore other:** a publisher's lower secondary PDF dropped the connection. The kindergarten framework (NEL) and its guide returned 404, so Singapore's 3-5 column is empty.
- **Cambridge:** the full current Lower Secondary (0893) and Primary (0097) frameworks are restricted to registered schools. I used the public outline and the OUP grid instead.
- **Australia:** the web pages are rendered by JavaScript and did not load. The official docx was used instead.
- **Ontario:** curriculum pages are rendered by JavaScript and did not load, and a third-party PDF copy was unreadable. Ontario is therefore not in the tables.
- **NCERT:**
  - The NCF-SE 2023 PDF download was cut short and would not open.
  - I could not find the official PDF codes for the "Our Wondrous World" books (Classes 3-5), so third-party chapter lists were used (sources 20-21).
  - Balvatika (ages 3-5) material was not read.
- **NGSS:** the standards search page only showed Kindergarten and Grade 1. The topic arrangements page (source 22) was used for all grades.
- **Japan and Finland:** upper-secondary (age 15-17) documents were not read.
