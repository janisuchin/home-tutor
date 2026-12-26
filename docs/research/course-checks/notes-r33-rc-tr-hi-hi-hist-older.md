# Recheck notes: hi, batch hi-hist-older (hi-1214-c10, hi-1517-c10)

Every text compared with the English line by line (all five lessons and the test of each chapter); every question
worked from the Hindi before looking at the answer (answer index 0 everywhere; the Hindi option 0 is the one right
option, no other option reads as right, options in the English order). check-draft: ok for both after the fixes.
Originals kept in tr/hi/<id>.orig/.

hi-1214-c10: 881 texts compared, 49 changed, 0 wrong answers.
hi-1517-c10: 892 texts compared, 20 changed, 0 wrong answers.

## Doubts settled

- (a) Million with no digit: TR-BRIEF refuses दस लाख for a million, so एक मिलियन / एक मिलियन से ज़्यादा / नौ मिलियन
  are kept (15-17 c08 already writes नौ मिलियन, c05 डेढ़ मिलियन). millions दसियों लाख, many tens of millions कई करोड़,
  hundreds of thousands लाखों, half a million पाँच लाख: all as the brief says. FOR THE LEAD: older merged lines still
  write a million as दस लाख: history-12-14 c03 (board "लगभग दस लाख लोगों वाले शहर"), c04 (Merv / the Mongols, 3 lines),
  history-15-17 c07 ("More than a million people died there"). Not changed here (repo read only).
- (b) indenture इंडेंचर: keeps D-206. 12-14 l5 asks "गिरमिटिया कौन थे?" with the right option "इंडेंचर के अनुबंधों पर";
  गिरमिट on the page would echo the option. The page explains गिरमिटिया from agreement (एग्रीमेंट, यानी अनुबंध). Kept.
- (c) "decolonisation (अंग्रेज़ी शब्द) का क्या मतलब है?" (15-17 l1 practice[0]): confirmed; उपनिवेशवाद का अंत spells the
  answer. The English is glossed once on l1 page 5. Same D-206 pattern as heliocentric (12-14 c08). Kept.
- (d) Names: SlaveVoyages in Latin letters as 12-14 c09 writes it (was स्लेववॉयेजेस); the database as c09 writes it,
  अटलांटिक के आर-पार गुलामों के व्यापार का डेटाबेस; shipmate 'शिपमेट' यानी जहाज़ के साथी (no earlier form, kept);
  Nanny of the Maroons मरूनों की नैनी (was नैनी ऑफ़ द मरून्स; the page keeps नैनी / क्वीन नैनी); Linggadjati लिंगाजाती
  (kept); Max Havelaar 'माक्स हावेलार' (kept); Multatuli now मुल्तातुली (dental त, as हत्ता, उतोमो).

## Fixes

hi-1214-c10
- all parts (l1, l2, l4, test; 25 lines): स्लेववॉयेजेस (SlaveVoyages) / स्लेववॉयेजेस => SlaveVoyages, as chapter 9. (house word)
- l1 warmUp.question, pages[0].text: अटलांटिक-पार गुलाम व्यापार डेटाबेस => अटलांटिक के आर-पार गुलामों के व्यापार के डेटाबेस (chapter 9 form). (house word)
- l1 pages[3].text: "दक्षिणी अमेरिका, यानी संयुक्त राज्य अमेरिका के दक्षिणी हिस्से" could read as South America; now संयुक्त राज्य अमेरिका के दक्षिणी हिस्से में. (meaning)
- l1 examples[2].steps[5], l3 examples[2].steps[5], l5 examples[2].steps[4]: निर्णय: => फ़ैसला: (the books' Judge:). (house word)
- l1 practice[7].question, l4 practice[7].question: कौन-सा निर्णय => कौन-सा फ़ैसला; test[8].question किस निर्णय का => किस फ़ैसले का. (house word)
- l2 hook: Equiano in the plain singular (वह ... हुआ था, उसका, उसने) => respectful plural (वे ... हुए थे, उनका, उन्होंने), as the rest of the chapter. (style)
- l2 pages[2].text: "nurses for the planters' families" had added children (परिवारों के बच्चों की देखभाल); now परिवारों की देखभाल करने वाले. (meaning)
- l2 examples[0].problem: "crowded together" was ठुँसे हुए (stronger than the English); now भीड़ में एक साथ. (meaning, calm voice)
- l3 practice[6].explain: भीड़ में ठुँसे होने => भीड़ में होने. (meaning, calm voice)
- l4 pages[1].text, pages[1].board[2]: ठूँसा जाता था => भरा जाता था ("how closely people were packed"; calm voice). (word choice)
- l3 goal, l5 activity.steps[0]: नैनी ऑफ़ द मरून्स => मरूनों की नैनी. (house word)
- l3 practice[1].options[0], pages[1].board[0]: "जो भाग निकले और ... आज़ाद समुदाय बनाए" lacked the agent; now "और जिन्होंने ... बनाए". (grammar)
- l5 pages[4].check.question: D-206; क्षतिपूर्ति (क्षति + पूर्ति) spells the right option (ग़लतियों की भरपाई); now "reparations (अंग्रेज़ी शब्द) का क्या मतलब है?"; explain begins "reparations, यानी क्षतिपूर्ति, का मतलब है"; the page already glosses क्षतिपूर्ति (reparations). (answer clue)
- l5 pages[4].text: UDHR Article 4 now in the official Hindi wording (D-206): 'कोई भी गुलामी या दासता की हालत में न रखा जायेगा, गुलामी-प्रथा और गुलामों का व्यापार अपने सभी रूपों में निषिद्ध होगा।' (style; official text, same spelling style as Article 14 in 15-17)
- l5 activity.steps[4]: अपने बड़े को => अपने साथ वाले बड़े को ("the adult with you"). (meaning)
- test[3].options[0]: Equiano in the respectful plural (जिन्होंने लिखा कि उन्हें). (style)

hi-1517-c10
- l1 pages[0].text, pages[0].board[1], pages[2].text, pages[2].board[4], warmUp.options[1], practice[1].options[0]: नीदरलैंड => नीदरलैंड्स (the book's form). (house word)
- l1 pages[4].text: "...कहते हैं, और इतिहासकार इसके अलग-अलग जवाब देते हैं" made the historians answer the word; now "...कहते हैं। इतिहासकार इस सवाल के अलग-अलग जवाब देते हैं।" (meaning)
- l1 examples[2].steps[4]: निर्णय: => फ़ैसला:. (house word)
- l3 pages[0].text, pages[0].board[2]: मुल्टाटुली => मुल्तातुली. (spelling)
- l3 activity.materials[1], tutor.prepare; l5 activity.materials[1], tutor.prepare: एक पटरी => एक रूलर (brief: ruler रूलर). (house word)
- l4 together[0].explain: "और 3 महीने और जनवरी 1960 तक" did not read; now "और उसके बाद 3 महीने और, जनवरी 1960 तक" (numbers kept in the English order). (grammar)
- l5 pages[2].text, practice[3].explain: "जिसके 56 सदस्य थे 2024 में" => "जिसके 56 सदस्य थे, 2024 की स्थिति में" (number order kept for check-draft). (grammar)
- l5 pages[2].text: राष्ट्रमंडल => राष्ट्रमंडल (कॉमनवेल्थ), so the question's name is on the page (the book glosses it so in chapter 6). (D-206 support)
- l5 practice[3].question: D-200/D-206; राष्ट्रमंडल (circle of nations) points at the right option (आज़ाद देशों का संगठन); now "कॉमनवेल्थ (Commonwealth) क्या है?"; explain "कॉमनवेल्थ, यानी राष्ट्रमंडल, ...". (answer clue)
- l5 pages[3].text: "साधन पहुँचे गए साध्य को आकार देते हैं" did not read; now "साधन उस साध्य को आकार देते हैं जिस तक पहुँचा जाता है". (grammar)
- test[5].explain: "51 सीटें जीतीं, 52 में से, 1955 में" => "51 सीटें जीतीं, कुल 52 में से, 1955 के चुनाव में" (as l3 page 4; number order kept). (grammar)

## CONTENTS CHANGES

None. No fix touches a lesson title, key word, big idea or learn line (the contents key words of both books were
checked: गुलाम बनाए गए, मिडल पैसेज, मरून, उन्मूलन, उपनिवेशवाद का अंत, स्वशासन, सत्ता का हस्तांतरण ... all unchanged).

## ENGLISH SLIPS

None found. All sums and date spans check (17 ÷ 54 = 0.31; 1952-1960 = 7 years 3 months; 1954-1962 = 7 years 8 months;
1945-1949 = 4 years 4 months; 1885-1947 = 62).

## For a native reviewer

- SlaveVoyages left in Latin letters (as chapter 9); 'शिपमेट' यानी जहाज़ के साथी for shipmate.
- मरूनों की नैनी for Nanny of the Maroons; लिंगाजाती; 'माक्स हावेलार'; मुल्तातुली; एवियाँ समझौते; माशुजा दिवस; कोत दिव्वार.
- reparations asked with the English word (क्षतिपूर्ति on the page); Commonwealth asked as कॉमनवेल्थ (राष्ट्रमंडल on the page).
- UDHR Article 4 in the official Hindi (जायेगा, गुलामी-प्रथा, निषिद्ध) — check against the Unicode UDHR copy.
- भरा जाता था for "packed" on the Brooks plan (calm voice; ठूँसा was stronger).
- "2024 की स्थिति में" for "in 2024" after a count (kept for the number-order check).
