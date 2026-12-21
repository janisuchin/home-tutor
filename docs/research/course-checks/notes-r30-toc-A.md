# rc-toc-A: second reading of the history chapter 8 contents (hi-35-c08, hi-68-c08, hi-911-c08), hi and gu

Backups: toc/<lang>/<id>.orig.json (six, taken before reading). Every text compared with toc/en/<id>.json
(meaning, numbers, names, house words, the plan lines as lesson titles); every key word looked up in the key-word
table (scripts/key-words.ts keyWordTable, read only) and with find-term; every meaning checked against how the
chapter's English lessons use the word (history-3-5.json, history-6-8.json, history-9-11.json). `book` and
`intro` equal the repo; list lengths match the English; every key word has a meaning. check-draft: ok on all six.

Texts compared: hi-35-c08 33 per language; hi-68-c08 35; hi-911-c08 35 (206 in all).

## Fixes (one line each)

- hi-911-c08, gu, words[2] (democracy) meaning: "અંગ્રેજી શબ્દ ગ્રીક શબ્દો ... પરથી બન્યો છે" read as "an English
  word comes from ..."; now "આ અંગ્રેજી શબ્દ ..." (this English word, the gloss beside it), as the philosopher
  meaning already says.

No other change: the other 205 texts are right.

## The translator's doubts, settled

- pioneer: KEEP hi अग्रणी, gu પહેલ કરનાર. Neither was a key word before. Gujarati અગ્રણી is already used 12 times
  in the app for "leading, prominent" (અગ્રણી સેનાપતિ, અગ્રણી બોલ્શેવિકો), so it cannot be pioneer; પહેલ કરનાર
  ("the one who goes first") fits the meaning "one of the first people to do something new" and the lesson's
  "A pioneer is one of the first people ...". Hindi अग्रणी is used nowhere else in the app, is the dictionary word
  for pioneer, and the meaning line fixes the sense.
- life story gu: KEEP જીવનની વાર્તા. No key word clash (life story was no key word before). It is the class book's
  main running form (hi-35-c01, 18 uses; the step teach file), builds on the key word story = વાર્તા, and matches
  Hindi जीवन की कहानी. For the lead: hi-35-c03's running text writes જીવનકથા (about 5 uses), and the round-24
  review list mentions જીવનકથા as "the house word" (it is not in house-glossary.json).
- explorer: KEEP hi खोजकर्ता, gu શોધખોળ કરનાર: the book's most used running forms (ge-35-c01, ge-68-c03,
  hi-1214-c09; hi also ge-68-c02), apart from inventor आविष्कारक / શોધક. For the lead: gu running text writes
  શોધક (the inventor key word) for explorer in ge-68-c02 (hook) and sc-68-c02 ("Be a kind explorer", the
  explorer rules); not key words there, so not changed.
- fairness (plan line 3): KEEP hi निष्पक्षता, gu ન્યાયીપણું: the app's forms for fairness (35 and 22 uses,
  hi-1517-c02 and c04 among them), tied to the key word fair निष्पक्ष / ન્યાયી (keyWordChoices: निष्पक्ष).
  unfair in the campaigner meaning: hi अन्याय भरी (as hi-1214's Montgomery lines), gu અન્યાયી (the book's form).
- Zeus ज़ीउस / ઝિયસ and helot हेलोट / હેલોટ: KEEP. No earlier use anywhere in content/i18n; plain phonetic forms.
- Olympics: KEEP hi ओलंपिक (the app's spelling, 12 uses) and gu ઑલિમ્પિક રમતો (ઑલિમ્પિક, 12 uses, reads as an
  adjective alone; the book writes ઑલિમ્પિક રમતો for the Olympic Games; ઑલિમ્પિક્સ appears once, hi-1517).
- citizen: right in both. "a full member" = पूर्ण सदस्य / પૂર્ણ સભ્ય; "only free men with Athenian parents were
  full citizens who could vote" = सिर्फ़ वे आज़ाद पुरुष पूर्ण नागरिक थे जिनके माता-पिता एथेंस के थे, और वही वोट
  दे सकते थे / ફક્ત એવા સ્વતંત્ર પુરુષો જ પૂર્ણ નાગરિક હતા જેમનાં માતા-પિતા એથેન્સનાં હતાં, અને તેઓ જ મત આપી
  શકતા; matches lesson 3 page 4 (full citizen, both parents from 451 BCE).

## Key words checked against the book (all as the book already writes them)

- hi-35-c08: place जगह / જગ્યા (house-glossary senses beside स्थान / સ્થાન), city शहर / શહેર, town क़स्बा /
  નગર, village गाँव / ગામ, street गली / શેરી, old पुराना / જૂનું, building इमारत / મકાન, special ख़ास / ખાસ,
  story कहानी / વાર્તા, map नक्शा / નકશો.
- hi-68-c08: significant महत्वपूर्ण / મહત્ત્વનું, achievement उपलब्धि / સિદ્ધિ, inventor आविष्कारक / શોધક,
  fossil जीवाश्म / અશ્મિ, campaigner आंदोलन चलाने वाला / લડત ચલાવનાર, fair निष्पक्ष / ન્યાયી, remember याद करना /
  યાદ કરવું (meaning worded as hi-68-c07); new: explorer, pioneer, brave बहादुर / બહાદુર, life story.
- hi-911-c08: city-state नगर-राज्य / નગર-રાજ્ય, colony उपनिवेश / સંસ્થાન (meaning: a new settlement = the
  settlement key word बस्ती / વસાહત), democracy लोकतंत्र / લોકશાહી, citizen नागरिक / નાગરિક, legacy विरासत /
  વારસો; new: assembly सभा / સભા (the book's word for assemblies, hi-1214 kuriltai, hi-1517), Athens, Sparta,
  helot, Olympics, philosopher दार्शनिक / તત્ત્વચિંતક (the app's philosophy-area word; for the lead: hi-1517
  running text writes ફિલસૂફ twice for Hannah Arendt). The Gujarati 9-11 words keep their "(english)" gloss, as
  every other 9-11 chapter. BCE dates as the book: 776 ईसा पूर्व / ઈ.સ. પૂર્વે 776.

## SENSES

None.

## ENGLISH SLIPS

None found.
