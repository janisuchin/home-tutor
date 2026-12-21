# Round 30 recheck notes: rc-tr-gu-ge-older (Gujarati, second reader)

Chapters: ge-1214-c07 (geography 12-14, chapter 7: world climates, biomes and ecosystems) and ge-1517-c07
(geography 15-17, chapter 7: coasts: processes, landforms and management). Backups of the translator's parts:
WORK/tr/gu/<id>.orig/. Every text compared line by line with the English; every question worked from the Gujarati
alone before the answer index (all English answers are index 0; option 0 is the one right option in every Gujarati
question, no other option reads as right, and no question verb or adjective agrees with one option only). Fixes
applied by WORK/notes/_rc-gu-ge-older/apply-1214.mjs and apply-1517.mjs (exact replacements, each found once).
Assembled with split-assemble; check-draft: ok for both.

Counts: ge-1214-c07 897 texts, 21 changed, 90 questions, 15 worked examples; ge-1517-c07 881 texts, 33 changed,
88 questions, 15 worked examples. 0 wrong answers, 0 ambiguous questions.

## Fixes (chapter, where, what was wrong, what changed, kind)

### ge-1214-c07
- l1 pages[0].text: 'the Sun may not set for weeks ... it may not rise at all' was stated as fact (આથમતો નથી ...
  ઊગતો પણ નથી) -> 'કદાચ અઠવાડિયાં સુધી ન આથમે ... કદાચ બિલકુલ ન ઊગે'. Meaning ('may').
- l1 pages[0].text and pages[0].board[3]: 'હિમ અને બરફ' -> 'બરફ અને હિમ', the book's pair for 'snow and ice'
  (geography 3-5, 9-11, 15-17 chapter 2). House consistency.
- l1 pages[2].board[4]: 'કિનારો 17 °C' -> 'દરિયાકિનારો 17 °C'; pages[4].board[4]: 'મુંબઈ (કિનારો, 19° N)' ->
  'મુંબઈ (દરિયાકિનારે, 19° N)'. Coast is દરિયાકિનારો (house word); bare કિનારો can be any edge or bank.
- l1 examples[1].steps[1]: 'કિનારાને હળવો રાખે છે' read as 'keeps the coast light' -> 'દરિયાકિનારાનું તાપમાન
  માફકસર રાખે છે' (and the second કિનારાને -> દરિયાકિનારાને). Mild as 'light' (the Hindi point); word choice.
- l1 examples[1].answer: 'કિનારે હળવો શિયાળો અને ઠંડકવાળો ઉનાળો' lost 'milder ... cooler' -> 'દરિયાકિનારે વધુ
  હળવો શિયાળો અને વધુ ઠંડકવાળો ઉનાળો'. Meaning (comparatives).
- l1 together[1].question: '..., જ્યાં 30 °C છે' could attach to the hut -> two sentences: '... 3 000 મીટર વધુ
  ઊંચે છે. એ રેતાળ કિનારા પર 30 °C છે.' Meaning (the 30 °C is at the beach); number order kept.
- l1 practice[3].question: 'શિયાળામાં વધુ હળવું રાખે છે' (keeps Europe 'lighter') -> 'શિયાળામાં ઓછું ઠંડું રાખે
  છે'. Mild as 'light'; word choice.
- l2 pages[0].text, pages[0].board[0], pages[3].text, pages[3].board[0]: Latin month letters 'J F M ... D' / 'J થી D'
  -> the book's short month names (geography 9-11 chapter 6 climate table): 'જાન્યુ. ફેબ્રુ. માર્ચ એપ્રિલ મે જૂન
  જુલાઈ ઑગ. સપ્ટે. ઑક્ટો. નવે. ડિસે.', 'જાન્યુ. (જાન્યુઆરી)થી ડિસે. (ડિસેમ્બર) સુધી', 'જાન્યુ.થી ડિસે.'.
  House consistency (the Hindi point).
- l4 pages[4].board[1]: 'આવક:' read first as income -> 'પોષક તત્ત્વોની આવક:' (inflow of nutrients). Word choice.
- l5 pages[3].text and pages[3].board[4]: charcoal 'કોલસા / કોલસો' reads as coal -> 'લાકડાના કોલસા / લાકડાનો
  કોલસો'. Word choice (same fix in ge-1517-c07 l4).
- l5 activity.safety: 'wash your hands with soap after handling soil' had lost 'after' ('while working with soil, wear
  gloves or wash hands') -> 'હાથમોજાં પહેરો, કે માટી અડ્યા પછી સાબુથી હાથ ધુઓ'. Safety meaning.
- test[1].question, options[1], options[2]: 'અંદરના ભાગમાં દૂર આવેલાં સ્થળો / અંદરના ભાગ કરતાં' -> the lessons'
  'દરિયાથી ઘણે દૂર આવેલાં સ્થળો / દરિયાથી દૂરનાં સ્થળો કરતાં'. Consistency (inland = દરિયાથી દૂર in lesson 1).
- test[2].explain: '10 અંશ' -> '10 ડિગ્રી' (temperature degrees are ડિગ્રી in the chapter; અંશ is for latitude).
  Consistency.
- test[5].options[2]: 'ટકી રહેવા ટેકારૂપ મૂળ' (to survive) -> 'પોતાને ઊભો રાખવા ટેકારૂપ મૂળ' ('to hold it up';
  the subject is the cactus, masculine). Meaning; still clearly wrong for a cactus.

### ge-1517-c07
- l1 pages[1].board[4]: 'stripped by winter storms' = 'ઘસાઈ જાય' (worn down) -> 'તેમની રેતી ખેંચાઈ જાય', as the
  page text ('વિનાશક મોજાં રેતી ખેંચી જાય છે'). Meaning.
- l4, reef as plain rock (31 texts): the translator wrote a reef as bare ખડક, so 'ખડકોના પ્રકાર' (heading) read
  'types of rock', 'ખડકો સામેનાં જોખમો' 'threats to rocks', 'તટીય ખડક' 'coastal rock', '2 900 અલગ અલગ ખડકો'
  '2 900 separate rocks', 'કયા પ્રકારનો ખડક લગૂનની ફરતે ગોળ કડું બનાવે છે?' 'which type of rock ...'. Every
  bare reef is now the book's reef word પરવાળાનો ખડક (geography 15-17 chapter 4 writes it even for 'a reef' alone):
  hook (2), pages[0].text (2), pages[0].board[3], pages[1].heading, pages[1].text (6), pages[1].board[0..1],
  pages[1].check options 0-2 and explain, pages[2].heading, pages[4].heading, pages[4].text (3), pages[4].check
  options[1], together[1] question, options 0-2, explain, practice[1].explain, practice[2] question and options 1-2,
  practice[3].explain, remember[1], tutor.steps[2], tutor.mistakes[0], tutor.mistakes[2], tutor.stretch (2).
  Fringing / barrier reef = તટીય પરવાળાનો ખડક / અવરોધક પરવાળાનો ખડક (plural ... પરવાળાના ખડકો). Options were
  changed together, so lengths stay balanced. Kept bare: 'ખડક બાંધનારાં પરવાળાં' (reef-building corals, a compound
  that cannot be read as plain rock) and practice[6] 'નવો ખડક' (new rock, meant as rock). Meaning / term.
- l4 pages[4].text: 'લાકડા અને કોલસા માટે' -> 'ઇમારતી લાકડા અને લાકડાના કોલસા માટે' (timber and charcoal, as
  ge-1214-c07 l5). Word choice and consistency.
- l4 pages[4].board[0]: clearing = 'સફાઈ' (cleaning, a good thing) -> 'સાફ કરી નાખવાં' (as the page text). Meaning.
- l5 pages[1].text: 'the rock is often brought from far away' = 'લાવવો પડે છે' (has to be brought) -> 'લાવવામાં
  આવે છે'. Meaning (not made stronger).

## The Hindi recheck points, checked here
- Mild air / mild climate as 'light': fixed twice in ge-1214-c07 l1 (above); 'હળવો શિયાળો' kept, as geography 9-11;
  mild air stays માફકસર (l1, l3 ifStuck).
- Latin month labels on the climate graph: fixed (above).
- Beech and fir: always 'બીચનાં ઝાડ', 'ફરનાં ઝાડ' (l3); fur = રુવાંટી. No change needed.
- Cliff safety lines: complete in every lesson of ge-1517-c07 (l1 never from the foot of a cliff, tide times, cliff
  edges and breaking waves, warm tap water only, never a kettle, rock only with an adult and where allowed; l2 never
  stand at the foot or the edge of a cliff; l3 and l5 only with an adult, tide times and leave in good time, never
  under cliffs or near edges, never climb on rock armour, groynes or sea walls, keep off rocks where waves break, no
  swimming without lifeguards; l4 skewer points cut by an adult first). ge-1214-c07 safety lines complete (one fix
  above). Tide times = 'ભરતીનો સમય', as geography 12-14 chapter 5.
- Question words agreeing with one option: none. 'Which of these is soft / hard engineering?' is asked with શું
  (no agreement); others agree with a head noun in the question (કઈ પ્રક્રિયા, કયો ભૂમિ-આકાર, કયા પ્રકારનો).
- 'May' stated as fact: one in ge-1214-c07 l1 (fixed); every other may / might / could in both chapters keeps its
  modality.
- A season is ઋતુ throughout (ઊગવાની ઋતુ, ઋતુઓ સાથે બદલાય); never હવામાન.

## The translator's doubts, settled
- Detritus / detritivores = અપરદ / અપરદાહારીઓ: kept (Gujarati school biology words; detritus is defined in the
  page). For a native reviewer.
- Continentality = ખંડીયતા; control of climate = નિયંત્રક પરિબળ (plural નિયંત્રકો): kept; both are explained in
  the text.
- Spring tide = ઉધાન ભરતી (with 'the highest tides' in the text): kept. Sediment cell = કાંપ એકમ (English once):
  kept.
- Boulder clay / till = બોલ્ડર ક્લે (પથ્થરોવાળી ચીકણી માટી) / ટિલ: kept as loan words with the gloss.
- Fringing / barrier reef: now તટીય પરવાળાનો ખડક / અવરોધક પરવાળાનો ખડક (see Fixes); a reef alone is never bare
  ખડક where rock could be meant. Rock armour = ખડક-કવચ: kept; it no longer meets a bare reef ખડક, and it is never
  used for a reef.
- Atoll = એટોલ (defined as a ring of coral round a lagoon): kept. Succession = અનુક્રમણ, embryo dunes = ભ્રૂણ ઢૂવા
  (English once): kept. Gabions = ગેબિયન (પથ્થરો ભરેલાં તારનાં પાંજરાં): kept.
- The four Shoreline Management Plan policies = રેખા જાળવી રાખવી, રેખા આગળ વધારવી, આયોજિત પુનર્ગોઠવણી
  (managed retreat = આયોજિત પીછેહઠ, as 15-17 chapter 4), કોઈ સક્રિય દખલ નહીં: kept, used the same way in every
  text, question and the stretch.
- Ecuador = ઇક્વાડોર (the book's form): checked.
- Snow = હિમ (the book: 'હિમ પડે છે', 'પીગળેલા પાણી તરીકે માપેલું હિમ'); so 'પીગળતા હિમ' (melting snow,
  ge-1517-c07 l4 practice[4]) is right and was not changed.
- Ice sheets = બરફની ચાદરો and the 1900s = 1900ની સદી, as the book (12-14 chapter 5, 15-17 chapter 5).
- Mangrove words agree across the two chapters: ભૂખરું મેન્ગ્રોવ, ઉછેર-સ્થાનો, વાવાઝોડાની દરિયાઈ ઉછાળ, તેલ-તાડ,
  ઇમારતી લાકડું, લાકડાનો કોલસો, અખાત, યુએઈ. Creek = ખાડી (12-14) and cove = ગોળ નાની ખાડી (15-17) stay apart by
  the qualifier.

## Terms for a native reviewer
- ge-1214-c07: અપરદ / અપરદાહારીઓ; ખંડીયતા; નિયંત્રક પરિબળ; ઉત્તર ઍટલાન્ટિક પ્રવાહ (North Atlantic Drift);
  ચિતલ; માછીમાર બિલાડી; કલકલિયો; પર્ણકચરો; ઉછેર-સ્થાનો; જળકૃષિ; the short month names on the graph.
- ge-1517-c07: તટીય / અવરોધક પરવાળાનો ખડક; ખડક બાંધનારાં પરવાળાં (reef-building corals); એટોલ; ઝૂઝેન્થેલી;
  ઉધાન ભરતી; કાંપ એકમ; ખુલ્લી હવાની પ્રક્રિયાઓ (sub-aerial); અવસર્પણ / સરકણ; ભ્રૂણ ઢૂવા; અનુક્રમણ; તોફાની પાળ;
  ખડક-કવચ; ગેબિયન; the four policies; રેતી પૂરણ; ઢૂવાનું પુનર્જીવન.
- Kept, as in the translation: the translator's short glosses of named bodies (Great Barrier Reef Marine Park
  Authority, Institution of Civil Engineers, Parks Victoria), in line with the rest of the book.

## CONTENTS CHANGES
None. The contents key words (ge-1214-c07: આબોહવા આલેખ, જીવસૃષ્ટિ-વિભાગ, નિવસનતંત્ર, આહારજાળ, મેન્ગ્રોવ ...;
ge-1517-c07: રચનાત્મક / વિનાશક મોજું, કિનારા સમાંતર વહન, ભૂશિર, સ્તંભ, રેતીની પટ્ટી, દરિયાઈ દીવાલ, રેતી પૂરણ,
પરવાળાનો ખડક (coral reef)) match the chapters; lesson titles = the plan lines (unchanged).

## ENGLISH SLIPS
None found.
