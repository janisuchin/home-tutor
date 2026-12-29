# Round 40 writer notes: batch geo-b

Files: `WORK/en/ge-1214-c16.json`, `WORK/en/ge-1517-c16.json`. check-en prints ok for both (5 lessons, 25 pages,
92 questions, 15 worked examples each). Lesson fragments were kept in `SCRATCH/geob/a` and `geob/b` (my own
scratch, assembled with `geob/asm.py`).

## ge-1214-c16 Fieldwork: an enquiry in two contrasting places

Lessons (the plan lines, unchanged): Asking a good enquiry question; Planning: sites, sampling and safety; Collecting
data; Presenting and comparing results; Concluding and evaluating.

Changes from the plan:
- Title and plan kept. Big idea gains "We compare places to understand them, never to rank them" (D-199).
- learn has 6 lines: it adds the risk assessment table and names random, systematic and stratified sampling.
- words: 12 (adds contrasting places, risk assessment and environmental quality score to the planned 9).
- hardPart adds the judging-a-place slip. teachTip now says to stand on a wide pavement or a park path with the grown-up,
  or to use the chapter's made-up data.

The running example uses made-up places and example results: Esi and Kofi, with their grown-up, compare Market Street
(a shopping street closed to traffic) and Green Park.
- People in 5 minutes: 42, 55, 61, 48, 39 (total 245, mean 49, range 22) and 8, 12, 5, 9, 6 (total 40, mean 8,
  range 7).
- Litter in 10 m: 14, 9, 18, 11, 8 (total 60, mean 12, range 10) and 3, 1, 4, 0, 2 (total 10, mean 2, range 4).
- Litter types: Market Street 24, 12, 15, 9 (40, 20, 25, 15%); Green Park 4, 1, 3, 2 (40, 10, 30, 20%).
- Environmental quality, 1 to 5 on five features: Market Street 2, 1, 2, 3, 4 = 12; Green Park 4, 5, 5, 5, 3 = 22.
  Site A1: Esi 14, Kofi 12, mean 13.
- Travel (20 each): Market Street walk 8, bus 6, car 4, cycle 2; Green Park walk 13, cycle 3, car 3, bus 1.
- Sampling sums: 200 ÷ 4 = 50 m; 350 ÷ 7 = 50 m; stratified 12/5/3 of 20 and 14/6 of 20; stretch 7/4/1 of 12;
  20 of 26 agreed is about 77%; 39 ÷ 12 = 3.25.

I worked every figure twice.

Fieldwork safety: places are near home, always with the grown-up, on paths, in a street closed to traffic, or well
back from the kerb on a wide pavement. No site is near water, in or at the edge of a road, near rail lines or near
edges. Any transect runs along a footpath or park path only, never a road, riverbank or beach. Litter is looked at,
never touched; only the grown-up picks it up, with gloves or a litter picker. Questionnaires are asked only with the
grown-up and each person's permission, anyone may say no or stop, and no private details are recorded. Photos are of
places, not people. Sun safety is a hat, shade and water; nobody looks at the Sun, so there is no Sun line, and a
together option that suggested looking up at the Sun was rewritten.

Secondary data named, without figures: Census of India 2011 (Office of the Registrar General and Census Commissioner),
the census of England and Wales 2021 (ONS), Australia's census 2021 (ABS), Survey of India, Ordnance Survey, Geoscience
Australia and OpenStreetMap.

A rechecker could look at:
- The environmental quality features: litter, noise, green space, vehicles, and places to sit and shade. I left out
  building condition and graffiti on purpose so that no neighbourhood is judged (D-199).
- "Contrasting pairs" on L1 p3 include a busy market square with a quiet community garden, and a village centre with
  a path at its edge.

## ge-1517-c16 Fieldwork enquiry: from question to evaluation

Lessons (the plan lines, unchanged): From question to hypothesis; Planning: sampling, equipment and risk; Collecting
physical and human data; Analysing and presenting; Concluding and evaluating.

Changes from the plan:
- words: 14 (adds null hypothesis, stratified sampling, discharge, environmental quality survey and Spearman's rank
  correlation).
- learn lines now name the Bradshaw model, distance decay and Spearman's rank.
- hardPart states that the river data is made up.
- teachTip: the plan said to "measure a stream or a street at five points". It now uses safe stand-ins: a protractor
  clinometer on a garden path, a string-and-stick quadrat on a lawn, and the made-up river data. This follows FIELDWORK
  SAFETY: no river is ever visited.

The ge-1517-c15 data skills (graph choice, mean, median, IQR, scatter graphs, source reliability) are linked to and
not retaught. Spearman's rank is new: c15 only mentions it in a stretch line, and the maths books do not teach it.
So it is taught fully in L4 (method, worked table, ties, four checks, significance in words).

Made-up data:
- Kestrel Brook, 8 sites at 1 to 8 km:
  - width 1.8, 2.4, 2.2, 3.1, 3.6, 3.4, 4.5, 5.0 m
  - mean depth 0.12, 0.15, 0.16, 0.20, 0.22, 0.26, 0.28, 0.32 m
  - velocity 0.30, 0.34, 0.38, 0.50, 0.46, 0.55, 0.60, 0.64 m/s
  - discharge 0.065, 0.122, 0.134, 0.31, 0.364, 0.486, 0.756, 1.024 m³/s, given rounded to 0.06 ... 1.02.
- Spearman width against distance: Σd = 0, Σd² = 4, rs = 1 − 24/504 = 0.952. Ranking the other way gives the same
  answer.
- Priya and Juma transect, 100 to 600 m:
  - pedestrians 52, 40, 41, 25, 18, 18: tie 5.5, Σd = 0, Σd² = 66.5, rs = 1 − 399/210 = −0.90.
  - environmental quality −6, −3, −4, 0, 3, 5: Σd² = 2, rs = 0.943 (the activity answer is in the tutor notes).
- Other sums:
  - site 4: 3.1 × 0.20 × 0.50 = 0.31
  - site 7: depths sum 1.40, mean 0.28, area 1.26, Q 0.756
  - site 7 trapezium area 0.75 × 1.40 = 1.05, so the simple method over-estimates by 20%
  - areas at 5 and 6 km: 0.792 and 0.884
  - vertical exaggerations 5, 5, 8, 10
  - stratified 12/15/3 of 30 and 9/6/5 of 20
  - float 10/25, 10/20, 10/40
  - quadrat 9, 14 and 17 × 4
  - lawn means 76% and 44%
  - 12/42 = 28.6%; 16/50 = 32%
  - practice rs values: 0.9, −1, 0.8 (n 10, Σd² 33) and 0.8 (n 6, Σd² 7)

I worked all of these by hand and again in Python.

Fieldwork safety:
- No river is entered or visited. The river hazards are "removed" in the risk assessment, and the evaluation names
  "not first-hand" as a cost.
- The flow meter, float, quadrat and clinometer are described. Hands-on work uses stand-ins: a protractor clinometer
  on a garden path or playground slope, never a road, steps or an edge, with the whole Sun line because one sights
  along a straw. A string-and-stick quadrat goes on a lawn, and the grown-up pushes the sticks in.
- Pedestrian counts are taken from the footpath or pedestrian street, well back from any kerb, with the grown-up.
- The questionnaire has consent and no personal details, and people who declined are recorded as a count only.

Facts I was not fully sure of (please check):
- **England GCSE subject content**: "fieldwork in at least two contrasting environments, using both physical and
  human geography", assessed through exam questions. I believe this is the DfE 2014 wording, but it is from memory.
- **England A level NEA**: an independent investigation of about 3,000 to 4,000 words (DfE A level subject content).
  This is from memory and fairly sure.
- **Cambridge IGCSE 0460 Paper 4**: named "Geographical Investigations" because the plan's board line says so. I did
  not open the 2027-2029 syllabus.
- **Spearman critical values** (L5 p1, hedged): for 8 pairs at the 0.05 level, "about 0.6 to 0.75, depending on the
  kind of test" (I recall 0.643 one-tailed and 0.738 two-tailed). For 6 pairs, "about 0.8 to 0.9" (0.829 and 0.886),
  so −0.90 is "only just beyond". Please confirm against a standard table. If unsure, cut the ranges and keep "check
  your course's table".
- **"Many school courses suggest about 10 or more pairs" for Spearman** (L2 p2): this is common guidance, but not a
  fixed rule.
- **"widely used in A level enquiries"** (L4 p3): this is hedged on purpose. Earlier wording that said the A level
  "expects" Spearman was removed.
- **Data sources**: the UK National River Flow Archive and India-WRIS are named as published river data sources, with
  no figures.
- **Float reading**: a float reads the surface speed, which is usually faster than the water near the bed. Some
  courses apply a correction factor; no number is given.

The Bradshaw model directions match ge-1517-c06. The CBD comes from ge-1214 (cities).
