# Recheck gu-toc-mathematics (Gujarati contents of the five maths class books)

I compared 1,882 texts line by line. These are the toc and toc3 contents of the 3-5, 6-8, 9-11, 12-14 and 15-17 books, checked against the English as it is now. The English matches the REPO book. The only difference is the empty meanings of the planned chapters' key words, so no English corrections were missed.

What passed with no change:
- Shape and chapter ids.
- The book intro is identical in the toc and toc3 file of each book, and its two quoted titles match the first and last chapter titles.
- Every key word (611) is the house word of the key word list.
- The numbers: check-draft ok before and after the fixes. Every maths line still works. 3 × 2 is still "3 જૂથ, દરેકમાં 2", 47 is still 4 દશક and 7 એકમ, and 8 + 5 = 8 + 2 + 3 is unchanged. So are the bounds 6.5 and 7.5, the identity x^2 + 6x + 2 = (x + 3)^2 - 7, the map scale 1 : 50 000 = 500 m, and the multipliers 1.15 / 0.8. All 234 symbol expressions are kept exactly as in the English.
- તમે forms to the adult (જુઓ, કરો, વાપરો) and બાળક for the child.
- The safety lines are at full strength: ma-35-c03 "(an adult watching)" and ma-35-c05 "big blocks ... for a child who still puts things in their mouth".
- "word problem" = શાબ્દિક દાખલો and "story problem" = વાર્તા-દાખલો are the same in every book.

## Fixes (one line each)

- ma-911-c03, learn4: "lowest common multiple" was "લઘુતમ સામાન્ય ગુણક". The house abbreviation લ.સા.અ. stands for the GSEB term લઘુતમ સામાન્ય (સાધારણ) અવયવી, so the long form did not match the short form. Changed it to "લઘુતમ સામાન્ય અવયવી (સૌથી નાનો સામાન્ય ગુણક)", which keeps the link to the house word ગુણક. I also fixed the verb agreement: શોધવો became શોધવા. (word choice)
- ma-1214-c02, word "LCM": for the same reason, the meaning "લઘુતમ સામાન્ય ગુણક: ..." became "લઘુતમ સામાન્ય અવયવી: ...". The explanation still says "...નો ગુણક હોય એવી સૌથી નાની સંખ્યા". (word choice)
- ma-68-c04, word "more than": "અમુક રકમ જેટલું મોટું" reads "as big as some amount", but the English says "bigger by some amount". Changed it to "બીજા કરતાં અમુક રકમ જેટલું વધારે". The example (12, 3, 9) is unchanged. (meaning)
- ma-68-c04, word "fewer than": same problem, "અમુક રકમ જેટલું નાનું". Changed it to "બીજાં કરતાં અમુક સંખ્યા જેટલાં ઓછાં", which is countable, like the English "for things we count". (meaning)
- ma-911-c15, learn3: "one-step and two-step equations" was "એક પગલાનાં અને બે પગલાનાં". The house word for "two-step problem" is "બે તબક્કાનો દાખલો" (ma-68-c04), and પગલું is the app's word for ladder steps. Changed it to "એક તબક્કાનાં અને બે તબક્કાનાં". (word choice)
- ma-1214-c01, word "integer": the meaning was "... એવી પૂર્ણ સંખ્યા". In GSEB books, પૂર્ણ સંખ્યા means the whole numbers 0, 1, 2, ..., which cannot be negative, so the definition contradicted the board's own term. Changed it to "ધન, ઋણ કે શૂન્ય હોઈ શકે એવી, અપૂર્ણાંક ભાગ વગરની સંખ્યા". (word choice)
- ma-1517-c04, word "integer": same problem. "પૂર્ણ સંખ્યા, જે ધન, ઋણ કે શૂન્ય હોઈ શકે" became "અપૂર્ણાંક ભાગ વગરની સંખ્યા, જે ...". (word choice)
- ma-68-c09, teachTip: the toy cubes were "ક્યુબ", but they are "સમઘન" in the same book (ma-68-c04 plan "સમઘનથી પટ્ટી સુધી"), in ma-911-c11 and in the house list (cube = સમઘન). Changed it to "સમઘનથી". "ખાંડના ક્યુબ" (sugar cubes, ma-911-c11) is an everyday name and stays. (word choice)
- ma-911-c16, teachTip: "towers of cubes" was "ક્યુબના મિનારા". Changed it to "સમઘનના મિનારા" for the same reason. (word choice)
- ma-1214-c15, plan line 2 "Frequency tables and grouped data": "grouped data" was "જૂથમાં વહેંચેલી માહિતી", but the 15-17 book (ma-1517-c14) uses the GSEB term "વર્ગીકૃત માહિતી". Changed it to "વર્ગીકૃત માહિતી". (word choice)
- ma-68-c08, bigIdea: "line up hundreds, tens and ones" was "સીધી હારમાં ગોઠવાય છે". A હાર is a row going across, but in column sums the places line up one under another. Changed it to "એકબીજાની નીચે સીધમાં ગોઠવાય છે". (meaning)
- ma-1214-c03, word "significant figure": "પહેલા શૂન્ય સિવાયના અંકથી ગણાય" could also be read as "the digits other than the first zero". Changed it to "જે શૂન્ય ન હોય એવા પહેલા અંકથી ગણાય". (style)
- ma-911-c04, word "placeholder": "સાચવતો શૂન્ય" had the wrong gender, because શૂન્ય is neuter. Changed it to "સાચવતું શૂન્ય". (style)

## Left as they are (for the native reviewer)

- **multiple and multiplier are not told apart.** The key word list gives multiple = ગુણક and also multiplier = ગુણક, and the app's existing lessons and steps use ગુણક for both. So "15 એ 5 નો ગુણક છે" (ma-68-c06, ma-911-c03) and "1.15 જેવો ગુણક" (ma-1214-c05, ma-1517-c08) use the same word. GSEB books say અવયવી for multiple, which is what the લ.સા.અ. abbreviation is built from, and they say ગુણક for multiplier. I kept the house word for every key word because the list and the app's steps set it. Suggested house change: multiple = અવયવી, multiplier = ગુણક (and multiple of ten = દસનો અવયવી). Scale factor = માપ ગુણક is consistent everywhere.
- **series = શ્રેણી (house)** is the same word as sequence. GSEB Std 11 says "શ્રેણી અને શ્રેઢી" (series = શ્રેઢી). The translator rendered the ma-1517-c07 title "Sequences and series" as "શ્રેણીઓ અને તેમના સરવાળા" so that it does not read "શ્રેણીઓ અને શ્રેણીઓ". Suggested house change: series = શ્રેઢી.
- **composite = સંયોજિત (house)** is used for composite numbers (ma-911-c03), shapes (ma-911-c11) and functions (ma-1517-c05). GSEB calls composite numbers વિભાજ્ય સંખ્યા. That would clash with divisible = વિભાજ્ય in the same chapter, so I kept the house word.
- **domain and region are both પ્રદેશ (house)**, in ma-1517-c05 and ma-1517-c04. Both match GSEB (વિધેયનો પ્રદેશ, ઉકેલ પ્રદેશ), so I left them.
- numeral and digit are both અંક (house), and degree and numerator are both અંશ (house). This is normal Gujarati school usage.
- **counters**: ma-35-c05 plan0 says "ગોટીઓ" (3-5 book, a lesson title), and the other books say "કાઉન્ટર". The app uses both ("કાઉન્ટર (ગોટી)"). This is a manipulative, not a maths term, and the plan line is a lesson title, so I left it.
- ma-1517-c13 hardPart: "the one third in the cone and pyramid formulas" is "એક તૃતીયાંશ", while "third" (a fraction) is "ત્રીજો ભાગ" in ma-68-c10. I kept it because તૃતીયાંશ is the usual word for a formula coefficient at age 15-17 and it is not that chapter's key word.
- ma-35-c09 cost = ખર્ચ (house) reads as "expense". કિંમત would fit "how much it costs" better.
- ma-35-c03 hardPart "lose track" = "ગણતરી ભૂલી જાય છે" ("forget the count") is close enough. "ગણતરીમાં ભૂલા પડે છે" would be nearer.
- Plan lines of the written chapters (c01-c06) are the lesson titles. None of them is wrong, so I did not change them.

## Key word senses

- No new sense lines are needed. Every multi-sense key word (scale, sequence, factor, product, left, first, opposite, square, exchange) uses the word of the matching sense line.
