# Round 35 translation recheck: gu, batch maths-young (ma-68-c11, ma-911-c11)

The translator's parts as received are in `tr/gu/ma-68-c11.orig/` and `tr/gu/ma-911-c11.orig/`. I compared every text with the English and worked every question and sum again before I looked at the answer. Every question's answer is at index 0. In both chapters the option at that place is the one right option, and no other option can be read as right. My fix files and side-by-side dumps are in `rcgu-ma/`.

## gu ma-68-c11 (850 texts, 30 changed, 0 wrong answers; check-draft ok)

- l3 tutor.mistakes[3], l4 tutor.steps[4], l5 goal, pages[0].text, board[1], every "What is each gap worth?" question (l5 pages[0].check, pages[1].check, together[0], practice[1], practice[2], tutor.steps[1], tutor.mistakes[1]; test[9]) and the explanations that say "each gap is worth N" (l5 pages[0].check, examples[0].steps[1], together[0], practice[1], practice[2]; test[9]), 21 texts in all: the worth of a gap was જગ્યા કેટલાની છે / જગ્યા Nની છે, which reads like a price. It is now જગ્યાની કિંમત કેટલી છે / દરેક જગ્યાની કિંમત N છે, using the value word of the 6-8 book (ma-68-c01: અંકની કિંમત, સ્થાનકિંમત). Plain "each gap is 5" lines (no "worth" in the English) keep દરેક જગ્યા 5ની છે. Kind: word choice / house word.
- test[6].question: લિન્ગ નામની એક છોકરી => લીના (D-172). The English gives no gender, so the marker is gone. Kind: name.
- l2 hook: આખે આખી રિબન / આખે આખી વાડ (it read as "the whole ribbon") => ચારે બાજુ રિબન / ચારે બાજુ વાડ. Kind: meaning.
- l2 pages[3].heading: પરિમિતિ: આખે આખી ફરતે => પરિમિતિ: ફરતે આખું ચક્કર. Kind: grammar / style.
- l2 pages[4].text: સાચા આકારની ("a correct shape") => વાસ્તવિક આકારની (a real shape). Kind: meaning.
- l2 tutor.steps[5]: આખે આખી આંગળી ફેરવો ("move the whole finger") => પુસ્તકની આખી કિનારીની ફરતે આંગળી ફેરવો. Kind: meaning.
- l3 together[1].question: કઈ બાજુ વધુ ભારે વસ્તુ છે? => કયા પલ્લામાં વધુ ભારે વસ્તુ છે?, so that the options in -માં (ડાબા પલ્લામાં / જમણા પલ્લામાં) fit the question. Kind: grammar.
- l3 activity.materials[0]: મોટી વ્યક્તિની રજાથી વાપરેલો ("already used") => મોટી વ્યક્તિની રજા લઈને વાપરવાનો. Kind: grammar / meaning.
- l5 activity.safety: only the adult holds it and puts it away: પકડે અને મૂકી દે => પકડે અને પાછું મૂકી દે. Same strength as the English. Kind: meaning (safety).
- l5 examples[2].problem / .answer, tutor.steps[6]: "by how many degrees" was કેટલી ડિગ્રી? / ગુરુવાર, 5 ડિગ્રી. It is now કેટલી ડિગ્રી વધુ? / ગુરુવાર, 5 ડિગ્રી વધુ. Kind: meaning.

Doubts settled:
- Watering can (test[1]): છોડને પાણી પાવાના ઝારામાં is kept. It cannot be read as "in Zara".
- Hand span વેંત, footstep ડગલું, balance ત્રાજવું, pan પલ્લું, dial scale ડાયલવાળો વજનકાંટો, spirit thermometer આલ્કોહોલવાળું થર્મોમીટર: all kept as the book forms.
- The ordinal 3જું નિશાન on the l5 board lines is kept, because it keeps the English digit.
- The postposed number phrases (100 ગ્રા વધારે છે, 200થી આગળ, and the others) are kept. They read as natural spoken Gujarati.
- D-200: l1 practice[4], l4 warm-up and page 1, and l5 practice[4] are kept. Every option fits each question. l3 together[1] is fixed as described above.
- The safety lines all have their parts and the same strength: stay on the floor and never climb; the metal tape goes back slowly; use the scales only with the adult's permission; light closed packets only, no glass jars, the adult reaches high shelves; cold tap water only, plastic, never glass; never use a mercury thermometer; only the adult holds a glass thermometer.

## gu ma-911-c11 (848 texts, 13 changed, 0 wrong answers; check-draft ok)

- l5 pages[0].check options (D-206): ઘન સેન્ટિમીટર / ચોરસ સેન્ટિમીટર / સેન્ટિમીટર => સેમી³ / સેમી² / સેમી. I count it as a give-away: the question asks about ઘનફળ, and only the right option shares ઘન with it. The English volume / cubic share nothing. The options now use symbols, as practice[0] of the same lesson does. The explanation still names ઘન સેન્ટિમીટર, સેમી³. Kind: answer give-away.
- l4 hook: ramps ઢોળાવવાળા રસ્તા => રૅમ્પ (the books' form, ge-1517-c01; Hindi रैंप D-221). Kind: house word.
- l1 hook: આખે આખી ફરતે કેટલું અંતર છે? => ચારે બાજુ ફરતે કુલ કેટલું અંતર છે?; l1 practice[7]: આખે આખી ફરતે વાડ છે => ચારે બાજુ ફરતે વાડ બાંધવાની છે; l3 tutor.stretch: આખે આખી ફરતે => ચારે બાજુ ફરતે. Kind: style / meaning.
- l1 pages[2].text: ઘણા સાચા આકારો => ઘણા વાસ્તવિક આકારો (real shapes); l2 tutor.ifStuck and l3 hook: સાચી ચોરસ ટાઇલ્સ / સાચા ઓરડા => અસલી (real, as the contents' teaching tip writes it). Kind: meaning.
- l2 pages[0].text: કિનારીની અંદરની દરેક વસ્તુ ("every object") => કિનારીની અંદરના આખા ભાગ. Kind: meaning.
- l4 pages[4].text: ઘણા આકારો એટલે ઉપર ત્રિકોણવાળો લંબચોરસ => ઘણા આકારો ઉપર ત્રિકોણવાળા લંબચોરસ હોય છે. Kind: grammar.
- l4 activity.safety: આંગળીઓ પાનાંથી દૂર ("pages" in a paper lesson) => કાતરનાં પાનાંથી; કાતર તરત જ મૂકી દો => કામ પૂરું થાય કે તરત જ કાતર પાછી મૂકી દો ("put the scissors away straight after"). Kind: meaning (safety).

Doubts settled:
- Rug and carpet are kept as two words: rug શેતરંજી (l1 activity, l3 pages[1], together[1], the contents' teaching tip) and carpet જાજમ (l2 hook, l3 hook, l3 activity).
- લંબ ઊંચાઈ in l4 practice[3] is kept. The English key word carries the same "perpendicular" clue (D-206).
- The coined words દીવાલના તળિયાની પટ્ટી (skirting board) and નાની ઓરડી (શેડ) are kept.
- I checked every L shape: its sides fit across and up (lesson 1 page 3, examples[1], together[1], practice[6]; test[2]). The perimeters are 36, 22, 44, 28, 30 and 24. The areas are 50 both ways and 78 both ways, and 99, 54, 34, 28 and 58. The tiles come to 240 (the 216 distractor is 18 x 12). The triangles, the parallelograms and the sail ({cur} 60) are right. The volumes are 24, 60, 30, 27, 125, 120, 72 and 1000, and the litres are 1, 12, 10 and 20. The stretch answers are 74, 32 and 10 cm.

## ENGLISH SLIPS

None found in either chapter.

## CONTENTS CHANGES

None. No word I changed is used in either chapter's contents. The plan lines and key words are untouched.

## For a native reviewer

- કિંમત for the worth of a gap on a scale (ma-68-c11 l5). Geography 9-11 writes દરેક ગાળો કેટલાનો છે for the same idea. The lead settled on the maths value word.
- લીના for Ling (D-172).
- The symbols સેમી³ / સેમી² / સેમી as options in ma-911-c11 l5 page 1 check (D-206).
- રૅમ્પ; શેતરંજી (rug) against જાજમ (carpet); અસલી / વાસ્તવિક for "real".
- કાતરનાં પાનાં for scissor blades.

Housekeeping: my first side-by-side dumps were written by mistake into `rcgu/` (another helper's scratch folder). They are 68-l2 to 68-test and 911-l1 to 911-test. Only plain dumps were overwritten, and that helper's fix files and its 68-l1.txt are untouched. My working files are in `rcgu-ma/`.
