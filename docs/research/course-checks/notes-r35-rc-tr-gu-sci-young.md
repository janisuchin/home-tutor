# Round 35 translation recheck: gu, batch sci-young (sc-68-c11, sc-911-c11)

The translator's parts, as received, are in `tr/gu/sc-68-c11.orig/` and `tr/gu/sc-911-c11.orig/`. I compared every text with the
English and worked every question and sum again before I looked at the answer. Every answer is at index 0. In both chapters
the option at that place is the one right option, and no other option can be read as right (after the l3 fix below). check-draft
prints ok for both chapters. My scratch files and fix lists are in `rc-gu-sci-young/`.

## gu sc-68-c11 (868 texts, 29 changed, 0 wrong answers)

- l1 activity.materials[2], tutor.prepare; l3 activity.materials[1] "a small spoonful of dry rice": સૂકા ચોખાની એક નાની ચમચી (reads
  as a small rice spoon) => એક નાની ચમચી ભરીને સૂકા ચોખા. Kind: meaning.
- l2 activity.steps[2] "Stand apart with the adult": મોટી વ્યક્તિથી દૂર ઊભાં રહો ("stand away from the adult") => તમે અને મોટી વ્યક્તિ
  ... એકબીજાથી દૂર ઊભાં રહો. Kind: meaning.
- l2 examples[0].problem: ...યાત્રા પાછળ પાછળ જાઓ (a postposition missing) => ...યાત્રાને અનુસરો. Kind: grammar.
- l3 pages[0].text: તેને તેનું અવાજનું મોટાપણું ... કહે છે => તેને અવાજનું મોટાપણું ... કહે છે. Kind: grammar.
- l3 pages[0].check.options[1] and explain "How high or low it is": તે કેટલો ઊંચો કે કેટલો નીચો છે. In everyday Gujarati ઊંચો અવાજ
  is a LOUD voice, so this option could also be read as the right answer to "what is volume" => તેનો સૂર કેટલો ઊંચો કે કેટલો નીચો છે
  (explain: અવાજનો સૂર ...). Kind: answer / meaning (loud must not read as high).
- l3 pages[4].board[1] SAFETY "never shout into anyone's ear, never bang or clap near a face": ચહેરા પાસે ક્યારેય જોરથી ઠોકો કે તાળી
  ન પાડો. ઠોકો is a plain command, so the line read "bang hard near a face, or do not clap" => ચહેરા પાસે ક્યારેય જોરથી ઠોકશો નહીં કે
  તાળી પાડશો નહીં. Kind: meaning (safety line).
- l3 examples[0].steps[2]: દરેક થાપ ... વધુ મોટી સંભળાય છે (the tap itself "sounds bigger") => દરેક થાપનો અવાજ ... વધુ મોટો સંભળાય છે.
  Kind: word choice.
- l3 practice[7] (Grace: "the sound gets higher") question, options[0], explain: અવાજ વધુ ઊંચો can be read as "louder", which
  is the very mix-up the question tests => અવાજનો સૂર વધુ ઊંચો; option અવાજ વધુ મોટો થાય છે, સૂર વધુ ઊંચો નહીં; explain મોટો અવાજ એટલે
  ઊંચો સૂર નહીં. Kind: meaning / answer.
- l4 pages[3].text, the big bell's "dong": 'ઢંગ' (ઢંગ is an everyday word, "manner") => 'ટનનન'. Kind: word choice.
- l4 pages[4].heading, remember[5], practice[7].explain "Loud is not high": મોટો એટલે ઊંચો નહીં => મોટો અવાજ એટલે ઊંચો સૂર નહીં.
  pages[4].text "mix up loud and high": મોટા અને ઊંચા સૂરમાં => મોટા અવાજ અને ઊંચા સૂરમાં. Kind: meaning.
- l4 pages[4].board[1] (ઊંચો કે નીચો) => (ઊંચો કે નીચો સૂર); board[3] વધુ ઊંચો, હજી ધીમો => વધુ ઊંચો સૂર, હજી ધીમો. Kind: meaning.
- l4 practice[0].options[0] "How high or low a sound is" (next to option 1 "how loud"): અવાજ કેટલો ઊંચો ... => અવાજનો સૂર કેટલો
  ઊંચો કે કેટલો નીચો છે તે, so options 0 and 1 cannot both be read as loudness. Kind: answer.
- l4 practice[7].options[0]: મોટો અને ઊંચો જુદા છે => મોટો અવાજ અને ઊંચો સૂર જુદા છે. Kind: meaning.
- l4 pages[2].check.question, l5 warmUp.question, l5 practice[3].options[1]: the forced causative તાર પાસે ... વગડાવી / વગડાવે
  => તારથી ... વગાડી શકાય / તેનાથી દરેક તાર ... વગાડે છે. Kind: grammar.
- l5 activity.materials[3] table column "High or low?": ઊંચો કે નીચો? => ઊંચો કે નીચો સૂર?. Kind: meaning.
- l5 tutor.steps[5]: સંગીતનું નાનું ટુકડું (ટુકડો is masculine) => સંગીતનો નાનો ટુકડો. Kind: grammar.
- l5 remember[0]: દરેક સંગીત વાજિંત્ર => સંગીતનું દરેક વાજિંત્ર. Kind: grammar.
- test[4].options[0] "Calling out near a big rock face": ... પાસે બોલાવતાં (= summoning someone) => ... તરફ મોટેથી બોલતાં. Kind: word choice.

## gu sc-911-c11 (890 texts, 26 changed, 0 wrong answers)

- l1 pages[0].text "Scientists measure the size of a force": બળનું માન (માન is a textbook word and also "honour"; plain words keep
  size apart from shape) => બળ કેટલું મોટું છે તે ન્યૂટનમાં માપે છે. Kind: meaning.
- l1 pages[0].text: ...પકડી રાખવા જેટલું બળ જોઈએ, લગભગ એટલું. (doubled) => ...પકડી રાખવા લગભગ એટલું બળ જોઈએ. Kind: style.
- l1 pages[2].text "a rounded school figure": પૂર્ણાંકમાં ફેરવેલો (પૂર્ણાંક is the house word for integers) => રાઉન્ડ કરેલો, as
  mathematics-9-11 c01 writes rounded. Kind: house word.
- l1 pages[3].text: કલ્પના કરો કે ... થેલી ચંદ્ર પર લઈ ગયાં (no subject) => કલ્પના કરો કે તમે ... લઈ ગયાં છો. Kind: grammar.
- l1 examples[2].problem: કોફી => કોફી નામનો એક છોકરો. First mention of Kofi in the chapter, and કોફી reads as coffee; the geography
  books use the same marker. Kind: name.
- l2 pages[1].text and activity.steps[2] "keeping the force meter level": બળમાપકને આડું રાખીને => બળમાપકને સપાટીને સમાંતર
  રાખીને. Kind: meaning.
- l2 pages[0].text "hold the movement back": ગતિને પાછળ રોકે છે => ગતિને અવરોધે છે. Kind: style.
- l3 tutor.mistakes[3] "do three runs": ત્રણ વાર કરો => ત્રણ વાર માપો. Kind: style.
- l4 pages[4].text and board[3] graph axes: બળ નીચે આડું ..., લંબાઈમાં વધારો બાજુ પર ઊભો => બળ નીચેની આડી અક્ષ પર, લંબાઈમાં વધારો
  બાજુની ઊભી અક્ષ પર, as sc-911-c01 writes the axes. Kind: house word.
- l4 pages[4].text "a snapping band can sting": ચચરાટ કરી શકે => વાગીને ચચરાટ કરાવી શકે. Kind: meaning.
- l4 examples[0].problem: the mixed order (4 સેમી after the condition, then 7 સેમી before it) => one pattern for all three: સ્પ્રિંગની
  લંબાઈ આ હતી: 4 સેમી કોઈ બળ વગર, 7 સેમી 1 N સાથે અને 10 સેમી 2 N સાથે. Number order kept. Kind: style.
- l5 pages[2].check.question "What is the catch?": તેમાં શરત શું છે? (શરત = a condition) => પણ તેમાં ખામી શું છે?. Every option
  fits. Kind: word choice.
- l5 pages[2].check.options[1] "The load gets twice as heavy": ભાર બમણો ભારે થાય છે => ભારનું વજન બમણું થાય છે; practice[3].options[1]
  "half as heavy": ધ્વજને અડધો ભારે => ધ્વજનું વજન અડધું. Kind: grammar.
- l5 pages[4].board[0]: પાનું alone for spanner (પાનું is a page or sheet everywhere else in the chapter) => પાનું (સ્પૅનર). Kind: word choice.
- l5 pages[4].check.explain: નાનું ઊંચકવું મોટા ભારને ઉપર લાવે છે => નાના બળથી ઊંચકતાં મોટો ભાર ઉપર આવે છે. Kind: style.
- l5 activity.safety "young children, who might put them in their mouths": જે તેને મોંમાં મૂકી દે => જે તેમને મોંમાં મૂકી શકે. Kind:
  meaning (safety line).
- l5 consistency with the other nine lessons: કોઠો => કોષ્ટક (materials[5], steps[1], tutor.prepare); વૉર્મ-અપનો પ્રશ્ન => શરૂઆતનો પ્રશ્ન;
  the rule line કોઈ ચડતું નથી ... => કોઈ ચડે નહીં, કશું ભારે ઊંચકે નહીં કે ... પાડે નહીં; સાથે કરવાના => સાથે મળીને કરવાના; મહાવરો એકલાં
  કરવા દો => જાતે કરવાના પ્રશ્નો એકલાં કરવા દો. Kind: style.
- test[7].question ઉદાહરણની ચકાસણી => ઉદાહરણરૂપ ચકાસણી (as l3 and l4); test[6] અણીવાળો => અણીદાર (as l3). Kind: style.

## The translator's doubts, settled

- sc-68 l4 tutor.stretch, glass bottle: kept exactly as the English says. It is a talking question, and only the adult taps the
  bottle (મોટી વ્યક્તિ ... કાચની બોટલ પર હળવેથી ટકોરો મારે). The activity itself uses plastic bottles only. Not a slip.
- sc-68 l1 tutor.stretch, the bowl "held by the adult": the adult holds the bowl. The translation already says this (મોટી
  વ્યક્તિએ પકડેલા પાણીના વાટકાની સપાટીને ...). Kept.
- sc-911 word order forced by the number order: the meter readings કાંટો 2 નાના ગાળા જેટલો 3ની આગળ, 7 ગાળા જેટલો 2ની આગળનો કાંટો read
  naturally ("the pointer is ahead of 3 by 2 small gaps"). These are kept. The trailing phrase in l4 practice[6] (સ્પ્રિંગ 3 સેમી
  ખેંચાય છે, દરેક 1 N માટે) reads like spoken Gujarati and is kept. The one awkward mixed order (l4 examples[0]) is fixed above.
- "In an example test": ઉદાહરણરૂપ ચકાસણી everywhere now.
- Word choices checked with find-term:
  - turning effect ફેરવવાની અસર: the same as sc-1214-c12 (બળની ફેરવવાની અસર). Kept.
  - lubricant ઊંજણ: the same as sc-1517-c08. Kept.
  - effort પ્રયત્ન: no book form exists (the earlier books have no lever effort). Kept as the plain word. GSEB also uses
    આયાસ / બળબિંદુ, so a native reviewer should check it.
  - instrument groups તારવાદ્યો / તાલવાદ્યો / સુષિર વાદ્યો (ફૂંકીને વગાડાતાં, glossed once): no book form exists. Kept. તાલવાદ્ય fits
    bells and shakers better than a skin-only word. A reviewer may prefer તંતુવાદ્ય for string instruments.
  - spanner લાંબા હાથાવાળું પાનું (સ્પૅનર): no book form. Kept, and the gloss is now on the board line too.
  - whisk હાથથી ફેરવવાનું ફીણિયું (વ્હિસ્ક): no book form. Kept, glossed once. A reviewer should check it; એગ બીટર is the shop name.
- Names: Kai (કાઈ નામનો એક છોકરો) has a marker in both chapters. Raj, Ella, Mo and Hana have markers. Kofi now has one too. Leo,
  Mei, Femi, Asif, Mia, Ben, Zara, Grace, Kwame, Lena, Tariq, Amira, Lucas and Ravi do not read as Gujarati words.
- Safety lines: every one was read part by part. They all keep full strength: comfortable volume, nothing in the ears, cups only
  at the mouth and outside the ear, only the adult cuts, pours, makes holes and puts on bands and cling film, plastic bottles
  only, table height, no climbing, no heavy lifting, nothing dropped from above the table, string away from necks, and rice,
  coins and clips away from young children. Two fixes were needed: sc-68 l3 board[1] and sc-911 l5 activity.safety.
- D-206: volume and extension are asked with the English word and glossed once; force meter and pivot are asked without the key
  word's parts. All correct. D-200: no question gives its answer away by grammar.

## Terms for a native reviewer

- sc-68: સ્વરતંતુ; તારવાદ્યો / તાલવાદ્યો / સુષિર વાદ્યો; ઘૂઘરા for shakers; ગજ, ખૂંટી, ઘોડી; 'ટનનન' for the big bell; 'હૂ' for the
  bottle hoot; ક્લિંગ ફિલ્મ; સ્વરકાંટો (tuning fork).
- sc-68, a suggestion only (not a contents change): the contents' key word પિચ means "અવાજ કેટલો ઊંચો કે કેટલો નીચો છે તે". Because
  ઊંચો અવાજ is everyday Gujarati for a loud voice, "અવાજનો સૂર કેટલો ઊંચો ..." would be clearer. The lessons keep the contents'
  wording on the teaching pages and use સૂર only where loud and high stand side by side.
- sc-911: પ્રયત્ન (effort); ઊંજણ; ધારારેખી; ડ્રૅગ; છત્ર (canopy); પૂડો; ફીણિયું (વ્હિસ્ક); પાનું (સ્પૅનર); ગાળો / કાપો on the scale;
  લંબાઈમાં થયેલો વધારો (extension).

## ENGLISH SLIPS

- None found. All sums check: the means 3.3/3, 7.5/3, 12.0/3, 4.5/3 and 9.6/3; the spring tables 5-7-9-11 and 4-7-10; the
  scale readings 3.4, 2.7, 6.8, 4.3, 2.6 and 4.6; the levers 12, 10, 200 and 300; the gears 3, 2, 4, 3 and 3; the Moon 3.2, 4.8
  and 8. The dates also check: Newton (1600s and 1700s), Galileo (more than 400 years ago) and David Scott (1971).

## CONTENTS CHANGES

- None. No changed word is a lesson title, a plan line, a key word, or a word of the big idea or learn lines.
