# Round 36 recheck notes: hi, batch sci-young (sc-68-c12, sc-911-c12)

Second reader. Originals kept in tr/hi/<id>.orig/. Fix lists applied with tools/rc-fix.mjs are in rc-hi-sci-young/.
check-draft: both chapters ok after the fixes. Board lines all within 140 characters.

## sc-68-c12 (851 texts, 13 changed, 0 wrong answers)

- l1 activity.safety: "never look into the torch" was टॉर्च के अंदर कभी मत देखो (inside the torch) -> कभी सीधे टॉर्च की रोशनी में मत देखो. (safety, meaning)
- l2 activity.safety, l3 activity.safety: the same fix. (safety, meaning)
- l2 tutor.steps[0]: टॉर्च के अंदर कभी नहीं -> टॉर्च की रोशनी में कभी नहीं. (meaning)
- l5 pages[1].text and board[2]: "never look straight into a lamp or a torch" के अंदर -> की रोशनी में सीधे. (safety, meaning)
- l2 practice[7].options[0]: कम से कम रोशनी (= the least / at least) -> कम, और कम रोशनी ... जब तक कि अपारदर्शी न हो जाए ("less and less"). (meaning)
- l2 pages[4].text: lamp "cover" ढक्कन (a lid) -> आवरण. (word choice)
- l4 pages[2].text: "at the same slant, on the other side" दूसरी तरफ़ से (could read as from behind the mirror) -> पर दूसरी ओर को. (meaning)
- l4 pages[3].text, board[3], check.options[0], check.explain: spoon "upside down" was bare उलटा, the same word the lesson uses for mirror writing (left-right swapped), so option 2 "exactly like a flat mirror" could also read as उलटा -> ऊपर-नीचे उलटा. (answer clarity, meaning)
- Safety lines read in full: Sun (never, not for a moment, not with sunglasses, never through binoculars/telescope/camera/lens, never in a mirror or shiny water, never bounce sunlight), torch and mirror light never into anyone's eyes not even a pet's, no lasers at all, plastic (acrylic) mirror only never glass, outdoors only with the adult. All complete.

## sc-911-c12 (881 texts, 91 changed, 0 wrong answers)

Open/closed switch. No earlier hi science chapter (9-11, 12-14, 15-17) has open or closed switches in its full text
(find-term and a grep of hi-science-*.json: none), so nothing to match. The translator used the NCERT pair खुला (open)
/ बंद (closed) and added ऑन/ऑफ़ on some lines. In everyday Hindi स्विच बंद करना = switch OFF, and खोलना can be
heard as switch ON (पंखा खोलो), so I made it one rule across the chapter:
- every closed-switch state or action is बंद (ऑन): स्विच बंद (ऑन) करो, क्या स्विच बंद (ऑन) है?, बंद (ऑन) स्विच;
- every open-switch action is खोलो (ऑफ़ करो) and the open state on the teaching pages and boards खुला (ऑफ़);
- बंद is never used for off in this chapter any more: on/off of a circuit, a current or an electromagnet is ऑन/ऑफ़
  (l1 pages[1], board[4], pages[3].check.explain, practice[0]/[1].explain; l5 hook, pages[4], board[0], check option and
  explain, practice[0].explain, remember[2], tutor.steps[5]); l5 pages[0] "switched the current off" -> धारा रोकी;
- l1 practice[4].question asks what a closed switch does: written जब स्विच बंद होता है, यानी खुला नहीं होता, so the word
  is clear without giving the answer more than the English does.
- test[8].options[2] "Open the switch while lifting" -> स्विच खोलकर (ऑफ़ करके), so it cannot be read as switching on (a second right option).
- test[9].question and every "close the switch for a few seconds" line -> बंद (ऑन).
(kind: meaning, safety, answer clarity; about 80 of the 91 changes)

Other fixes:
- l5 hook, pages[4].check.explain: the crane driver was चालक, which is the chapter's key word for a conductor -> क्रेन चलाने वाला. (house word clash)
- l3 the free test clips were ख़ाली क्लिप next to ख़ाली जगह (the gap) -> बिना जुड़े क्लिप (pages[2].text, board[0], activity.steps[0],[1],[3], safety). (word choice)
- l3 examples[1].steps[2]: "its painted surface insulates it" was translated as the paint making the tin an insulator -> उसकी रंगी हुई सतह पर कुचालक परत है. (meaning)
- l3 practice[7].explain: उसे उसे छूना -> उसे वह केबल नहीं छूनी चाहिए. (grammar)
- l1-l5 activity.safety: "the adult puts the cells away" was सेल कोई बड़ा ही रखकर आता है (goes and puts) -> सेलों को कोई बड़ा ही संभालकर रख देता है. (style)
- Safety lines read in full: 1.5 to 9 V cells only, never the mains, socket, plug, charger or anything that plugs into the wall,
  never open a cell/toy/device, no phone or laptop batteries, never a wire straight across a cell, the adult checks every
  circuit before switching on, open the switch before changing or fixing, warm -> switch off and tell the adult, wet hands
  never near the mains, damaged cable never touched, few seconds only for the electromagnet, nail held by its head. All complete.

## CONTENTS CHANGES

- hi sc-911-c12 words[स्विच].meaning : ...ताकि परिपथ बंद या चालू हो => ...ताकि परिपथ ऑफ़ या ऑन हो  (बंद must not mean off in this chapter: the lessons use बंद for a closed = ON switch)
- hi sc-911-c12 words[विद्युत चुंबक (electromagnet)].meaning : उसे चालू और बंद किया जा सकता है => उसे ऑन और ऑफ़ किया जा सकता है

## ENGLISH SLIPS

- None that change a fact or an answer. I agree with the translator's minor note (sc-911-c12 l4 page 2 "a bulb marked with
  about the battery's voltage, or more" while the l4 activity runs 2.5 V bulbs on 3 V): about the same, so it works; the lead may
  drop "or more" or keep it.

## For a native reviewer

- The switch rule: बंद (ऑन) / खोलो (ऑफ़ करो). Does it read naturally to a parent, or would जुड़ा हुआ for closed be better?
- ऊपर-नीचे उलटा for upside down (spoon); आम चमक for normal brightness; बिना जुड़े क्लिप for the free test clips.
- बटर पेपर (greaseproof paper), घिसा हुआ धुँधला काँच (frosted glass), स्लेटी 'सीसा' (pencil lead), क्रोड (core).
