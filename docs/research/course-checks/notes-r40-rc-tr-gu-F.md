# Gujarati recheck, round 40 batch F (ge-1214-c15, ge-1517-c15)

| chapter | texts compared | texts changed | wrong answers | fixes | check-draft |
|---|---|---|---|---|---|
| ge-1214-c15 | 942 | 15 | 0 | 16 | ok |
| ge-1517-c15 | 935 | 46 | 0 | 18 | ok |
| total | 1877 | 61 | 0 | 34 | |

Every English answer index is 0. In both chapters the Gujarati option at index 0 is the only right option. No other option reads as right, and no grammar gives the answer away (D-200). Every question was worked again. The numbers, dates, sums and geography match the English. The safety lines are whole:
- 1214: the river/wadi line (l3), the website-with-a-grown-up line (l4), and the full Sun line plus the lamp and doorstep lines (l5). The Sun line matches ge-1214-c14.
- 1517: the river lines (l3, l4), the survey line (l5 together[1]) and the online lines (l5 pages[4], activity, tutor).

Fix lines are counted one each. One line can cover several texts. The originals are kept in tr/gu/<id>.orig/.

Reviewer items: 12. Wrong answers: 0.

## Fixes (chapter, where, what was wrong, what changed, kind)
### ge-1214-c15
- l1 practice[7].question: the question about the coastline (about 11,100 km in 2024-25, about 7,500 km before) read stiffly. It now reads "ભારતની તટરેખા આશરે 11,100 કિમી કેમ અપાઈ (2024-25માં), જ્યારે પહેલાં તે આશરે 7,500 કિમી અપાતી?". style
- l2 pages[0].check.question: this asked with the English word plateau. It now asks natively, "ઉચ્ચપ્રદેશ એટલે શું?", as the earlier book does (ge-68-c06). The gloss stays on pages[0].text. caller decision
- l2 pages[0].check.explain: "Plateau એટલે ઉચ્ચપ્રદેશ: તે પર્વતીય..." changed to "ઉચ્ચપ્રદેશ પર્વતીય...", to go with the native question. caller decision
- l2 pages[1].text: "hundreds of millions of years" was "કરોડો વર્ષોમાં" (tens of millions). Changed to "સેંકડો મિલિયન વર્ષોમાં", as ge-911-c13 writes it. number
- l2 pages[1].text: "tens of millions of years ago" was "કરોડો વર્ષ પહેલાં". Changed to "કેટલાય મિલિયન વર્ષ પહેલાં". number
- l2 pages[2].text: "તેથી વધુ દક્ષિણે" read as "therefore further south". Changed to "તેનાથી પણ વધુ દક્ષિણે" (further south still). meaning
- l2 examples[0].problem: "માઉન્ટ એવરેસ્ટ" changed to "એવરેસ્ટ પર્વત", the book form (ge-1214-c04). consistency
- l2 examples[1].steps[4]: real places were "સાચી જગ્યાઓ". Changed to "વાસ્તવિક જગ્યાઓ". house word (real = વાસ્તવિક)
- l2 practice[5].question: "તેનાથી 2,228 મીટર ઊંચો" (2,228 m higher than it) could be read as higher than the lake, which would make 2,228 a right answer. Changed to "દરિયાની સપાટીથી 2,228 મીટર ઊંચો" (above sea level). meaning, answer safety
- l2 practice[5].explain: the same fix. meaning
- l3 examples[2].steps[4]: "સાચી નદીઓ માટે સાચા આંકડા" (real rivers, real figures) changed to "વાસ્તવિક ... વાસ્તવિક". house word
- l4 examples[2].answer: "સાચા મથકના" (a real station's) changed to "વાસ્તવિક મથકના". house word
- l4 practice[6].question: "ઉપરના રણના નગરમાં" changed to "ઉપર આપેલા રણના નગરમાં" (the desert town given above). clarity
- test[3].question: plateau is now asked natively, "ઉચ્ચપ્રદેશ એટલે શું?". caller decision
- test[3].explain: "Plateau એટલે ઉચ્ચપ્રદેશ: ઊંચો..." changed to "ઉચ્ચપ્રદેશ ઊંચો હોય છે, ...". caller decision
- test[5].explain: "તેનાથી 2,228 મીટર ઉપર" changed to "દરિયાની સપાટીથી 2,228 મીટર ઉપર". meaning

### ge-1517-c15
- l1 pages[0].text, pages[0].board[0], pages[0].check.options[2], pages[1].text (x2), pages[1].board[0], pages[1].board[4], practice[1].explain, remember[1], activity.steps[2], tutor.mistakes[0] (10 texts): categories were "વર્ગો", the same word as map and histogram classes in l1-l2 and as the square in l2 (ત્રિજ્યાનો વર્ગ). Changed to "પ્રકારો", as the maths book does (ma-1214-c15: categories = પ્રકારો, classes = વર્ગો). Histogram classes stay "વર્ગો". terms
- l3 pages[0].text, pages[0].board[4], pages[4].text, pages[4].board[2], practice[7].explain (x2), remember[0] (6 texts): the same change for the mode of categories ("પ્રકારો / પ્રકાર"). terms
- l1 examples[2].problem: the years trailed after commas ("આશરે 2.5 અબજ આપે છે, 1950માં, અને..."). Now "આશરે 2.5 અબજ (1950માં) અને આશરે 8.2 અબજ (2024ના મધ્યમાં) આપે છે.". style, numbers in order
- l1 examples[2].steps[3]: "આશરે 2.5 અબજ, 1950માં, થી..." changed to "આશરે 2.5 અબજ (1950માં)થી આશરે 8.2 અબજ (2024માં) સુધી, ...". style
- l1 pages[3].text: "આશરે 29 ટકા આપ્યો, ઑક્ટોબર 2024માં." changed to "આશરે 29 ટકા (ઑક્ટોબર 2024માં) આપ્યો.". style
- l1 practice[2].question: "30 પ્લૉટ, 120માંથી," changed to "30 પ્લૉટ (120માંથી)". style
- l1 tutor.prepare: a real graph was "એક સાચો આલેખ" (a correct graph). Changed to "એક વાસ્તવિક આલેખ". house word
- l2 pages[2].text, pages[2].check.explain (2 texts): "ત્રિજ્યાના વર્ગ" (the square of the radius) sits beside map "વર્ગો" (classes) in the same lesson. Now "ત્રિજ્યાના વર્ગ (ત્રિજ્યા × ત્રિજ્યા) સાથે", so a child cannot read it as a class. વર્ગમૂળ is kept. caller decision, clarity
- l2 pages[4].text, pages[4].board[5], examples[2].answer (3 texts): contrast was "વિરોધ" (opposition). Changed to "ભેદ". meaning
- l2 tutor.mistakes[3]: "છાયાઓ વર્ગો નક્કી કરે છે" said the shades decide the classes. The English says the classes decide the shades. Changed to "વર્ગો છાયાઓ નક્કી કરે છે". meaning
- l2 activity.materials[1]: "એક રંગની ચાર છાયાવાળી પેન્સિલ" (one pencil with four shades) changed to "એક રંગની ચાર છાયાની પેન્સિલો" (pencils in four shades of one colour). meaning
- l3 hook, l3 pages[2].text, l4 hook, l4 examples[2].answer, l5 hook (5 texts): geographer was "ભૂગોળવિદ", which appears nowhere else in the Gujarati books. l1-l2 and every geography book use "ભૂગોળશાસ્ત્રી" (215 times in gu-geography-12-14 and gu-geography-15-17). Changed to "ભૂગોળશાસ્ત્રી / -ઓ / -એ / -ના". consistency
- l3 pages[2].text, pages[2].board[4], pages[2].check.options[0], pages[2].check.explain, pages[4].text, practice[3].explain, activity.safety (7 texts): "real" (a real value, a real enquiry, a real river study) was "સાચું / સાચી / સાચા" (correct). That muddies the choice between a mistake and a real value. Changed to "વાસ્તવિક". house word (D-237)
- l4 pages[0].text, together[1].options[0], practice[5].explain, activity.safety (4 texts): the same change, "સાચું / સાચી / સાચાં" to "વાસ્તવિક". house word
- l5 tutor.steps[7]: "સાચા પ્રકાશિત સ્રોત" (a real published source) changed to "વાસ્તવિક પ્રકાશિત સ્રોત". house word
- l5 practice[0].explain: "provenance એટલે ઉદ્ભવ: સ્રોતનું મૂળ:" had two colons in a row. Changed to "provenance એટલે ઉદ્ભવ, એટલે સ્રોતનું મૂળ:". style
- l5 pages[0].board[4]: "ઉદ્ભવ (provenance):" glossed the word a second time (the gloss is already on pages[0].text). Changed to "ઉદ્ભવ:". The practice question that asks with the English word is kept (caller decision). D-206 single gloss
- test[1].question: "12 ઘરોમાં, સર્વેક્ષણનાં 48 ઘરોમાંથી, સોલર..." changed to "12 ઘરોમાં (સર્વેક્ષણનાં 48 ઘરોમાંથી) સોલર...", as in l1 practice[2]. style

## Checks made
- Anomaly is "અસામાન્ય પરિણામ" in every lesson and in the test, as in the contents key word. Outlier is "અલગ પડતું મૂલ્ય". Correlation is સહસંબંધ, scatter graph વિકીર્ણ આલેખ, line of best fit શ્રેષ્ઠ અનુરૂપ રેખા, independent/dependent variable સ્વતંત્ર / આધારિત ચલ, interpolation/extrapolation આંતરવેશન / બહિર્વેશન. Mode is બહુલક, median મધ્યસ્થ, mean મધ્યક. Sampling is નમૂના પસંદગી. Percentage points are ટકા-બિંદુ. All are used the same way throughout.
- Watershed, perennial river and isohyet keep their questions with the English word (caller decision), with one gloss each. Provenance keeps its question with the English word, and its gloss now appears once.
- check-draft (with the number-order check): ge-1214-c15 ok, ge-1517-c15 ok.

## REVIEWER (terms a native reviewer should check)
1. ge-1214 test[3] (and l2 pages[0].check): plateau is now asked natively. In test q4 only option 0 says "high", so ઉચ્ચ in ઉચ્ચપ્રદેશ hints the answer. The ge-68 warmUp has the same hint. Not changed.
2. ge-1517 l3: બહુલક ("most frequent") as the name of the mode slightly hints at its meaning in the practice options. It is the standard term. Kept.
3. ge-1517 l5 practice[3]: વ્યવસ્થિત નમૂના પસંદગી for systematic sampling (also યાદૃચ્છિક and સ્તરીકૃત). Please confirm the textbook forms.
4. ge-1517 l1, l3: categories are now પ્રકારો and classes are વર્ગો, as in the maths book. l1 pages[0].text also uses પ્રકાર for a type of data. Please check that the two senses do not clash.
5. ge-1517 l2: "ત્રિજ્યાના વર્ગ (ત્રિજ્યા × ત્રિજ્યા)". Is the bracket natural, or would "ત્રિજ્યાનો વર્ગ (ત્રિજ્યા ગુણ્યા ત્રિજ્યા)" read better?
6. ge-1517 l2: ભેદ for contrast (the contrast between states). An alternative is "ફરક".
7. ge-1517 l1 pages[3].text: "ઝટપટ ફોટો" for snapshot (the pyramid is a snapshot of one year).
8. ge-1517 l3, l5: month names and their short forms on the boards.
9. ge-1214: the pun "ટિકિટ (પાસ)". Please check that it lands for a child.
10. Sentences reordered for the number-order check still read a little stiffly. Examples: ge-1517 l5 pages[0].check, "'9 લોકો, દર 10માંથી, ...'"; l4 "2.0 મી, 1 કિમી પર, ..."; l5 pages[2].text, the remittance figures. They were left as they are, because a more natural order would fail check-draft.
11. ge-1517 l2: ક્વૉન્ટાઇલ (quantiles) is a loanword. Is there a school term?
12. ge-1214 l2: "સેંકડો મિલિયન / કેટલાય મિલિયન વર્ષ" follows ge-911-c13. Some books write "કરોડો વર્ષ" for "tens of millions". Please confirm the house form.

## CONTENTS CHANGES
None. The contents (gu-geography-12-14.json ge-1214-c15, gu-geography-15-17.json ge-1517-c15) were checked. The key words (ઉચ્ચપ્રદેશ, અસામાન્ય પરિણામ, વર્ગો, and the rest) and the plan lines match the lessons. No contents word uses the forms that were changed (સાચું, વિરોધ, ભૂગોળવિદ, categories as વર્ગ).

## ENGLISH SLIPS
None found. The ge-1517 l2 activity.materials[1] wording reported by the Hindi recheck is already fixed in the English ("pencils in four shades of one colour"). The Gujarati now follows it.
