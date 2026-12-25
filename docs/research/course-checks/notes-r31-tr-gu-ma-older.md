# Round 31 recheck notes: gu, batch ma-older (ma-1214-c08, ma-1517-c08)

I was the second reader. I compared every text with the English and worked every question and every sum
from the Gujarati before I looked at the answer index. Every right option sits at the English index. No
second option can be read as right, and no option is given away by grammar. The English sums were all
worked again, including a re-run of the card repayment tables (1000 at 1.5% with 100 a month = 11 months,
91.62; 50 a month = 24 months, 197.84; 1000 at 2% with 25 a month = 82 months, about 1032 (1031.95)), the
crossing in the activity (x = 14 to 15), doubling 7.3, all the powers, the tax bands and the payslips. The
translator's parts as received are kept in WORK/tr/gu/<id>.orig/. check-draft: ok for both.

## Fixes

### ma-1214-c08 (857 texts, 5 changed, 0 wrong answers)
- l1 pages[2].text: "ઉકેલ હંમેશાં પૂર્ણ સંખ્યા નથી હોતા" (singular subject, plural verb) -> "ઉકેલ હંમેશાં પૂર્ણ સંખ્યા જ હોય એવું નથી". grammar
- l1 activity.safety: "સૂકા દાણા" -> "સૂકા કઠોળના દાણા", so the safety line names the same thing as the materials line (dried beans). word choice
- l4 pages[1].text (x2), pages[1].board[0], tutor.steps[3]: sweets "ચૉકલેટ" -> "મીઠાઈઓ". This book already writes counted sweets as મીઠાઈઓ (ma-1214-c04: "72 મીઠાઈઓ", "12 મીઠાઈઓ"). The younger books use મીઠી ગોળીઓ. house word (book)

### ma-1517-c08 (884 texts, 26 changed, 0 wrong answers)
- l2 activity.steps[0], steps[1]: heads "કાંટો" -> "છાપ" ("છાપ બતાવતો દરેક સિક્કો", "ફરી છાપવાળા કાઢી લો"). The settled pair is heads છાપ / tails કાંટો (TRANSLATION_REVIEW.md, Gujarati list; ma-911-c16 contents "ત્રણ વાર છાપ ... હવે કાંટો"). As received, the activity took out the TAILS coins. That still halves the coins, but it is the wrong word. meaning / house word
- l2 activity.materials[0], activity.safety, tutor.prepare: counters "ગણવાના કૂકા" / "કૂકા" -> "કાઉન્ટર". Settled: ગોટી in the young book and કાઉન્ટર in the others (TRANSLATION_REVIEW.md); the 12-14 chapter 8 also uses કાઉન્ટર. The safety line still has every part: "સિક્કા કે કાઉન્ટર નાનાં બાળકોથી દૂર રાખો, કારણ કે તેઓ તે ગળી જઈ શકે." house word
- l2 examples[2].problem, practice[6].question: "ખરીદેલું/ખરીદેલો એક કાલ્પનિક ટ્રૅક્ટરની/કૅમેરાની" (direct case before a genitive) -> "ખરીદેલા એક કાલ્પનિક ..."; also ", 3/2 વર્ષ પછી" -> ", ખરીદ્યાનાં 3/2 વર્ષ પછી". grammar + style
- l2 pages[2].text, pages[2].check.question, practice[5].question, test[3].question: "2 વર્ષના વર્ષે N% ઘસારા પછી" (the translator's own doubt; reads "after the year of 2 years") -> "2 વર્ષ સુધી વર્ષે N% ઘસારો લાગ્યા પછી". The number order stays the same. style
- l2 pages[2].text: "એક સામાન્ય ભૂલ છે 30% ઉમેરવા, {cur}12 750 માં, જેનાથી {cur}16 575 મળે" -> "એક સામાન્ય ભૂલ છે 30% પાછા ઉમેરવા: {cur}12 750 માં તે ઉમેરતાં {cur}16 575 મળે" (the English "add back" is kept). style
- l2 pages[2].text: phone "{cur}512 છે, 2 વર્ષ પછી" -> "{cur}512 છે, ખરીદ્યાનાં 2 વર્ષ પછી". style
- l2 pages[3].text: "{cur}10 440.13, 4 વર્ષ પછી, અને {cur}8874.11, 5 પછી" -> "{cur}10 440.13 એ 4 વર્ષ પછીની કિંમત છે, અને {cur}8874.11 એ 5 વર્ષ પછીની". style
- l2 pages[3].text: steep "સીધો ઢાળ" -> "ઊભો ઢાળ". On a page that also teaches straight-line depreciation, સીધો reads as straight. The contents define ઘાતાંકીય with "વધુ ને વધુ ઊભો". word choice
- l3 pages[1].text (3 places): "સીધા ઢાળે" / "સીધા ઢાળવાળી" -> "ઊભા ઢાળે" / "રેખાનો ઢાળ ગમે તેટલો ઊભો હોય" (same reason: the page compares curves with straight lines). word choice
- l2 tutor.mistakes[0]: "0.15 વાપરવું, 0.85 ને બદલે, 15% ઘટાડા માટે" -> "ગુણક તરીકે 0.15 વાપરવું, જ્યાં 0.85 જોઈએ (15% ઘટાડા માટે)". style
- l1 pages[3].text: "{cur}5000 જોઈતા હોય 3 વર્ષમાં" -> "{cur}5000 ની રકમ 3 વર્ષ પછી જોઈતી હોય"; "થાય, 2 વર્ષમાં, તો" -> "થાય, અને એમાં 2 વર્ષ લાગે, તો". style
- l1 pages[3].check.question, practice[7].question: "{cur}X થાય છે, 2 વર્ષમાં." -> "{cur}X થાય છે, અને એમાં 2 વર્ષ લાગે છે." style
- l1 practice[4].question: "{cur}1000 3 વર્ષ માટે" (two numbers side by side read as one) -> "{cur}1000, 3 વર્ષ માટે". style
- l1 tutor.steps[4]: "(તફાવત પહેલી વાર {cur}100 ને વટાવે છે વર્ષ 8 માં: {cur}1593.85, સામે {cur}1480.)" -> "(તફાવત {cur}100 ને પહેલી વાર વટાવે છે તે વર્ષ 8 છે: {cur}1593.85 સામે {cur}1480.)". style
- l3 pages[0].text, pages[1].text, pages[3].text, practice[4].question: the trailing list "..., x = 1, 2, 3 અને 4 આગળ" now has "અનુક્રમે", so the two lists pair up when read aloud and the digits stay in order. style
- l3 tutor.steps[5]: "આશરે x = 14 આગળ આગળ નીકળી જાય" (doubled આગળ) -> "આશરે x = 14 પાસે રેખાથી આગળ નીકળી જાય". style
- l5 pages[0].text: "'ટોપલી', જેમ કે ખોરાક, ..., વીજળી, ના ભાવ" -> "'ટોપલી' (જેમ કે ખોરાક, ભાડું, વાહનવ્યવહાર અને વીજળી) ના ભાવ". style
- l5 examples[0].steps[2]: drawer "ખાનામાં" -> "કબાટના ખાનામાં". word choice
- l5 practice[1].question: commas -> semicolons between the three charges, so "30 દિવસ માટે" and "250 યુનિટ" do not run together. style

## Translator's doubts settled
- Sweets: મીઠાઈઓ, as this book already has it (not ચૉકલેટ, not પીપરમિન્ટ).
- Heads: છાપ (કાંટો is tails), as settled.
- Bookish number-order lines: smoothed where a natural order kept the digits (see the list above). Kept as
  they are: "N ચુકવણી, દરેક {cur}X ની" (natural Gujarati), "{cur}243.33 ની, 5 વર્ષમાં", "{cur}2.02 થઈ જાય,
  10 વર્ષમાં", "દર 5 મિનિટે", examples[0] of l5 "{cur}400 ની, 6 વર્ષ પછીની, ..." (readable; moving the
  years forward would break the digit order).
- Money and tax terms are as in earlier chapters and the contents: મુદ્દલ, ચક્રવૃદ્ધિ/સાદું વ્યાજ, ગુણક,
  ઘસારો, મોંઘવારી (ફુગાવો), કર, પગાર-સ્લિપ. These are kept: સ્લૅબ (the usual Indian word for a tax band),
  આવકવેરો, વેચાણવેરો, કરપાત્ર આવક, કુલ/ચોખ્ખો પગાર, કપાત (GSEB commerce usage), ધિરાણ આપનાર, મુદત,
  હપ્તો, ડાઉન પેમેન્ટ, બાકી રકમ (બૅલેન્સ).
- "y-કિંમતો" for y-values: kept.

## For a native reviewer
- વ્યક્તિગત કરમુક્ત મર્યાદા (personal allowance). Indian usage is often મૂળભૂત મુક્તિ મર્યાદા.
- ઉધારની કિંમત (cost of credit); ઘટતી બાકી રકમની પદ્ધતિ (reducing balance); સીધી રેખાનો ઘસારો
  (straight-line depreciation); બમણા થવાનો સમય (doubling time); અનંતસ્પર્શી (asymptote).
- 'ટોપલી' for the basket of goods; ભાવઘટાડો (ડિફ્લેશન); દોઢ ગણો દર (time-and-a-half).
- ma-1214-c08: વજનિયું (weight on a scale), સીમાની સંખ્યા (boundary number), 'બાજુ બદલો, ચિહ્ન બદલો'.

## CONTENTS CHANGES
none (no lesson title, key word, big idea or learn line was changed).

## ENGLISH SLIPS
none found. Every sum, answer index and wrong-option reason was re-worked in both chapters.
