# Round 38 contents batch D (geography): ge-911-c14, ge-1214-c14, ge-1517-c14, hi + gu

All six drafts are updated to the written English (`WORK/toc/en/<id>.json`, which is the same as `WORK/en/<id>.json` in title, bigIdea, learn, plan, words, hardPart and teachTip). Every key word has a meaning. `book` and `intro` are unchanged.

check-draft: the repo's own `check-draft` still reads the PLANNED English (it says "words: needs 9 entries" until merge-en.ts puts the written chapter in the repo). So I checked with the same `checkDraft` from scripts/course-i18n.ts, run against the repo books with the three chapters swapped for `WORK/en/<id>.json` in memory (script at `SCRATCH/tD/chk.ts`, which writes nothing). All six print ok. The repo command will print ok once the English is merged.

Key words: every one was looked up with find-term and with the key-word table (scripts/key-words.ts keyWordTable, steps + books). The words already in use are kept as they are.

## ge-911-c14 Trade and connections (14 words, was 9)
hi / gu, in English order:
- trade: व्यापार / વેપાર (trade) (as before)
- goods: सामान / માલ (goods) (as before)
- services: सेवाएँ / સેવાઓ (services) (from step gf-local-area) NEW in this chapter
- import: आयात / આયાત (import); export: निर्यात / નિકાસ (export)
- country of origin: मूल देश / મૂળ દેશ (country of origin). NEW key word. This was already the running-text form (the old teachTip; ge-1517-c10).
- food miles: खाद्य मील (food miles) / ખાદ્ય માઇલ (food miles). NEW key word, a coined term (not in the book before). A reviewer should check it. The other choice is to write फ़ूड माइल्स / ફૂડ માઇલ્સ as a loan word.
- transport: यातायात / વાહનવ્યવહાર (transport)
- container: कंटेनर / કન્ટેનર (as ge-68-c12) NEW in this chapter
- port: बंदरगाह / બંદર (port); route: रूट / માર્ગ (route)
- trading partner: व्यापार साझेदार / વેપારી ભાગીદાર (trading partner). The planned draft had only "partner", as साझेदार / ભાગીદાર (partner). Now it is the same word as the key word "trade partner" in ge-1517-c14. History running text writes व्यापारिक साझेदार; the key word stays व्यापार साझेदार to match ge-1517-c14.
- connection: जुड़ाव / જોડાણ (connection)
- fair trade: उचित व्यापार (fair trade) / ન્યાયી વેપાર (fair trade) (as ge-1517-c10) NEW in this chapter
- "lorry" is ट्रक / ટ્રક; "tins" is डिब्बे / ડબ્બા; "jobs" is काम-धंधे / કામધંધા.

## ge-1214-c14 Climate change: evidence and causes (13 words, was 8)
- climate: जलवायु / આબોહવા (climate) NEW in this chapter
- climate change: जलवायु परिवर्तन / આબોહવા પરિવર્તન (climate change)
- Ice Age: हिमयुग (Ice Age) / હિમયુગ (Ice Age). "Last glacial period" in the meaning: hi पिछला हिमनदीय काल (as ge-1517-c04); gu છેલ્લો હિમનદીય સમયગાળો. ge-1517-c04 gu writes છેલ્લો હિમયુગ in that place; I used હિમનદીય so the meaning does not just repeat the key word.
- ice core: हिम क्रोड (ice core) / બરફનો નમૂનો (ice core) (as ge-1517-c04) NEW in this chapter
- greenhouse effect: ग्रीनहाउस प्रभाव / ગ્રીનહાઉસ અસર (greenhouse effect)
- greenhouse gas: ग्रीनहाउस गैस / ગ્રીનહાઉસ વાયુ (greenhouse gas) NEW in this chapter
- carbon dioxide: कार्बन डाइऑक्साइड / કાર્બન ડાયૉક્સાઇડ (carbon dioxide)
- fossil fuel: जीवाश्म ईंधन / અશ્મિભૂત બળતણ (fossil fuel). "Millions of years" is दसियों लाख सालों / કેટલાય મિલિયન વર્ષોમાં (house rule).
- emissions: उत्सर्जन / ઉત્સર્જન (emissions)
- ppm: पीपीएम (ppm) / પીપીએમ (ppm). NEW key word. A bare "ppm" is refused as "not in the script". I wrote it out in letters rather than as प्रति मिलियन भाग, because the test asks "What does ppm mean?" (D-206). The meaning says प्रति मिलियन भाग (parts per million) / મિલિયન દીઠ ભાગ (parts per million), with "every million" as हर एक मिलियन / દર એક મિલિયન, never दस लाख.
- sea level: समुद्र तल (sea level) / દરિયાની સપાટી (sea level)
- mitigation: शमन / શમન (mitigation)
- adaptation: अनुकूलन / અનુકૂલન (adaptation) NEW in this chapter. This is the climate sense, but ge-1517-c04 and gf-climate-change already use the same word for it, so it needs no SENSES line.
- The Sun safety line in the teachTip is whole, in the house wording of sc-68-c13 (the adult form न देखें in hi; gu ન જુઓ). Hot is गर्म everywhere. The planned draft's गरम is removed.
- "Since the 1800s" is 1800 वाली सदी / 1800ની સદી. 11,700 and 30 are kept as digits. The planned draft's "jar" is changed to "bottle" as the English now says: बोतल / બોટલ (the book's gu spelling). "Windowsill" is खिड़की की चौखट / બારીની પાળી (as the books write it).

## ge-1517-c14 Your country: people, economy and challenges (14 words, was 8)
- region: क्षेत्र / પ્રદેશ (region)
- relief: उच्चावच (relief) / ભૂપૃષ્ઠ (relief) (as ge-1214-c01) NEW in this chapter
- population distribution: जनसंख्या वितरण / વસ્તી વિતરણ (population distribution)
- population density: जनसंख्या घनत्व / વસ્તી ગીચતા (from step gf-population) NEW in this chapter
- census: जनगणना / વસ્તી ગણતરી (from steps) NEW in this chapter
- urbanisation: शहरीकरण / શહેરીકરણ (urbanisation) NEW in this chapter
- migration: प्रवास / સ્થળાંતર (migration)
- economy: अर्थव्यवस्था / અર્થતંત્ર (economy)
- economic sector: आर्थिक क्षेत्र / આર્થિક ક્ષેત્ર (economic sector). NEW key word, the running-text form of ge-1214-c12 and ge-1517. In Hindi the key word region (क्षेत्र) and sector (आर्थिक क्षेत्र) share क्षेत्र, as NCERT does. They are different English key words, so there is no conflict in the check, but a reviewer may want to look.
- regional inequality: क्षेत्रीय असमानता / પ્રાદેશિક અસમાનતા (regional inequality)
- infrastructure: बुनियादी ढाँचा / માળખાકીય સુવિધાઓ (infrastructure)
- environmental challenge: पर्यावरणीय चुनौती / પર્યાવરણીય પડકાર (environmental challenge)
- trade partner: व्यापार साझेदार / વેપારી ભાગીદાર (trade partner)
- remittance: धन-प्रेषण (remittance) / રેમિટન્સ (remittance) (as ge-1214-c10) NEW in this chapter
- "Sketch map" is हाथ से बना कच्चा नक्शा / રેખાચિત્ર-નકશો; "pie chart" is पाई चार्ट / વર્તુળ આલેખ; "UN" is संयुक्त राष्ट्र (UN) / સંયુક્ત રાષ્ટ્ર (UN). The plan line "Links with the world" stays દુનિયા સાથેના સંબંધો (gu), as the planned draft had it.

## SENSES
None. No English key word here needed a second word.

## Doubts (for the reviewer)
- food miles is a coined term: खाद्य मील / ખાદ્ય માઇલ.
- ppm is written out in letters: पीपीएम (ppm) / પીપીએમ (ppm).
- gu ice core બરફનો નમૂનો ("ice sample") is the book's existing key word. It is kept, but it is loose.
- D-206, for the lesson translators. The test asks "What is a trading partner?", "What does 'country of origin' mean on a label?", "What is population distribution?", "What is regional inequality?" and "What is a census?". The key words व्यापार साझेदार / વેપારી ભાગીદાર, मूल देश / મૂળ દેશ and the others are about as open as the English words. No option should simply repeat them.

## ENGLISH SLIPS
None found in the contents.
