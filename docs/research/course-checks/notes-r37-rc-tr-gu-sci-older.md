# rc tr gu sci-older (round 37): sc-1214-c13, sc-1517-c13

Structure: both chapters match the English skeleton exactly (same keys, same array lengths, no empty text).
The translator's 910 / 929 count the texts without the chapter id; the assembled files hold 911 / 930
strings, the same as the Hindi. Nothing is missing. All English answers are index 0; option 0 is the one
right option in every question of both chapters (each worked from the question text first).
check-draft gu: ok for both. Backups: WORK/tr/gu/<id>.orig/.

## sc-1214-c13 Energy, work and heat transfer (910 texts compared, 9 changed, 0 wrong answers)
- l1 pages[3].board[2], meaning: the end of the chain dropped "(car, floor, air)" => ઉષ્મીય (ગાડી, ફરસ, હવા).
- l2 pages[0].check.options[1], grammar: ફરસે થોડી નાશ કરી => ફરસે થોડી ઊર્જાનો નાશ કર્યો.
- l2 pages[4].board[5], grammar: ઓછી વેડફાટ => ઓછો વેડફાટ (વેડફાટ is masculine).
- l3 activity.safety, meaning: "who might put them in their mouths" was a plain statement (મૂકી દે) => મૂકી દઈ શકે.
- l4 pages[2].text, word choice: fluid gets the English once where it is defined: તરલ પદાર્થો (fluids) કહે છે.
- l5 pages[1].text and board[4], word choice: window shades બારીનાં છાપરાં ("window roofs") => બારી પરનાં છજાં / છજાં.
- l5 tutor.mistakes[2], style: the doubled પહેલાં, પહેલાંનું => પહેલાંનું વાંચન બાદ કર્યા વિના, ...
- test[10].explain, style: the broken order (વૉટ વાપરવાથી, એટલે 2,500, 2.5 kWને બદલે) => વૉટમાં, એટલે કે 2,500 વાપરવાથી (2.5 kWને બદલે), numbers still in the English order.

Fluid decision: the Gujarati books write liquid as પ્રવાહી everywhere (find-term "liquid": geography and
science all પ્રવાહી; તરલ appears in no Gujarati book file). તરલ is the GSEB word for fluid (a liquid or a
gas), so it does not read as liquid only. Kept તરલ, defined on the page that teaches it (પ્રવાહી અને વાયુઓને
તરલ પદાર્થો (fluids) કહે છે, board: તરલ: પ્રવાહી અને વાયુ). (The house glossary's liquid = तरल is the Hindi
entry, not Gujarati.)

Checked and kept: safety lines whole (nothing heated, adult demonstration or video only, never boiling water,
never look at the Sun, not even through a window or for a moment, only adults use stoves, heaters, ovens,
kettles and anything that plugs in, labels only with the appliance off, unplugged and cold, made-up prices,
no own bills, table height only, closed bag up to 1 kg, coins and small balls away from young children, never
taste or mouth the ice). Centuries/decades right (1840ના દાયકામાં, 1700ની સદીમાં); millions of kilometres
કેટલાય મિલિયન; rug શેતરંજી; lamp લૅમ્પ. No grammar give-aways (D-200), no key word showing its own answer
(D-206). All sums reworked.

## sc-1517-c13 Electricity and magnetism (929 texts compared, 198 changed, 0 wrong answers)
Fixes:
- all parts (about 185 texts), house word: electric current was written as bare પ્રવાહ in l2-l5 and the test (about 250 times) but as વિદ્યુતપ્રવાહ in l1 and in the contents. The book writes વિદ્યુતપ્રવાહ everywhere (sc-911-c12: 170 of 170). Now વિદ્યુતપ્રવાહ throughout. The contents' compounds ઊલટસૂલટ પ્રવાહ and એકદિશ પ્રવાહ are kept.
- l5 + test (about 45 texts), house word / meaning: p.d. was shortened to bare તફાવત ("difference"; a parent reads ગૌણનો તફાવત as "the secondary's difference"). Now the key word in full, વિદ્યુતસ્થિતિમાનનો / વિદ્યુતસ્થિતિમાનના તફાવત, as in l1-l4. Not touched: l2 goal and l3 tutor.steps[1], where the word means a real difference.
- l2 pages[3].text and tutor.steps[4], word choice (D-232): "switched off" was ઉપકરણની સ્વિચ બંધ, which clashes with બંધ (જોડાયેલી) = closed. Now ઉપકરણ બંધ કરેલું હોય ત્યારે પણ, the form sc-1517-c12 uses. tutor.mistakes[4] changed the same way: ઉપકરણ બંધ કરવાથી.
- l3 examples[2].steps[0], grammar (D-232): સ્વિચ બંધ (જોડાયેલી) કરવાથી => સ્વિચ બંધ કરવાથી (જોડવાથી).
- l3 tutor.steps[0] and l4 tutor.steps[0], D-232: "we close the switch" was a bare બંધ કરીએ છીએ (reads as switch off) => બંધ કરીએ (જોડીએ) છીએ.
- l3 hook, style: 9 થી 11 વર્ષના વિજ્ઞાનમાં => વિજ્ઞાન 9-11માં (as l1 and the book write it).
- l3 pages[1].text and board[5], house word: the Earth's core was ગર્ભ (the word for an iron core) => કેન્દ્ર, the geography books' word (બાહ્ય કેન્દ્ર).
- l3 activity.materials[4], meaning: "(never opened)" was ક્યારેય ખોલેલી નહીં ("never been opened") => (તેને ક્યારેય ખોલવાની નથી).
- l3 activity.steps[0], grammar: જ્યાં તરફ => જે તરફ.
- l1 tutor.stretch, grammar: પાનું 5 જેટલો જ => પાના 5 પર મળ્યો તેટલો જ.
- l4 pages[0].text and practice[7].explain, grammar: પાનું 3 પર => પાના 3 પર.
- l2 activity.steps[1], grammar: two ને in a row => વૉટની સંખ્યાને 1,000 વડે ભાગીને દરેક પાવરને કિલોવૉટમાં ફેરવો.
- test[3] o0 + explain, house word: curve વક્ર => વળાંક, as l1 writes it.
- test[8].explain, word order: 4 વાપરવાથી (0.04ને બદલે) 6 N મળે. The numbers stay in the English order, which check-draft requires.

Checked and kept: live and neutral stay the loans લાઇવ વાયર / ન્યૂટ્રલ વાયર (find-term shows no earlier form; they match the contents' અર્થ વાયર). Switch lines follow D-232 throughout: ખુલ્લી / ખોલો, બંધ કરો (જોડો), બંધ (જોડાયેલી) રાખો. Safety lines are whole: cells only and never the mains, a socket, a plug or a charger; a few seconds only; never a cell's ends with only a wire or foil; the adult checks, cuts and strips; filings stay sealed and the adult cleans up a split bag; strong magnets away from young children, phones, bank cards and computers; no transformer is built, opened or used, not even an old charger; never near power lines, pylons or substations, never climb near them; no kites or drones near overhead lines. Labels are read only when switched off, unplugged and cold. No grammar give-aways (D-200), and no key word that shows its own answer (D-206). The refused-form grep is clean.

Checked and kept: live and neutral stay the loans લાઇવ વાયર / ન્યૂટ્રલ વાયર (no earlier form in the books;
they match the contents' અર્થ વાયર). Switch lines follow D-232 throughout (ખુલ્લી / ખોલો, બંધ કરો (જોડો),
બંધ (જોડાયેલી)). Safety lines whole: cells only, never the mains, a socket, a plug or a charger; a few seconds
only; never a cell's ends with only a wire or foil; filings sealed, the adult cleans a split bag; strong
magnets away from young children, phones, bank cards and computers; no transformer built, opened or used,
not even an old charger; never near power lines, pylons or substations; no kites or drones near overhead lines.

## CONTENTS CHANGES
None.

## ENGLISH SLIPS
None (every sum reworked in both chapters).

## For a native reviewer
- sc-1214-c13: તરલ for fluid (GSEB form) with (fluids) once; ઉષ્માવહન / ઉષ્માનયન; ડ્રાફ્ટ એક્સક્લૂડર (loan);
  બારી પરનાં છજાં for window shades; હીટિંગ (loan) for a home's heating; કિલોવૉટ-કલાક written out in the
  unit-only options.
- sc-1517-c13: the full વિદ્યુતસ્થિતિમાનનો તફાવત in every l5 text (would વોલ્ટેજ be acceptable on boards?);
  લાઇવ વાયર / ન્યૂટ્રલ વાયર; coinages વિભાજિત વલય કૉમ્યુટેટર and સરકતાં વલયો (slip rings); ગજિયું ચુંબક in a
  15-17 book; કેન્દ્ર for the Earth's core in a physics text.
