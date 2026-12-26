# Round 33 recheck notes: hi, batch hi-hist-young (hi-68-c10, hi-911-c10)

Originals kept in tr/hi/hi-68-c10.orig/ and tr/hi/hi-911-c10.orig/. Both assembled; check-draft prints ok.
hi-68-c10: 697 texts compared, 6 changed. hi-911-c10: 778 texts compared, 11 changed. 0 wrong answers:
every question worked from the Hindi first; the right option is at the English index and is the only right one.

## Fixes

### hi-68-c10
- l1 examples[0].steps[1]: 'क्या यह आगे पहुँचती है?' (feminine, while the step before and the answer treat 'it' as the
  activity, masculine) => 'क्या यह आगे पहुँचाया जाता है?' (grammar)
- l2 examples[1].steps[3]: WONDER 'जानना चाहो:' => 'सवाल करो:', the book's see/think/wonder word (chapter 4) (house word)
- l4 pages[1].text and tutor.prepare: generic great-aunt 'दादी या नानी की कोई बहन' => 'दादा-दादी या नाना-नानी की कोई बहन',
  as chapter 2 of the book and history 3-5 chapter 5 write the generic great-aunt (house word)
- l4 together[0].question: generic 'Your great-uncle' 'तुम्हारे दादा के भाई' => 'तुम्हारे दादा या नाना के भाई', as chapter 2's
  'Your great-uncle' (house word)
- test[10].question: generic 'your grandmother' 'अपनी दादी' => 'अपनी दादी या नानी', the book's both-sides form for an
  unnamed relative (word choice)
- Kept: the named relatives in the stories take one side, as the book does for named people (history 3-5 chapter 5:
  Leo's great-uncle दादा के भाई, Lina's नाना के भाई, Maya's great-aunt नानी की बहन, Sami's दादी की बहन). The chapter's
  own story gives no side for Sana's great-uncle or Leah's Great-aunt Ruth, so सना के दादा के भाई and लीया की दादी की बहन,
  रूथ दादी stay.

### hi-911-c10
- l1 pages[2].heading: 'लोहा, चावल और नए शहर' => 'लोहा, धान और नए शहर', as the page and the board say धान for rice grown
  in the fields (one word for one thing)
- l1 pages[5].text, pages[5].board[4], examples[2].problem, together[0].question, practice[7].question, activity.steps[3]:
  Alexander was singular (पहुँचा, पहुँचता है) next to the honorific उनकी सेना / सिकंदर पहले आए; now honorific (पहुँचे,
  पहुँचते हैं), as history 9-11 chapter 8 writes Alexander (grammar)
- l2 pages[1].board[0]: 'सिकंदर का एक सेनापति, सेल्यूकस, ... पार करते हैं' => 'सिकंदर के एक सेनापति', agreeing with the
  honorific verb and the text's उनके एक सेनापति (grammar)
- l2 pages[4].board[0]: 'सेल्यूकस का राजदूत मेगस्थनीज़' => 'सेल्यूकस के राजदूत मेगस्थनीज़', honorific as everywhere else
  for Megasthenes (grammar)
- l4 pages[2].check.question (D-206): 'हरिषेण की प्रशस्ति को सावधानी से क्यों पढ़ते हैं?' => 'हरिषेण की prashasti को ...':
  प्रशस्ति means praise in Hindi and the right option is 'यह प्रशंसा है', so the Hindi word gave the answer away; now
  asked with the English word, as the practice check 'prashasti क्या है?' already does. The gloss 'प्रशस्ति (prashasti),
  यानी प्रशंसा की कविता' stays once on lesson 4 page 3 where the word is taught. The test question on what the
  prashasti tells us (answer: what the court claimed) is not given away by the word and keeps प्रशस्ति.

## Doubts settled
- (a) prashasti: see above; D-206 now applied to both checks that the word could answer.
- (b) Mahajanapada practice check: options 'महान राज्य' / 'महान नदी' / 'महान उपदेशक'; no option repeats जनपद, and महा
  hints 'great' equally for all three, as the English 'Great realm / river / teacher' does. Test question 0 (what were
  the Mahajanapadas) answers 'सोलह बड़े राज्य और गणराज्य', which repeats no part of the word. Kept.
- (c) great-aunt and great-uncle: see hi-68-c10 above.
- (d) nukta forms: content/house-glossary.json `spellings` maps नक़ल→नकल, ग़ुलाम→गुलाम, इलाक़े→इलाके, क़ाबू→काबू, so the
  dropped forms are the house forms. The repo's hi-history-6-8.json writes नकल 31 times, इलाके 5 (no nukta form);
  hi-history-9-11.json writes नकल 27, गुलाम 78, इलाके 16, इलाका 10, काबू 4, with one stray leftover: hi-911-c09
  (example answer near line 9437) 'बाद की नक़लों में' (nukta). For the lead: that should read नकलों (the glossary lists
  नक़ल and नक़ली but not the plural नक़लों, so the check does not refuse it).

## CONTENTS CHANGES
None.

## ENGLISH SLIPS
- hi-911-c10 l3 pages[3].text (fixed by the lead in the English): "at Dhauli in Odisha, near Kalinga" now "in the old land of Kalinga"; Hindi now "ओडिशा में धौली में, जो पुराने कलिंग देश में है" (was "कलिंग के पास धौली में").

## For a native reviewer
- prashasti asked in Latin in two checks; आहत सिक्के (punch-marked coins); उपासक (गृहस्थ अनुयायी) for lay follower.
- 'ईसवी सन् की 1ली और उसके बाद की सदियाँ' on the lesson 4 page 1 board for '1st centuries CE' (kept to keep the 1).
- Named relatives: सना के दादा के भाई, लीया की दादी की बहन, रूथ दादी; Kofi's grandmother दादी, Nadia's grandmother नानी.
