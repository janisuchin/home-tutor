# Recheck notes: lessons-hi-ma-older-c02 (Hindi)

Rechecked ma-1214-c02 (717 texts) and ma-1517-c02 (709 texts) line by line against the English lessons as they are now (including the lead's three English fixes in ma-1214-c02) and the English books' answers. Both files print `ok` in check-draft after the fixes. No question's right option became wrong or ambiguous; no option names another by its place.

All 8 lesson titles equal the translated plan lines. The key words of both chapters (अभाज्य संख्या, अभाज्य गुणनखंड, घातांक, घात, वर्गमूल, घनमूल, महत्तम समापवर्तक, लघुत्तम समापवर्त्य, मानक रूप; विस्तार करना, गुणनखंड करना, गुणांक, द्विघात, बहुपद, सर्वसमिका, दो वर्गों का अंतर, पूर्ण वर्ग, बीजीय भिन्न) are the words the pages use, with one slip fixed below. No plan line needs changing.

## The English that changed after the draft (ma-1214-c02)

- lesson 3 page 3 text (BIDMAS): changed, see the fixes.
- lesson 3 page 6 text ((3^2)^4 is four copies of 3^2 multiplied together): already said so (3^2 को चार बार लेकर आपस में गुणा करना); no change.
- lesson 4 page 5 text (add the indices / subtract the indices): already said घातांक जोड़ो / घातांक घटाओ; no change.

## Fixes

- ma-1214-c02, lesson 3 page 3 text: meaning (English corrected): said "in BIDMAS (or BODMAS) the I stands for indices"; now BIDMAS में I का मतलब है indices, यानी घातांक (BODMAS में यह O है, जिसका मतलब है orders).
- ma-1214-c02, lesson 2 page 1 check explanation: word choice: "highest common factor" was महत्तम सार्व गुणनखंड; the key word (and the rest of the chapter) says महत्तम समापवर्तक.
- ma-1214-c02, lesson 2 practice 8 question and explanation: word choice: the name Jin was changed to मिन; now जिन, introduced once as जिन नाम के एक लड़के ने (the English options call Jin "he"), and the explanation reads जिन ने असल में HCF निकाल लिया.
- ma-1214-c02, lesson 2 example 2 answer: style: 56 सेकंड पर, शाम 7:00 बजे के बाद -> 56 सेकंड बाद, शाम 7:00 बजे से गिनकर (19:00:56), the same wording as step 4 (number order kept).
- ma-1214-c02, test 11 explanation: style: घातांक को 1 ऊपर जाना चाहिए -> घातांक 1 बढ़ना चाहिए.
- ma-1517-c02, lesson 3 tutor if stuck: style: "3 × 3 का एक वर्ग, 7 × 7 के वर्ग के कोने से काट दें" -> "3 × 3 का एक वर्ग काट दें, 7 × 7 के एक वर्ग के कोने से" (number order kept, reads as spoken Hindi).

## Translator's flags, settled

- Jin: जिन kept as the name, made clear the first time with जिन नाम के एक लड़के ने (see above). मिन would be a different name; no clearer spelling of Jin exists (जीन is gene/jeans, जिन्न is a genie).
- Doha = दोहा शहर: kept (दोहा alone reads as a couplet).
- base = आधार: kept. Base is not a key word of either chapter; the contents (meaning of घातांक) and ma-1517-c01 say आधार. क्षार in the key-word list is the chemistry meaning.
- Board lines with a short Hindi label (विस्तार:, गुणा: ... भाग:, इसलिए HCF = 12, इसलिए LCM = ..., HCF (बीच का हिस्सा), LCM (पूरा आरेख), नियम सिर्फ़ एक ही आधार पर:): natural; each says only what the page text says, and the column spacing is kept. No change.
- Sentences reordered for the number order: the 7 × 7 line fixed (above); the others (for example 2 को चार बार लेना 2 × 4 है, the 56 seconds step, the Venn and LCM checks) read naturally. No other change.
- every = सारे / प्रत्येक in the algebraic fractions lesson: right; every हर left in that lesson means denominator.
- 15 करोड़: kept, the English says 15 crore.

## Leaf edit

Checked every changed line of the leaf diff (27 changed texts: ma-35-c01 2, sc-35-c01 21, sc-68-c01 4) against the English. Agreement right (हरी पत्ती ... जाएगी, पत्ती बड़ी दिखती है, पत्ती कितनी लंबी है, वह 8 पर ख़त्म होती है ...), meaning the same, and the answers of the changed questions unchanged (ma-35-c01 lesson 1 practice 2: हरी चीज़ों के साथ; sc-35-c01 lesson 2 page 2 check: नहीं, वह सिर्फ़ बड़ी दिखती है; sc-35-c01 lesson 2 practice 3: सूरज; sc-68-c01 lesson 1 warm-up: देखना). Every English leaf in the three chapters is पत्ती now; no पत्ता is left. The tutor step छूने में कैसा लगता है? is impersonal and fine.

One small leftover (agreement, optional): sc-35-c01 lesson 2 page 4 text (lessons[1].pages[3].text) ends with the label the grown-up writes next to the leaf drawing, still masculine 'चिकना', while page 3 now says 'यह चिकनी है'. Suggested text:

वैज्ञानिक जो देखते हैं, उसका चित्र बनाते हैं, ताकि उन्हें याद रहे और वे दूसरों को दिखा सकें। अपनी पत्ती का चित्र बड़ा बनाओ, ताकि पूरा काग़ज़ भर जाए। उसमें वे लकीरें, वह किनारा और वह रंग डालो जिन पर तुम्हारा ध्यान गया। चित्र का सुंदर होना ज़रूरी नहीं है। उसका सच्चा होना ज़रूरी है। तुम्हारे साथ वाला बड़ा उसके पास कोई शब्द लिख सकता है, जैसे 'चिकनी'।

## For the native reviewer

- जिन as a name: Jin also appears in ma-35-c04 and ma-68-c04 (not yet translated), where a sentence like "Mo has fewer cars than Jin" would give जिन से, which reads as "from whom"; use the same name marker there, or the reviewer may prefer another clear spelling for all three.
- BODMAS: the English now says its O is "orders"; ma-1214-c01 says 'of' या 'order'. Both are kept as the English says.
- Fingerprint = उँगलियों की छाप (ma-1214-c02 lesson 1); उँगलियों के निशान would also do.

- Lead: the optional leaf leftover is kept as it is. The word written next to the drawing in sc-35-c01 stays the dictionary form चिकना, which matches the board line (एक शब्द जोड़ो: चिकना).
