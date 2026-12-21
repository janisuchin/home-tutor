# rc-tr-gu-ma-older: second reader, gu ma-1214-c07 + ma-1517-c07 (round 30)

Backups: WORK/tr/gu/ma-1214-c07.orig/, WORK/tr/gu/ma-1517-c07.orig/. Both chapters assembled, check-draft ok.
Every question was worked again from the Gujarati before the English answer index was looked at: 85 + 85, all keyed
answers right, none with two right options.

## Fixes

ma-1214-c07
- l1 practice[2] options: only option 0 had a word ("4 વત્તા ab"), so it stood out -> all four "… લખાય" ("4 + ab લખાય", "4ab લખાય", "4a + 4b લખાય", "a + b + 4 લખાય"), as in ma-911-c01 Roman numerals and the question "… કેવી રીતે લખાય?" (style, no hint)
- l2 practice[3] options: only "3xy ઓછા xy" was in words -> all four in words ("3x વત્તા 3x", "3x વત્તા 3y", "3xy ઓછા xy", "3x^2 વત્તા x^2") (style, no hint)
- l5 warmUp options: "ગુણાકાર lw" said what lw is (a product) and stood out -> "A એકલો છે", "l એકલો છે", "w એકલો છે", "lw એકલો છે" (style, no hint)
- l5 together[0] options: only "t = D ગુણ્યા S" had a word -> all four "t બરાબર …" with the symbols kept (style, no hint)
- l5 practice[3] options: "u = v ઓછા at" etc. (mixed = sign and word operators) -> "u બરાબર v - at" etc., the same form as together[0], practice[4] and the Sn options in ma-1517-c07 (style)
- l5 practice[4] options: only "r = 2π ગુણ્યા C" had a word -> all four "r બરાબર …" (style, no hint)

ma-1517-c07
- l2 pages[1].text first sentence: said a written-out sum is "also called શ્રેણી", which did not say what a series is -> "શ્રેણી (series) એટલે શ્રેણી (sequence) નાં પદોનો સરવાળો." (meaning)
- l2 remember[3]: lost the sequence/series contrast -> "શ્રેણી (sequence) એટલે સંખ્યાઓની યાદી; શ્રેણી (series) એટલે તેનાં પદોનો સરવાળો. Tn એક પદ છે, Sn કુલ સરવાળો છે." (meaning)
- l3 examples[0].steps[3]: "દશાંશના 2 અંક સુધી" -> "2 દશાંશ સ્થાન સુધી", as the example's answer line and the book (house word)
- l3 tutor.steps[0]: "આપણે અત્યાર સુધી" (so far) -> "પાછલા પાઠમાં આપણે" (last lesson) (meaning)
- l4 tutor.mistakes[2]: "ઓછાનું ચિહ્ન" -> "ઋણ ચિહ્ન" (book: ઋણ ચિહ્ન 26 uses, ઓછાનું ચિહ્ન 3) (house word)

## Decisions on the five points

1. Pure algebra with a Gujarati word. Rule used: options of one question all get the same word, or none does (ma-911-c01
   precedent: every Roman-numeral option ends in "લખાય"); a formula option reads "=" as "બરાબર" (12-14 and 15-17
   chapters 1-6 have no option precedent; for board lines they use a label prefix or a bracketed gloss, which this
   chapter already follows: "સૂત્ર: v = u + at", "Tn (પદ)", "એટલે Tn = …", "બાકી: Tn - n^2", "લક્ષ્ય: Sn"). Kept:
   the four ma-1517-c07 Sn options already "Sn બરાબર …" in all four; "a × b ને ab લખાય", "ab એટલે 5 × 3 = 15".
2. Order trap. Gujarati puts the base first ("20 કરતાં x ઓછા" = 20 - x, "7 કરતાં x ઓછા" = 7 - x), so the word order
   matches the symbol order and the trap is weaker than in English, but every question still tests the meaning
   (x - 20, 4 - 3n and the like are still wrong options), one right option, at the English index. Number tests
   ("7 ને 10 માંથી બાદ કરતાં 3 રહે", "5 ને 20 માંથી બાદ કરતાં 15 રહે") kept: they read naturally and keep the English
   number order (7 10 3 / 5 20 15) that the check needs; "10 કરતાં 7 ઓછા" would break it. No English slip.
3. Series vs sequence: key word શ્રેણી kept for both (as the contents); the two lines that set them against each
   other now carry "(sequence)" / "(series)", as the book glosses નિત્યસમ (identity) and વિષય (subject).
4. Fahrenheit: app-wide grep = ફેરનહીટ 2 (ge-911-c06, ma-1214-c01) + ma-1214-c07 here (19 in the chapter), ફેરનહાઇટ 1
   (ma-1517-c05 lessons[0].hook). This chapter keeps ફેરનહીટ. For the lead (merged chapter, not this batch):
   `gu ma-1517-c05 lessons[0].hook : ફેરનહાઇટ => ફેરનહીટ`.
5. Names and terms: Chen ચેન (as the book, e.g. "અમા અને ચેન"), Sanjay સંજય kept; સ્થાનથી પદનો નિયમ pairs with
   પદથી પદનો નિયમ (D-203) and સ્થાન in the ma-1214-c09 contents, kept; સાંત AP kept; માળણ in test[7] kept because the
   English says "She has 300 trees" (a woman); ordinals keep the digit with the Gujarati ending (21મું, 6ઠ્ઠું, 2જું, 4થા).

## CONTENTS CHANGES

None for these two chapters.

## ENGLISH SLIPS

None (all worked figures recheck: job offers, Chen's salary totals, population, plan B, Gauss sums, quadratic nth terms).

## Terms for a native reviewer

- શ્રેણી for both sequence and series (GSEB: શ્રેઢી for series) and the "(sequence)" / "(series)" glosses
- સાંત AP (finite AP)
- સ્થાનથી પદનો નિયમ (position-to-term rule) beside પદથી પદનો નિયમ
- માળણ (woman gardener) in ma-1517-c07 test[7]; ma-911-c03 used માળી with "She"
- option forms "… લખાય" and "x બરાબર …" for pure-algebra options
- મૉડલ (book: મૉડલ 79, મૉડેલ 2)
- ચાર્જ (charge, ma-1214-c07 test[8])
