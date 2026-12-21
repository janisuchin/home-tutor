# rc-tr-hi-ge-young: Hindi recheck of ge-35-c07, ge-68-c07, ge-911-c07 (round 30, second reader)

The translator's parts as received are backed up in WORK/tr/hi/<id>.orig/. Fixes are in place in WORK/tr/hi/<id>/
and the chapters are assembled again; check-draft says ok for all three.
- ge-35-c07: 561 texts compared (l1 130, l2 121, l3 130, l4 135, test 45), 3 changed, 66 questions worked.
- ge-68-c07: 626 texts compared (l1 147, l2 149, l3 148, l4 133, test 49), 15 changed, 69 questions worked.
- ge-911-c07: 663 texts compared (l1 157, l2 154, l3 151, l4 151, test 50), 9 changed, 71 questions worked.
I worked every question from the Hindi alone before I looked at the answer index. In all 206 questions the one right
option is at the English place (index 0 in every question of these chapters) and no other option reads as right.
0 wrong answers. Every safety line keeps all its parts (who, never, always, only).
Scripts: WORK/notes/_rc-hi-ge-young-*.mjs (sbs = side by side, apply = the fixes, sweep/sweep2/sweep3 = read-only
season sweeps, cc = checks that every CONTENTS CHANGES old text occurs exactly once at its path). Dumps and sweep
output: WORK/notes/_rc-hi-ge-young/. Paths below are the 0-based JSON paths of the part files.

The translations are careful and faithful. The house words, numbers, names and the तुम/आप forms are right. The
lessons already use ऋतु for every season.

## Fixes (chapter, where, what was wrong, what changed, kind)

- ge-35-c07 l2 tutor.ifStuck: "Then say: that is a special place for you." was "वही तुम्हारी ख़ास जगह है" (that is
  THE special place, more definite than the English) => "वह तुम्हारे लिए एक ख़ास जगह है". Kind: meaning.
- ge-35-c07 l3 examples[1].steps[0]: "so it should go" was "उसे वहाँ से हटना चाहिए" (intransitive: the bag should
  move off by itself) => "उसे वहाँ से हटाया जाना चाहिए". Kind: grammar.
- ge-35-c07 test[4].question: "एक लड़की है, जिसका नाम जो है। उसकी ख़ास जगह ..." => "जो नाम की एक लड़की की ख़ास जगह
  पौधों वाली उसकी बालकनी है।". The app's frame for Jo is "जो नाम का/की ..." (ma-35-c04, sc-35-c07). Kind: style (name marker).
- ge-68-c07 l1 pages[4].text: "दुकान से लिया थर्मामीटर" => "दुकान वाला थर्मामीटर", the one term the chapter and book use
  for the shop air thermometer (l2 page 4; "दुकान वाला हवा का थर्मामीटर"). Kind: house word (safety term).
- ge-68-c07 l3 pages[1].text, pages[1].board[3], practice[2].options[0], practice[2].explain: Kenya's "long rains"
  and "short rains" were 'लंबी बारिश' / 'छोटी बारिश' => 'लंबी बरसात' / 'छोटी बरसात'. बारिश is the rain that falls, and
  छोटी बारिश reads as a short shower (the chapter's example of one day's weather). बरसात is the rainy time of year.
  practice[2].options[1] (wrong option) "गरम बारिश और ठंडी बारिश" => "गरम बरसात और ठंडी बरसात" to keep the options
  even. 5 texts. Kind: word choice.
- ge-68-c07 l3 pages[2].text and pages[2].board[2]: "can be cold in the north" was "कड़ी ठंड" (bitter cold) => "ठंड".
  Kind: meaning.
- ge-68-c07 l3 examples[0].steps[0], [1], [2], l4 examples[1].steps[0], [1]: January was feminine (जनवरी ... आती है /
  लाती है). In the same chapter जुलाई and दिसंबर are masculine ("जुलाई सर्दी में आता है", "दिसंबर गर्मी में आता है"),
  and months are masculine in the app (history 15-17 "मई आता है"). Changed to आता है / लाता है. 5 texts. Kind: grammar.
- ge-68-c07 l4 pages[2].text and pages[2].board[0]: "In cold winters" / "cold winters:" was "कड़ी सर्दी" (a harsh
  winter) => "ठंडी सर्दियों में" / "ठंडी सर्दियाँ:". Kind: meaning.
- ge-911-c07 l1 pages[2].text: "cooler or cold winters" was "कुछ ठंडी या कड़ी ठंडी" (somewhat cold or bitterly cold;
  कड़ी ठंडी is also awkward) => "हल्की ठंडी या ठंडी". Kind: meaning, grammar.
- ge-911-c07 l3 pages[4].text: "cool or cold winters" was "ठंडी या कड़ी ठंडी" => "हल्की ठंडी या ठंडी". Kind: meaning,
  grammar.
- ge-911-c07 l3 pages[3].text and test[7].explain: "almost three times the size of India" was "लगभग तीन गुने के बराबर"
  (about three times, so it can be more) => "तीन गुने से थोड़ा कम", as practice[3] says "3 गुने से थोड़ा कम". Kind: meaning (number).
- ge-911-c07 l3 pages[4].board[2]: "pine, spruce, fir" was "चीड़, स्प्रूस, फ़र". फ़र on its own reads as fur, the
  chapter's word for an animal's coat in lesson 4. Now "चीड़, स्प्रूस और फ़र के पेड़", as the page text says. Kind: word
  choice (misreading).
- ge-911-c07 l4 pages[3].text and pages[3].check.explain: "never meet in the wild" was "खुली प्रकृति में" => "प्रकृति
  में", as science 6-8 chapter 2 says the same fact. Kind: style (house).
- ge-911-c07 l2 together[0].question: "its zone or zones" was "उसका क्षेत्र या क्षेत्र" (the same word twice, with no
  plural shown) => "उसका क्षेत्र (या उसके क्षेत्र)". Kind: style.
- ge-911-c07 l2 practice[0].explain: "The others are kinds of weather or seasons." was "बाक़ी मौसम या ऋतुओं की किस्में
  हैं", which can be read as "the remaining weather ..." => "बाक़ी सूचियों में मौसम की किस्में या ऋतुएँ हैं". Kind: style
  (misreading).

## The translator's doubts, settled

- Aunt मौसी: kept for both Mei's and Lucas's aunt. It is the geography book's form (ge-68-c01 "तुम्हारी मौसी").
- Sandcastles रेत के क़िले: kept (castle क़िला, D-195).
- Weed जंगली पौधा: kept. It has the plant sense and cannot be read as a drug.
- Name markers: Tara "तारा नाम की एक लड़की" is kept. Jo now has the app's frame (above).
- Kenya's long and short rains: लंबी बरसात / छोटी बरसात (above).
- Moon calendar चंद्र कैलेंडर (as चंद्र नव वर्ष) and rice planting धान लगाना: kept.
- Pongal पोंगल (first use), Thanksgiving थैंक्सगिविंग, Holi होली, Emma एमा, Vaisakhi बैसाखी, Nowruz नौरोज़,
  Eid al-Fitr ईद-उल-फ़ित्र: kept. They match the app's other books where these appear.
- Beech बीच-वृक्ष: kept. Fir: always फ़र के पेड़ now, so no line can read as fur.
- अर्ध-शुष्क, कुंजी (key of a map or chart), वृक्ष रेखा: kept.
- 'खुली प्रकृति में': changed to 'प्रकृति में' (above).
- 'Almost 3 times': '3 गुने से थोड़ा कम' everywhere now (above).
- Winnipeg विनिपेग, Shimla शिमला, Nuwara Eliya नुवारा एलिया: kept.
- Season words (D-195): all three chapters' lessons and tests say ऋतु for a season, including बरसात की ऋतु and सूखे की
  ऋतु. Only the contents in the repo say मौसम (CONTENTS CHANGES, group A).

## Terms a native reviewer should check

मौसी (one side chosen for aunt); रेत के क़िले; जंगली पौधा; लंबी बरसात / छोटी बरसात (Kenya); चंद्र कैलेंडर; पोंगल;
जनवरी as masculine (आता है); ठंडी सर्दियाँ for "cold winters"; हल्की ठंडी for "cool/cooler" winters; बीच-वृक्ष; फ़र के
पेड़; अर्ध-शुष्क; कुंजी; वृक्ष रेखा; प्रकृति में (in the wild); 3 गुने से थोड़ा कम; विनिपेग, नुवारा एलिया; बर्फ़ और हिम
for "snow and ice" (the translator's pair, as geography 9-11 chapter 3 has it; round 28 set snow हिम and ice बर्फ़, so the pair is in the other order from the English but means the same); 'पौधों के बढ़ने का समय' for growing
season (ge-911-c07).

## CONTENTS CHANGES

Exact lines `lang book path : old => new`. The old text is the part of the line to replace. Each old text occurs
exactly once at its path (checked by _rc-hi-ge-young-cc.mjs). ऋतु is feminine, so the verbs and adjectives agree
(लंबी, होती, बनाती, डालती, उसकी, अगली, नाकाम ऋतुएँ झेली थीं).

### A. The chapters' own contents (asked)
hi geography-6-8 chapters.ge-68-c07.learn[2] : (बरसात का मौसम और सूखा मौसम, या मानसून) => (बरसात की ऋतु और सूखे की ऋतु, या मानसून)
hi geography-6-8 chapters.ge-68-c07.words[6].word : बरसात का मौसम => बरसात की ऋतु
hi geography-6-8 chapters.ge-68-c07.words[7].word : सूखा मौसम => सूखे की ऋतु
hi geography-9-11 chapters.ge-911-c07.words[6].meaning : जहाँ एक बरसात का मौसम और एक लंबा सूखा मौसम होता है => जहाँ बरसात की एक ऋतु और सूखे की एक लंबी ऋतु होती है
(ge-68-c07 words[6].meaning and words[7].meaning need no change. They have no मौसम, and "यह कई गरम जगहों पर होता है"
agrees with "साल का वह हिस्सा".)

### B. Wider sweep: wet and dry season lines in geography 12-14, geography 15-17 and science 9-11 (asked)
The sweep searched for सूखा/सूखे मौसम, बरसात का/के मौसम, गीला/गीले मौसम, and also बारिश का/के मौसम and वर्षा का/के मौसम.
It found 39 lines. In 27 of them the English says season; they are below, with the ge-1214-c06 pages[3].text line
"बारिश का कोई मौसम", found by the second sweep.
hi geography-12-14 chapters.ge-1214-c06.lessons[4].hook : परिवारों ने लगातार पाँच बारिश के मौसम नाकाम होते झेले थे। => परिवारों ने लगातार बरसात की पाँच नाकाम ऋतुएँ झेली थीं।
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[3].text : जब बारिश का कोई मौसम या मानसून नाकाम हो जाए => जब बरसात की कोई ऋतु या मानसून नाकाम हो जाए
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[3].board[3] : नाकाम बारिश का मौसम या मानसून => बरसात की नाकाम ऋतु या मानसून
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[4].text : हर साल बारिश के दो मौसमों में होती है => हर साल बरसात की दो ऋतुओं में होती है
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[4].text : लगातार पाँच बारिश के मौसमों में => लगातार बरसात की पाँच ऋतुओं में
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[4].text : और बारिश के मौसम में बारिश का पानी => और बरसात की ऋतु में बारिश का पानी
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[4].board[0] : लगातार पाँच नाकाम बारिश के मौसम, => बरसात की लगातार पाँच नाकाम ऋतुएँ,
hi geography-12-14 chapters.ge-1214-c06.lessons[4].pages[4].check.options[0] : बारिश के मौसम में बारिश का पानी => बरसात की ऋतु में बारिश का पानी
hi geography-12-14 chapters.ge-1214-c06.lessons[4].practice[7].options[1] : वे अगले बारिश के मौसम को => वे बरसात की अगली ऋतु को
hi geography-12-14 chapters.ge-1214-c06.test[9].options[2] : उसके बारिश के मौसम के दौरान => उसकी बरसात की ऋतु के दौरान
hi geography-15-17 chapters.ge-1517-c03.lessons[0].pages[4].text : एक लंबा, गरम, सूखा मौसम और फिर => सूखे की एक लंबी, गरम ऋतु और फिर
hi geography-15-17 chapters.ge-1517-c03.lessons[0].pages[4].board[1] : लंबा सूखा मौसम, फिर => सूखे की लंबी ऋतु, फिर
hi geography-15-17 chapters.ge-1517-c05.lessons[0].pages[2].text : एक लंबा सूखा मौसम उष्णकटिबंधीय घास का मैदान, यानी सवाना, बनाता है => सूखे की एक लंबी ऋतु उष्णकटिबंधीय घास का मैदान, यानी सवाना, बनाती है
hi geography-15-17 chapters.ge-1517-c05.lessons[0].pages[2].board[1] : सवाना (लंबा सूखा मौसम) => सवाना (सूखे की लंबी ऋतु)
hi geography-15-17 chapters.ge-1517-c05.lessons[1].examples[1].steps[2] : एक ज़्यादा गीला मौसम है => एक ज़्यादा गीली ऋतु है
hi geography-15-17 chapters.ge-1517-c05.lessons[1].tutor.stretch : लंबा सूखा मौसम बचे हुए पेड़ों पर दबाव डालता है और आग को आसानी से फैलने देता है => सूखे की ज़्यादा लंबी ऋतु बचे हुए पेड़ों पर दबाव डालती है और आग को आसानी से फैलने देती है
hi geography-15-17 chapters.ge-1517-c06.lessons[0].pages[2].text : बारिश के मौसम में भंडार भरते हैं; सूखे मौसम में वे => बरसात की ऋतु में भंडार भरते हैं; सूखे की ऋतु में वे
hi geography-15-17 chapters.ge-1517-c06.lessons[0].pages[2].board[3] : बारिश का मौसम: भंडार भरते हैं; सूखा मौसम: भंडार => बरसात की ऋतु: भंडार भरते हैं; सूखे की ऋतु: भंडार
hi geography-15-17 chapters.ge-1517-c06.lessons[0].together[1].question : लंबे सूखे मौसम में, => सूखे की लंबी ऋतु में,
hi geography-15-17 chapters.ge-1517-c06.lessons[1].pages[3].text : या सूखे मौसम में, जब पानी कम होता है => या सूखे की ऋतु में, जब पानी कम होता है
hi geography-15-17 chapters.ge-1517-c06.lessons[1].pages[3].board[1] : बाढ़ का आख़िरी दौर, सूखे मौसम => बाढ़ का आख़िरी दौर, सूखे की ऋतुएँ
hi geography-15-17 chapters.ge-1517-c06.lessons[2].pages[2].check.options[1] : सूखे मौसम में, जब => सूखे की ऋतु में, जब
hi geography-15-17 chapters.ge-1517-c06.lessons[2].together[1].options[2] : तटबंध सूखे मौसम में बनते हैं => तटबंध सूखे की ऋतुओं में बनते हैं
hi science-9-11 chapters.sc-911-c06.lessons[3].hook : एक लंबे, गरम सूखे मौसम में => सूखे की एक लंबी, गरम ऋतु में
hi science-9-11 chapters.sc-911-c06.lessons[3].pages[0].text : सर्दियाँ, सूखे मौसम और बरसात के मौसम। => सर्दियाँ, सूखे की ऋतुएँ और बरसात की ऋतुएँ।
hi science-9-11 chapters.sc-911-c06.lessons[3].pages[0].board[0] : सर्दी, सूखा मौसम, बरसात का मौसम => सर्दी, सूखे की ऋतु, बरसात की ऋतु
hi science-9-11 chapters.sc-911-c06.lessons[3].pages[2].text : सर्दियों में या सूखे मौसम में => सर्दियों में या सूखे की ऋतु में
hi science-9-11 chapters.sc-911-c06.lessons[3].pages[2].board[2] : सर्दियों में या सूखे मौसम में => सर्दियों में या सूखे की ऋतु में
hi science-9-11 chapters.sc-911-c06.lessons[3].examples[2].problem : एक गरम, सूखे मौसम में एक तालाब => सूखे की एक गरम ऋतु में एक तालाब
hi science-9-11 chapters.sc-911-c06.lessons[3].practice[4].question : सूखे मौसम में अपनी पत्तियाँ => सूखे की ऋतु में अपनी पत्तियाँ
Left as they are, because the English says weather (dry weather, clear dry weather, warm sunny windy and dry):
ge-1214-c04 lessons[4].practice[4].options[1]; ge-1214-c06 lessons[0].pages[2].text, .check.options[0],
.check.explain; ge-1517-c03 hardPart, lessons[0].pages[0].check.options[0], lessons[0].remember[0],
lessons[0].tutor.mistakes[1]; ge-1517-c06 lessons[0].pages[1].text, lessons[0].pages[1].board[3],
lessons[0].pages[3].text; sc-911-c04 lessons[2].remember[3].

### C. Other season lines in the same three books (outside the five phrases; D-195, climate seasons)
A second sweep looked for every मौसम whose English line says season. These lines name a season of the year:
hi geography-12-14 chapters.ge-1214-c02.lessons[0].pages[3].text : ये रंग मौसमों के साथ बदलते हैं => ये रंग ऋतुओं के साथ बदलते हैं
hi geography-12-14 chapters.ge-1214-c02.lessons[0].practice[7].explain : इसलिए मौसम का बदलाव => इसलिए ऋतु का बदलाव
hi geography-12-14 chapters.ge-1214-c06.lessons[4].practice[5].explain : जब एक के बाद एक मौसम बहुत कम बारिश लाते हैं => जब एक के बाद एक ऋतु बहुत कम बारिश लाती है
hi geography-15-17 chapters.ge-1517-c05.lessons[1].pages[4].text : यहाँ ऐसा कोई ठंडा मौसम नहीं होता जिससे बचना पड़े => यहाँ ऐसी कोई ठंडी ऋतु नहीं होती जिससे बचना पड़े
hi geography-15-17 chapters.ge-1517-c05.lessons[1].pages[4].board[2] : कोई ठंडा मौसम नहीं => कोई ठंडी ऋतु नहीं
hi science-9-11 chapters.sc-911-c06.lessons[3].pages[1].check.options[2] : मौसमों के साथ रंग बदलना => ऋतुओं के साथ रंग बदलना
hi science-9-11 chapters.sc-911-c06.lessons[3].practice[2].explain : ठंडे मौसम में सोते रहते हैं => ठंडी ऋतु में सोते रहते हैं

### D. For the lead to decide: "season" as the time of year for something (hurricane, growing, tourist, flood season)
Hindi often says मौसम here (आम का मौसम), but D-195 keeps मौसम for weather. One line reads as weather today:
"उत्तरी अटलांटिक का मौसम जून से नवंबर" means "North Atlantic weather, June to November". Suggested, with समय as
ge-911-c07 does ('पौधों के बढ़ने का समय'). "longer" was also missing in the growing-season lines (लंबे => ज़्यादा लंबा).
hi geography-12-14 chapters.ge-1214-c06.lessons[3].pages[1].text : उत्तरी अटलांटिक में हरिकेन का मौसम आधिकारिक तौर पर => उत्तरी अटलांटिक में हरिकेन का समय आधिकारिक तौर पर
hi geography-12-14 chapters.ge-1214-c06.lessons[3].pages[1].board[3] : उत्तरी अटलांटिक का मौसम जून से नवंबर => उत्तरी अटलांटिक में हरिकेन का समय जून से नवंबर
hi geography-12-14 chapters.ge-1214-c06.lessons[4].examples[0].problem : किसानों की एक मौसम की आमदनी छिन गई => किसानों की एक फ़सल की आमदनी छिन गई
hi geography-15-17 chapters.ge-1517-c04.lessons[2].pages[2].text : फ़सल उगाने के लंबे मौसम कुछ फ़सलों के लिए मददगार हो सकते हैं => फ़सल उगाने का ज़्यादा लंबा समय कुछ फ़सलों के लिए मददगार हो सकता है
hi geography-15-17 chapters.ge-1517-c04.lessons[2].pages[2].board[4] : फ़सल उगाने के लंबे मौसम => फ़सल उगाने का ज़्यादा लंबा समय
hi geography-15-17 chapters.ge-1517-c04.lessons[2].examples[2].steps[2] : फ़सल उगाने के लंबे मौसम मिलते हैं => फ़सल उगाने का ज़्यादा लंबा समय मिलता है
hi geography-15-17 chapters.ge-1517-c04.lessons[2].practice[2].options[0] : फ़सल उगाने का लंबा मौसम => फ़सल उगाने का ज़्यादा लंबा समय
hi geography-15-17 chapters.ge-1517-c04.lessons[2].remember[3] : फ़सल उगाने के लंबे मौसम मिलते हैं => फ़सल उगाने का ज़्यादा लंबा समय मिलता है
hi geography-15-17 chapters.ge-1517-c05.lessons[2].pages[2].board[1] : बढ़ने का छोटा मौसम => बढ़ने का छोटा समय
hi geography-15-17 chapters.ge-1517-c05.lessons[3].pages[4].text : 2023-24 की गर्मियों के मौसम में => 2023-24 की गर्मियों में
hi geography-15-17 chapters.ge-1517-c05.lessons[3].pages[4].board[4] : 2023-24 के मौसम में => 2023-24 की गर्मियों में
hi geography-15-17 chapters.ge-1517-c06.lessons[4].tutor.stretch : बाढ़ के मौसम से पहले => बाढ़ वाले महीनों से पहले

## ENGLISH SLIPS

None found in the three chapters.

## Process

No git was run and nothing inside the repo was written. Only check-draft and read-only scripts read it. Nothing was
deleted. Files written: the 11 changed part files, the three assembled chapter files, the three .rechecked files,
this note, and the helper scripts and dumps under WORK/notes/_rc-hi-ge-young*.
