# Recheck hi-toc-mathematics (Hindi contents of the five maths class books)

I compared 1,882 texts line by line: the toc and toc3 contents of the 3-5, 6-8, 9-11, 12-14 and 15-17 books against the English as it is now. The English matches the REPO book, so no English corrections were missed.

What passed with no change:
- Shape and chapter ids.
- Every key word is the house word.
- The book intro is identical in the toc and toc3 file of each book, and its quoted titles match the chapter titles.
- The numbers: check-draft ok, and every maths fact still works. "3 × 2" still means 3 groups of 2, 47 is still 4 tens and 7 ones, the bounds 6.5 and 7.5 are right, (x + 3)^2 - 7 is still right, and so are the others.
- तुम to the child and आप to the adult.
- The safety lines (an adult watching, small parts).

## Fixes (one line each)

- ma-68-c04, word "more than": the meaning read "किसी मात्रा जितना बड़ा" ("as big as some amount"), but the English says "bigger by some amount". Changed it to "कुछ अंतर से बड़ा". (meaning)
- ma-68-c04, word "fewer than": same problem, "किसी मात्रा जितना छोटा". Changed it to "कुछ अंतर से छोटा". (meaning)
- ma-68-c04, teachTip: "towers of bricks" had become "ईंटों" (real bricks), but these are toy bricks. Changed it to "खिलौना ब्लॉकों" (the 3-5 book says ब्लॉक for blocks). (word choice)
- ma-68-c04, title: "Word problems" was "कहानी वाले सवाल" here, but "शब्द-सवाल" in the 9-11, 12-14 and 15-17 books. Changed it to "पट्टी मॉडल से शब्द-सवाल". "story problem" in the pages stays "कहानी वाला सवाल". (word choice)
- ma-911-c02, hardPart: the English writes "5 ×" but the Hindi had "5 x". Changed it to "5 ×". (style)
- ma-911-c03, learn4: "highest common factor / lowest common multiple" was described as "सबसे बड़ा सार्व गुणनखंड / सबसे छोटा सार्व गुणज". The house word (ma-1214-c02) and the app's lessons use the NCERT terms. Changed it to "महत्तम समापवर्तक (सबसे बड़ा सार्व गुणनखंड) और लघुत्तम समापवर्त्य (सबसे छोटा सार्व गुणज)". (word choice)
- ma-911-c15, learn3: "one-step and two-step equations" was "एक कदम और दो कदम वाले". The house word for "two-step problem" is "दो चरणों वाला सवाल", and कदम is also the app's word for ladder steps. Changed it to "एक चरण और दो चरणों वाले". (word choice)
- ma-911-c16, bigIdea: "पूरे समूह की जगह खड़ी होती है" is a word-for-word copy of "stands for". Changed it to "पूरे समूह का प्रतिनिधित्व करती है". (style)
- ma-1214-c02, hardPart: "mix up when to add and when to multiply the indices" had become "भूल जाते हैं" ("forget"). Changed it to "...इसमें गड़बड़ करते हैं". (meaning)
- ma-1214-c04, word "proportion": "so their ratio stays the same" had become "ताकि ... बना रहे" ("in order that"). Changed it to "इसलिए उनका अनुपात वही बना रहता है". (meaning)
- ma-1517-c09, bigIdea: "vectors describe movement" was "सदिश किसी चाल को ...", but चाल is the house word for speed, so the line read as "vectors describe a speed". Changed it to "सदिश एक जगह से दूसरी जगह जाने को एक परिमाण और एक दिशा से बताते हैं". (meaning)
- ma-1517-c04, word "simultaneous": the grammar was broken ("जो ... दोनों सच होने चाहिए"). Changed it to "जिन दोनों का अक्षरों के एक ही मानों के लिए सच होना ज़रूरी है". (style)
- ma-1517-c04, word "integer": "whole number" was "पूरी संख्या", but it is "पूर्ण संख्या" in every other book (ma-1214-c01 and others). Changed it to "पूर्ण संख्या". (word choice)
- ma-1517-c05, word "asymptote": the grammar was broken ("जिसके ग्राफ़ पास और पास आता जाता है"). Changed it to "जिसके पास ग्राफ़ और पास, और पास आता जाता है". (style)

## Left as they are (for the native reviewer)

- Patterns that "repeat" are written with an intransitive दोहराता है (for example ma-35-c01, ma-68-c06 and ma-1214-c03). I kept it because the app's existing lessons use the same form throughout. "दोहराया जाता है" would be more formal.
- Plan lines of written chapters (c01-c06) were not changed: they are the lesson titles. None of them is wrong. ma-911-c02 "दस बार में से एक बार कम" and ma-68-c10 "मात्राओं की भिन्न" read a little stiffly.
- "शब्द-सवाल" for "word problem" is a calque. "इबारती सवाल" is the traditional term. It is now the same in all four books that use it.
