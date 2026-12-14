# Recheck hi-toc-geography (Hindi contents of the five geography class books)

I compared 1,664 texts line by line against the English as it is now. They are the toc and toc3 contents of the 3-5, 6-8, 9-11, 12-14 and 15-17 books: 69 chapters and the 5 book intros. Each intro is in both files of its book, so 1,659 texts are different. The only difference between this English and the REPO English book is that planned chapters have empty key word meanings, so no English correction was missed. The corrected teaching tip of ge-68-c01 ("no climbing on chairs") was already in the Hindi; I only made it apply to everyone (see the fixes).

What passed with no change:
- Shape and chapter ids match the English. check-draft is ok for all 10 files, before and after the fixes.
- Every number, scale and angle matches:
  - Scales and distances: 1:50 000, 1:25,000, 1000 metres, 10 to 15 minutes, 10 m x 10 m pixels, a 10-litre bucket.
  - Latitude and longitude: 0°, 0° to 90°, 0° to 180°, 23.5° (both tropics), 180°, the 30° highs, and 0, 30 and 60 degrees.
  - Bearings: 000° to 360°, the 16-point compass, four- and six-figure grid references.
  - Other numbers: about 195 countries, 20 coins, 20 minutes, millions of years, a few centimetres a year.
  - "Since the 1800s" is "1800 वाली सदी से" (a century).
- Facts are unchanged: the Prime Meridian through Greenwich, the Coriolis turn (right in the north, left in the south), the trade-wind directions, and large scale = small area in detail.
- Terms are as NCERT Hindi writes them: भूमध्य रेखा, कर्क/मकर रेखा, प्रधान मध्याह्न रेखा, अक्षांश, देशांतर, गोलार्ध, समोच्च रेखा, उच्चावच, अनुप्रस्थ काट, निरूपक भिन्न, भूपर्पटी, प्रावार, क्रोड, अपक्षय, अपरदन, निक्षेपण, आग्नेय, अवसादी, कायांतरित, विसर्प, गोखुर झील, सहायक नदी, संगम, मुहाना, वाताग्र, आर्द्रता, व्यापारिक पवनें, विलवणीकरण, जलभृत and the others.
- Every key word is the house word of the key word list. These words with two senses use the right one: boundary, capital, feature, index, inequality, left, ocean, plan, range, record, resolution, scale, similar, site, source, state and symbol.
- तुम is used for the child (in the meanings) and आप for the adult (in the hard part, the teaching tip and the intro). The quoted games ('दो कदम पूर्व की ओर चलो', 'ख़ज़ाना ढूँढो') are spoken to the child, so they rightly use तुम.
- The few safety lines are at full strength: a short safe walk, how to stay safe in an earthquake, staying safe from hazards, safe sites and risk assessment for fieldwork, and the calm tone about hazards.
- The house glossary check finds no avoided form.

## Fixes (19, one line each; learn and plan lines count from 1)

By kind: meaning 4, safety 1, word choice 9, style 5, number or date 0, question 0 (contents files have no questions).


- ge-35-c05, hardPart: "so a daily routine matters" was "रोज़ एक ही तरह से यह करने की आदत" ("the habit of doing this the same way"), which is vague. Changed it to "इसलिए रोज़ की एक तय दिनचर्या ज़रूरी है". (style)
- ge-35-c08, learn3: "picture map" was "तस्वीरों वाला नक्शा", but ge-35-c03 of the same book says चित्र-नक्शा. Changed it to "चित्र-नक्शे पर". (word choice)
- book geography-3-5, intro of the toc3 file: the intro quoted the first chapter as "मेरा घर और मेरा आस-पड़ोस", but the chapter title and the key word neighbourhood are मोहल्ला. Made the intro the same as in the toc file. (word choice)
- ge-68-c01, teachTip: "(no climbing on chairs)" was "(कुर्सी पर न चढ़ें)", which only tells the adult. Changed it to "(कुर्सी पर चढ़ना मना है)", which also covers the child. (safety)
- ge-68-c07, learn1: "cooler mornings and warmer afternoons" was "कुछ ठंडी सुबहें और ज़्यादा गरम दोपहरें", which reads as "a few cold mornings". Changed it to "सुबह ज़्यादा ठंडक और दोपहर में ज़्यादा गरमी". (meaning)
- ge-911-c09, teachTip: "watch it cut a channel and drop sand at the bottom" was "वह कैसे एक धारा काटता है" ("cuts a stream"). Changed it to "पानी कैसे रेत में एक नाली काटता है और नीचे वाले सिरे पर रेत छोड़ देता है". (style)
- ge-911-c12, learn2: "safe sites" was "सुरक्षित जगहों", but the chapter's key word site is बसने की जगह. Changed it to "बसने की सुरक्षित जगहों". (word choice)
- ge-911-c15, teachTip: "a pretend emergency bag" was "दिखावटी आपातकालीन थैला" (दिखावटी means showy or fake). Changed it to "अभ्यास के लिए एक आपातकालीन थैला". (meaning)
- book geography-9-11, intro of the toc3 file: the intro said "फ़ील्डवर्क: अपने स्थानीय इलाके की जाँच", which is not the last chapter's title or the key word fieldwork (क्षेत्र-कार्य). Made the intro the same as in the toc file. (word choice)
- ge-1214-c12, teachTip: "the jobs of ten family members and friends" (ten people in all) was "परिवार के दस लोगों और दोस्तों", which reads as ten family members plus some friends. Changed it to "परिवार के लोगों और दोस्तों में से दस लोगों के काम लिखें". (meaning)
- ge-1214-c16, hardPart: "or saying how sure they are" was "वे कितने पक्के हैं", which could mean the results. Changed it to "उन्हें अपने नतीजों पर कितना भरोसा है". (style)
- ge-1214-c03, bigIdea: rocks are "broken down and moved" (carried away) was "टूटती और खिसकती हैं" ("break and slide"). Changed it to "टूटती हैं और दूसरी जगह ले जाई जाती हैं". (meaning)
- book geography-12-14, intro of the toc3 file: the intro said "नक्शे के कौशल ..." and "फ़ील्डवर्क: एक-दूसरे से अलग दो जगहों पर एक जाँच", which are not the chapter titles. Made the intro the same as in the toc file. (word choice)
- ge-1517-c02, word "destructive (convergent) boundary": the meaning had the English term "(अधोगमन, subduction)", but an English term is allowed only after a key word. Changed it to "(अधोगमन)". (style)
- ge-1517-c10, teachTip: "ask them" (the child) was "उनसे", a respectful plural. Changed it to the plain "उससे". (style)
- ge-1517-c14, learn3: "between sectors and regions" was "देश के इलाकों", but the chapter's key word region is क्षेत्र. Changed it to "आर्थिक क्षेत्रों के बीच और देश के अलग-अलग क्षेत्रों के बीच". (word choice)
- ge-1517-c03, learn5: "Evaluate how one country manages weather hazards" was "आकलन करना ... का सामना", while the rest of the book has मूल्यांकन for evaluate. Changed it to "मूल्यांकन करना कि कोई एक देश मौसम से जुड़े संकटों का प्रबंधन कैसे करता है". (word choice)
- ge-1517-c03, word "pressure belt": "air pressure" was "हवा का दबाव", but the key word air pressure is वायुदाब. Changed it to "सतह पर वायुदाब". (word choice)
- book geography-15-17, intro of the toc3 file: the intro said "नक्शे के कौशल" and "फ़ील्डवर्क जाँच", which are not the chapter titles. Made the intro the same as in the toc file. (word choice)

## For the native reviewer (kept, no change)

- record = लिखना (house word, "to record: write down results"): in ge-68-c05 learn2 and ge-911-c16 learn2, the recording is done with photos, drawings and a sketch map, so लिखना reads narrowly there. दर्ज करना may read better.
- "bodies of water" / "water bodies" = जल-स्रोत (ge-68-c06 title and plan4), as the app's steps and lessons already say. Literally this means "water sources". जलाशय may read better.
- push factor = धक्का कारक and pull factor = खिंचाव कारक (ge-1214-c10, house words). NCERT class 12 says प्रतिकर्ष कारक / अपकर्ष कारक.
- megacity = महानगर (ge-1517-c09, house word). NCERT also uses महानगर for a large metropolitan city.
- vulnerability = संवेदनशीलता (ge-1517-c02, disaster risk), as used elsewhere in the app.

No new senses are needed.
