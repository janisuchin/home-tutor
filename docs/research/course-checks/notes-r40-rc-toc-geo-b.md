# rc-toc-geo-b: recheck of the ge-1214-c16 and ge-1517-c16 contents (Hindi and Gujarati)

Compared every text with WORK/toc/en/<id>.json (ge-1214-c16: title, bigIdea, 6 learn, 5 plan, 12 key words with meanings,
hardPart, teachTip; ge-1517-c16: title, bigIdea, 5 learn, 5 plan, 14 key words with meanings, hardPart, teachTip) and the
key-word meanings against the English lessons in WORK/en/<id>.json. Every key word checked against the key words already in
the app (content/course + content/i18n/course words lists) and find-term: one word per English key word, no conflicts.
Backups: toc/<lang>/<id>.orig.json. chk-toc after fixes: hi ge-1214-c16 ok, gu ge-1214-c16 ok, hi ge-1517-c16 ok, gu ge-1517-c16 ok.

## Fixes
- ge-1214-c16, hi, words[enquiry].meaning: "उन्हें पढ़कर" (by reading them) for "studying" evidence; now "उनका अध्ययन करके".
- ge-1214-c16, hi, words[sample].meaning: "पूरे की जगह चुना गया" (chosen in place of the whole) missed "to stand for the whole", which the l2 lesson uses ("stand for the whole place"); now "पूरे का प्रतिनिधित्व करने के लिए चुना गया".
- ge-1214-c16, gu, words[sample].meaning: "આખાને બદલે પસંદ કરેલો" (instead of the whole), same reason; now "આખાનું પ્રતિનિધિત્વ કરવા પસંદ કરેલો".
- ge-1214-c16, gu, teachTip: "મોટા સાથે" is not the book's grown-up in a teaching tip; now "મોટી વ્યક્તિ સાથે" (as ge-911-c16, sc-911-c16 tips).
- ge-1517-c16, hi, bigIdea and learn[2]: "process" the data was "व्यवस्थित करना", the same word as the key word व्यवस्थित नमूना लेना (systematic sampling) in the line before; now "संसाधित करना" (process), so systematic keeps one meaning in the chapter.
- ge-1517-c16, gu, teachTip: "હંમેશાં મોટા સાથે" -> "હંમેશાં મોટી વ્યક્તિ સાથે" (same reason as the 1214 tip).

## Statistics and sampling terms (checked, kept)
- sample नमूना / નમૂનો, stratified स्तरित / સ્તરીકૃત, systematic sample व्यवस्थित नमूना / વ્યવસ્થિત નમૂનો, random यादृच्छिक / યાદૃચ્છિક, sampling नमूना लेना / નમૂના પસંદગી, sample size नमूने का आकार / નમૂનાનું માપ: as ma-1517-c14 (key words and lesson titles). Hindi systematic ERROR is क्रमबद्ध त्रुटि in sc-1517-c01; the sampling term follows ma-1517-c14 (व्यवस्थित), correctly.
- correlation सहसंबंध / સહસંબંધ (ge-1517-c15, ma-1517-c14), primary/secondary data, reliability विश्वसनीयता / વિશ્વસનીયતા (ge-1517-c15), accuracy यथार्थता / ચોકસાઈ (sc-1214-c01, sc-1517-c01), discharge जल-प्रवाह / જળસ્રાવ, channel धारा / પટ, cross-sectional area, Bradshaw model ब्रैडशॉ मॉडल / બ્રૅડશૉ મૉડેલ (ge-1517-c06), percentage cover प्रतिशत आवरण / આવરણની ટકાવારી, quadrat (sc-1517-c07), clinometer (ma-1517-c10), transect (ge-1517-c01), enquiry, hypothesis, conclusion, evaluation, census: all match.
- Rank: Hindi कोटि and Gujarati ક્રમાંક are the NCERT / GSEB rank-correlation words. The books otherwise say rank / ranking with क्रम / ક્રમ (ge-1517-c04, c09, c10, c13, c14; ma-1517-c14 "never ranks"), and Gujarati ge-1517-c04 already has ક્રમાંકન-કોષ્ટક (ranking table), so ક્રમાંક fits; the Hindi meaning glosses "कोटि (क्रम)", which ties the new word to the book's क्रम. Kept. ge-1214-c16 bigIdea "never to rank them" uses क्रम / ક્રમ as the books do for not ranking places. Kept.

## Doubts
- Hindi कोटि is a school-statistics word, not everyday; lesson translators should write कोटि for "rank" in the Spearman lesson (rank 1, tied ranks) and may gloss it (क्रम) at the first use, so it never mixes with रैंक.
- Gujarati reliable stays ભરોસાપાત્ર in bigIdea and hardPart: geography-15-17 (with ge-1517-c15's key word વિશ્વસનીયતા) writes reliable that way; Hindi विश्वसनीय is kept (it ties to the key word; the book also has भरोसेमंद).
- distance decay दूरी के साथ गिरावट / અંતર સાથે ઘટાડો (with the English) is a coined phrase; Hindi दूरी-क्षय is the textbook alternative, not needed.
- D-206 (for the lesson translators, as the drafter noted): null hypothesis शून्य परिकल्पना / શૂન્ય પરિકલ્પના reads "zero hypothesis" and may point to the "no relationship" option in ge-1517-c16 l1 practice.0; ask that one with the English "null hypothesis", glossed once on l1.

## ENGLISH SLIPS
None found.
