# rc-tr-hi-ge-older: Hindi recheck of ge-1214-c07 and ge-1517-c07 (round 30, second reader)

The translator's parts as received are backed up in WORK/tr/hi/<id>.orig/. Fixes are in place in WORK/tr/hi/<id>/, both
chapters are assembled again, and check-draft says ok for both. WORK/tr/hi/<id>.rechecked is written for both.
- ge-1214-c07: 897 texts compared (l1 169, l2 170, l3 166, l4 171, l5 171, test 50), 31 changed, 90 questions and
  15 worked examples worked.
- ge-1517-c07: 881 texts compared (l1 168, l2 154, l3 158, l4 169, l5 182, test 50), 22 changed, 88 questions and
  15 worked examples worked.
Every question was worked from the Hindi alone before the answer index was looked at. In all 178 questions the one right
option is at the English place (index 0 in every question of both chapters), and no other option reads as right. No
question's verb or adjective agrees with only one option (one did in ge-1517-c07 l5, fixed). 0 wrong answers. Every
safety line keeps all its parts (who, never, always, only).
Scripts and dumps: WORK/notes/_rc-hi-ge-older/ (sbs.mjs = side by side with the answer index; apply-1214.mjs and
apply-1517.mjs = the fixes, each old text checked to occur once at its path; fix-*.json = the ge-1214-c07 fix lists;
count.mjs = the counts against the .orig backup). Paths below are the 0-based JSON paths of the part files.

## ge-1214-c07 (geography 12-14, chapter 7: world climates, biomes and ecosystems)

The translation is careful and faithful. Every number, unit, minus sign, date, name and sum matches the English; the
key words are written as the contents give them; every season is ऋतु (बरसात की ऋतु, सूखे की ऋतु, feminine), and growing
season is 'पौधों के बढ़ने का समय'. The fixes are mostly 'mild' said of air or of a place, the month labels of the climate
graph, and a few words that read wrongly.

### Fixes (chapter, where, what was wrong, what changed, kind)

- ge-1214-c07 l1 pages[0].text: "in the polar summer the Sun may not set for weeks" was stated as a fact ("सूरज हफ़्तों तक
  नहीं डूबता") => "हो सकता है सूरज हफ़्तों तक न डूबे", like the winter half of the sentence. Kind: meaning.
- ge-1214-c07 l1 pages[2].check.explain: "The sea keeps islands and coasts milder" was "जलवायु को हल्का रखता है" (keeps the
  climate light) => "जलवायु को मध्यम रखता है" (the book's word for a mild place, ge-911-c06 London मध्यम). Kind: word choice.
- ge-1214-c07 l1 pages[3].text, pages[3].board[3], practice[4].options[0], practice[4].explain, remember[4],
  tutor.stretch: "mild (moist) air" was "हल्की (नम) हवा", which reads as a light, gentle wind, not a temperature => "मध्यम
  तापमान वाली (नम) हवा" (book: "mild, wet" = "मध्यम तापमान, गीला", ge-1517-c03). practice[4].options[0] is the right
  option; the three options stay parallel. 6 texts. Kind: word choice (misreading).
- ge-1214-c07 l1 pages[3].board[0]: "Bergen milder than Moscow" was "बर्गन मॉस्को से ज़्यादा हल्का" (Bergen lighter) =>
  "बर्गन मॉस्को से कम ठंडा" (the book's 'milder' = कम ठंडा, ge-1214-c06). Kind: word choice.
- ge-1214-c07 l1 practice[3].question: "keeps north-west Europe milder in winter" was "यूरोप को ... ज़्यादा हल्का रखती है" =>
  "कम ठंडा रखती है". Kind: word choice.
- ge-1214-c07 l1 examples[1].steps[1]: "keeps the coast mild" was "तट को हल्का रखता है" => "तट को कम ठंडा रखता है" (as
  ge-911-c07 "सर्दी में तट को कम ठंडा रखता है"). Kind: word choice.
- ge-1214-c07 l1 examples[2].steps[3] and examples[2].answer: Lima "milder than its latitude would suggest" / "mild and
  very dry" was "लीमा को उससे हल्का ... रखता है" / "लीमा हल्का और बहुत सूखा है" (Lima light) => "लीमा को उतना गरम भी नहीं
  होने देता, जितना उसके अक्षांश से लगता" / "लीमा कम गरम और बहुत सूखा है" (for a tropical city, milder = less hot).
  2 texts. Kind: word choice.
- ge-1214-c07 l1 examples[0].problem: "at the foot of a mountain" was "पहाड़ के तल पर" => "पहाड़ की तलहटी में". Kind: word
  choice.
- ge-1214-c07 l1 together[1].question: "a beach at its foot, where it is 30 °C" was "अपने तल के समुद्र तट से 3 000 मीटर ऊँची
  है, जहाँ तापमान 30 °C है" (तल next to समुद्र reads as sea level, and जहाँ could attach to the hut) => "पहाड़ की तलहटी के
  समुद्र तट से 3 000 मीटर ऊँची है। उस समुद्र तट पर तापमान 30 °C है।"; झोंपड़ी => झोपड़ी (the dictionary form; also l5
  practice[5].options[2] पहाड़ी झोपड़ियाँ, so the chapter has one spelling). Kind: meaning (misreading), spelling.
- ge-1214-c07 l1 tutor.mistakes[3]: coastal places "are milder in winter" was "वे सर्दियों में हल्की" (the places light)
  => "सर्दियों में कम ठंडी". Kind: word choice.
- ge-1214-c07 l2 pages[0].text, pages[0].board[0], pages[1].board[0], pages[1].board[1], pages[3].text,
  pages[3].board[0]: the climate-graph month initials were Latin (J F M A M J J A S O N D; J से D) => the book's own climate
  graph labels in geography 9-11 chapter 6: "जन॰ फ़र॰ मार्च अप्रैल मई जून जुल॰ अग॰ सित॰ अक्टू॰ नव॰ दिस॰"; the text says
  "जन॰ (जनवरी) से दिस॰ (दिसंबर) तक", the boards and the drawing steps "जन॰ से दिस॰". 6 texts. Kind: house word.
- ge-1214-c07 l2 together[1].explain: "A cold July" was "ठंडी जुलाई" (feminine; months are masculine in the app, as the
  ge-young recheck settled) => "जुलाई ठंडा महीना है, इसका मतलब है कि ...". Kind: grammar.
- ge-1214-c07 l3 pages[3].text: "cool or cold winters" was "हल्की ठंडी या कड़ी ठंडी" (bitterly cold, stronger; the same
  fix as ge-911-c07) => "हल्की ठंडी या ठंडी". Kind: meaning.
- ge-1214-c07 l3 pages[3].text and pages[3].board[3]: beech was "बीच" (reads as middle or beach: "ओक, मेपल और बीच जैसे")
  => "बीच-वृक्ष", the book's form (ge-911-c07). 2 texts. Kind: house word (misreading).
- ge-1214-c07 l3 pages[4].text: "spruce, pine and fir" was "स्प्रूस, चीड़ और फ़र", and the same page calls the Arctic fox's
  fur फ़र => "स्प्रूस, चीड़ और फ़र के पेड़" (as the ge-young recheck did). Kind: word choice (misreading).
- ge-1214-c07 l3 tutor.ifStuck: "is it hot, mild or cold" was "गरम है, हल्का है या ठंडा" => "गरम है, मध्यम है या ठंडा".
  Kind: word choice.
- ge-1214-c07 l4 pages[4].board[1]: "inputs: ...; losses: leaching" was "आने वाले: ...; जाने वाले: ..." (no noun; 'losses'
  weakened) => "नए पोषक तत्व: बारिश और अपक्षय हुई चट्टान से; नुक़सान: निक्षालन (बारिश से बह जाना)", as the page text says
  (rain and weathering add new nutrients). Kind: style.
- ge-1214-c07 l5 pages[3].board[4]: "timber and charcoal" was "लकड़ी और कोयला" (कोयला alone reads as coal) => "इमारती लकड़ी
  और लकड़ी का कोयला", as the page text and ge-1517-c07. Kind: word choice.
- ge-1214-c07 test[1].explain: "summers cooler" was "गर्मियाँ ठंडी" (summers cold, stronger) => "गर्मियाँ कम गरम", as the
  lessons. Kind: meaning.

### The translator's doubts, settled (ge-1214-c07)

- Aspect 'ढलान की दिशा': kept. The page defines it at once ("यानी इससे कि कोई ढलान किस ओर मुँह किए है"), the board says
  "ढलान की दिशा = ढलान किस ओर मुँह किए है", and the question asks only about south- and north-facing slopes.
- North Atlantic Drift: 'उत्तरी अटलांटिक ड्रिफ़्ट' (feminine) kept: the class book has no other form, and the app's
  geography-gb lesson writes exactly this ("उत्तरी अटलांटिक ड्रिफ़्ट, जो एक गर्म समुद्री धारा है, ... रखती है"). Gulf Stream
  गल्फ़ स्ट्रीम kept.
- Month initials: not kept in Latin. The book's earlier climate graph (ge-911-c06, the climate table "महीना  जन॰ फ़र॰ मार्च
  ...") labels the months with Hindi short forms; this chapter now does the same (fix above).
- Creek जलधारा: kept (मैंग्रोव की जलधारा, कीचड़ भरी जलधारा). The book's क्रीक is only Dubai Creek, a named harbour; the coast
  chapter has no creek, so nothing clashes.
- Trophic level पोषी स्तर: kept (the NCERT term), explained at once as भोजन का एक स्तर. Detritus अपरद and detritivores
  अपरदाहारी (NCERT) kept.
- Crocodile मगरमच्छ: kept. Science 12-14 chapter 6 has the slip मगर्मच्छ in three lines (CONTENTS CHANGES below); science
  3-5, 6-8 and 9-11 write मगरमच्छ.
- The rest of the translator's list is kept: चीतल (spotted deer), मछुआरी बिल्ली, किलकिला (किंगफ़िशर), जल पिस्सू,
  वुडलाउस (as science 12-14 chapter 5), समुद्री ऊदबिलाव, अर्चिन, केल्प (एक विशाल समुद्री शैवाल), कूड़ा-करकट (litter, as
  ge-1214-c03), मूल निवासी लोग, पारिस्थितिक पर्यटन, कृषि-वानिकी, FAO / INPE / FSC in Latin (as ge-1517-c05), यूनेस्को (as the
  history books), जलीय कृषि, झारा (वॉटरिंग कैन), the year-after-figure order.

### Terms a native reviewer should check (ge-1214-c07)

मध्यम तापमान वाली हवा for mild air; कम ठंडा for milder (winters); मध्यम for a mild climate or biome; ढलान की दिशा
(aspect); उत्तरी अटलांटिक ड्रिफ़्ट (feminine; NCERT sometimes says उत्तरी अटलांटिक प्रवाह); the month short forms
जन॰ ... दिस॰ on a graph; जलधारा for a mangrove creek; पोषी स्तर, अपरद, अपरदाहारी; चीतल, मछुआरी बिल्ली, किलकिला;
पालना for a fish nursery; झोपड़ी; तलहटी; 'नए पोषक तत्व / नुक़सान' on the nutrient-cycle board; बीच-वृक्ष, फ़र के पेड़.

## ge-1517-c07 (geography 15-17, chapter 7: coasts: processes, landforms and management)

881 texts compared (l1 168, l2 154, l3 158, l4 169, l5 182, test 50), 22 changed, 88 questions and 15 worked examples
worked from the Hindi alone before the answer index. Every right option is at the English place (index 0 everywhere) and no
other option reads as right: 0 wrong answers. check-draft: ok. Backup of the translator's parts: WORK/tr/hi/ge-1517-c07.orig/.
Fix script: WORK/notes/_rc-hi-ge-older/apply-1517.mjs (each old text checked to occur once at its path). Paths are the
0-based JSON paths of the part files.

The translation is careful and faithful: numbers, dates, units, {cur}, names, the book's coast words and every safety part
are right. The fixes are mostly small.

### Fixes (chapter, where, what was wrong, what changed, kind)

- l1 hook: "Today you will learn the processes behind it" was the imperative "आज के पाठ में ... सीखो" => "आज तुम इसके पीछे की
  प्रक्रियाएँ सीखोगे", the book's form (ge-1517-c06 l1 hook). Kind: style.
- l1 pages[1].board[4]: "beaches: stripped by winter storms" was "समुद्र तट ... छिन जाते हैं" (the beaches are taken away)
  => "सर्दियों के तूफ़ानों में उनकी रेत छिन जाती है, ... वे फिर बनते हैं", as the page text. Kind: meaning.
- l2 activity.safety: "never stand at the foot of a cliff or near a cliff edge" was "मत रुको" (do not stop/stay) =>
  "कभी खड़े मत हो", the book's safety form (ge-68-c07 "कभी खड़े मत हो"). Kind: meaning (safety).
- l3 hook: "Today you will learn how ..." "आज सीखो कि" => "आज तुम सीखोगे कि". Kind: style.
- l3 tutor.stretch: "defending more of the Holderness cliffs" was "होल्डरनेस की ज़्यादा खड़ी चट्टानों को" (reads as "the
  steeper cliffs", खड़ी = steep) => "होल्डरनेस की खड़ी चट्टानों के और ज़्यादा हिस्से को". Kind: meaning (misreading).
- l4 pages[1].text: the fringing reef's "narrow, shallow channel" was "धारा" (a stream or current) => "एक सँकरे, उथले
  जलमार्ग से". Kind: word choice.
- l4 pages[4].check.options[2] (wrong option): "Coral reefs need much more fishing" was "प्रवाल भित्तियों को ... मछली पकड़ना
  चाहिए" (the reefs ought to catch fish) => "प्रवाल भित्तियों को कहीं ज़्यादा मछली पकड़े जाने की ज़रूरत होती है". Kind: grammar.
- l4 practice[4].options[1] (wrong option): "पिघलती हिम" => "पिघलते हिम"; हिम is masculine, as geography 12-17 writes
  "पिघलते हिम". Kind: grammar.
- l5 pages[0].text: the protected things "(homes, ..., heritage and habitats)" ended "धरोहर और आवास", where आवास can read as
  housing next to घर => "धरोहर और जीवों के आवास" (आवास is the book's habitat word, ge-1517-c05). Kind: word choice.
- l5 pages[4].board[1]: "boulder clay (till) left by ice" was "हिम की छोड़ी" => "बर्फ़ की छोड़ी" (round 28: ice बर्फ़, snow
  हिम; the page text keeps the book's हिम चादरें for ice sheets). Kind: house word.
- l5 practice[0].question: "इनमें से कौन-सा कठोर इंजीनियरिंग है?" agreed (masculine) with the two wrong options and not with
  the right one, समुद्री दीवार (feminine) => "इनमें से कौन-सा उपाय कठोर इंजीनियरिंग है?". together[1].question the same
  way for parallel wording ("कौन-सा उपाय नरम इंजीनियरिंग है?"). 2 texts. Kind: grammar (agreement with options).
- l5 activity.safety: "Never stand under cliffs or near cliff edges" was "कभी मत रुको" => "कभी खड़े मत हो". Kind: meaning
  (safety).
- l5 tutor.steps[1]: "which of the four policies would you choose" was "कौन-सी नीति सही रहेगी" (which would be right) =>
  "तुम्हारी पसंद कौन-सी नीति होगी". Kind: meaning.
- test[0].question and test[0].explain: strong swash "ताक़तवर" => "तेज़" (the lessons and the contents say तेज़ स्वाश);
  explain "soaks in" was "रेत में रिस जाता है" (into the sand; the beach may be shingle) => "समुद्र तट में", as lesson 1.
  2 texts. Kind: house word, meaning.
- test[2].explain: freeze-thaw "attacks the cliff" was "असर करता है" (affects) => "चोट करता है", as the lessons. Kind: meaning.
- test[4].explain, test[5].explain: the ridge of a spit, bar and tombolo was "मेड़" => "उभरी पट्टी", the word of the key
  word spit and of the lessons (मेड़ is kept for the berm and storm-beach ridges). 2 texts (3 places). Kind: house word.
- test[6].options[0], test[6].explain: "गर्म" => "गरम", the chapter's one spelling (22 uses in lesson 4). 2 texts. Kind: style.
- test[8].explain: "keeps the coast looking natural" was "तट को प्राकृतिक बनाए रखता है" (keeps it natural) => "तट का रूप
  प्राकृतिक बनाए रखता है". Kind: meaning.

### The translator's doubts, settled

- sub-aerial उप-वायवीय: kept; glossed at its first page use (यानी ज़मीन पर खुली हवा में होने वाली प्रक्रियाएँ) and every
  question about it is answerable from that gloss.
- slumping अवसर्पण / sliding सर्पण: kept; the page explains each (curved surface, saturated clay; flat surface).
- sediment cell तलछट सेल: kept; the same sentence explains it (sources, transfers, stores).
- berm बर्म: kept; glossed in lesson 1 (उभरी मेड़, जिसे बर्म कहते हैं) and again in lesson 3.
- discordant / concordant असंगत / संगत तट: kept; each is defined where it first appears and in the tutor mistakes.
- cove कोव: kept; glossed (सँकरे मुहाने वाली एक गोल खाड़ी ..., जिसे कोव कहते हैं); feminine like खाड़ी (लुलवर्थ कोव बनी).
- storm beach तूफ़ानी मेड़: kept; glossed as the ridge of the largest pebbles thrown up by the biggest storms.
- fringing / barrier reef तटीय / अवरोधक भित्ति: kept (the NCERT pair); barrier beach अवरोधक तट matches.
- zooxanthellae ज़ूज़ैन्थेली: kept; glossed at first use (नाम के नन्हे शैवाल).
- spring tides दीर्घ ज्वार: kept (NCERT); glossed in the stretch (the highest tides, about twice a month).
- the four Shoreline Management Plan policies: रेखा थामे रखना, रेखा आगे बढ़ाना, नियोजित पुनर्संरेखण, कोई सक्रिय हस्तक्षेप
  नहीं; each glossed in brackets at first use; managed retreat नियोजित वापसी as geography 15-17 chapter 4.
- corrasion, corrosion in Latin beside अपघर्षण, घोलन: as geography 15-17 chapter 6 does. NOAA and UNEP in Latin: as
  chapter 4 does (UNEP with संयुक्त राष्ट्र पर्यावरण कार्यक्रम at first use).
- Safety lines: every part is there (warm tap water only, never a kettle; rock only with an adult, only where allowed,
  never from the foot of a cliff; tide times; cliff edges and feet; online maps only with an adult; outdoors or a floor
  that can get wet, with an adult; an adult cuts the skewer points; lifeguards; leave in good time; never climb on rock
  armour, groynes or sea walls). "never stand" is now the book's कभी खड़े मत हो in both lines that say it.

### Terms a native reviewer should check

उप-वायवीय; अवसर्पण / सर्पण; तलछट सेल; बर्म; तूफ़ानी मेड़; मेड़ें और नालियाँ (ridges and runnels); असंगत / संगत तट; कोव;
लहरों का अपवर्तन; संधि (joint, glossed); संस्तरण तल; बोल्डर क्ले (टिल); छज्जा (overhang); ऋणात्मक प्रतिपुष्टि; भ्रूण / अग्र
(पीले) / धूसर टीले, ड्यून स्लैक, अनुक्रमण, मैरम घास, सैंड काउच घास; टोम्बोलो; अवरोधक तट (barrier beach); तटीय / अवरोधक
भित्ति, एटॉल, ज़ूज़ैन्थेली, तरंगरोधक (breakwater); क्राउन-ऑफ़-थॉर्न्स तारामछली; श्वसन मूल (न्यूमैटोफ़ोर), सहारा-जड़ें;
मछलियों के पालने (nurseries); मूरिंग बॉय; प्रवाल बाग़बानी; दीर्घ ज्वार; चट्टानी कवच (रिपरैप); गेबियन; सैंड मोटर (रेत का
इंजन); टीलों का पुनर्जीवन; तटरेखा प्रबंधन योजना and its four policies; जलमार्ग for the reef channel; सिद्र (Cyclone Sidr,
new in the book).

### CONTENTS CHANGES

None. The lesson titles are the plan lines, and every key word is written as the contents give it.

### ENGLISH SLIPS

None found.

### Shared terms (for ge-1214-c07 to agree)

mangrove मैंग्रोव (mangrove forest मैंग्रोव का जंगल); grey mangrove ग्रे मैंग्रोव; red mangrove लाल मैंग्रोव; prop roots
सहारा-जड़ें ("मेहराब जैसी मुड़ी सहारा-जड़ें"); breathing roots साँस लेने वाली जड़ें, pneumatophores श्वसन मूल (न्यूमैटोफ़ोर);
nurseries for fish मछलियों के पालने; storm surge तूफ़ानी लहर (as geography 12-14 chapter 6); Sundarbans सुंदरबन; Cyclone
Amphan अम्फान, Sidr सिद्र; shrimp ponds झींगा तालाब (झींगों और मछलियों के तालाब); oil palm ऑयल पाम; timber इमारती लकड़ी;
charcoal लकड़ी का कोयला; carbon store कार्बन का भंडार / कीचड़ में कार्बन जमा; between low and high tide भाटे और ज्वार के
बीच; estuary ज्वारनदमुख; salt marsh खारा दलदल; coral प्रवाल, coral reef प्रवाल भित्ति, polyp पॉलिप, bleaching विरंजन;
algae शैवाल; Great Barrier Reef ग्रेट बैरियर रीफ़; the Gulf खाड़ी; UAE यूएई; habitat आवास; wildlife वन्य जीव. The coast
chapter has no creek (जलधारा in ge-1214-c07 does not meet a different word here) and no crocodile or tiger.

### Shared terms, checked across the two chapters

Both chapters now agree: मैंग्रोव, ग्रे मैंग्रोव, roots that prop them up (मेहराब जैसी मुड़ी जड़ें / सहारा-जड़ें), मछलियों के
पालने, तूफ़ानी लहर (storm surge, as ge-1214-c06), सुंदरबन, झींगा तालाब (झींगों और मछलियों के तालाब), ऑयल पाम, इमारती लकड़ी,
लकड़ी का कोयला (ge-1214-c07 l5 board now says so too), भाटे और ज्वार के बीच, शैवाल, खाड़ी (the Gulf), आवास, यूएई. Creek
(जलधारा), crocodile (मगरमच्छ) and tiger occur only in ge-1214-c07.

## CONTENTS CHANGES

Exact lines `lang book path : old => new`; each old text occurs exactly once at its path (checked). Nothing in the
contents of ge-1214-c07 or ge-1517-c07 needs a change (lesson titles = plan lines; key words as the contents give them).
The crocodile slip in science 12-14 chapter 6 (मगर्मच्छ; the standard spelling, and science 3-5, 6-8 and 9-11, write
मगरमच्छ; no other file in content/ has मगर्मच्छ):
hi science-12-14 chapters.sc-1214-c06.lessons[2].pages[1].text : मगर्मच्छों => मगरमच्छों
hi science-12-14 chapters.sc-1214-c06.lessons[2].tutor.prepare : मगर्मच्छ => मगरमच्छ
hi science-12-14 chapters.sc-1214-c06.test[4].explain : मगर्मच्छों => मगरमच्छों

## ENGLISH SLIPS

None found in either chapter (figures checked: the climate sums and ranges, 309 ÷ 12, 2 220 and 2 200 mm, 95 per cent,
the FAO mangrove figures 677 000 − 393 000 = 284 000 ha, INPE 27 800 / 4 600 / 13 000 km², Iceland 103 000 km²,
hectares to km², the latitudes and heights of Quito, Guayaquil, Bergen, Moscow and Kilimanjaro).
