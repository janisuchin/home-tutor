# Recheck gu-toc-science (Gujarati contents of the five science class books)

I compared 1,984 texts line by line in 71 chapters. These are the toc and toc3 contents of the 3-5, 6-8, 9-11, 12-14 and 15-17 books. I checked them against the English as it is now, and the English matches the REPO book (intro and every chapter field), so no English corrections were missed.

What passed with no change:
- Shape: the same book, chapter ids, keys and list lengths as the English.
- The book intro is identical in the toc and toc3 file of each book, and its quoted titles match the first and last chapter titles.
- Every key word (668) is a house word of the key word list, with one exception, symbol (see "Needs a sense"). Key words are written the same way across chapters and books, apart from the listed senses (bulb = બલ્બ / કંદ, nucleus = કોષકેન્દ્ર / નાભિ).
- Numbers, units and formulas: check-draft was ok before and after the fixes, and every number appears in the English order.
- The safety lines are at full strength and as wide as the English:
  - taste only food an adult gives;
  - never look at the Sun;
  - an adult lifts the plank, an adult handles anything hot, and hot water, simmering and nail varnish are marked (adult);
  - magnets stay away from phones and cards;
  - never use the mains, AA batteries only, and the wire gets hot;
  - an adult cuts the bottle and bends the hanger;
  - a well-aired room with an adult present;
  - eye protection with an adult present.
- Known traps: none left. Respiration is not breathing, ± is "plus or minus", and a concentrated solution is not "thick".

## Fixes (one line each)

- sc-35-c01, teachTip: "a pine cone" was "પાઇનનું શંકુ ફળ" ("pine cone fruit"), but a pine cone is not a fruit. Changed it to "પાઇનનો શંકુ". (meaning)
- sc-35-c06 (toc3), learn4: "notice that" was "ધ્યાન આપવું કે". Changed it to the house word "ધ્યાનથી નોંધવું કે", as in sc-68-c13. (word choice)
- sc-68-c05 (toc3), learn0: "પતંગિયું, દેડકો અને મરઘીના" did not decline the first two nouns. Changed it to "પતંગિયા, દેડકા અને મરઘીના". (style)
- sc-68-c11, learn4: a sound getting quieter was "અવાજ ઝાંખો થતો જાય છે" (ઝાંખો is used for light). Changed it to "અવાજ ધીમો થતો જાય છે". (style)
- sc-68-c12, plan3: "Mirrors and reflections" was "અરીસા અને પ્રતિબિંબ". Changed it to the house word "અરીસા અને પરાવર્તન", as in GSEB Std 6 "પ્રકાશ, પડછાયા અને પરાવર્તન". (word choice)
- sc-911-c08, learn2: "the temperatures at which ice melts and water boils" said that water melts. Changed it to "બરફ કયા તાપમાને પીગળે છે અને પાણી કયા તાપમાને ઊકળે છે". (meaning)
- sc-911-c04 (toc3), word "respiration": the meaning said "તે શ્વાસ લેવા જેવું નથી" ("it is not like breathing"), but the English says it is not the same as breathing. Changed it to "તે શ્વાસ લેવાથી જુદું છે". (meaning)
- sc-1517-c04 (toc3), word "respiration": the same problem, "(શ્વાસ લેવા જેવું નથી)". Changed it to "(શ્વાસ લેવાથી જુદું)". (meaning)
- sc-1517-c01, word "uncertainty": "often given as plus or minus half the range of repeats" read as "half the range, as much more or less" and did not show the ± sign. Changed it to "ઘણી વાર તેને ± (વત્તા કે ઓછા) પુનરાવર્તનોના વિસ્તારનો અડધો ભાગ, એમ લખાય છે". (meaning)
- sc-1517-c10, teachTip: a strong baking-soda solution was "ઘટ્ટ દ્રાવણ" ("thick solution"). Changed it to "સાંદ્ર દ્રાવણ" (concentrated). The safety part of the line is unchanged. (meaning)
- sc-1517-c16, learn3: "in medicine and industry" was "દવા અને ઉદ્યોગમાં" ("drug and industry"). Changed it to "તબીબી ક્ષેત્ર અને ઉદ્યોગમાં". (meaning)
- sc-911-c12, learn1, plan1 and the key word "symbol": circuit symbols were "સંકેત" (the house word for a map sign). Changed them to "પ્રમાણભૂત સંજ્ઞાઓ", "પરિપથની સંજ્ઞાઓ" and "સંજ્ઞા". This is the word the 9-11 lessons ("કોષની સંજ્ઞા") and GSEB use. (word choice, 3 places)
- sc-1214-c08, learn1 and the key word "symbol": chemical symbols were "રાસાયણિક સંકેતો" and "સંકેત". Changed them to "રાસાયણિક સંજ્ઞાઓ" and "સંજ્ઞા", which matches the house compounds symbol equation = સંજ્ઞા-સમીકરણ and state symbol = અવસ્થા-સંજ્ઞા. (word choice, 2 places)
- sc-911-c15, bigIdea, learn0, learn2, learn5 and hardPart: the Sun was "સૂર્ય". Changed it to the house word "સૂરજ", as in the other books. સૂર્યમંડળ (solar system) and સૂર્યપ્રકાશ (sunlight) are house words and stay. (word choice, 5 places)
- sc-1214-c16, bigIdea and hardPart: the same problem, "સૂર્ય". Changed it to "સૂરજ". (word choice, 2 places)
- sc-1214-c03, the meanings of the key words artery, vein and capillary: "blood vessel" was "રુધિરવાહિની". Changed it to the house word "રક્તવાહિની", as in the steps. (word choice, 3 places)
- sc-1517-c03, bigIdea, plan1 and the meanings of two key words: the same problem, "હૃદય અને રુધિરવાહિનીઓ" and "રુધિરવાહિની". Changed it to "રક્તવાહિની". (word choice, 4 places)
- sc-911-c05 (toc3), word "blood vessel": the meaning named the capillaries "કેશવાહિની". Changed it to the house word "કેશિકા". (word choice)
- sc-1214-c07, learn4: "from mass and volume" was "દળ અને કદ પરથી". Changed it to the house word "દળ અને ઘનફળ પરથી", as in sc-1517-c02. (word choice)
- sc-1214-c15, bigIdea: "sound is a vibration" was "ધ્વનિ એક કંપન છે". The house word is અવાજ, so I added a gloss at first use: "ધ્વનિ (અવાજ) એક કંપન છે". (word choice)
- sc-1517-c15, learn5: "sound waves" was "ધ્વનિતરંગો". Changed it to "ધ્વનિ તરંગો (અવાજના તરંગો)". (word choice)
- sc-1214-c04 (toc3), word "dispersal": "away from the parent plant" was "પિતૃ વનસ્પતિથી". Changed it to the house word "પિતૃ છોડથી", as in sc-911-c03. (word choice)
- sc-1517-c01, word "resolution": "on a ruler" was "માપપટ્ટી પર". Changed it to the house word "ફૂટપટ્ટી પર". (word choice)
- sc-1517-c02, teachTip: the same problem, "માપપટ્ટીની બાજુમાં". Changed it to "ફૂટપટ્ટીની બાજુમાં". (word choice)
- sc-1517-c10, learn2: "a pure, dry salt that is soluble in water" was "પાણીમાં ઓગળે એવો". Changed it to the house word "પાણીમાં દ્રાવ્ય હોય એવો". (word choice)

Count: 38 text edits. By kind: meaning 7, word choice 29, style 2. There were no number, date, question or safety fixes.

## Needs a sense

- needs a sense: symbol = સંજ્ઞા (a circuit symbol or a chemical symbol). The house glossary's gu senses for symbol list only પ્રતીક and સંકેત, so the key word check may flag sc-911-c12 and sc-1214-c08 until સંજ્ઞા is added there.
- needs a sense: sound = ધ્વનિ (physics, ages 12 and up). GSEB and the app's 12-14 lessons use it (17 times). It is glossed with (અવાજ) at first use in sc-1214-c15 and sc-1517-c15.
- needs a sense: salt = મીઠું (table salt, in all five books, for example sc-35-c07, sc-911-c10 and sc-1214-c09). The house word ક્ષાર is the chemistry sense.
- needs a sense: sugar = ખાંડ (table sugar, for example sc-911-c10, sc-1214-c01 and sc-1214-c09). The house word શર્કરા is the chemistry sense.
- needs a sense: plant = વનસ્પતિ (plants as a group or kingdom, for example sc-68-c02 and sc-911-c03). Use છોડ for one plant.
- Possible house sense: volume = કદ. GSEB science books say કદ for volume, and the app's lessons do too. The house word is ઘનફળ, and I changed sc-1214-c07 to it so that it matches sc-1517-c02. If the owner prefers કદ, both chapters should change together.

## Left as they are (for the native reviewer)

- Only the house list decided between GSEB words and house words. ધ્વનિ and સૂર્ય are what GSEB books say. The house list says અવાજ and સૂરજ, so I followed the list and glossed ધ્વનિ where it stays.
- The app has two words for blood vessel. The 9-11 lessons use રુધિરવાહિની, while the steps and the 15-17 lessons use the house word રક્તવાહિની. The contents now say રક્તવાહિની everywhere. The 9-11 lessons are outside this batch.
- sc-911-c07: "millions of years" = "લાખો વર્ષ" (literally hundreds of thousands). I kept it because this is how Gujarati says it and how the app writes it everywhere (7 times in the 12-14 lessons).
- sc-1214-c09, learn1: the house list gives solute and soluble the same word, દ્રાવ્ય. So "soluble / insoluble" stays as "ઓગળે એવું / ન ઓગળે એવું", which avoids "દ્રાવ્ય, દ્રાવક, દ્રાવ્ય" in one line. Suggested house change: solute = દ્રાવ્ય પદાર્થ.
- sc-911-c02: "mould" is "બ્રેડ પર વળતી ફૂગ" ("the fungus that grows on bread"), which is narrower than the English. It is close enough for the age group.
- Minor everyday variants that are not key words: ramp = ઢોળાવ / ઢાળ, toy car = કાર / ગાડી.
- sc-1517-c05: the causative "ફેરવાવે" (glucagon makes the liver turn glycogen into glucose) is grammatical.
- The toc texts and the toc3 chapters are already live in the REPO gu science course files, so applying this batch changes live text. Gujarati lessons exist only for sc-35-c01, sc-68-c01 and sc-911-c01, and no plan line of those chapters was changed.
