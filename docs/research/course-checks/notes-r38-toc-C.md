# Round 38 contents batch C (history): hi-911-c14, hi-1214-c14, hi-1517-c14, hi + gu

All six drafts are updated to the written English (`WORK/toc/en/<id>.json`): title, bigIdea, learn, plan, words (every key word with a meaning, same order and count as the English), hardPart, teachTip. `book` and `intro` unchanged.

Check: the repo `check-draft` still reads the PLANNED English, so I checked with `checkDraft` from scripts/course-i18n.ts against the repo books with the three chapters swapped in memory for `WORK/en/<id>.json` (`SCRATCH/tocC-tmp/chk.ts`, writes nothing). All six print ok. Drafts were written through `SCRATCH/tocC-tmp/merge.mjs` (replaces only `chapters.<id>`, checks list lengths).

Every key word was looked up with find-term and the key-word table (scripts/key-words.ts keyWordTable, via tools/kw-tocB.ts).

## hi-911-c14 After Rome (11 words, was 8)
hi / gu, in English order:
- medieval: मध्यकालीन / મધ્યયુગીન (medieval) NEW key word (running-text form of hi-1214-c03)
- early medieval: आरंभिक मध्यकालीन / પ્રારંભિક મધ્યયુગીન (early medieval) NEW. Chosen to pair with आरंभिक आधुनिक / પ્રારંભિક આધુનિક (hi-1517-c14). The title now says आरंभिक मध्यकालीन / પ્રારંભિક મધ્યયુગીન too (planned draft: शुरुआती / શરૂઆતના).
- kingdom: राज्य / રાજ્ય (kingdom) (SENSES already lists it)
- Byzantine: बाइज़ेंटाइन / બાયઝેન્ટાઇન (Byzantine) (as hi-911-c09)
- Viking: वाइकिंग / વાઇકિંગ (Viking) NEW key word (running text form)
- settler: बसने वाला / વસાહતી (settler) (as hi-911-c15)
- raid: धावा / ધાડ (raid) NEW key word (running text hi-1214-c04: धावे / ધાડ); raiders धावा बोलने वाले / ધાડપાડુઓ
- dynasty: राजवंश / રાજવંશ (dynasty)
- chronicle: वृत्तांत (chronicle) / વૃત્તાંત (chronicle) NEW key word (as hi-1214-c03 running text). The name "Anglo-Saxon Chronicle" stays एंग्लो-सैक्सन क्रॉनिकल / ઍંગ્લો-સૅક્સન ક્રૉનિકલ (hi-1517-c01).
- border: सीमा / સરહદ (border)
- historical map: ऐतिहासिक नक्शा / ઐતિહાસિક નકશો (historical map) (as hf-maps-through-time) NEW in this chapter
- Title "invaders": आक्रमणकारी / આક્રમણકારો (history-9-11 c05 form; planned hi had हमलावर).
- Names: शार्लमेन / શાર્લમેન (Charlemagne, new), आइनहार्ड / આઇનહાર્ડ (Einhard, new), अल-इदरीसी / અલ-ઇદ્રીસી (al-Idrisi, new), प्रोकोपियस / પ્રોકોપિયસ, जस्टिनियन / જસ્ટિનિયન, हागिया सोफ़िया / હાગિયા સોફિયા, कॉन्स्टेंटिनोपल / કૉન્સ્ટન્ટિનોપલ, श्रीविजय / શ્રીવિજય, तांग / તાંગ, गुप्त / ગુપ્તો, फ़्रैंक / ફ્રૅન્ક લોકો, स्कैंडिनेविया / સ્કૅન્ડિનેવિયા.
- CE ईसवी / ઈ.સ. (before the number); the 700s 700 वाली सदी / 700ની સદી (a century); monks भिक्षु / સાધુ (as hi-1214-c03); about = લગભગ in gu.
- No Berbers or barbarians in the contents (the lessons quote 'barbarian' only as an enemy's word; nothing to carry here).

## hi-1214-c14 The First World War (14 words, was 8)
- alliance: गठबंधन / ગઠબંધન (alliance) NEW key word. gu CHANGED from the planned જૂથબંધી to ગઠબંધન: the meaning is "an agreement between countries", and ge-1517-c04 writes International Solar Alliance as ગઠબંધન. Reviewer may prefer GSEB's જૂથબંધી (alliance system); either way one word.
- militarism: सैन्यवाद / લશ્કરવાદ; imperialism: साम्राज्यवाद / સામ્રાજ્યવાદ (NEW in this chapter); nationalism: राष्ट्रवाद / રાષ્ટ્રવાદ
- trigger: चिंगारी / તાત્કાલિક કારણ (trigger) (as hi-1214-c02, hf-causes) NEW in this chapter
- Western Front: पश्चिमी मोर्चा / પશ્ચિમી મોરચો (Western Front) NEW key word (hi-1517-c07 running text)
- trench: खाई (trench) / ખાઈ (trench) NEW key word
- no man's land: नो मैन्स लैंड (no man's land) / નો મૅન્સ લૅન્ડ (no man's land) NEW, a loan word (no settled native term; it does not show its own answer for practice "What was no man's land?").
- home front: घरेलू मोर्चा / ઘરઆંગણું (home front)
- conscription: अनिवार्य सैन्य भर्ती / ફરજિયાત લશ્કરી ભરતી (conscription) NEW key word (planned form kept)
- propaganda: प्रचार / પ્રચાર (propaganda) NEW in this chapter
- rationing: राशनिंग (rationing) / રેશનિંગ (rationing) NEW key word (hi-1517-c07 running text)
- armistice: युद्धविराम / યુદ્ધવિરામ (armistice) NEW key word. D-206 RISK: lesson 5 page 1 check asks "What is an armistice?" and युद्धविराम / યુદ્ધવિરામ ("war-stop") gives the answer away; the lesson translator should ask with the English word armistice and gloss it once on that page.
- commemoration: स्मरण समारोह / સ્મરણ-સમારોહ (commemoration)
- great powers बड़ी शक्तियाँ / મોટી સત્તાઓ (house rule); millions died दसियों लाख लोग मारे गए / કેટલાય મિલિયન લોકો; Qingdao चिंगदाओ / છિંગદાઓ (Qing house forms; never ચિંગ); Gallipoli गैलीपोली / ગૅલિપોલી; Flanders फ़्लैंडर्स / ફ્લૅન્ડર્સ; Sarajevo साराजेवो / સારાયેવો; तरीका (house spelling, not तरीक़ा).

## hi-1517-c14 A long story (11 words, was 8)
- theme: विषय (theme) / વિષય (theme): the second sense already listed in house-glossary senses (hi विषय-वस्तु|विषय, gu મધ્યવર્તી વિચાર|વિષય), so no new SENSES line.
- thematic study: विषयगत अध्ययन (thematic study) / વિષયલક્ષી અભ્યાસ (thematic study) NEW (as thematic map विषयगत नक्शा / વિષયલક્ષી નકશો)
- era: युग / યુગ; literacy: साक्षरता / સાક્ષરતા (NEW in this chapter); turning point: मोड़ / વળાંક-બિંદુ; trend: रुझान / વલણ; continuity: निरंतरता / સાતત્ય
- pace of change: बदलाव की रफ़्तार (pace of change) / પરિવર્તનની ગતિ (pace of change) NEW key word (running text of history-12-14 and 15-17)
- factor: कारक / પરિબળ (SENSES already lists it)
- significance: महत्व / મહત્ત્વ; long-term: दीर्घकालिक / લાંબા ગાળાનું
- Americas अमेरिकी महाद्वीप / અમેરિકા ખંડો; technology तकनीक / ટેક્નોલૉજી (book forms); criteria मानदंड / માપદંડો; about = લગભગ in gu.

## SENSES
None new (theme, kingdom, factor already listed).

## Doubts
- gu alliance ગઠબંધન vs the planned જૂથબંધી (see above).
- no man's land as a loan word in both languages.
- armistice युद्धविराम / યુદ્ધવિરામ: D-206 risk for the lesson 5 page 1 check.

## ENGLISH SLIPS
None found in the contents.
