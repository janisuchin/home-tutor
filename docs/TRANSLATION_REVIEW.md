# Translation review (Hindi and Gujarati)

Written for a native Hindi or Gujarati speaker who reviews the app's text, and for the person who
runs the two commands for them. All Hindi and Gujarati text in Home Tutor was drafted by AI helpers
and checked by scripts for shape, script, numbers and placeholders, but **no native speaker has read
it yet**. This page is the whole workflow (round 13, D-127).

## 1. Export the texts (the owner, on the PC)

In the project folder:

```
npm run i18n:export hi        (or: npm run i18n:export gu)
```

This writes ten CSV files per language into `i18n-review/` (the folder is not committed):

| File | What it holds | Texts per language |
|---|---|---|
| `<lang>-ui.csv` | every word on the app's screens and buttons | about 1,210 |
| `<lang>-titles.csv` | titles and one-line summaries of the most used activities (186), since round 14 of every other core activity not on a ladder (199, mostly country history and geography), and since round 16 of the 375 activities outside the core subjects (life skills, health, first aid, projects, simulations and the other areas) and the names of the 46 skill trees and their 326 nodes | about 1,890 |
| `<lang>-lessons.csv` | the LEARN IT lessons of every ladder step and the top activities | about 25,000 |
| `<lang>-practice.csv` | the practice activities of the ladder steps | about 10,000 |
| `<lang>-steps.csv` | the names of the 305 ladder steps and, since round 16, their key words, common mistakes and things to say (the `field` part of the pointer says which: `/steps/<id>/words/0`), and since round 17 each step's idea and how to teach it (`/steps/<id>/idea`, `/steps/<id>/teach`) | about 5,100 |
| `<lang>-activities.csv` | since round 17, the activity text of the 34 life-skills and 17 projects items, since round 18 of the 33 nature and animals, 31 physical education, 18 environment and 17 financial literacy items, since round 19 of the 21 technology and AI, 20 civics, 20 languages and 20 philosophy items, and since round 20 of the 20 special interests, 19 arts and creativity, 19 careers and 19 independent learning items (every area outside the core subjects except health and first aid, which stay English): steps, safety lines, the Basic, Better and Advanced versions, substitutions, the adult and certification notes, the checks and the simulations | about 5,800 |
| `<lang>-careers.csv` | since round 18, the 55 careers (title, description, three things to try at home) and the words around them: the career families (section headings), the subjects (pills) and the interests (`item` is `families`, `subjects` or `interests` and `field` the English word) | about 340 |
| `<lang>-books.csv` | since round 19, why each of the 389 books is suggested, its note for adults (191 books have one) and the 68 genre labels on the pills (`item` is the book id, or `genres` with `field` the English genre). The book titles and authors stay as published and are not in the file | about 650 |
| `<lang>-country-lessons.csv` | since round 20, the full lesson text of the 116 country history activities that are not on a ladder (the 99 of the country catalog and 17 more that already had a translated title); since round 21 also the 107 country geography activities (`ge-in-`, `ge-ae-`, `ge-gb-`, `ge-us-`, `ge-pk-`) and the 19 other core activities that had no lesson text in Hindi or Gujarati (9 science, 3 writing, 2 maths, 2 reading, 2 money and the world map and compass item; `ac-`, `re-` and `wr-` ids): hook, steps, safety lines, the Basic, Better and Advanced versions, the adult note and the checks. `item` is the activity id (`hi-in-`, `hi-ae-`, `hi-gb-`, `hi-us-`, `hi-pk-` for history) | about 4,130 |
| `<lang>-class-book.csv` | since round 24, the class books (D-170): each book's introduction and the contents of all 280 chapters (title, big idea, what the child will learn, the lesson plan, key words, what children find hard and the teaching tip), and the full text of chapters 1 to 5 of every book (100 chapters, 396 lessons: pages, board notes, worked examples, the questions with their options and explanations, the remember box, the activity with its safety line, the tutor guide and the chapter test; chapter 1 since round 24, chapter 2 of maths, science and history 3-11 since round 25, the rest of chapter 2 and chapter 3 since round 26, chapter 4 since round 27, chapter 5 since round 28). `item` is the chapter id (`ma-911-c01` is maths 9-11 chapter 1; `ma-`, `sc-`, `hi-`, `ge-` for maths, science, history and geography), or `intro` for the book's introduction | about 69,000 |

Start with `ui`, `steps` and `titles` (small and seen most), then `careers`, `books` (the notes for adults first), `activities` (its safety lines first) and `country-lessons` (dates and names first), `class-book` (the chapter 1 questions and safety lines first, then the contents), `practice`, then `lessons`. The
`lessons` and `practice` files can be filtered by the `item` column; item ids start with the subject
(`ma-`/`mf-` maths, `sc-`/`sf-` science, `re-`/`rf-` reading, `wr-`/`wf-` writing, `hi-`/`hf-`
history, `ge-`/`gf-` geography) and LEARN IT lessons have `-l-` in them.

## 2. Review (the reviewer)

Open the CSV in **Google Sheets** (File, Import, Separator: comma, and untick *Convert text to
numbers, dates and formulas*) or **LibreOffice Calc** (Character set: Unicode UTF-8, every column
type: Text). Excel changes things like 1/2 into dates; if you use Excel, import with Data, From
Text/CSV and set every column to Text.

Columns: `area`, `item`, `field` (which part of the activity, counted from 1), `english`, `translation`,
`note`, `file`, `path`.

- Change **only the translation column**. Leave every other column exactly as it is.
- Use the `note` column for anything you want to tell us (it is not imported).
- An empty translation cell means "no change", never "delete".
- Save as **CSV, UTF-8**, keeping the header row.

### House style

- Plain everyday words a parent can read aloud. Hindi: तुम to a child (देखो, लिखो), आप to an adult.
  Gujarati: the તમે forms used in the lessons (જુઓ, લખો); child screens of the app use તું.
- Gender-neutral about the child. Where Gujarati forces a gendered past tense, a slash form (ગયો/ગઈ).
- Keep every number as a digit, the same numbers as the English (2, 15, 3.5, 12:30).
- Keep anything in curly brackets exactly as it is: `{name}`, `{n}`, `{cur}` (they are filled in by
  the app; `{cur}` becomes the family's currency).
- Keep the emoji at the start of a step.
- Units in the script: सेमी, किमी, किग्रा / સેમી, કિમી, કિગ્રા.
- Reading and writing activities teach **English**. English letters, sounds, words or sentences the
  child reads, spells or writes stay in Latin letters, with a short gloss in brackets: `cat (बिल्ली)`.
- Never change what is right or wrong in a question: the answer is stored as a position, so the
  options must stay in the same order and mean the same.
- One spelling per term (round 22). `content/house-glossary.json` holds the house form of each term
  and word the helpers wrote two ways (for example ब्रिटेन, हिमनद, काग़ज़; યુકે, ડિસેલિનેશન, બોટલ), and
  the content validator refuses the other form, so a correction that writes it is refused at import.
  A gloss in brackets after the house form is fine: हिमनद (ग्लेशियर). To prefer the other form, see
  section 3.

## 3. Import the corrections (the owner, on the PC)

```
npm run i18n:import -- i18n-review/hi-practice.csv --dry-run     check only, writes nothing
npm run i18n:import -- i18n-review/hi-practice.csv               write the corrections
npm run validate && npm test                                      then commit and deploy as usual
```

The import only ever replaces texts that are already there, so it cannot add, remove or move
anything. Before writing, it checks every changed text and refuses the whole file if one of them:

- names a file that is not a Hindi or Gujarati translation file, or a place that is not a text;
- loses or adds a `{placeholder}` (or, on a screen string, loses one the English has);
- changes a number that matched the English;
- is not written in the language's script (except the screen strings, where a few names stay English);
- breaks the shape of a lesson or activity (the same check the content validator runs).

A row whose English changed since the export is skipped and listed (export again for those). After
writing, the whole content validator runs; if it finds anything, the old files are put back.

**Changing a house form.** If the reviewer prefers the other spelling of a term (say ग्लेशियर over
हिमनद), change it in `content/house-glossary.json` first: put the preferred form in `use` (or as the
value in `spellings`) and the old one in `avoid` (or as the key). Then:

```
npx tsx scripts/house-glossary.ts --fix     writes the house form in every Hindi and Gujarati file
npm run validate && npm test                then import the reviewer's files as above
```

## 4. Terms to check first

Collected from rounds 4 to 13, where the AI helpers were unsure.

**Both languages**

- [ ] Mean and average (Hindi माध्य and औसत; Gujarati મધ્યક and સરેરાશ): used consistently?
- [ ] Chance words: likely, unlikely, even chance, certain, impossible.
- [ ] Sequence and common difference; discriminant; domain and range; gradient and intercept;
      quartiles and outliers; correlation and line of best fit; turning point; BIDMAS (BODMAS in India).
- [ ] Angle names (acute, obtuse, reflex) and protractor.
- [ ] Natural selection and variation (Hindi प्राकृतिक चयन, विविधता); tectonic plate, plate boundaries,
      meander, condensation, biome, ethogram, keystone species.
- [ ] Provenance and corroboration; historiography; mitigation and adaptation; remote sensing.
- [ ] Tricolon and anaphora; story mountain; the letter closings and sign-offs in the 15-17 writing items.
- [ ] Millions given as lakh in brackets; 100 million years kept as million; card suits.
- [ ] The glosses of English words in the reading and writing activities (do they help a parent?).

**Hindi**

- [ ] सत्र used both for a school term and for a session: should a term be अवधि or टर्म?
- [ ] First-person glosses written in both forms (करता/करती): natural or better rephrased?
- [ ] Year 12 left in English; Four score glossed as कोड़ी (twenty).
- [ ] The Gitanjali lines are the helpers' own rendering, not a published translation.

**Gujarati**

- [ ] History items use તું while the 15-17 history lessons use તમે: pick one.
- [ ] Slash forms for gendered past tense (ગયો/ગઈ): acceptable, or rephrase?

**Round 13 (the practice activities of the 3-5 and 6-8 steps)**

Maths
- [ ] Shapes and objects: गोला for circle (वृत्त is the strict word); चिमटी / ચીપિયો clothes peg; सी-सॉ, हैंगर;
      दस का फ़्रेम / દસ-ખાનાં ten frame; सौ खानों वाला चौकोर / સો ખાનાંનો ચોરસ hundred square.
- [ ] Faces, edges, corners: फलक, किनारे, नुकीले कोने (शीर्ष) / સપાટી, ધાર, અણીદાર ખૂણા (શિરોબિંદુ).
- [ ] Carry and exchange: हासिल / વદ્દી; एक दहाई बदलो / એક દશક તોડો. Column labels सै, द, इ / સો, દ, એ.
- [ ] Charts: फाटक / ઝાંપો tally gate; कुंजी / ચાવી pictogram key; चित्रालेख, ब्लॉक ग्राफ़ / ચિત્રઆલેખ, બ્લોક ગ્રાફ
      (the Gujarati lessons write ચિત્ર-આલેખ).
- [ ] Clock: 25 to 4 as 4 बजने में 25 मिनट / 4 વાગવામાં 25 મિનિટ; half past 1 and 2 as डेढ़, ढाई / દોઢ, અઢી
      (the clock activity now says so).
- [ ] Tenths and hundredths: दसवें, सौवें / દશાંશ, શતાંશ (દશાંશ also means decimal); rounding गोल करना / રાઉન્ડ કરવું;
      Gujarati quarter ચોથો ભાગ in the practice items but પા in the young lessons.
- [ ] Big numbers: Read big numbers like a newsreader splits into thousands as the English does; a Hindi or
      Gujarati reader says 3 लाख 47 हज़ार / 3 લાખ 47 હજાર. Add the lakh reading?
- [ ] Names in play: मॉन्स्टर / મૉન્સ્ટર number monsters; लेडीबर्ड / લેડીબર્ડ; इल्ली / ઇયળ caterpillar;
      उनींदा भालू / ઊંઘણશી રીંછ sleepy bear; पैर पटकना / પગ પછાડવો stamp. Pile and cup labels A and B stay in Latin letters.

Science
- [ ] Static electricity स्थिर बिजली (स्टैटिक) / સ્થિર વીજળી; charges आवेश / વીજભાર.
- [ ] Tadpole बेंगची / દેડકાનું બચ્ચું (ટૅડપોલ); Gujarati ઝાલર for gills and બૂચ for cork.
- [ ] Waterproof: Hindi पानी-रोक; Gujarati વૉટરપ્રૂફ, while the Gujarati step title says પાણીરોધક: pick one.
- [ ] Fair test सही जाँच (बराबरी की दौड़ for the race) / ન્યાયી ચકાસણી; higher pitch ऊँचे सुर वाली आवाज़ /
      ઊંચા સૂરવાળો અવાજ (chosen so it is not read as loud); is eaten by के द्वारा खाया जाता है / વડે ખવાય છે.

Reading and writing
- [ ] Rhyme तुक मिलना / પ્રાસ મળવો; letter and vowel teams अक्षर-टीम, स्वरों की टीम / અક્ષર-ટીમ, સ્વર-ટીમ.
- [ ] Bossy verb: हुक्म वाला शब्द and हुक्म वाली क्रिया are both used in Hindi / હુકમનો શબ્દ.
- [ ] Finger space उँगली वाली जगह / આંગળી જેટલી જગ્યા; exclamation mark विस्मयादिबोधक चिह्न / ઉદ્ગારચિહ્ન
      (heavy words for ages 6-8?).
- [ ] Letter endings सादर / આદરપૂર્વક for Yours sincerely, શુભેચ્છાઓ સાથે for Best wishes; compound word
      संयुक्त शब्द / સંયુક્ત શબ્દ (Gujarati સમાસ?); silly sentences उल्टे-पुल्टे वाक्य / ગાંડાંઘેલાં વાક્યો.
- [ ] Drawn boxes डिब्बे / ખાનાં (three-box day, comic strip); ગુસપુસ whisper; પગલૂછણિયું mat.
- [ ] Sound spellings of the: the (द) / the (ધ). Options that are versions of one English word get the same
      gloss, so the gloss never gives the answer away: does that read well?
- [ ] The Hindi sentence-doctor summary keeps the catalogue wording कैपिटल लेटर; everywhere else says कैपिटल अक्षर.

History and geography
- [ ] Yesterday and tomorrow बीता कल / आने वाला कल; living memory जीवित याद / જીવંત સ્મૃતિ; plaque पट्टिका / તકતી.
- [ ] Map key कुंजी / સૂચિ (કી): the opens-doors wrong answer relies on key meaning both things.
- [ ] Tally टैली / ટૅલી; myth busters ग़लतफ़हमियाँ पकड़ो / ગેરસમજ પકડો; Orchard Lane as अमराई गली / આંબાવાડી;
      lake झील / તળાવ or સરોવર.
- [ ] Gujarati: the young practice items use the તમે forms, the older gu-writing-911 items use તું.

English wording the helpers noticed in round 13: decided in round 14 (D-132). Catch the globe, rice in the
dissolve hook, tops in the laundry tally and the clearer parrot treasure step were fixed in all three languages;
the dough capitals keep like a big c (the shape) and like small c (the movement) and now make Q too.

**Round 14 (titles and summaries of the other core activities, mostly country history and geography)**

Hindi
- [ ] Place and people names: Mleiha मलीहा; dhow धौ नाव; falaj फ़लज; Edhi ईधी; Ajrak अजरक; wadi वादी; khor ख़ोर.
- [ ] Lion Capital सिंह शीर्ष; Salt March दांडी मार्च; segregation नस्लीय अलगाव; glacier हिमनद.
- [ ] UK as ब्रिटेन; OS maps ओएस; the Gulf खाड़ी; Ammachi दादी.
- [ ] Big numbers: 68 मिलियन kept as in the English; millions of people as लाखों: does that read right?
- [ ] The little pearl diver नन्हा मोती-गोताखोर is masculine-generic: acceptable, or rephrase?
- [ ] The westward expansion summary says 1800 के बाद के सौ सालों में for the 1800s (a century, not a decade).

Gujarati
- [ ] Mleiha મલેહા; dhow ઢાઉ; Sadu weaving સદુ; Salt March દાંડી કૂચ; layer થર.
- [ ] The pearl diver as a neutral બાળક; millions of people as લાખો; 68 મિલિયન kept as in the English.
- [ ] Renewable energy પુનઃપ્રાપ્ય ઊર્જા; pediment મુખત્રિકોણ; epidemiology રોગચાળાશાસ્ત્ર; OS maps ઓએસ.

Screens (both languages)
- [ ] The offline language card (ઇન્ટરનેટ વગર {language} / {language} बिना इंटरनेट) and the tutor note labels
      Practised, Went well, Next (in the tutor and parent screens and the progress letter).

**Round 15 (drawn cards, search, tutor note changes)**

Both languages
- [ ] The cards drawn in Hindi and Gujarati (D-134) reuse texts already in this review (step titles, LEARN IT
      summaries, See it, Try it together, item hooks and checks). Check how they read together on one card:
      open a 10-year-old's ladder step in Hindi, for example Rivers, and an activity card such as Best value pack.
- [ ] Card labels: Step card कदम का कार्ड / પગલાનું કાર્ડ; Activity card गतिविधि कार्ड / પ્રવૃત્તિ કાર્ડ; Big idea
      मुख्य बात / મુખ્ય વાત; The challenge चुनौती / પડકાર.
- [ ] Search in Explore (child register, तुम / તું): गतिविधियाँ खोजो / પ્રવૃત્તિઓ શોધ; the hint, the count, the
      more and none messages, the partial note and Clear search.
- [ ] Tutor note changes (adult register, आप / તમે): Change बदलें / બદલો; Delete हटाएँ / કાઢી નાખો; Save the
      change; changed later बाद में बदला गया / પછીથી બદલી; the 24-hour line and the too-late notice; the
      new sentence in the tutor rules.
- [ ] Ladder report: Steps tutors linked in their notes ट्यूटर ने अपने नोट में जिन कदमों को जोड़ा /
      ટ્યૂટરે પોતાની નોંધોમાં જોડેલાં પગલાં, and in a tutor note.

**Round 16 (titles outside the core subjects, skill tree names, the step fields, New marks)**

The new texts: titles and summaries of the 375 activities outside the core subjects and the names of
the 46 skill trees and their 326 nodes (in the `titles` file), and the key words, common mistakes and
things to say of all 305 ladder steps (in the `steps` file, about 4,200 texts). An independent helper
rechecked every maths text and every number: circle written as sphere (Hindi गोला) and millions of
years written as lakhs (Hindi and Gujarati) were fixed; half past now notes डेढ़ / ढाई and દોઢ / અઢી.
Health and first-aid titles keep the awaiting-review label; their meaning was checked line by line.

Both languages
- [ ] Terms the lessons and step titles spell two ways (the step fields follow the step's own lesson):
      Hindi syllable शब्दांश / अक्षरांश, natural selection प्राकृतिक वरण / चयन, inverse उल्टी क्रिया / प्रतिलोम;
      Gujarati provenance ઉદ્ભવ / મૂળ, corroborate પુષ્ટિ / સમર્થન, hypothesis પરિકલ્પના / પૂર્વધારણા,
      conclusion તારણ / નિષ્કર્ષ, climate zone વિભાગ / પ્રદેશ, renewable પુનઃપ્રાપ્ય / નવીનીકરણીય,
      dependent variable આધારિત / આશ્રિત, fossil fuel અશ્મિ / અશ્મિભૂત, edit ફેરફાર / સંપાદન, caption,
      rhetorical question (three words), orbit પ્રદક્ષિણા / પરિક્રમા. Pick one each?
- [ ] Words that carry English: sound glosses (ar, or, ur, ear, air, er, th, oi), tricky words (the,
      you), I spy, Snap!, BIDMAS (BODMAS in India), SOH CAH TOA, sine, the flat-itude pun, the bike ABC
      check (Air, Brakes, Chain), from and to in note-taking, Never Eat Soggy Waffles as a local rhyme
      (उठो, पूरी दाल पकाओ / ઉ-પૂ-દ-પ, ગોળ ગોળ ફરીએ).
- [ ] Mistakes about English number sounds (thirteen and thirty; you hear four first) in the count to 20
      and teens steps do not fit Hindi or Gujarati number words: rewrite them for these languages?
- [ ] Puberty and body words (Hindi किशोरावस्था, इरेक्शन, वेट ड्रीम; Gujarati ઉત્થાન, ઊંઘમાં વીર્યસ્ખલન,
      not સ્વપ્નદોષ; testicle વૃષણ, not અંડકોષ), choking, shock, heatstroke, recovery position, triage,
      DRSABCD in Latin letters: with the medical review.
- [ ] Teen numbers (ग्यारह से उन्नीस तक / અગિયારથી ઓગણીસ સુધી), bridge through ten (दस से होकर / દસ મારફતે
      પુલ), place holder, am and pm (दोपहर से पहले / બપોર પહેલાં), sample space, bearing, break-even.
- [ ] New mark and counts (adult register): नया / નવું; ट्यूटर के नए नोट: {n} / ટ્યૂટરની નવી નોંધો: {n};
      the Tutors page line; card labels Key words मुख्य शब्द / મુખ્ય શબ્દો, Watch out ध्यान दें / ધ્યાન રાખો,
      Try saying ऐसे कहकर देखें / આમ કહી જુઓ.

Hindi
- [ ] Inference अनुमान (the lesson says निष्कर्ष, which is also conclusion); sequence सिलसिला (अनुक्रम);
      intended and unintended सोचा-समझा / अनसोचा; empathy समानुभूति; numeral and digit both अंक.
- [ ] Scrambled eggs अंडा भुर्जी; herbs with examples; job shadow; worldview जीवन-दृष्टि; I feel statements.

Gujarati
- [ ] Multiple ગુણક (lessons) or અવયવી (school books); inverse ઊલટી ક્રિયા (6-8) and વ્યસ્ત (12-17);
      Sun સૂરજ to age 8, સૂર્ય after; mean સરેરાશ (મધ્યક); index અકારાદિ સૂચિ next to contents અનુક્રમણિકા.
- [ ] Biome જીવસૃષ્ટિ-વિભાગ (heavy?); evacuation as a description (સ્થળાંતર is migration); emigrate and
      immigrate as descriptions; vertebrates પૃષ્ઠવંશી with કરોડસ્તંભ for backbone (કરોડ is also ten million).
- [ ] Grooming a horse માવજત; pond dipping; wind sock; tread water; Is it fair? આ ન્યાયી છે? for ages 3-5.

English wording the helpers noticed in round 16 (D-140): five slips were fixed in all three languages
(unit prices, cupped hands, Mumbai, crossing out, the Learning Passport). Not changed, for the
reviewer: strawberries cheaper in summer (a winter fruit in India); greetings in Hindi in the India
project; A tour of world worldviews; the Peru project's mountains and Andes; the choking item titled
adult while it also covers children over one; puberty happens to everyone in one of the two puberty
items only; near-duplicate titles (saving jar, water a plant); the circuits step's open the gap; the
day and night question; the listen-to-sounds mistakes that describe the adult; capital letters for
emphasis (HERE, IS); the compass mistake whose bracket gives the rule; the capitals step that leaves
out I; per cent and percent; gradient and slope; numerals 0-5 titled 1 to 5.

**Round 17: the idea and how to teach it of the 305 steps, and the activity text of the life-skills and projects items**

Drafted by helper agents and rechecked by independent helpers (every maths text, every number, every
safety line and every answer). The rechecks fixed: since the 1800s written as the decade 1800-1809
(Hindi), millions of years as lakhs (Hindi), an only added to the small business safety note (Hindi),
and the leaking-sink choices worded as if the child tightens the pipe (Hindi). Where the natural word
order would change the order of the numbers, the texts were rephrased (3 समूह, हर एक में 4; लगभग 1/4 बार /
આશરે 1/4 વખત for about 1 in 4): please check they still read well.

Both languages
- [ ] One term each: fact family (Gujarati સંખ્યા-કુટુંબ for adding, હકીકત-કુટુંબ for multiplying);
      gradient (Hindi ढाल / प्रवणता, as each step's own key words); highest common factor (Hindi महत्तम
      सार्व गुणनखंड / महत्तम समापवर्तक); chance (Gujarati શક્યતા while the title says સંભાવના).
- [ ] Century and decade: since the 1800s is written as the century (Hindi 1800 से शुरू हुई सदी, Gujarati
      1800ના સૈકા); the 1930s and similar are decades.
- [ ] Home words with an English gloss: consumer unit (Hindi मेन स्विच बोर्ड, in India often MCB box or DB),
      RCD (RCCB or ELCB in India?), water heater गीज़र, spanner, thimble, cress, watering can हज़ारा,
      herbs (हरी पत्तियाँ / સુગંધી પાન) with basil तुलसी (sweet basil is not holy basil), kWh answers
      written 0.75 kWh (यूनिट / યુનિટ).
- [ ] A baby's cot: Hindi पालना can mean a swinging cradle; Gujarati now says બેબી-કૉટ (બાળકના નાના
      પલંગ). Safe-sleep advice means a flat, clear cot.
- [ ] Phonics in the teaching notes: echo reading, mouth tip, no uh on the end, Let's eat, Grandma!
      (kept in English with a short gloss).

Hindi
- [ ] Number track संख्या पट्टी, counters गोटियाँ, hand span बित्ता, carry हासिल, exchanging (1 दहाई के
      बदले 10 इकाइयाँ), quarter past and to सवा / पौने, H T O as सैकड़ा, दहाई, इकाई.
- [ ] Elastic energy store प्रत्यास्थ, white dwarf श्वेत वामन, Milky Way मंदाकिनी, chrysalis प्यूपा, Punnett
      square, scatter graph प्रकीर्ण ग्राफ़, lateral reading पार्श्व पठन (formal), hamlets पुरवे.
- [ ] India project: नमस्ते and धन्यवाद without an English gloss.

Gujarati
- [ ] Counters ગણવાના ટુકડા, carry and exchange વદ્દી / અદલાબદલી, alternate angle યુગ્મકોણ, mass દળ (વજન),
      heads and tails છાપ / કાંટો, broad bean વાલ, new and full moon અમાસ / પૂનમ, crocodile clips.
- [ ] Spokes આરા, isolating valve, payback time, root hairs મૂળરોમ, adult મોટી વ્યક્તિ.

English wording the helpers noticed in round 17 (D-144): nine slips were fixed in all three
languages (the 7 times table and the 8 table, the fact family of four, compound interest with r as a
decimal, the lemon battery and the LED, the CD rainbow, fresh water in a 1-litre jug, inward and
outward in the global links step, the my country idea, the UAE economy in the pace of change
step). Not changed, for the reviewer: the slanted
capitals chant leaves out the stroke back up; the ice, water and steam step calls the steam you see
water vapour (it is tiny drops); the spectrum poster asks for a risk while the bracket lists only
uses; the India project's 22 officially recognised languages (the scheduled languages; Hindi and
English are the Union's official languages); can not for cannot in two life-skills steps; stones in
the bottom of a pot for drainage (disputed by gardeners).

**Round 18: the activity text of nature and animals, physical education, environment and financial literacy, and the 55 careers**

Drafted by helper agents and rechecked by independent helpers (every text with a number, every money
sum recomputed from the translation alone, every safety line, every check question and its answer).
The rechecks fixed: over 50 million years read as more than 50 million (Hindi), millions of years as
લાખો, which is hundreds of thousands (Gujarati, now કરોડો), and the Gujarati accountant line, which
dropped whose money is tracked. Five English slips were fixed first (D-149) and their translations
redone: the shade test's hand, float first in cold water, coins by value, the water audit example and
phytoplankton.

Both languages
- [ ] Address forms: the activity and career texts use तुम (Hindi) and તમે (Gujarati) for the child, as
      round 17's; the Gujarati screens use તું (શોધ, જો, અજમાવ). Which should the whole app use?
- [ ] Water safety words: Float to Live kept in Latin with a translation (जान बचाने के लिए पानी पर लेटो /
      તરતા રહો, જીવતા રહો), cold water shock ठंडे पानी का झटका / ઠંડા પાણીનો આંચકો, rip current रिप करंट /
      રિપ કરંટ (with a short explanation), lifeguarded pool लाइफ़गार्ड वाला पूल / લાઇફગાર્ડવાળો પૂલ.
- [ ] Concussion कन्कशन / મગજને આંચકો (કન્કશન); safeguarding-checked coach (no single word in either
      language); warm up and cool down kept as वॉर्म-अप / વૉર્મ-અપ.
- [ ] Animals: fledgling, arachnids, crustaceans and molluscs, woodlouse, millipede and slug (Hindi keeps
      the English names), horse words (poll, withers, hock, fetlock, trot, canter, farrier नालबंद / નાળબંધ,
      groom સાઈસ), chrysalis કોશેટો, zoonoses.
- [ ] Big numbers kept as digits: 50 मिलियन / 50 મિલિયન (a crore would change the digits); the late 1800s
      as the century (1800 वाली सदी के आख़िरी दशक / 1800ના સૈકાના અંતભાગ).
- [ ] Money: net and gross pay (हाथ में आने वाला वेतन / कुल वेतन), pocket money ખિસ્સાખર્ચ, till गल्ला /
      ગલ્લો, one-time codes (OTP), cost labels (Varies, Second-hand price, Lesson fee).
- [ ] Careers: teacher टीचर (Hindi, gender-neutral) but શિક્ષક (Gujarati, the app's own word); actor
      अभिनय कलाकार / અભિનય કલાકાર; firefighter दमकलकर्मी / અગ્નિશામક; police officer पुलिसकर्मी; the
      families hospitality मेहमाननवाज़ी and skilled trades हुनर वाले काम; the subject communication संवाद;
      actuary एक्चुअरी; cress हालिम / અસાળિયો; games રમતો for play but ગેમ for digital games.

English wording the helpers noticed in round 18, not changed (for the reviewer): the rain gauge is
read in millimetres while its ruler substitution marks centimetres on tape; plan an activity for a
toddler with an adult (the early years educator's things to try at home) could be read either way;
collect signs (the graphic designer's) means collect examples of signs.

### Round 19: technology and AI, civics, languages, philosophy, and the books

Hindi
- [ ] AI kept as AI (the app's titles write it so), glossed कृत्रिम बुद्धि on first use; LED एलईडी; sense, think,
      act भाँपना, सोचना, काम करना; tally marks टैली के निशान / गट्ठा; syllable शब्दांश (सिलेबल).
- [ ] The example passwords written in Devanagari (केतली-नदी-वायलिन, फ़्लफ़ी1) because every option must be in
      the script: should they stay in Latin with a gloss, as the Gujarati does?
- [ ] Civics: referendum जनमत-संग्रह, presidential / parliamentary अध्यक्षीय / संसदीय, absolute monarchy पूर्ण
      राजतंत्र, first past the post and ranked choice written as they sound, the Convention on the Rights of the
      Child बाल अधिकार समझौता, gender जेंडर (not लिंग), Indigenous मूलनिवासी (not आदिवासी, to stay
      country-neutral), secret ballot गुप्त रूप से and चुपके से in two activities.
- [ ] Philosophy: premise, valid, invalid आधार-वाक्य, वैध, अवैध; straw man, bandwagon, slippery slope; covenant
      वाचा; Zoroastrianism पारसी (ज़रथुस्त्री) धर्म; fair निष्पक्ष in civics but इंसाफ़ in Is it fair? (the titles).
- [ ] Books: genres such as concept book अवधारणा पुस्तक, early reader शुरुआती पठन, dystopian डिस्टोपियन कथा,
      vignettes शब्द-चित्र; dated terms पुराने पड़ चुके शब्द; Black (person) अश्वेत; bullying बुलीइंग; animal
      names in The Wind in the Willows translated as animal words; grandmother दादी (नानी only in Lon Po Po).

Gujarati
- [ ] AI kept as AI with કૃત્રિમ બુદ્ધિ on first use; computer કમ્પ્યૂટર (the app's spelling); bug and debugging
      બગ, ડીબગિંગ; secret છૂપી વાત (apart from ખાનગી, private); user ઉપયોગકર્તા; shadowing શેડોઇંગ; prefix,
      root, suffix પૂર્વગ, મૂળ, પ્રત્યય.
- [ ] Civics and philosophy: referendum જનમત સંગ્રહ, bill ખરડો, absolute monarchy નિરંકુશ રાજાશાહી, one-party
      state એકપક્ષીય રાજ્ય, premise આધારવાક્ય, valid માન્ય, testimony સાક્ષી-કથન, stereotypes બીબાંઢાળ ધારણાઓ,
      gender લિંગ, Brahman પરમ તત્ત્વ (બ્રહ્મ), covenant કરાર, Optional equipment મરજિયાત સાધનો.
- [ ] Books: racism વંશીય ભેદભાવ (not જાતિવાદ, which suggests caste), apartheid રંગભેદ, bullying દાદાગીરી,
      witch જાદુગરણી, dystopian અંધકારમય ભવિષ્યની કથા, concept book સંકલ્પના પુસ્તક; the dated words quoted in
      the Pippi note kept in English rather than made into a Gujarati slur; Bombay મુંબઈ.

Both languages
- [ ] The languages area's examples that only work in English (I spy mmm-ilk, blending c-a-t) are kept in
      English with a gloss; a reviewer may prefer an example word from the family's own language.
- [ ] millions of trees (Unbowed) written as millions (मिलियन / મિલિયન), never lakhs or crores.

English wording the helpers noticed in round 19, not changed (for the reviewer): the culture project's
learn the names of five foods and kitchen items (five in all, or five foods and some kitchen items?);
the family vote offers 3 or 4 options but ranks them 1, 2, 3; the community project's substitutions
name a litter picker and poster printing, which its version lists do not have; Festivals of light
uses a lantern emoji for lighting lamps.

### Round 20: the last four activity areas and the country history lessons

Hindi
- [ ] Special interests and careers: trace fossil छाप जीवाश्म; the ocean zones धूप वाला, धुंधलके वाला and आधी रात
      वाला ज़ोन; postal worker डाककर्मी; cook रसोइया; builder राजमिस्त्री; variable चर; truss bridge ट्रस पुल (with
      a gloss); mentor मार्गदर्शक (मेंटर).
- [ ] Arts and independent learning: beat ताल; crotchet क्रॉचेट (क्वार्टर नोट); quaver क्वेवर (एट्थ नोट); rest
      रेस्ट (विराम); bar ताल-खंड; motif मोटिफ़; the note letters C D E G A kept in Latin; confounder छिपा कारण
      (कन्फ़ाउंडर); survivorship bias उत्तरजीविता पक्षपात; randomised controlled trial यादृच्छिक नियंत्रित परीक्षण.
- [ ] History, India and the UAE: oasis नख़लिस्तान; gahwa गहवा; Trucial States ट्रूशियल स्टेट्स; British rule
      अंग्रेज़ी शासन; INA आज़ाद हिंद फ़ौज; Drafting Committee प्रारूप समिति; choking hazard गले में अटकने का ख़तरा.
- [ ] History, the UK, the USA and Pakistan: NHS and Hansard kept in Latin (NHS glossed); About 1 in 4 written
      लगभग 1/4 (एक चौथाई) because the digits must stay in order; Black (person) अश्वेत; evacuees इवैक्युई; Trail of
      Tears आँसुओं की राह; incarceration camps बंदी शिविर; Lahore Resolution लाहौर प्रस्ताव; Balochistan बलोचिस्तान.
- [x] The UK is ब्रिटेन in the lessons but यूके in some catalog titles: choose one. Round 22: ब्रिटेन (D-162).

Gujarati
- [ ] Special interests and careers: the ocean zones સૂર્યપ્રકાશ, સંધ્યાપ્રકાશ and મધ્યરાત્રિ ક્ષેત્ર; trace fossil
      છાપ અશ્મિ; builder કડિયો; cook રસોઈ કરનાર; job shadowing કામ નજીકથી જોવું; truss bridge ત્રિકોણોના
      માળખાવાળો (ટ્રસ) પુલ; interest journal રસની ડાયરી.
- [ ] Arts and independent learning: beat માત્રા (બીટ) in notation but તાલ for the youngest; crotchet ક્રૉચેટ
      (ક્વાર્ટર નોટ); rest વિરામ (રેસ્ટ); mean, median, mode, range મધ્યક, મધ્યસ્થ, બહુલક, વિસ્તાર; outlier
      અસામાન્ય કિંમત; confounder છુપાયેલું પરિબળ; craft knife ક્રાફ્ટ કટર.
- [ ] History: Jinnah ઝીણા (કાયદે-આઝમ once); Taxila તક્ષશિલા; Independence Day આઝાદી દિવસ; Black અશ્વેત;
      immigrants સ્થળાંતરિતો but settlers વસાહતીઓ; devolution સત્તાનું હસ્તાંતરણ (ડિવોલ્યુશન); Royal Assent શાહી
      મંજૂરી (રૉયલ ઍસેન્ટ); bill ખરડો, Act અધિનિયમ; Suffragists and Suffragettes written as they sound; disabled
      people દિવ્યાંગ લોકો; About 1 in 4 લગભગ 1/4 ભાગ (the digits must stay in order).
- [ ] Names to confirm: Caernarfon કાર્નાર્વન, Cadw કાડુ, Haudenosaunee હોડેનોશોની, Diné ડિને, Tlingit ત્લિંગિત.
- [ ] Short glosses the English does not have: ઇવેક્યુઈ (ખસેડાયેલાં બાળકો), બ્લિટ્ઝ (હવાઈ બૉમ્બમારો), ટીપી તંબુ.

Both languages
- [ ] A century such as the 1800s is a सदी / સદી (1800 वाली सदी, 1800ની સદી), never a दशक / દાયકો; a real decade
      such as the 1960s stays a दशक / દાયકો. Round 20 also corrected this in the older history lessons.
- [ ] Millions with no number (the Partition lessons) is written लाखों / લાખો, as in the catalog summaries; a
      reviewer may prefer a word that does not suggest lakhs.

English wording the helpers noticed in round 20, not changed (for the reviewer): algae called sea plants
(ocean zones); a strip of paper marked with a ruler at a library (the garden experiment's substitution);
more rice makes the shaker louder or fuller; ten daily values called a week and a half (statistics
basics); turmeric juice (colour mixing); five thousand years from Harappa to the republic; Savitribai
Phule about 175 years ago; the family story box's photo step can be read two ways; the horse's single
toe; slavery legal in the colonies and the US until 1865 (several Northern states ended it earlier);
today historians disagree strongly (Reconstruction) can be read as disagreeing with the 1920 view or
with each other; the pearl merchants box asks for five questions but gives four prompts.

### Round 21: the country geography lessons and the last core lessons

Hindi
- [ ] Geography, the USA: tornado watch and warning 'वॉच' (सतर्कता) and 'वॉर्निंग' (चेतावनी); hurricane हरिकेन
      (समुद्री तूफ़ान); tornado बवंडर (टॉरनेडो); map key संकेत-सूची (कुंजी); prescribed burn नियोजित आग; Midwest
      मध्य-पश्चिम (मिडवेस्ट); Corn Belt कॉर्न बेल्ट (मक्का पट्टी); tribal nations जनजातीय राष्ट्र; county काउंटी;
      barges बजरे; the agency short names NOAA, USGS, USDA kept in Latin.
- [ ] Geography, the UK: Bannau Brycheiniog बनाइ ब्रखाइनियोग; Eryri एरिरी; Yr Wyddfa अर विदवा; Lough Neagh लॉक
      नेय; nation देश (the history lessons say राष्ट्र); relief rain पर्वतीय वर्षा; rock armour चट्टानी कवच; Great
      Britain ग्रेट ब्रिटेन but the UK ब्रिटेन (यूनाइटेड किंगडम glossed once).
      Round 22 (D-162): the four nations are राष्ट्र in the geography lessons too.
- [ ] Geography, Pakistan: Murree मरी; Sukkur सक्खर; GLOF हिमनद-झील फटने से आई बाढ़; Karakoram anomaly काराकोरम
      विसंगति; remittances प्रेषण (रेमिटेंस); the agency short names written पीबीएस, पीएमडी, एनडीएमए.
- [ ] Geography, India and the UAE: desalination अलवणीकरण (one older lesson says विलवणीकरण); glacier हिमनद (the
      older lessons say ग्लेशियर); barjeel बरजील (हवा पकड़ने वाली मीनारें); estuary ज्वारनदमुख; sustainable
      टिकाऊ in the UAE lessons but सतत in the Indian ones: choose one; the hand trick keeps the letter L.
      Round 22 (D-162): desalination विलवणीकरण (used most), glacier हिमनद (glossed हिमनद (ग्लेशियर) at first
      use), sustainable टिकाऊ (the goals with their official name सतत विकास लक्ष्य in brackets).
- [ ] Core: topic sentence विषय वाक्य; alkali क्षार; homeostasis terms उद्दीपन, ग्राही, प्रभावक, अनुक्रिया, निर्धारित
      बिंदु (सेट पॉइंट); epidemiology आपतन, व्यापकता, प्रकोप, महामारी, वैश्विक महामारी; R प्रजनन संख्या; Ammachi
      दादी; the energy answer 6 kWh (यूनिट) adds the bill word unit, which the English does not have.

Gujarati
- [ ] Geography, the USA: tornado watch and warning keep the Latin words inside their gloss ('વૉચ' (Watch,
      સાવચેતી)); aquifer જલભૃત સ્તર (ભૂગર્ભ જળભંડાર); prescribed burn નિર્ધારિત આગ; trade-offs સમાધાનો; sprawl શહેરી
      ફેલાવો; no-till ખેડ વગરની ખેતી; county કાઉન્ટી (જિલ્લા).
- [ ] Geography, the UK: Yr Wyddfa અર વિથવા; Eryri એરરી; Lough Neagh લૉક નેઈ; eastings and northings ઈસ્ટિંગ,
      નૉર્થિંગ; North Atlantic Drift ઉત્તર એટલાન્ટિક ડ્રિફ્ટ (ગરમ દરિયાઈ પ્રવાહ); three catalog summaries still write
      UK in Latin (climate change, the UK in the world, urban regeneration). Round 22 (D-162): યુકે in all
      three, and the four nations are રાષ્ટ્રો with the ૅ sign (ઇંગ્લૅન્ડ, સ્કૉટલૅન્ડ, આયર્લૅન્ડ).
- [ ] Geography, Pakistan: Murree મરી is also the word for black pepper, and Attock અટક also means surname: a
      gloss may help; delta મુખત્રિકોણ (ડેલ્ટા); barrage બૅરેજ; hill station ગિરિમથક; temperature ડિગ્રી but angle
      અંશ.
- [ ] Geography, India and the UAE: fresh water is મીઠું (ખારાશ વગરનું) પાણી because મીઠું alone also means salt;
      khor દરિયાની ખાડી કે ફાંટો; heat action plan હીટ ઍક્શન પ્લાન (ગરમી સામેની કાર્ય-યોજના); non-renewable
      બિન-પુનઃપ્રાપ્ય.
- [ ] Core: topic sentence વિષય-વાક્ય; acid, base and alkali ઍસિડ, બેઝ, આલ્કલી (ક્ષાર means salt in the other
      lessons); negative feedback loop નેગેટિવ ફીડબેક લૂપ (ઋણ પ્રતિપોષણ ચક્ર); incidence, prevalence, outbreak
      ઇન્સિડન્સ, પ્રિવેલન્સ, આઉટબ્રેક (with Gujarati glosses); epidemic રોગચાળો, pandemic મહામારી; the energy answer
      6 kWh (યુનિટ), as in Hindi.
- [ ] Core: the third heart and lungs check can also be read as which organ carries oxygen in the blood; the
      answer, the lungs, stays right either way, but a clearer word order may help.

Both languages
- [ ] Millions with no number is again लाखों / લાખો (feeds millions, millions of years, millions of containers)
      and a few hundred thousand is कुछ लाख / થોડા લાખ; tens of thousands of miles and hundreds of millions of years
      use the nearest Indian words. The reviewer decides, as for round 20.
- [ ] The capital and city names follow the round 20 history lessons of the same country (one spelling in each
      file); please check that the geography and history lessons of one country now agree.

English wording noticed in round 21, not changed (for the reviewer): the Tropic of Cancer is
23.4° N in the UAE lessons and 23.5° N in the Indian ones (both are used); the Mississippi adult note
gives a rule for the child (never play near fast rivers); the bazaar check's left-hand L shows only
with the backs of the hands towards the child; the heart lesson's hook says 20 star jumps and its step
says 30 seconds of star jumps.

### Round 22: one spelling per term

The helpers had written some terms two ways. Round 22 picked one house form for each, from the forms
the lessons used most (a tie went to the dictionary form), wrote it in every Hindi and Gujarati file
and added the house glossary that the validator checks (D-162). Every number, token and answer was
kept. Done:

- [x] The UK: ब्रिटेन in Hindi (no यूके or UK), યુકે in Gujarati (no UK in Latin); બ્રિટન stays where the
      text means Britain. The UAE यूएई / યુએઈ and the US अमेरिका / અમેરિકા, never in Latin inside a sentence.
- [x] Desalination: विलवणीकरण in Hindi; ડિસેલિનેશન in Gujarati, explained once as દરિયાના પાણીમાંથી મીઠું દૂર
      કરવું (the old phrase ખારા પાણીને મીઠું કરવું read both ways, since મીઠું is also salt).
- [x] Glacier: हिमनद, with हिमनद (ग्लेशियर) at first use in three lessons; Gujarati was already હિમનદી.
- [x] Sustainable: टिकाऊ; the goals टिकाऊ विकास लक्ष्य (सतत विकास लक्ष्य); सतत meaning continuous stays.
      Gujarati was already ટકાઉ.
- [x] The UK's four nations: राष्ट्र / રાષ્ટ્રો, as the history lessons and the ladder say; देश / દેશ stays
      for a country in general and in the question एक देश या चार?.
- [x] One spelling for 139 Hindi and 248 Gujarati word families: the nuqta (काग़ज़, ख़ाली, ग़लत, but
      तरीका, कदम, नक्शा, as the lessons wrote them most; गुफा without it), the chandrabindu (उँगली), ये or
      ए endings (पहिये, किराए), हिंदी, कंपास, टिंबकटू; Gujarati ૉ and ૅ (બોટલ, ચૉકલેટ, પૅકેટ, સ્ટૉપ, કૅનેડા), long or short i and u
      (કમ્પ્યૂટર). Rust is ज़ंग in two lessons that had जंग (war). The name Kofi stays કોફી (coffee is
      કૉફી), and the sound hint stap (સ્ટૅપ) keeps its sign.
- [x] The 1800s, and the 1400s and 1500s, are centuries in five older lines that said decades (D-164).
- [x] Search folds these spellings (D-163), so a parent who types खाली or બોટલ still finds the lesson.

Please check, as a reviewer (not changed, a matter of taste or of meaning):

- [ ] Any house form you would rather have the other way round (see section 3, Changing a house form).
- [ ] Words that only look alike were left out on purpose, listed in the glossary note (राज / राज़,
      खाना / ख़ाना, Gujarati પુલ / પૂલ, પેન / પૅન, બેટ / બૅટ, કોલમ / કૉલમ and others): please say if one
      of them is used in the wrong sense somewhere.
- [ ] Endings: the lessons now write पहिये, तकिये, तौलिये but किराए, नज़रिए, रसोइए (each as written most);
      one rule for all may read better.
- [ ] The goals are टिकाऊ विकास लक्ष्य with the official name सतत विकास लक्ष्य in brackets at first use;
      NCERT books say सतत पोषणीय विकास. One lesson says उत्तरी आयरलैंड is one of ब्रिटेन के चार राष्ट्र, where
      ब्रिटेन stands for the UK.
- [ ] Gujarati: the writing lesson's 'Sam' (સેમ) follows the name in the other lessons; સૅમ would show the
      English sound better.
- [ ] The questions of taste stay open: one address form for Gujarati, लाखों / લાખો for millions without
      a number, and the Hindi example passwords in Latin.

### Round 24: one word per key word

The ladder steps' key words used two words for 105 English terms in Hindi and 107 in Gujarati. Round 24
picked one for each (or a listed split by meaning: audience is श्रोता for a speech and पाठक वर्ग for a
text), from the word the lessons use most in that meaning, and the validator now refuses a key word
written two ways (D-171). Each choice and its reason is in `content/house-glossary.json`
(`hi.keyWordChoices`, `gu.keyWordChoices`, the splits under `senses`). Done:

- [x] Hindi: 70 single words and 35 splits; 92 step key words rewritten; plain variants written through
      the lessons as house terms: खाद्य शृंखला (was also आहार शृंखला), प्रकाश संश्लेषण, तथ्य परिवार,
      एल्गोरिदम, संदर्भ-सूची, परस्पर निर्भरता, and the standard spelling आलंकारिक (the lessons had
      अलंकारिक 19 times).
- [x] Gujarati: 68 single words and 39 splits; 90 step key words rewritten; house terms written through
      the lessons: સ્તંભાલેખ (was also સ્તંભ આલેખ and લંબ આલેખ), રેખા આલેખ, વસ્તી ગણતરી, અશ્મિભૂત બળતણ,
      સંખ્યા-કુટુંબ, આહાર-શૃંખલા, ગૌણ સ્રોત, અલ્ગોરિધમ, સંદર્ભસૂચિ, સજીવારોપણ (personification).
- [x] The class book's translators use the same house word for every key word on the list.

Please check, as a reviewer (Hindi):

- [ ] audience: Hindi splits listeners (श्रोता, wf-speech) from readers (पाठक वर्ग); rf-historical-context
      (a classic's first audience) and hf-reliability-provenance (whom a source was made for) now take
      पाठक वर्ग. Is one word wanted instead?
- [ ] bar chart: near tie, NCERT दंड आलेख chosen over बार चार्ट (2 key words in science and geography);
      line graph stays रेखा ग्राफ़.
- [ ] gradient: near tie, NCERT ढाल chosen over प्रवणता.
- [ ] food chain: खाद्य शृंखला matches food web = खाद्य जाल; NCERT writes आहार श्रृंखला / आहार जाल, so
      swap both together if preferred.
- [ ] primary data: प्राथमिक डेटा matches data = डेटा and secondary data = द्वितीयक डेटा; NCERT says
      प्राथमिक / द्वितीयक आँकड़े.
- [ ] rhetorical: the lessons wrote अलंकारिक 19 times; the house now uses the standard spelling आलंकारिक
      everywhere (including rhetoric = आलंकारिक कला). Is that right?
- [ ] column: कॉलम chosen; the column addition and subtraction lessons call the place-value columns खाने
      (इकाई का खाना), and NCERT says स्तंभ.
- [ ] box words: the grid square (gf-compass-grid) and the column lessons' खाना / खाने mean ख़ाना (box),
      which the glossary keeps apart from खाना (food); the nukta spelling may be wanted.
- [ ] liquid, sound, pitch, vibrate: the lessons' words तरल, आवाज़, सुर, काँपना were kept; NCERT science
      uses द्रव, ध्वनि, तारत्व, कंपन करना (mainly the 12-14 steps sf-particles and sf-waves).
- [ ] remainder: शेष (the remainder lessons' word) chosen over NCERT शेषफल; mf-remainders then shows शेष
      for both remainder and r.
- [ ] speed: चाल (physics) also goes to reading speed in rf-read-with-expression, where रफ़्तार may sound
      more natural.
- [ ] hf-perspectives lists perspective, viewpoint and point of view: perspective and viewpoint both
      become दृष्टिकोण there (point of view stays नज़रिया); choose a third word if all three should
      differ.
- [ ] observe: अवलोकन करना is a hard word for 3-5 year olds (sf-observe-with-senses), but ध्यान से देखना
      covers only looking.
- [ ] after: बाद में chosen over के बाद (368 in the text, as X के बाद) to pair with before = पहले;
      hf-order-of-events had से पहले / के बाद.
- [ ] first: rf-first-sound will show सबसे पहले while its lesson says पहली आवाज़ (22 times).
- [ ] carry: हासिल also for short division (mf-written-division), whose lesson says 1 आगे ले जाओ.
- [ ] windy: हवा वाला chosen; the lessons also write हवादार दिन (6), and हवादार usually means airy.
- [ ] cost: दाम लगना also in mf-budget (9-11); ख़र्च or कुल दाम may read better there.
- [ ] inverse: प्रतिलोम now also for 6-8 (mf-add-sub-within-20, mf-division-undoes-multiplication), where
      उल्टी क्रिया was the simpler word.

Please check, as a reviewer (Gujarati):

- [ ] bar chart / line graph: સ્તંભાલેખ is written joined but રેખા આલેખ spaced (19 against રેખાઆલેખ 16, a
      near tie); should both follow one style as in the Gujarat board books?
- [ ] now: હવે won by count (385, mostly 'now, let us...'); the timeline step reads 'આજ એટલે અત્યારે' and
      'ત્યારે અને અત્યારે' is a natural pair. Keep હવે or prefer અત્યારે?
- [ ] scale (map and graph): સ્કેલ (41, plus સ્કેલ બાર, મોટો/નાનો સ્કેલ) was chosen over the board term
      પ્રમાણમાપ (10); children also call a ruler સ્કેલ. Which should the key word be?
- [ ] pitch: પિચ (14) won by count; Gujarat board science calls pitch તારત્વ. Switch?
- [ ] landmark: near tie, સીમાચિહ્ન 3 against જાણીતી નિશાની 2; is સીમાચિહ્ન too formal for the 3-5 step
      'Stories of our place'?
- [ ] tenth: a tie (દશાંશ ભાગ 11, દસમો ભાગ 11); દશાંશ ભાગ was taken as the school word. Agree?
- [ ] inverse: વ્યસ્ત (also 'busy') now names inverse in the 6-8 add/subtract steps too; keep ઊલટી ક્રિયા
      as the gloss there?
- [ ] change: the fair-test step (6-8) now says પરિવર્તન for 'change one thing'; would બદલવું or ફેરફાર be
      better there (that would need a verb sense)?
- [ ] next: split into પછી (next, then...) and પછીની (the next number), so 'after' (પછી) and 'next' differ
      in mf-order-before-after. Is the split right, or should next be plain પછી everywhere?
- [ ] Same word for two key words in one step after this round: after and next both પછી (mf-day-order,
      hf-order-of-events); price and worth both કિંમત (mf-coins-and-shop); result and consequence both
      પરિણામ (hf-consequences); viewpoint and perspective both દૃષ્ટિકોણ (hf-perspectives). Does the
      second word of each pair need its own Gujarati word?
- [ ] cross: ક્રૉસ (a loanword) now stands for the cross on t and for X; would a teacher rather say આડી
      લીટી for t and ચોકડી for X?
- [ ] audience: the provenance step's શ્રોતા/વાચક now reads વાચકવર્ગ; a source that was a speech would
      need શ્રોતાઓ. Fine?
- [ ] loop: ગાંઠ means a knot; for the loop of a written 6 or 9, is ગોળો or ગોળ વળાંક better?
- [ ] sort and partition now look alike (છૂટું પાડવું, છૂટા પાડવા); the board books say વર્ગીકરણ for
      sorting materials. Use વર્ગીકરણ કરવું for sort?
- [ ] beach: રેતાળ કિનારો was chosen because દરિયાકિનારો is coast in the same step; children often just
      say બીચ. Which for the 3-5 step?
- [ ] material: પદાર્થ now names the material of old buildings too, where બાંધકામની સામગ્રી is the usual
      phrase. Acceptable?

### Round 24: the class book

Round 24 translated the class books (D-170, D-172): the introduction and contents of all 20 books (280
chapters) and the full text of chapter 1 of every book (70 lessons and 20 chapter tests) in each
language; the other chapters show their lessons in English with a note. Every file was drafted by one
helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r24-tr-*.md`). They are in `<lang>-class-book.csv`. Done:

- [x] The house words of the key word list (D-171) in every chapter; a key word with a real second
      meaning is listed under `senses` (Hindi 70, Gujarati 71).
- [x] Every date and number kept in the English order; a century (the 1800s) is a सदी / સદી, a decade
      (the 1850s) a दशक / દાયકો; BCE as ई.पू. / ઈ.સ. પૂર્વે.
- [x] Names that read as a word got a safe spelling: Ling लीना / લીના (लिंग, લિંગ mean gender), Juma
      जोमो (जुमा is Friday), Ana एना / અના, Ade આદે, Esi એસિ (એસી reads as AC), Sara સારાહ (સારા is
      good), Ben બૅન (બેન is sister), Mere मैरे, River Senna सेन्ना / સેન્ના (सेना is army).
- [x] Gujarati: clockwise ઘડિયાળની દિશામાં and anticlockwise ઘડિયાળની ઊંધી દિશામાં, block graph
      બ્લૉક-આલેખ, Rosetta રોસેટા, મિલિમીટર and ઉલટાવો are now house terms; a bike is a bicycle (સાઇકલ).

Please check, as a reviewer (Hindi):

- [ ] word problem: शब्द-सवाल (a calque, in every maths book) or the traditional इबारती सवाल?
- [ ] fair test: सही जाँच (house word, the steps and the 6-8 and 9-11 books; the 6-8 board bridges it as
      निष्पक्ष जाँच (सही जाँच)); fair on its own stays निष्पक्ष. सही जाँच can also read as the correct
      test (9-11 warm-up: इनमें से सही जाँच कौन-सी है?).
- [ ] millions of years: लाखों साल everywhere in the app (strictly too small; दसियों लाख or करोड़ों
      would be exact).
- [ ] गर्माहट and गरमाहट are both used.
- [ ] seaweed = समुद्री घास (सीवीड); salt: लवण is the chemistry key word, नमक for table salt.
- [ ] Roman numerals (maths 9-11 and 12-14): each line carries a Hindi word (यानी, लिखेंगे, रोमन अंकों
      में) so the script check passes; the I V X L C D M memory line stays English with a Hindi gloss;
      BIDMAS keeps the English words in brackets; place-value headings are written in full (मिलियन | सौ
      हज़ार | ...); a few lines use an unusual word order to keep the numbers in the English order (9-11
      test question 8 is the most awkward).
- [ ] history: centuries are written N वाली सदी (the 1800s = 1800 वाली सदी), decades N का दशक; is that
      natural? The 9-11 test asks 1800 वाले साल so the answer is not given away; digit ordinals 4थी,
      3री, 19वीं सदी.
- [ ] tomb = क़ब्र (मक़बरा may read better for royal tombs); संदर्भ is the house word for reference and
      context (history 15-17 chapter 15 keeps हवाला in its pages, as the steps do).
- [ ] science 9-11: anomaly = असामान्य नतीजा (house) where the LEARN IT lesson says विसंगति; units in
      words (सेमी, सेकंड, मिलीलीटर), mL once.
- [ ] science 15-17: the house words light = रोशनी and sun = सूरज now stand in the teenage chapter too,
      where NCERT science says प्रकाश and सूर्य (प्रकाश संश्लेषण stays); integer = पूर्णांक (NCERT
      पूर्ण संख्या is 0, 1, 2, ... only).
- [ ] maths 15-17 and science 12-14: proof by contradiction = विरोधाभास द्वारा उपपत्ति (or विरोधोक्ति);
      truncate = अंक काटना (no NCERT term found); HCF and LCM named in full once, then in Latin letters;
      hazard in science = ख़तरा (geography uses संकट); block = ब्लॉक (गुटका is also a tobacco product).
- [ ] geography: record = लिखना reads narrowly where the record is a photo or a drawing; bodies of
      water = जल-स्रोत; push and pull factors = धक्का / खिंचाव कारक where NCERT says प्रतिकर्ष /
      अपकर्ष कारक; megacity = महानगर; vulnerability = संवेदनशीलता; town = क़स्बा.
- [ ] geography 9-11 chapter 1: the compass rose lines NW N NE / SW S SE carry a Hindi gloss after the
      last column; the grid board label स्तंभ has extra spaces to line A B C up (Devanagari widths vary
      in the board font); direction options are Hindi words with (N, NE, ...) in the explanation; the WE
      (West-East) trick stays in English letters; Never Eat Soggy Waffles = उठो, पूरी दाल पकाओ (as in
      the steps); column = कॉलम (house) where NCERT maths says स्तंभ; the grid square is ख़ाना with the
      nukta in one book and खाना in the contents.
- [ ] geography 12-14 chapter 1: shape = आकार and size = माप (distortion = a change in माप, आकार, दूरी
      या दिशा).
- [ ] geography 15-17 chapter 1: horizontal equivalent = क्षैतिज तुल्यमान (NCERT practical geography may
      say क्षैतिज तुल्यांक); back bearing = पश्च दिक्कोण (older NCERT surveying says दिक्मान for
      bearing); nucleated and dispersed = गुच्छित / बिखरा हुआ (NCERT परिक्षिप्त is given once, where the
      patterns are defined); spring line = ज़मीन से फूटने वाले झरनों की रेखा; railway = रेलवे लाइन
      (house) where the draft said रेलमार्ग; drainage pattern =
      अपवाह पैटर्न (NCERT प्रतिरूप); command word = निर्देश शब्द; viewpoint (a map symbol) = दृश्य-बिंदु;
      options in letters only (SSW) carry the Hindi name in brackets; a British A road = A सड़क (मुख्य
      सड़क).
- [ ] history chapter 1: Qin Shi Huang = चिन शी हुआंग (books also write छिन or किन); grandparents and
      aunts are fixed as paternal or maternal in each example (नानी एसी, दादा वेई, हसन चाचा, फ़ातिमा
      बुआ); Grandma Amina = अमीना, बच्चों की दादी-नानी.
- [ ] history 12-17 chapter 1: reliable = विश्वसनीय (the plan and the key word विश्वसनीयता) where the list
      says भरोसेमंद; Mexica = मेक्सिका (मेशीका is closer); Sima Qian = सिमा चियान; Rock Edict =
      शिला-शासनादेश (books also say शिलालेख); Mutiny and First War of Independence = सिपाही विद्रोह /
      प्रथम स्वतंत्रता संग्राम; the 15-17 contents say क़ायल करना (persuade) and एकतरफ़ा (one-sided)
      where the house list says मनाना and एक-तरफ़ा, and the lessons follow the contents.

Please check, as a reviewer (Gujarati):

- [ ] multiple: the app says ગુણક (the lessons' word, kept by the one-word rule) for multiple and for
      multiplier; GSEB says અવયવી for multiple (લ.સા.અ. = લઘુતમ સામાન્ય અવયવી, now used for LCM in the
      class book) and ગુણક for multiplier. Switch multiple to અવયવી everywhere?
- [ ] series: શ્રેણી is also sequence; GSEB says શ્રેઢી.
- [ ] composite: સંયોજિત (house) where GSEB says વિભાજ્ય સંખ્યા (not used because વિભાજ્ય is divisible
      in the same chapter).
- [ ] counters: ગોટી (young book) and કાઉન્ટર (the others); cost: ખર્ચ reads as expense in the young
      book, where કિંમત may fit better.
- [ ] maths 3-5 and 6-8 chapter 1: the English warns that fourteen and forty sound alike and that
      children say thirty-ten after 39; Gujarati number names (ચૌદ / ચાલીસ, ઓગણચાલીસ / ચાલીસ) do not
      invite these slips, so a slip Gujarati children really make could replace them. Goose = હંસ (also
      swan); Amara = આમારા (અમારા means our).
- [ ] hundred square: the key word is સો-ખાનાં, the lessons and plan write 100-ખાનાં (the digit keeps the
      number check).
- [ ] maths 9-11 and 12-14 chapter 1: Roman numerals carry a Gujarati word (લખાય, એટલે, રોમન અંકમાં);
      colour counters પ / લ (પીળું / લાલ); BIDMAS keeps the English words in brackets; bank balance =
      બૅલેન્સ (older lessons) while the chapter's learn line says બૅન્ક ખાતાની બાકી રકમ; diver = મરજીવો
      (masculine; the English diver is she, so the lines stay neutral).
- [ ] maths 15-17 and science 12-14 chapter 1: prefix = પૂર્વગ (GSEB physics; ઉપસર્ગ is grammar);
      measuring cylinder = માપન નળાકાર (GSEB may say અંકિત નળાકાર); interpolation and extrapolation =
      આંતરવેશન / બહિર્વેશન; balance = વજનકાંટો or ત્રાજવું; simplest form = અતિસંક્ષિપ્ત સ્વરૂપ; IV and DV
      written out as સ્વતંત્ર ચલ / આધારિત ચલ; axis (અક્ષ) is feminine in science 12-14 and masculine in
      most other files.
- [ ] science: smooth = સરળ (the steps' key word) where a surface is લીસું in the lessons; table column =
      કૉલમ in the lessons (key word સ્તંભ, which is also a bar in સ્તંભાલેખ); plate (a dish) = ડિશ;
      amount = પ્રમાણ; table sugar and salt = ખાંડ, મીઠું (the key words શર્કરા, ક્ષાર are the chemistry
      words); fair meaning reasonable = વાજબી; leaf = પાંદડું (the list's પાન reads like page next to
      પાનું); start each step with a doing word = દરેક પગલું ક્રિયા બતાવતા શબ્દથી લખો (Gujarati puts the
      verb last).
- [ ] science contents: volume = ઘનફળ (house) where GSEB science also says કદ; solute and soluble share
      one word (solute = દ્રાવ્ય પદાર્થ?); sound = ધ્વનિ glossed (અવાજ) at first use; plants as a group
      = વનસ્પતિ; xylem = જલવાહક; larva = ડિંભ (ઇયળ is a caterpillar).
- [ ] science 15-17 and history 12-14 chapter 1: categoric and continuous = વર્ગીકૃત / સતત ચલ; zero error
      = શૂન્ય ત્રુટિ; parallax error = દૃષ્ટિસ્થાનભેદની ત્રુટિ; peer review = સમકક્ષ સમીક્ષા; the
      balance is ત્રાજવું (house) where kitchen and digital scales are વજનકાંટો; hindsight = પાછળથી મળેલી
      સમજ; 1857 uprising = 1857નો વિપ્લવ; Savarkar's book is translated from the English quote (the
      Gujarati edition is better known as 1857નું સ્વાતંત્ર્ય સમર, which would add a number); Joon = જુન
      (not June); southern Africa = આફ્રિકાનો દક્ષિણ ભાગ; respectful plural for Mansa Musa and al-Umari.
- [ ] hazard and disaster: the class book says સંકટ for hazard and આપત્તિ for disaster so they can be told
      apart; the geography lessons say આપત્તિ for hazard.
- [ ] desalination: the house word is a colon gloss (ડિસેલિનેશન: પાણીમાંથી મીઠું દૂર કરવું); coined words:
      easting પૂર્વાંક, northing ઉત્તરાંક, ice core બરફનો નમૂનો, beach nourishment રેતી પૂરણ.
- [ ] scale: સ્કેલ (house) everywhere in the geography chapters, and map scale નકશાનું પ્રમાણમાપ in the
      list; symbol on maps = સંકેત (house) where the lessons say ચિહ્ન; drought = દુષ્કાળ in the class
      book where the lessons also say દુકાળ; tithe = દશાંશ કર (દશાંશ alone is decimal); guild = મહાજન
      (શ્રેણી is series).
- [ ] geography contents: sun = સૂરજ (house, the 3-5 book) where older books and lessons say સૂર્ય; globe
      = ગ્લોબ (house) where a LEARN IT lesson says ગોળો; millions of years = લાખો વર્ષો; જળાશયો for
      bodies of water and for reservoir; renewable is written પુનઃપ્રાપ્ય and નવીનીકરણીય.
- [ ] geography 3-5 to 9-11 chapter 1: house = બંગલો (kept apart from building = મકાન; it can suggest a
      villa); tuk-tuk glossed રિક્ષા જેવું વાહન; the compass memory line Never Eat Soggy Waffles is kept
      with a Gujarati one, ઉમા પૂરી દાળ પીરસે (ઉ પૂ દ પ); ઈશાન, અગ્નિ, નૈઋત્ય, વાયવ્ય are named next to
      the compound directions; column and row = સ્તંભ and હાર (the list) where the compass-grid step says
      કૉલમ and હરોળ; SCHOOL in capitals on a map = [શાળા]; Leo is લિયો here and લીઓ elsewhere.
- [ ] geography 12-14 and 15-17 chapter 1: spur = પર્વતસ્કંધ (સ્પર), col = કોલ (કાઠી); vertical interval
      and vertical exaggeration = ઊર્ધ્વ અંતરાલ / ઊર્ધ્વ અતિશયોક્તિ (as the NCERT Hindi terms, always with
      VI or VE); horizontal equivalent = ક્ષૈતિજ સમકક્ષ is the least sure (Gujarati books often write
      સમક્ષિતિજ for horizontal); back bearing = વળતો દિશાકોણ; nucleated, linear and dispersed = ગુચ્છિત,
      રેખીય, છૂટીછવાઈ; communications = વાહનવ્યવહાર; wood = જંગલ; lake = સરોવર; command word = હુકમનો
      શબ્દ; descent = ઉતાર (ઉતરાણ is also the kite festival).
- [ ] history contents and chapter 1: corroborate = પુષ્ટિ કરવી and corroboration = સમર્થન (one root may
      be better); tomb = કબર for royal tombs too; Gandhi = ગાંધી as in the English (Gujarati books often
      say ગાંધીજી); cousin = પિતરાઈ ભાઈ-બહેન (strictly the father's side; the contents gloss કઝિન);
      life story = જીવનની વાર્તા (the plan) where the house word is જીવનકથા; BCE dates ઈ.સ. પૂર્વે 196 with
      ઈ.સ.પૂ. introduced once; CE, BCE, BC and AD kept in Latin letters where the lesson teaches the
      abbreviations.
- [ ] history 15-17 chapter 1: reliable = વિશ્વસનીય (the plan title શાના માટે વિશ્વસનીય? and the key word
      વિશ્વસનીયતા) where the house list says ભરોસાપાત્ર; persuade = મનાવવું (the contents) where the list
      says સમજાવવું, which is also explain; salt (the trade) = મીઠું; Mutiny = 'સિપાઈ બળવો'; Rock Edict
      13 = ખડક-રાજાજ્ઞા 13 (શિલાલેખ 13 is more common); conquistador = સ્પૅનિશ વિજેતા (કૉન્કિસ્ટાડોર);
      chronicle = તવારીખ; NOP and the C/P/C/C/J board keep the English letters with Gujarati glosses.
- [ ] names: Kofi = કોફી (also coffee) and Sami = સામી (also opposite) are kept as the app has spelled
      them (68 and 16 uses); a safe spelling would be કોફિ / સામિ, changed in every book at once.

### Round 25: chapter 2 of the maths and science books

Round 25 translated chapter 2 of every maths and science book in full (D-173: 10 chapters, 40 lessons and
10 chapter tests in each language) and chapter 2 of history 3-5, 6-8 and 9-11 in both languages, and the contents of the new English chapters (maths and science 3-5
and 6-8 chapters 7 and 8, maths 9-11 and 12-14 chapters 7 and 8, history chapter 4, D-175). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r25-tr-*.md` and `notes-r25-toc-*.md`). They are in
`<lang>-class-book.csv`. Done:

- [x] Hindi leaf = पत्ती in every chapter (the chapter 1s too); playing cards stay ताश के पत्ते.
- [x] Hindi dot = बिंदी (decimal point stays दशमलव बिंदु); fair test = सही जाँच; above = ऊपर से for a
      view from above and ऊपर for a position (two senses).
- [x] Gujarati Ben = બૅન everywhere; Doha = દોહા શહેર (દોહા alone is couplets); Jin = जिन / જિન with a
      boy named Jin at the first mention.
- [x] Science 12-14 chapter 2 no longer names a disease, a pathogen or the body's defences, in any
      language (the English was trimmed first, D-173).

Please check, as a reviewer (Hindi):

- [ ] on (a position word) = ऊपर, the same word as above.
- [ ] teeth: incisor, canine, molar = कृंतक, रदनक, दाढ़ (the app's science lessons already say so).
- [ ] shoot system = अंकुर तंत्र (house word) with NCERT प्ररोह in brackets once.
- [ ] feathers and wings are both पंख: the birds questions now say शरीर पर पंख होना (feathers on the
      body), so bats and insects do not seem to fit; is that clear to a child?
- [ ] basil = तुलसी (holy basil; sweet basil is a different plant).
- [ ] names: Jin = जिन (जिन से in the later chapters reads as from whom: keep the name marker or choose
      another spelling for all books); Amir = आमिर (अमीर is rich) and Lena = लीना (लेना is to take).
- [ ] plebiscite = जनमत-संग्रह, the NCERT word, which the civics activity also uses for referendum.
- [ ] BODMAS: chapter 2 of maths 12-14 says its O is orders, chapter 1 says 'of' या 'order'.
- [ ] factorise = गुणनखंड करना where the contents also say गुणनखंडन (factorisation).
- [ ] side of an equation = तरफ़ (the 12-14 lessons and steps); पक्ष only in the 15-17 book.
- [ ] units of measure = माप की इकाइयाँ (every इकाई stands next to metres, litres or grams); cousin =
      कज़िन (house word); Mama = मम्मी (मामा is the mother's brother); fingerprint = उँगलियों की छाप.
- [ ] history 3-5 to 9-11 chapter 2: names Hiro = हिरो and Nana = नाना, each with a
      name marker at the first mention (हिरो नाम का एक लड़का, नाना नाम की एक किसान), so a parent does not
      read hero or grandfather; tax = टैक्स (the key word list) where other contents say कर (टैक्स);
      बीते कल / आने वाले कल as adverbs (बीते कल मैंने...) read a little bookish; अगला as an order word
      where speech says उसके बाद; पूर्णांकन (rounding) may be heavy for ages 9 to 11; the past and
      future forms addressed to the child are masculine, as in chapter 1.

Please check, as a reviewer (Gujarati):

- [ ] backbone = કરોડરજ્જુ (house word) and spinal cord = મેરુરજ્જુ; kept apart in the science books.
- [ ] leaf = પાંદડું in running text, while the key word is પાન (which reads like page next to પાનું).
- [ ] composite: સંયોજિત (house word) and વિભાજ્ય સંખ્યા (GSEB, already in maths 15-17 chapter 1) are
      both in the app; one word for all books may be better.
- [ ] differentiation = વિભેદીકરણ (GSEB biology says વિભેદન, which these books keep for resolution);
      plasmolysis = જીવરસ સંકોચન; hundreds of millions = સેંકડો મિલિયન.
- [ ] index form = ઘાતાંક સ્વરૂપ (GSEB often ઘાતાંકીય સ્વરૂપ); scientific notation glossed વૈજ્ઞાનિક
      સંકેતલિપિ; overlapping circles = એકબીજા પર ચડતાં બે વર્તુળ.
- [ ] names: Jin = જિન; Lena = લેના (લેવું is to take); 3 hundreds = 3 સો.
- [ ] plebiscite = લોકમત; khanate = ખાનરાજ્ય (a made word: ખાનત is not known); the Mongol post system =
      ટપાલ-ચોકી વ્યવસ્થા (yam), since યામ is the maths word for coordinates.
- [ ] teeth: incisor and canine = છેદક દાંત and રાક્ષી દાંત (school words), molar = દાઢ.
- [ ] sunflower is સૂરજમુખી in the 3-5 and 6-8 books and સૂર્યમુખી in the 9-11 book; fins = પાંખિયાં
      (does a 9-11 child know it?); the mist from breath = ઝાકળ.
- [ ] history 3-5 to 9-11 chapter 2: Nana = નાનાહ (નાના is small or the maternal grandfather; with the
      name marker plain નાના might do, as the Hindi keeps नाना); Magan = મગન પ્રદેશ (મગન is also a boy's
      name); Hiro = હિરો નામનો એક છોકરો; the spellings આનયાંગ, ચાતાલહોયુક and આસ્વાન; before and after
      = વહેલું and મોડેથી (મોડેથી can also mean late, પાછળથી may fit better); open questions use કયું,
      કેવું, કેવી રીતે, કેમ because શું also marks a yes/no question, and the magic words શું તમે મને એના
      વિશે વધુ કહી શકો? start the same way as the closed ones; kind questions = પ્રેમભર્યા પ્રશ્નો where
      the app elsewhere says માયાળુ for kind; the past and future forms to the child are masculine
      plural, as in chapter 1.

### Round 26: chapter 2 of every book, and chapter 3

Round 26 finished chapter 2 of every book in both languages (history 12-14 and 15-17 and every geography
book, D-178) and translated chapter 3 of every book (D-178), and the contents of the 13 new English
chapters (maths 15-17 and science 9-11 to 15-17 chapters 7 and 8, geography chapter 4, D-177). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r26-tr-*.md` and `notes-r26-toc-*.md`). The draft check now runs the
house glossary too (D-179). They are in `<lang>-class-book.csv`. Done:

- [x] A century is a सदी / સદી and a decade a दशक / દાયકો in every chapter 3 (1800ની સદી, 1970નો દાયકો).
- [x] Millions without a digit = दसियों लाख / કેટલાય મિલિયન, never लाखों / લાખો (hundreds of thousands);
      an exact hundred thousand stays एक लाख / એક લાખ.
- [x] Hindi eagle = उकाब (चील is the kite); wings डैने and feathers पंख, as round 25 settled.
- [x] Names that read as words carry a name marker at their first mention (रोज़ा, एसी, जो; રોઝા, કોફી,
      લૂ-નન્ના); Enheduanna is the first of all the authors whose names we know, not the first woman writer.
- [x] Gujarati science 15-17: volume is કદ and cube સમઘન in chapters 2 and 3 alike (chapter 2 said ઘનફળ
      and ઘન).
- [x] Hindi villein = भूदास, apart from the key word serf = कृषिदास (विलेन read as the film villain).

Please check, as a reviewer (Hindi):

- [ ] the map letter W (water) is न for नल (tap) in geography 6-8 chapter 2.
- [ ] enhanced greenhouse effect = वर्धित ग्रीनहाउस प्रभाव (new key word); precipitation = वर्षण.
- [ ] number-line jumps = कूद (key word, maths 6-8 chapter 3).
- [ ] meridian = मध्याह्न रेखा (the app's word, 33 uses); NCERT says याम्योत्तर: add it in brackets once?
- [ ] history 12-17 chapter 3: ethnic = नृजातीय; names as NCERT class 10 writes them (ज्युसेपे मेत्सिनी,
      गैरीबॉल्डी, मैटरनिख, ज़ॉलवेराइन, विल्हेल्म प्रथम as the English says Wilhelm I); confederation =
      परिसंघ (NCERT महासंघ, kept apart from the key word federation संघ); customs union = सीमा-शुल्क का
      साझा समझौता; Lost Cause = 'हारा हुआ मक़सद'; vassal = अधीनस्थ (NCERT दास reads as slave).
- [ ] history 3-11 chapter 3: the rebus examples आरा + आम = आराम and कान + ऊन = क़ानून in place of the
      English puns; 1st century CE = ईसवी सन् की 1ली सदी (the digit stays for the number check).
- [ ] science 12-17 chapter 3: pivot आलंब (glossed once), sieve plates चालनी पट्टिकाएँ (the kitchen sieve
      stays छलनी), oxygenated ऑक्सीजनित in 15-17 and ऑक्सीजन से भरपूर in 12-14; the memory tricks
      'ध' से धमनी, 'ध' से धकेलना.
- [ ] geography 12-14 chapter 3: compaction = संहनन (दबकर कसना), kept apart from the key word condensation
      संघनन; sediment तलछट (अवसाद); ITCZ = अंतः उष्णकटिबंधीय अभिसरण क्षेत्र; cumulonimbus कपासी-वर्षी;
      heatwave is the key word लू and the loo winds लू नाम की पवनें.

Please check, as a reviewer (Gujarati):

- [ ] the scale 1:50 000 read aloud as એક ગુણોત્તર પચાસ હજાર (geography 9-11 chapter 2); the line
      symbol લીટી-સંકેત; the map letter W = ન for નળ.
- [ ] enhanced greenhouse effect = વધેલી ગ્રીનહાઉસ અસર; precipitation = વર્ષણ; science volume = કદ
      (maths solid shapes ઘનફળ); millions = કેટલાય મિલિયન; immigrants = સ્થળાંતરિત (not વસાહતી).
- [ ] sieve = ચારણી (with the verb ચાળવું) in maths and science; arc = ચાપ; curve = વક્ર in maths 15-17
      (the list's વળાંક is the pen-stroke sense, next to the key word વળાંક-બિંદુ).
- [ ] science 3-11 chapter 3: the identification key = સૂચિ (the house word); tuber = ગ્રંથિલ, pollen tube
      પરાગનલિકા and nymph અર્ભક (GSEB); garden balsam = ગુલમેંદી.
- [ ] science 12-17 chapter 3: vascular bundles = વાહીપુલો (the recheck suggested વાહિપુલો, after
      વાહિની; neither is in the app yet); pivot = આધારબિંદુ (the GSEB lever word).
- [ ] history 12-17 chapter 3: Mazzini મેઝિની, Garibaldi ગેરીબાલ્ડી, Cavour કાવૂર, Zollverein
      ઝોલવેરાઇન (new to the app); homage = તાબેદારીની વિધિ; villeins = વેઠિયા ખેડૂતો (serf ભૂદાસ);
      confederation = મહાસંઘ, apart from the key word federation સંઘ; the 1857 event = 1857નો વિપ્લવ as
      the book's contents write it (a generic revolt is the key word બળવો).
- [ ] history 3-11 chapter 3: the rebus examples હળ + દર = હળદર and કાન + ઊન = કાનૂન; cousin =
      પિતરાઈ ભાઈ-બહેન where the English gives no gender.
- [ ] geography 12-17 chapter 3: compaction = દબાઈને ઘટ્ટ થવું (the draft's સંઘનન also reads as condensation);
      silt = કાંપ-માટી, apart from sediment કાંપ; erosion by solution = દ્રાવણ ક્રિયા; the loo winds લૂના
      પવનો beside the key word heatwave ગરમીનું મોજું; wildfire = બેકાબૂ આગ (the London 2022 fires were grass
      and scrub). No GSEB book was found online to confirm અપપર્ણન (exfoliation), અપઘર્ષણ (abrasion),
      આચ્છાદન (mulch), હોરાઇઝન (soil horizons), પશ્ચિમિયા પવનો (westerlies), કેટેગરી and વિન્ડ શિયર; each is
      explained in plain words where it first appears.

### Round 27: chapter 4 of every book, and the contents of the twelve new chapters

Round 27 translated chapter 4 of every book in both languages (D-183) and the contents of the twelve new
English chapters (maths and science 3-5 chapter 9, history and geography chapter 5, D-181). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r27-tr-*.md` and `notes-r27-toc-*.md`). English slips the
translators found were fixed in the English first (D-184). They are in `<lang>-class-book.csv`. Done:

- [x] Pitch is ऊँचा/नीचा सुर and ઊંચો/નીચો સૂર, never ऊँची आवाज़ (which reads as loud); light source प्रकाश
      स्रोत / પ્રકાશનો સ્રોત; the Gujarati calendar પંચાંગ (science 3-5 chapter 9, history 6-8 chapter 5).
- [x] Integers are पूर्णांक / પૂર્ણાંક wherever negative numbers are meant, never पूरी संख्या / પૂર્ણ સંખ્યા
      (whole numbers are never negative in NCERT and GSEB terms); the English says integers there too.
- [x] Gujarati: an electric lamp is લૅમ્પ, never દીવો (an oil lamp with a flame), in the practicals and their
      safety lines and in five lines merged earlier (teach tips, the microscope lamp).
- [x] Gujarati: satisfy an inequality is સંતોષવું (the draft's સમાધાન કરવું reads as making a compromise).
- [x] ma'at is माअत / માઆત, never मात / માત (defeat); a sheet of paper is never તાવ (fever).
- [x] Versailles is વર્સાય in Gujarati everywhere (as Hindi वर्साय); the United Nations is સંયુક્ત રાષ્ટ્ર.
- [x] With the one key word થડ for stem, the lines that teach that a tree trunk is a stem are reworded so they
      do not read as a trunk is a trunk.
- [x] Names that read as words carry a frame at the first mention (Hindi एसी नाम की लड़की; Gujarati હવાના
      શહેર, સુવા શહેર, મલિક નામનો એક છોકરો, શ્રી ઇટો); van Helmont is वान हेल्मोंट / વાન હેલ્મોન્ટ.
- [x] Hindi history 15-17: Origin in source analysis is the book's key word मूल (chapter 3 said उत्पत्ति in five
      steps).
- [x] Hindi: the sea floor is समुद्र की तली, never समुद्र तल (sea level), in geography 12-14 chapter 4 (11 places)
      and in science 12-14 chapter 1 (Wegener's sea-floor evidence, 6 lines; tested); the Arabian Plate is अरेबियन प्लेट
      (NCERT), apart from अरब प्रायद्वीप; the earthquake drill drops to the floor (झुककर फ़र्श पर नीचे बैठ जाओ).
- [x] Gujarati geography 15-17 chapter 4: the 1600s, 1700s and 1800s are centuries (ની સદી), never ના દાયકા; species is
      the house word જાતિ and a coral reef પરવાળાનો ખડક; the earthquake drill drops to the floor (ફરસ પર નીચે બેસી જાઓ)
      and holds on until the shaking stops; the tutor steps say the child (બાળક) as chapter 3 does.
- [x] The atlas index questions of geography 9-11 chapter 4 say plainly that the order is the English spelling,
      as in an English atlas; lines where અમેરિકા means the country say so.

Please check, as a reviewer (Hindi):

- [ ] maths 12-17 chapter 4: currency written number first (150 दिरहम, 3450 रुपये) with AED and INR as a gloss
      once; constant of proportionality समानुपातिकता अचर, elimination method विलोपन विधि, critical values
      क्रांतिक मान, repeated root दोहरा मूल, break-even बराबरी बिंदु.
- [ ] science 12-17 chapter 4: palisade खंभ परत, guard cells द्वार कोशिकाएँ, vascular bundles संवहन बंडल, sieve
      tubes चालनी नलिकाएँ, carpel स्त्रीकेसर, villi दीर्घरोम, metabolism उपापचय; formula-only lines carry a short
      Hindi tag (संतुलित: ...) because the draft check wants Devanagari in them.
- [ ] history 9-11 chapter 4 (ancient Egypt): the hieroglyph sound signs as Devanagari letters (उल्लू = म, शेर = ल,
      चौकी = प); Ptolemy टॉलेमी with the Greek प्तोलेमाइओस so that p comes first; the rebus आरा + आम = आराम.
- [ ] history 6-8 chapter 4: sources agree / disagree = मेल खाना / मेल न खाना.
- [ ] history 12-14 chapter 4 (the Mongols): चिंगिस (चंगेज़) ख़ान, ओगेदेई, हुलेगू (हलाकू), गोल्डन होर्ड ('सुनहरा
      डेरा'), 'तातार जुआ', ओझा (शमन); history 15-17 chapter 4: League bodies महासभा, परिषद, सचिवालय;
      'कटी-छँटी जीत' (mutilated victory); 'पीठ में छुरा'.
- [ ] geography 12-17 chapter 4: करोड़ों for tens of millions and सैकड़ों मिलियन for hundreds of millions (no digit
      beside them); exposure संपर्क and maladaptation कुअनुकूलन (both explained at first use); 1600 वाली सदी for the
      1600s.
- [ ] geography 9-11: mountain range पर्वत श्रृंखला (key-word list) while chapter 10's contents write पर्वत
      शृंखला; landlocked स्थलरुद्ध.

Please check, as a reviewer (Gujarati):

- [ ] stem = થડ (the house word) where GSEB science says પ્રકાંડ; settle one word with the reviewer.
- [ ] maths 15-17: curve = વક્ર (a book exception to the list's વળાંક, as round 26); critical values
      નિર્ણાયક કિંમતો; break-even નફો-નુકસાન વગરનું બિંદુ; strict sign બરાબર વગરનું ચિહ્ન; melon ટેટી.
- [ ] science 12-17 chapter 4: palisade / spongy લંબોતક / શિથિલોતક, mesophyll પર્ણમધ્ય પેશી, sieve tubes
      ચારણી-નળીઓ, vascular bundles વાહીપુલો (the round 26 item), sex cell જનનકોષ, gametes જન્યુઓ, ventilation
      શ્વાસોચ્છ્વાસ (વેન્ટિલેશન); the phloem memory trick told as અન્નવાહક carries અન્ન, જલવાહક carries જલ;
      balsam ગુલમેંદી without touch-me-not (which names લજામણી in India).
- [ ] history 9-11 chapter 4: Upper / Lower Egypt ઉપલું / નીચલું ઇજિપ્ત; the sound signs as Gujarati letters;
      the rebus હળ + દર = હળદર.
- [ ] history 12-17 chapter 4: the League Council કાઉન્સિલ apart from the UN Security Council સલામતી સમિતિ and a
      conference પરિષદ; Golden Horde 'સોનેરી છાવણી'; Neuilly ન્યુઇલી, Sèvres સેવ્ર, Trianon ટ્રિયાનોન.
- [ ] geography 12-17 chapter 4: the Arabian Plate અરબી તકતી (as અરબી સમુદ્ર); the sea floor દરિયાનું તળિયું as chapter 3,
      with sea-floor spreading સમુદ્રતળ વિસ્તરણ defined at first use, and sea level દરિયાની સપાટી; plate tectonics as a theory
      ભૂસ્તરીય તકતીઓનો સિદ્ધાંત; anticline / syncline અપનતિ / અભિનતિ; exposure સંપર્ક, maladaptation ખોટું અનુકૂલન, coral
      bleaching પરવાળાંનું વિરંજન, sunspot સૌર કલંક (all new in the app); the contents of climate change (for the adult)
      say students વિદ્યાર્થીઓ while the tutor steps say the child.
- [ ] geography: model મૉડેલ in geography 3-5 (the book's plan line; the key-word list has મૉડલ); landlocked
      ભૂમિબદ્ધ (or ભૂમિબંધ); physical map ભૌતિક નકશો (GSEB પ્રાકૃતિક નકશો).

### Round 28: chapter 5 of every book, and the contents of the twelve new chapters

Round 28 translated chapter 5 of every book in both languages (D-188) and the contents of the twelve new
English chapters (maths and science 6-8 chapter 9, history and geography chapter 6, D-186). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r28-tr-*.md` and `notes-r28-toc-*.md`). Two English slips the
translators found were fixed in the English first (D-189). They are in `<lang>-class-book.csv`. Done:

- [x] Hindi mountain range and food chain: one spelling, शृंखला (the dictionary form, 176 uses), never श्रृंखला
      (the keyboard form); search finds the word from either spelling (D-190, tested).
- [x] Millions without a digit are never लाखों / લાખો or કરોડો (D-178): seven older lines fixed (Gujarati geography
      9-11 chapter 10, history 12-14 chapter 10, science 9-11 chapters 2 and 7; Hindi science 9-11 chapter 7), and a
      test now walks every line of the class book that says millions; करोड़ों / કરોડો only for tens of millions.
- [x] The lesson on saying years reads them the Hindi and Gujarati way (उन्नीस सौ नब्बे, ઓગણીસસો નેવું), and its
      question asks how a year is said in Hindi or Gujarati; the 2000s in the decades lesson are the decade 2000-2009.
- [x] A seal and its impression are मुहर / मुहर की छाप and મુદ્રા / મુદ્રાની છાપ; carnelian कार्नीलियन (NCERT) in the
      class book and the one LEARN IT line; a count such as 4 in 5 is लगभग 4 लोग (हर 5 में से) / આશરે 4 લોકો (દર 5માંથી).
- [x] Beef is the neutral बीफ़ (गाय-बैल का मांस) / બીફ (ઢોરનું માંસ) in the rainforest chapter, never गोमांस / ગોમાંસ.
- [x] Hindi: the name Tunde is तुंडे (टुंडे is an insult, tested); safety lines that warn of choking say the item can
      choke (दम घोंट सकते हैं), as chapters 2 to 4 do.
- [x] Gujarati: Marseille is માર્સે (as in La Marseillaise); moss મૉસ, apart from algae લીલ; logging કાપણી (કટાઈ reads
      as rusted); basal metabolic rate મૂળભૂત ચયાપચય દર (આધારભૂત reads as reliable); secondary and tertiary consumer
      દ્વિતીય / તૃતીય ઉપભોક્તા as the lessons; inland દરિયાથી દૂર (જમીનની અંદર reads as underground); regional capital
      પ્રદેશની રાજધાની (the key word) also in the contents of geography 9-11 chapter 5.
- [x] Names that read as words carry a frame at their first mention (Hindi जिन, जो, Gujarati કોફી, હાના, પ્રિયા,
      યારા; पारा / પારા, the Brazilian state, reads as mercury).

Please check, as a reviewer (Hindi):

- [ ] science 3-5 chapter 5: a young chicken किशोर मुर्गी; maths: Ms Haddad श्रीमती हद्दाद (the app's spelling).
- [ ] science 12-17 chapter 5: eutrophication सुपोषण, algal bloom शैवाल प्रस्फुटन, thyroid अवटु ग्रंथि (थायरॉइड),
      adrenal अधिवृक्क ग्रंथि (एड्रेनल), thermoregulatory centre ताप-नियमन केंद्र, arteriole धमनिका; options of a number
      and kJ written with किलोजूल.
- [ ] history 9-11 chapter 5 (the Indus Valley): steatite सेलखड़ी, chert चर्ट, dockyard गोदीबाड़ा, Priest-King
      पुरोहित-राजा; history 12-14 chapter 5: flagellants फ़्लैजेलेंट, miasma मियाज़्मा, demesne डिमेन (each explained);
      history 15-17 chapter 5: dual power दोहरी सत्ता, War Communism युद्ध साम्यवाद, show trials दिखावटी मुक़दमे, Great
      Terror महा-आतंक, Trotsky ट्रॉट्स्की; historical people in the respectful plural (वे).
- [ ] geography 12-14 chapter 5: erratic अनियत शिलाखंड, slip-off slope स्लिप-ऑफ़ ढलान, ribbon lake फ़ीता झील,
      infiltration अंतःस्यंदन, interception अवरोधन, the loan words स्वाश, बैकवाश, फ़ेच, ग्रोयन (explained at first use);
      snow हिम set against ice बर्फ़ in the ice lesson. Geography 15-17 chapter 5: buttress roots पुश्ता जड़ें, drip tip
      ड्रिप टिप, penguin colony बस्ती, the animal seal सील, a convention अभिसमय.
- [ ] geography 9-11 chapter 5: Canada's territories टेरिटरी (क्षेत्र is region), the Gulf only खाड़ी; geography 3-5
      chapter 5: wind is the everyday हवा (not a key word there), yesterday and tomorrow बीता हुआ कल / आने वाला कल.
- [ ] contents of the new chapters: reversible उत्क्रमणीय, relay trade हाथ-दर-हाथ व्यापार, dhow धौ नाव,
      totalitarian सर्वसत्तावादी, isobar समदाब रेखा, lag time विलंब समय.

Please check, as a reviewer (Gujarati):

- [ ] the calendar: પંચાંગ is the history key word, while maths chapter 5 says કૅલેન્ડર for a wall calendar (28 uses);
      steel પોલાદ in the history book (as its chapter 4) and સ્ટીલ in science and geography: settle one word each.
- [ ] model મૉડેલ (137 uses) or મૉડલ (71 uses, the key-word list): settle one spelling (the round 27 item).
- [ ] science 3-5 chapter 5: toad ભેક, a figure-of-eight path આઠડાના આકારનો માર્ગ; science 12-17 chapter 5:
      eutrophication સુપોષકતા, algal bloom લીલનો ફાલ, dendrite શિખાતંતુ, axon અક્ષતંતુ.
- [ ] history 3-11 chapter 5: hopscotch ઠીકરી, tag પકડદાવ, unicorn એકશૃંગી, steatite સ્ટીએટાઇટ (સેલખડી); history
      12-17 chapter 5: the great mortality મહામરણ and pestilence મરકી, the Reds and Whites લાલ પક્ષ / શ્વેત પક્ષ (the two
      sides of the civil war), tens of thousands દસ હજારથી પણ ઘણા વધુ, famine દુકાળ apart from drought દુષ્કાળ.
- [ ] geography 9-11 chapter 5: territory ટેરિટરી, landlocked ભૂમિબદ્ધ, oasis રણદ્વીપ, wadi વાદી (a dry valley);
      geography 12-14 chapter 5: slip-off slope સરકણ ઢોળાવ, fetch ફેચ, groyne ગ્રોયન, stump ઠૂંઠો, spit રેતીની પટ્ટી apart
      from bar રેતીનો આડબંધ; geography 15-17 chapter 5: litter store પર્ણકચરો, emergents ઊપસેલાં વૃક્ષો, understorey
      નીચલું છત્ર, keystone species આધારસ્તંભ જાતિ.
- [ ] contents of the new chapters: reversible પ્રતિવર્તી, relay trade તબક્કાવાર વેપાર, dhow ઢાઉ, totalitarian
      સર્વસત્તાવાદી, isobar સમભાર રેખા, lag time વિલંબ સમય.

### Round 29: chapter 6 of every book, and the contents of the twelve new chapters

Round 29 translated chapter 6 of every book in both languages (D-194) and the contents of the twelve new
English chapters (history and geography chapter 7, maths and science 9-11 chapter 9, D-192). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r29-tr-*.md` and `notes-r29-toc-*.md`). Two English slips the
translators found were fixed in the English first (D-196). They are in `<lang>-class-book.csv`. Done:

- [x] Autumn is the house key word पतझड़ / પાનખર (शरद ऋतु only as a gloss); seaweed is समुद्री शैवाल (समुद्री घास is
      seagrass, right where the English says seagrass), tested.
- [x] A season is ऋतु / ઋતુ, never the word for weather (मौसम / હવામાન), also for the rainy and dry season; the
      Gujarati wet season of the Horn of Africa is વરસાદી ઋતુ, not the monsoon ચોમાસું.
- [x] Castle क़िला / કિલ્લો, palace महल / મહેલ; Chinese lacquer लैकर / લૅકરકામ (लाख / લાખ is lac); a Gujarati fleet of
      ships નૌકાકાફલો (કાફલો is the caravan key word).
- [x] Prediction अनुमान / અનુમાન, forecast पूर्वानुमान / આગાહી (40 Gujarati maths lines had the weather word); Hindi
      axes क्षैतिज / ऊर्ध्वाधर अक्ष, made-up बनावटी, flow rate प्रवाह दर, ruler रूलर (पैमाना is a scale), head of state
      राष्ट्राध्यक्ष; Gujarati fixed charge નિશ્ચિત, a plant stem પ્રકાંડ (થડ is a trunk), beach રેતાળ કિનારો (પટ is the
      river channel), snow હિમવર્ષા apart from frost હિમ.
- [x] The Gujarati atomic bomb splits atoms (પરમાણુ), never molecules (અણુ), tested.
- [x] Safety lines: the thunderstorm line of geography 9-11 chapter 6 exactly as the English in both languages
      (watch from a window or a safe place, never the Sun, not during a storm); the coin line names the coins.

Please check, as a reviewer (Hindi):

- [ ] science 12-17 chapter 6: the memory sentence for the ranks kept in English (said to be for the English rank
      names); domain डोमेन, Archaea आर्किया, Eukarya यूकैरियोटा; IUCN vulnerable असुरक्षित (सुभेद्य is not used in the app);
      the peppered moth पेपर्ड मॉथ; histogram आयतचित्र.
- [ ] history 9-11 chapter 6: Qin चिन (अंग्रेज़ी में Qin), commanderies प्रांत (कमांडरी), millet बाजरा (the grain), the
      Xia शिया (framed: जिसका नाम शिया था); history 12-17 chapter 6: alfalfa रिजका, trillion ट्रिलियन (हज़ार अरब),
      hyperinflation बेलगाम महँगाई, the Nazi 'आर्य' idea in quotes as Hitler's claim, disabled people विकलांग लोग.
- [ ] geography 9-11 chapter 6: anemometer पवन वेगमापी, the Beaufort force names, overcast घटाटोप, westerly पछुआ;
      geography 12-17 chapter 6: throughfall टपकाव, stemflow तना-प्रवाह, flashy and subdued तीव्र / मंद, washland
      जलप्लावन भूमि, bankfull तट-पूर्ण स्तर, cuspate दंताकार, bird's-foot पंजाकार, occluded front अधिविष्ट वाताग्र,
      flocculation ऊर्णन, sea breeze समुद्री समीर (masculine).
- [ ] contents of the new chapters: convection संवहन, radiation विकिरण, tilt झुकाव, adaptation अनुकूलन, mansab मनसब,
      millet मिल्लत (धार्मिक समुदाय), collaboration दुश्मन से सहयोग, resistance प्रतिरोध, Holocaust होलोकॉस्ट.

Please check, as a reviewer (Gujarati):

- [ ] seaweed: દરિયાઈ શેવાળ in science 6-8, દરિયાઈ લીલ in science 12-14 (each as its chapter's contents): settle one.
- [ ] science 12-17 chapter 6: normal distribution પ્રામાણ્ય વિતરણ, survival of the fittest યોગ્યતમની ઉત્તરજીવિતા,
      mutation ઉત્પરિવર્તન, test cross કસોટી સંકરણ, insecticide કીટનાશક apart from pesticide જંતુનાશક, the ranks
      સૃષ્ટિ / સમુદાય / વર્ગ / ગોત્ર / કુળ / પ્રજાતિ / જાતિ.
- [ ] history 6-8 chapter 6: telegraph ટેલિગ્રાફ (તાર is a wire); history 9-11: about with a date લગભગ (the 9-11 book),
      આશરે in the 3-5 and 6-8 books; history 12-17 chapter 6: hyperinflation બેકાબૂ મોંઘવારી (અતિ-ફુગાવો), the Enabling
      Act સક્ષમકારી કાયદો, authoritarian આપખુદ apart from totalitarian સર્વસત્તાવાદી, Xuanzang શ્વાનઝાંગ (હ્યુ-એન-ત્સાંગ).
- [ ] geography 9-11 chapter 6: anemometer પવનવેગમાપક (એનિમોમીટર), overcast ઘેરાયેલું, Beaufort force બળ;
      geography 12-17 chapter 6: inputs and outputs ઇનપુટ / આઉટપુટ (the key-word list's form, perhaps a computing
      entry), percolation અધઃસ્રવણ apart from infiltration અંતઃસ્રવણ, flocculation ગઠ્ઠાકરણ, point bar બિંદુ-પટ્ટી,
      flashy and subdued તીક્ષ્ણ / મંદ, washland પૂર-ઝીલણ ભૂમિ, bankfull કાંઠાપૂર, occluded front અવરુદ્ધ વાતાગ્ર, sea and
      land breeze દરિયાઈ / જમીની લહેર, mb મિલિબાર in options.
- [ ] contents of the new chapters: convection ઉષ્માનયન, tilt પૃથ્વીનો ઝુકાવ, the monsoon wind ચોમાસુ પવનો apart from the
      rainy season ચોમાસું, mansab મનસબ, millet મિલ્લત (ધાર્મિક સમુદાય), collaboration દુશ્મન સાથે સહયોગ, resistance
      પ્રતિકાર, Holocaust હોલોકૉસ્ટ, atomic bomb અણુબૉમ્બ (the common name; its meaning splits atoms, પરમાણુ).
- [ ] outside the class book: the activities (nature and animals) write coral polyps कोरल पॉलिप / કોરલ પૉલિપ, the class
      book प्रवाल / પરવાળાના પૉલિપ.

### Round 30: chapter 7 of every book, and the contents of the twelve new chapters

Round 30 translated chapter 7 of every book in both languages (D-200) and the contents of the twelve new
English chapters (history and geography chapter 8, maths and science 12-14 chapter 9, D-198). Every file
was drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r30-tr-*.md` and `notes-r30-toc-*.md`). English slips the translators and
rechecks found were fixed in the English first (D-202). They are in `<lang>-class-book.csv`. Done:

- [x] A season is ऋतु across the whole Hindi app now, not only in the class book: wet and dry season बरसात की
      ऋतु / सूखे की ऋतु (feminine, the verbs agree), the seasons of the year ऋतु, the time of something समय (the
      hurricane, growing, fire, picnic and pearl-diving season); lines where the English says weather keep मौसम
      (notes in `notes-r30-season-catalog-hi.md`), tested.
- [x] No question gives its answer away by grammar: verbs and adjectives that agreed with only one option
      (jinshi, devshirme, nayaka, a coast question) reworded; two English questions that did it by plural fixed
      in the English first, tested.
- [x] One spelling each: Hindi समरक़ंद, म्यूनिख़, मगरमच्छ, and गर्म throughout science 12-14; Gujarati Qing છિંગ, a
      royal tomb મકબરો (the Swahili coast's tombs too), Thar થરનું રણ; Gujarati great power મોટી સત્તા, kept apart
      from superpower મહાસત્તા (36 lines of history 15-17 chapters 2 to 4), as Hindi keeps बड़ी शक्ति and महाशक्ति,
      tested.
- [x] Kenya's long and short rains लंबी / छोटी बरसात, લાંબી / ટૂંકી વરસાદી ઋતુ (not one long shower); fir and
      beech always named as trees; the climate-graph months in both languages as the book's earlier climate
      graph; mild air no longer read as light; a Gujarati coral reef always પરવાળાનો ખડક (never bare rock, and
      apart from rock armour ખડક-કવચ); charcoal લાકડાનો કોલસો, not coal; historians' views नज़रिया; fair justice निष्पक्ष न्याय / નિષ્પક્ષ ન્યાય.
- [x] Safety lines exactly as the English: only grown-ups light lamps and candles; on a real coast never stand
      under cliffs (कभी खड़े मत हो); the adult bends the hanger and runs the warm water.

Please check, as a reviewer (Hindi):

- [ ] maths: triangular number त्रिकोणीय संख्या (NCERT may write त्रिभुजाकार); the pure-algebra options labelled
      व्यंजक: / सूत्र:; the names वानजीरू and टॉम, and two girls both लीना (Lina and Lena) in maths 9-11 chapter 7;
      the fraction-of-an-amount wording X हिस्सा, N में से; maths 9-11 says शुरुआत वाली कहानी for the lesson hook
      where the other books say 'यह क्यों ज़रूरी है' वाला हिस्सा, the screen label (each book kept its own).
- [ ] science: filtration निस्यंदन (the ladder says छानना); stiff कड़ा (contents अकड़ा); kneecap चपनी (6-8) and
      घुटने की कटोरी (15-17); finches फ़िंच चिड़ियाँ; Pedro पेद्रो (science) and पेड्रो (maths); गरम and गर्म are both
      standard and both used app-wide (the class book's science 12-14 now गर्म throughout); net movement कुल गति;
      light intensity प्रकाश की तीव्रता and रोशनी की तीव्रता; running mean चलता माध्य; detritus feeders (NCERT
      अपरदाहारी); IUCN vulnerable असुरक्षित (सुभेद्य); Jean Perrin ज़ाँ पेरिन.
- [ ] history: tomb मक़बरा apart from grave क़ब्र; the eight-legged essay 'आठ अंगों वाला निबंध'; Kanun explained
      against the everyday क़ानून; Forbidden City निषिद्ध नगर; the Chhatrapati and Kanuni questions are easier in
      Hindi (the word shows its meaning); world beliefs: God ईश्वर in the Islamic lines (a Muslim reader may expect
      अल्लाह or ख़ुदा), पैग़ंबर ज़रथुश्त्र, गेब्रियल; the Second World War: संपूर्ण युद्ध, ऑशविट्ज़-बिर्केनाउ, कातिन
      हत्याकांड (kept apart from genocide नरसंहार), मृत्यु शिविर, 'बल्ज की लड़ाई', ऑपरेशन बाग्रातियोन, च्यांग काई-शेक,
      फ़्रांसीसी हिंद-चीन, लेंड-लीज़ (उधार-पट्टा); चीनी साम्यवादी while chapter 5 has कम्युनिस्ट; करोड़ों for tens of
      millions; surrender written आत्मसमर्पण and हथियार डालना.
- [ ] geography: aunt मौसी (the English does not say which side); weed जंगली पौधा; fir फ़र के पेड़; अर्ध-शुष्क,
      कुंजी (a chart key), वृक्ष रेखा; North Atlantic Drift उत्तरी अटलांटिक ड्रिफ़्ट (as the geography-gb lesson);
      aspect ढलान की दिशा; trophic level पोषी स्तर; the coast words new to the book: उप-वायवीय, अवसर्पण / सर्पण,
      तलछट सेल, बर्म, असंगत / संगत तट, कोव, तूफ़ानी मेड़, तटीय / अवरोधक भित्ति, ज़ूज़ैन्थेली, दीर्घ ज्वार, and the four
      Shoreline Management Plan policies; outside the class book the adjective मौसमी (seasonal) and summer
      गर्मी का मौसम were kept, as the class book keeps them.
- [ ] contents of the new chapters: water stress (perhaps जल दबाव, apart from water scarcity).

Please check, as a reviewer (Gujarati):

- [ ] maths: points ગુણ (maths 6-8 chapters 1 and 7) and પૉઇન્ટ (chapters 2 to 4); series and sequence both
      શ્રેણી (GSEB writes શ્રેઢી for a series).
- [ ] science: solute દ્રાવ્ય (perhaps દ્રાવ્ય પદાર્થ app-wide); ball-and-socket joint ખલ-દસ્તા (6-8) and
      કંદુક-ખલિકા (12-14); net movement ચોખ્ખી ગતિ (પરિણામી is resultant); heliocentric with સૂર્ય while the key
      word Sun is સૂરજ; seaweed દરિયાઈ શેવાળ (12 lines) and દરિયાઈ લીલ (6, still open); new words હિમશિલા,
      વિસ્તરણ સાંધા, સૂત્ર-ત્રિકોણ; Jean Perrin ઝાં પેરાં.
- [ ] history: indulgence દંડમુક્તિ (દંડ is also a fine in money; perhaps સજામુક્તિ); the Holocaust word's
      gender; Righteous Among the Nations; testimony સાક્ષી-કથન (civics) and the key word જુબાની; life story
      જીવનકથા and the key word જીવનની વાર્તા; explorer શોધક in two places; philosopher ફિલસૂફ and તત્ત્વચિંતક; a Jain
      temple મંદિર, the key word (Gujarati Jains often say દેરાસર); Gospel શુભસંદેશ (ગૉસ્પેલ) while history 12-14
      has ગૉસ્પેલ ગ્રંથો; diyas કોડિયાં; the Confucian words રેન, લી, શ્યાઓ, જુનઝી; Mahinda મહિન્દ, the apostle
      Thomas પ્રેરિત થોમા; the Chhatrapati and Kanuni questions are easier in Gujarati; the eight-legged essay
      'આઠ પગવાળો નિબંધ' with its gloss; Charter ખતપત્ર (ચાર્ટર) apart from a medieval charter સનદ; Pacific
      પ્રશાંત મહાસાગર (history) and પૅસિફિક (geography); counts with no digit (કેટલાય લાખ, કરોડો, કેટલાય મિલિયન).
- [ ] geography: Sun સૂર્ય (6-8 and 9-11) and સૂરજ (3-5), as each book; wet season ચોમાસું for India and the
      monsoon, વરસાદી ઋતુ elsewhere; aunts માસી; Thar થરનું રણ (the India catalogue lesson still has થાર રણ); a
      cactus stem પ્રકાંડ (science 9-11 once has થડ); below freezing ઠારબિંદુ; the words new to geography 12-17:
      continentality ખંડીયતા, a control of climate નિયંત્રક પરિબળ, detritus / detritivores અપરદ / અપરદાહારીઓ,
      succession અનુક્રમણ, spring tide ઉધાન ભરતી, sediment cell કાંપ એકમ, boulder clay / till બોલ્ડર ક્લે / ટિલ,
      atoll એટોલ, embryo dunes ભ્રૂણ ઢૂવા, fringing and barrier reef તટીય / અવરોધક પરવાળાનો ખડક, rock armour
      ખડક-કવચ, gabions ગેબિયન, and the four Shoreline Management Plan policies.

### Round 31: chapter 8 of every book, and the contents of the eleven new chapters

Round 31 translated chapter 8 of every book in both languages (D-206) and the contents of the eleven new English
chapters (history chapter 9, geography 6-17 chapter 9, maths and science 15-17 chapter 9, D-204). Every file was
drafted by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r31-tr-*.md` and `notes-r31-toc-*.md`). English slips the translators and rechecks
found were fixed in the English first (D-207). Done:

- [x] Checks where a key word shows its own answer now ask with the English word, glossed once on the page:
      heliocentric (history 12-14), pro-natalist and anti-natalist (geography 15-17), immigrant and emigrant
      (Gujarati geography 15-17), tested.
- [x] No question gives its answer away by grammar: seven verbs or plurals that fitted only one option reworded
      (Hindi geography 3-11, Gujarati science and geography 6-8).
- [x] The Holocaust chapter exactly as strong as the English in both languages (deported by train, crowded into
      the ghetto, local people who collaborated with the Nazis, no one acts out victims' lives), with one stop line,
      both of you, in all four lessons, tested; the UDHR articles in the official Hindi and Gujarati wording.
- [x] One word each: Hindi relative आपेक्षिक in science 15-17 (NCERT), the United States संयुक्त राज्य अमेरिका in
      history 6-8, at random संयोग से, dry season सूखे की ऋतु; Gujarati heads છાપ and tails કાંટો, at random
      નસીબથી, salt as a substance ક્ષાર so that મીઠું (તાજું) પાણી is only fresh water, homes મકાન, tribes કબીલા;
      a million million हज़ार अरब / હજાર અબજ (D-178); the mid-2000s 2000 वाले दशक / 2000વાળા દાયકા, tested.

Please check, as a reviewer (Hindi):

- [ ] maths and science: triads त्रिक; personal allowance निजी छूट; gross pay; reserve संचित कोष; collision theory
      संघट्ट; reaction profile (a coined term); noble gases उत्कृष्ट गैसें; tough चीमड़; lone pair एकाकी जोड़ा (NCERT
      may write एकाकी युग्म); plum-pudding प्लम-पुडिंग मॉडल; shielding परिरक्षण.
- [ ] history: Socrates, Plato, Aristotle सुकरात, प्लेटो, अरस्तू; tyrant टायरेंट (the lesson says it did not mean
      cruel); rhetoric आलंकारिक कला (वक्तृत्व कला may be more usual); सभी विश्वासियों का याजकपद; concentration camp
      यातना शिविर (or बंदी शिविर); spiritual resistance आत्मिक प्रतिरोध; intentionalists and functionalists
      इरादावादी / प्रकार्यवादी; covenants प्रसंविदाएँ; the UDHR preamble phrase a common standard of achievement,
      translated faithfully because the official Hindi drops standard, the word the lesson teaches.
- [ ] geography: Juma जोमो (D-172); wind towers पवन मीनार; the gloss (जैसे वनस्पति घी) for solid white cooking fat;
      snow and ice both बर्फ़; absolute water scarcity पानी की घोर कमी; grey water ग्रे वॉटर (धूसर जल); mulch पलवार;
      wadis वादियाँ (सूखी घाटियाँ); remittances धन-प्रेषण (the RBI writes विप्रेषण); population momentum जनसंख्या
      संवेग; demographic dividend जनसांख्यिकीय लाभांश; non-refoulement नॉन-रिफ़ाउलमेंट; the slogans दो पर रुको and
      देर से, लंबे अंतर पर, कम.

Please check, as a reviewer (Gujarati):

- [ ] maths and science: decimals read with પૂર્ણાંક; personal allowance; equilibrium સંતુલન (the sense of balance);
      rate દર (also a burrow); triads ત્રિપુટી; shielding આવરણ; lone pair અબંધકારક જોડ (or એકાકી જોડ); lattice જાળું
      (GSEB writes લેટિસ); reactivity પ્રતિક્રિયાશીલતા in chapter 8 and સક્રિયતા શ્રેણી in chapter 10; the letter
      readings in brackets on formula options.
- [ ] history: the adapted street names of history 3-5; the Ahmedabad clue; tens of thousands હજારો ને હજારો; caste
      જ્ઞાતિ; tyrant ટાયરન્ટ; jury પંચ; workshops કાર્યશાળાઓ; Counter-Reformation પ્રતિ-ધર્મસુધારણા (a coined term);
      the church words યાજકપદ, પ્રભુભોજન, ધર્મપ્રાંત, પંચાણું મુદ્દા; ellipse ઉપવલય; vanishing point લોપબિંદુ; Ulugh Beg
      (the house glossary refuses the bare બેગ, read as બૅગ); concentration camp યાતના છાવણી; intentionalists
      ઇરાદાવાદીઓ and functionalists કાર્યવાદીઓ; covenants કરારો; convention and treaty both સંધિ; range ગાળો; Warsaw
      Pact કરાર; legion લીજન.
- [ ] geography: fresh water મીઠું (તાજું) પાણી, the key word, while the class book often writes તાજું; Sámi સામી
      લોકો (also a boy's name and the word for opposite); fog and mist both ધુમ્મસ; the USGS wording; absolute water
      scarcity પાણીની અતિશય અછત; millets બાજરી-જુવાર જેવાં જાડાં ધાન્ય; population momentum વસ્તીની ગતિ; remittances
      રેમિટન્સ; the slogans મોડું, લાંબું, ઓછું and બે પર અટકો.

### Round 32: chapter 9 of every book, and the contents of the twelve new chapters

Round 32 translated chapter 9 of every book in both languages (19 per language; geography 3-5 has 8 chapters,
D-210) and the contents of the twelve new English chapters (history and geography 6-17 chapter 10, maths and science
6-11 chapter 10, D-208). Every file was drafted by one helper and rechecked by another, who worked every question
again (notes in `docs/research/course-checks/notes-r32-tr-*.md` and `notes-r32-toc-*.md`). English slips the
translators and rechecks found were fixed in the English first (D-211). Done:

- [x] Checks where a key word shows its own answer now ask with the English word, glossed once on the page (D-206):
      exothermic (Gujarati science 15-17), meander (Hindi geography 9-11, विसर्प shows सर्प), tributary, estuary,
      delta, floodplain and meander (Gujarati geography 9-11), containment, deterrence and quarantine (history
      15-17 in both languages), the Sino-Soviet split (Gujarati).
- [x] No question gives its answer away by grammar: which piece became in which form (science 15-17, also in the
      English), who was Malintzin asked without a gendered verb, What was X asked as X એટલે શું.
- [x] One word each: Hindi liquid तरल (science 15-17), leaf पत्ती; Gujarati lamp લૅમ્પ (science 3-5 contents),
      expand with both senses (house glossary), mean rate મધ્યક દર as the science book writes it, friar ફ્રાયર as
      history 12-14 chapter 4, Byzantion बाइज़ेंटियोन / બાયઝેન્ટિયોન as chapter 8, Amara આમારા as the book,
      Thames થેમ્સ, Cuba ક્યૂબા; U Thant the acting Secretary-General कार्यवाहक महासचिव.

Please check, as a reviewer (Hindi):

- [ ] maths and science: शून्यवाँ पद (zero term, coined); ऊँचाई बटा आड़ी दूरी (rise over run); मध्याह्न for midday;
      बीता हुआ कल / आने वाला कल; छलाँग लगाकर गिनना (skip counting); तरल for the state symbol (l) (NCERT writes द्रव);
      अग्र / पश्च अभिक्रिया; गतिक (dynamic); चट्टानी नमक (rock salt); प्रभाजक स्तंभ (NCERT may write प्रभाजी स्तंभ);
      ऊँचा / नीचा सुर for pitch; कुचालक for insulator.
- [ ] history: legend किंवदंती (history 9-11 chapter 3 writes दंतकथा); N बटा 10 हिस्सा for 9 in 10; लेटीन पाल,
      कैरक, क्वाड्रंट, सामूतिरी (ज़ामोरिन); the Hindi name of the slave-trade database; परंपरावादी and
      उत्तर-संशोधनवादी (orthodox, post-revisionist); माओ ज़ेदोंग, इमरे नाज, लेख़ वावेन्सा.
- [ ] geography: उलुरु, अनांगु, माओरी; बजरे (barges); एबोरिजिनल (आदिवासी); Antarctica masculine; मेडेलिन, वोबान,
      कूरीतिबा; प्रमाणित संचित कोष (proven reserves); दहलीज़ जनसंख्या (threshold population); शहरी समूह (urban
      agglomeration); चचेरा भाई for Amara's cousin (the English gives no gender).

Please check, as a reviewer (Gujarati):

- [ ] maths and science: ઋણ ગુણાકાર વ્યસ્ત (negative reciprocal); શૂન્યમું પદ (coined); ચડાણ ભાગ્યા દોડ (rise over
      run); X am/pm વાળો સમય as an option form; ગાંઠની રીત (knuckle method); દ્રાવ્ય for both solute and soluble;
      ગાળેલું પ્રવાહી (filtrate); સંઘનક (GSEB may write કન્ડેન્સર); વિસ્તરણ પામવું; મધ્યક દર beside the maths
      સરેરાશ દર; ઉષ્માક્ષેપક / ઉષ્માશોષક; ટેકરો for the hump of a reaction profile.
- [ ] history: કોફી નામનો એક છોકરો (Kofi, also coffee); arena અખાડો; aqua words; tribute ખંડણી and ransom
      છુટકારાની કિંમત (chapter 3 wrote ransom ખંડણી); ભોમિયો (ship's pilot); લૅટિન સઢ; હાતુએ, માલિન્ત્સિન,
      તોર્દેસિયાસ; નિયંત્રણ-નીતિ, પ્રતિરોધ, દરિયાઈ ઘેરો; લાખો for hundreds of thousands of soldiers.
- [ ] geography: Yangtze યાંગ્ત્સે (geography 15-17 writes યાંગત્સે); ઍબોરિજિનલ, અનાંગુ, ઉલુરુ, માઓરી; ટ્રિબ્યુટરી
      and મીઍન્ડર as the Gujarati spellings of the English words; erosion ધોવાણ; run-off સપાટી પરનું વહેણ (asked
      with the Gujarati word in chapters 8 and 9; a leftover); tailings ખાણનો કાદવ-કચરો; threshold population
      થ્રેશોલ્ડ વસ્તી; security of tenure કબજાની સલામતી; પિતરાઈ સગું for a cousin; મેડેલિન, કુરિતિબા; fact file
      હકીકત-ફાઇલ (geography 15-17 chapter 3 writes માહિતી-ફાઇલ).

### Round 33: chapter 10 of twelve books, and the contents of the twelve new chapters

Round 33 translated chapter 10 of the history and geography books for ages 6 to 17 and of maths and science 6-8
and 9-11 in both languages (12 per language, D-215) and the contents of the twelve new English chapters (history
and geography 6-17 chapter 11, maths and science 12-17 chapter 10, D-213). Every file was drafted by one helper
and rechecked by another, who worked every question again (notes in `docs/research/course-checks/notes-r33-*.md`).
English slips the translators and rechecks found were fixed in the English first (D-216). Done:

- [x] One decade rule for the whole app (D-212): N के दशक / Nના દાયકા, and only a decade ending in 00 is
      N वाले दशक / Nવાળા દાયકા; Gujarati Cuba ક્યૂબા and Yangtze યાંગ્ત્સે everywhere.
- [x] Checks where a word shows its own answer now ask with the English word, glossed once on the page (D-206):
      exothermic and run-off (Gujarati), the Sino-Soviet split (Hindi); rhombus (maths 9-11, both languages);
      prashasti (Hindi history 9-11); mountain range, dormant, extinct, focus and magnitude (geography 9-11, both
      languages), with crater, fault, seismometer and core in Gujarati; asylum seeker, rural-urban migration and
      brain drain (geography 12-14, both languages), remittances and emigrant / immigrant as each language needs;
      decolonisation, reparations and Commonwealth (history 12-17, both languages), satyagraha in Gujarati.
- [x] One word each: the Hindi and Gujarati adult singular in the safety lines (कोई बड़ा, D-211; મોટી વ્યક્તિ);
      Hindi size साइज़ beside shape आकार; the Gujarati bar magnet ગજિયું ચુંબક (GSEB); Gujarati about લગભગ in
      history 9-11 (D-195); SlaveVoyages in Latin letters as chapter 9; Hindi नकलों (the glossary refuses नक़लों);
      Canada's territories टेरिटरी / ટેરિટરીઓ as geography 9-11 chapter 5; the USGS as geography 12-14 writes it;
      the official Hindi and Gujarati UDHR Article 4 wording; reason and contrast with two senses each.

Please check, as a reviewer (Hindi):

- [ ] maths and science: समचतुर्भुज with rhombus (रॉम्बस) in the English-word checks; मान रखने की विधि
      (substitution); चुंबक, आकर्षण and प्रतिकर्षण lines; साइज़ for size; the triangle names समबाहु /
      समद्विबाहु / विषमबाहु where side lengths are given.
- [ ] history: धान in a heading for rice in the fields; फ़ाशियान (फ़ाहियान); आहत सिक्के (punch-marked coins);
      लीया (Leah); दादी की बहन for Great-aunt Ruth (the English gives no side); मरूनों की नैनी; इंडेंचर so the
      girmitiya question does not answer itself; satyagraha asked with सत्याग्रह (Gujarati asks with the English
      word); लिंगाजाती, माक्स हावेलार, मुल्तातुली; one million एक मिलियन, nine million नौ मिलियन.
- [ ] geography: अधिकेंद्र kept in Hindi; the volcano parts मैग्मा कक्ष, मुख्य निकास, बगल का निकास, शंकु
      (coined); चलायमान जनसंख्या (floating population); मूल इलाका, मंज़िल, मेज़बान इलाका; मानव विकास रिपोर्ट
      beside report names in Latin letters; Fairtrade in Latin letters with उचित व्यापार for the idea; लिङ (Ling).

Please check, as a reviewer (Gujarati):

- [ ] maths and science: rhombus (રૉમ્બસ) in the English-word checks; ગજિયું ચુંબક written neuter (GSEB writes
      ગજિયો ચુંબક); પ્રતિવર્તી kept for reversible; વાસણ for the container of salty water; અમે in the conclusion
      opener; અટકવાની જગ્યા for a bus stop.
- [ ] history: નાતાલ પ્રાંત (Natal, so it never reads as Christmas); કરોડો for many tens of millions; કેટલાય લાખ;
      વિસ્થાપિત for displaced; the new names (Muslim League, Jallianwala Bagh, Mountbatten, Radcliffe, Sukarno,
      Hatta, Nkrumah, Kenyatta, Fanon, Subaltern Studies; listed in the notes); the race જાતિ of UDHR Article 2
      in history 15-17 chapter 8 (the official text).
- [ ] geography: કેન્દ્ર for core with કોર in the English-word check; ઘાના ... પાનું 40, B2 index lines; આદે (Ade);
      the UDHR Article 14 line in geography 12-14 chapter 10 (a faithful rendering, not yet compared with the
      official Gujarati text); આશ્રય માગનાર as an answer where the question gives the facts; લીના (Ling);
      ટ્રિલિયન; કેટલાય સો મિલિયન.

### Round 34: chapter 11 and chapter 10 of twelve books, and the contents of the twelve new chapters

Round 34 translated chapter 11 of the history and geography books for ages 6 to 17 and chapter 10 of maths and
science 12-14 and 15-17 in both languages (12 per language, D-220) and the contents of the twelve new English
chapters (maths and science 6-17 chapter 11, history and geography 6-11 chapter 12, D-218). Every file was drafted
by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r34-*.md`). Done:

- [x] The round 33 follow-ups (D-217): a million with no digit is एक मिलियन in Hindi (28 texts); Juma जुमा;
      asylum seeker asked with the English word in geography 15-17 chapter 8; the stop-to-talk line reworded in
      geography 15-17 chapter 10; the Hindi adult कोई बड़ा in science 12-14.
- [x] Checks where a word shows its own answer now ask with the English word, glossed once on the page (D-206):
      mortgage and rush hour (geography 12-14, both languages), terraced house (Gujarati); transnational
      corporation, supply chain, leakage and carrying capacity (Gujarati geography 15-17); loyalists, suffrage,
      segregation laws, Dalit and apartheid (history 12-17); oxidation, exothermic, endothermic and ore (science).
- [x] One word each (D-221): Hindi solution विलयन in science 15-17 and घोल in science 12-14, as each book's
      earlier chapters; titration अनुमापन / અનુમાપન; Hindi weak दुर्बल, Gujarati નબળો; Hindi ramp रैंप,
      vertical and horizontal ऊर्ध्वाधर / क्षैतिज, known ज्ञात; Gujarati mean મધ્યક, scale વ્યાપ, made-up
      કાલ્પનિક, technology ટેક્નોલૉજી, Bastille બેસ્ટાઇલ, bioleaching જૈવ નિક્ષાલન; the official Gujarati
      Article 17 and લિંગ for sex in the rights lists; base and period with two senses each in the glossary.

Please check, as a reviewer (Hindi):

- [ ] maths and science: खड़ी दूरी / आड़ी दूरी (rise and run), इकाई बदलने वाले ग्राफ़, बच्चा-गाड़ी, समझ से जाँच,
      घर आने का शुल्क; the short labels on symbol-only options (tan θ (टैन), भुजा PR); दर्शक आयन, धातुमल,
      अपचायक, जैव निक्षालन, पादप खनन, वात्या भट्टी; alkali and base: the app writes घुलनशील क्षार / क्षार
      where NCERT writes क्षार / क्षारक (open since round 34).
- [ ] history and geography: 1900 वाली सदी in the rights chapter; mortgage, यानी गृह ऋण; राजमिस्त्री for builders;
      बदहाल; लिङ (Ling); dates after their figures where the number order is kept.

Please check, as a reviewer (Gujarati):

- [ ] maths and science: ઊભી / આડી (the books' words), રૅમ્પ, કંપની for firm, ઘરે બોલાવવાની ફી, સમજણ-ચકાસણી,
      કાચું ચિત્ર, the function labels on options (ટેન્જન્ટ, કોસાઇન); અપચયનકર્તા (or રિડક્શનકર્તા), પ્રેક્ષક
      આયનો, ફ્યુમ કબાટ, હેલાઇડ / હૅલોજન, હૉલ / હેરૂ; ઉષ્માક્ષેપક / ઉષ્માશોષક; weak નબળો in science 15-17
      (NCERT writes નિર્બળ; chapter 8 would change too).
- [ ] history: the official Article 17 text now in history 15-17 chapter 11; the UDHR Article 2 line still a
      faithful rendering (the official Gujarati text could not be read cleanly); સાલોં for salon; સફ્રેજિસ્ટ /
      સફ્રેજેટ; કલર્ડ (Coloured); બેસ્ટાઇલ (gu.wikipedia; a GSEB book may write it otherwise).
- [ ] geography: the Butler stages સહભાગિતા, વિકાસ, દૃઢીકરણ beside the contents' શોધખોળ, સ્થગિતતા, પડતી,
      નવજીવન; સમય-અંતર સંકોચન, સાધન-વહેંચણી, સ્થાન-મુક્ત, સંકેન્દ્રણના લાભ, પંચમ ક્ષેત્ર, ગળતર, વહનક્ષમતા;
      the family words નાની, માસી, માસીનો દીકરો (the English gives no side); કાંકરાનો રેતાળ કિનારો.

### Round 35: chapter 11 of maths and science, chapter 12 of history and geography 6-11, and the contents of the twelve new chapters

Round 35 translated chapter 11 of the maths and science books for ages 6 to 17 and chapter 12 of history and
geography 6-8 and 9-11 in both languages (12 per language, D-227) and the contents of the twelve new English
chapters (maths and science 6-17 chapter 12, history and geography 12-17 chapter 12, D-225). Every file was drafted
by one helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r35-*.md`). Done:

- [x] The round 34 follow-ups: Hindi alkali क्षार and base क्षारक, as NCERT (D-222, 102 class-book texts and 4
      others; the glossary refuses घुलनशील क्षार); Gujarati weak in chemistry નિર્બળ, as GSEB (D-223, 42 texts;
      everyday weak stays નબળો); the Gujarati UDHR Article 2 line stays a marked translation (D-224).
- [x] Checks where a word shows its own answer now ask with the English word, glossed once on the page (D-206):
      domesticate (Gujarati history 6-8); urban, rural, ford and paddy field (Gujarati geography 6-11); volume
      (science 6-8, both languages); extension, lever, pivot and pulley (Gujarati science 9-11); transversal and
      bisect (maths 12-14); corrosive and cracking (Gujarati science); in Gujarati maths 9-11 the unit options of
      the volume check are symbols (સેમી³), because ઘન સેન્ટિમીટર shared its first word with ઘનફળ.
- [x] One word each (D-228): Ling is लीना / લીના (D-172) in every file (the four Hindi geography 12-14 texts of round 34 that wrote लिङ now say लीना, so that round 34 item is settled); the worth of a gap on a scale is मान /
      કિંમત, never a price; rug and carpet two words (दरी / कालीन; શેતરંજી / જાજમ); ramp रैंप / રૅમ્પ;
      Hindi bond words आबंध, एकल आबंध, द्विआबंध as science 15-17 chapter 8 (the chapter 11 contents too); loud is
      never written as high (Gujarati adds સૂર for pitch, and the contents' pitch line says અવાજનો સૂર); keep the
      force meter level is parallel to the surface; the graph axes as science 9-11 chapter 1; formula options carry
      a label only when every option of the set carries the same one (D-200); corresponding, capital (money) and
      reflection (the image) have their senses in the glossary; the Benin Bronzes are કાંસાની કલાકૃતિઓ in the
      Gujarati contents as in the lessons.

Please check, as a reviewer (Hindi):

- [ ] maths: बालिश्त (हथेली का फैलाव) for hand span; खाना without the nukta for a grid square; मान for the worth of
      a gap; कालीन against दरी; कटान बिंदु (NCERT प्रतिच्छेद बिंदु); अंतः विकर्ण (space diagonal); the short
      labels on formula-only board lines (साइन नियम:, दिया है:); numbers kept in the English order (100 ग्रा और
      है, 200 के ऊपर).
- [ ] science: खिंचाव for both extension and a pull; spring feminine; स्वर-तंतु (NCERT वाक्-तंतु given once);
      तार वाले / थाप वाले / फूँक वाले (थाप is loose for shakers); स्थिर / गतिशील प्रावस्था, विलायक अग्र;
      उत्प्रेरकी भंजन, संकलन बहुलकीकरण, वैश्विक मंदन, कणिकीय पदार्थ, मिलान-चिह्न तालिका; the सूत्र / समीकरण:
      tags on formula options.
- [ ] contents of the new chapters: बिखरी हुई (dissipated; NCERT ऊर्जा का क्षय); domestic system, urbanisation,
      multilateral, hindsight, arable and desertification as written in history and geography 12-17 chapter 12.

Please check, as a reviewer (Gujarati):

- [ ] maths: લીના for Ling; જગ્યાની કિંમત for the worth of a gap; હાથનો વેંત, ડગલું, ત્રાજવું / પલ્લાં,
      આલ્કોહોલવાળું થર્મોમીટર, ખાનાંવાળો કાગળ; દીવાલના તળિયાની પટ્ટી (skirting board), નાની ઓરડી (શેડ);
      ઝારો (watering can) beside the name ઝારા; 3જું નિશાન; in 12-17: અંતઃવિકર્ણ (space diagonal), પૃષ્ઠ for a face
      (maths 6-8 writes સપાટી), DEG સ્થિતિ, વિપરીતકોણ, સંલગ્ન અંતઃકોણ as the other name of સહ-અંતઃકોણ.
- [ ] science: પ્રયત્ન for effort (some books આયાસ), ફેરવવાની અસર, ઊંજણ, ડ્રૅગ, સ્વરતંતુ, તારવાદ્યો /
      તાલવાદ્યો / સુષિર વાદ્યો, પાનું (સ્પૅનર), ફીણિયું (વ્હિસ્ક), દેવળનો ઘંટ, ઉદાહરણરૂપ ચકાસણી; in 12-17:
      ક્ષારણકારક (corrosive), અંકન (calibration), સમાનધર્મી શ્રેણી, યોગશીલ બહુલીકરણ, વૈશ્વિક ઝાંખપ, ધુમ્મસ-ધુમાડો
      (smog), સફાઈની જલદ વસ્તુઓ, pH Nવાળું; lemons and limes both લીંબુ.
- [ ] history: ધાતુકાર, લુપ્ત-મીણ ઢાળકામ, જેલિ; ચોસલાં for salt slabs; પરિઘ for the Great Enclosure's
      distance round; about આશરે in 6-8 and લગભગ in 9-11.
- [ ] geography: વહાણની ટુકડી (crew), નેસડો (hamlet), છીછરો ઘાટ (ford), પુલ-સ્થળ, સૂકું સ્થળ, નદીનો ગાળો /
      વળાંક, સ્થિતિ / જગ્યા (situation, site), હજારો ને હજારો, ઊનનું નમદું, થોડાંક નક્કી કદ, કમ્બાઇન
      હાર્વેસ્ટર, ચિત્તાગોંગ (ચટ્ટોગ્રામ), ગોદીના કામદારો; the name markers (સારા નામનું એક બાળક, વિયર for
      Wear, અમદાવાદ (અહમદાબાદ)).
- [ ] contents of the new chapters: વિખેરાયેલી (dissipated); બંધ માર્ગ (loop); water stress and desalination as
      written in geography 12-17 chapter 12.

### Round 36: chapter 12 of maths and science 6-17 and of history and geography 12-17, and the contents of the twelve new chapters

Round 36 translated chapter 12 of the maths and science books for ages 6 to 17 and of the history and geography
books for ages 12 to 17 in both languages (12 per language) and the contents of the twelve new English chapters
(maths and science 6-17 chapter 13, history and geography 6-11 chapter 13, D-231). Every file was drafted by one
helper and rechecked by another, who worked every question again (notes in
`docs/research/course-checks/notes-r36-*.md`). Done:

- [x] The round 35 follow-ups (D-229, D-230): Gujarati bridging point પુલ-સ્થળ, dry point સૂકું સ્થળ and hamlet
      નેસડો in every file, ford છીછરો ઘાટ kept; the Gujarati face of a solid સપાટી (surface area stays પૃષ્ઠફળ);
      Hindi percussion ताल वाले, never थाप वाले; the space diagonal अंतः विकर्ण / અંતઃવિકર્ણ and dissipated बिखरी
      हुई / વિખેરાયેલી kept, dissipated now asked with the English word; the Gujarati UDHR Article 2 line now quotes
      the official Gujarati translation (read from the UDHR in Unicode text).
- [x] Checks where a word shows its own answer now ask with the English word, glossed once before (D-206):
      congruent and counter-example (maths 12-17); opaque and insulator (Gujarati science 6-11); dissipated (science
      15-17); urbanisation, supply chain, multilateral and hindsight (history 12-17); arable, perishable,
      footloose, terracing and the other geography words listed in the notes (geography 12-17).
- [x] One word each: a switch closed and open as खुला / बंद with ऑन / ऑफ़ (Hindi) and બંધ (જોડાયેલી), બંધ કરો
      (જોડો), અટકે (Gujarati), because everyday बंद करो / બંધ કરો means switch off (D-232, the sc-911-c12 contents
      too); never look straight into the torch's light; Gujarati renewable પુનઃપ્રાપ્ય, never નવીનીકરણીય (D-234,
      33 texts); Hindi फ़व्वारों with the nukta; Zollverein ज़ॉलवेराइन; nuclear नाभिकीय (Hindi).

Please check, as a reviewer (Hindi):

- [ ] maths: साझा भुजा for common side (NCERT उभयनिष्ठ); प्रति-उदाहरण (NCERT प्रत्युदाहरण); अटकल for conjecture;
      खड़ा खिसकाव for the move up of a vector; the order-safe forms 10 मिनट ऊपर 9, 20 मिनट कम 6, X% × Y and X प्रति
      100; लाइब्रेरी की सैर.
- [ ] science: the switch words खुला (ऑफ़) / बंद (ऑन); क्रेन चलाने वाला; बिना जुड़े क्लिप; m/s as मी/से (the books
      mostly मीटर/सेकंड); पास्कल and किलोवाट-घंटे in options; नाभिकीय विखंडन, सीमांत वेग, तात्क्षणिक चाल, ड्रैग,
      सुघट्य, बाट for weights.
- [ ] history: बाड़ाबंदी (enclosure); -शायर for English counties; उप-लक्ष्य for the SDG targets; 736 मिलियन (a
      करोड़ form?); अमीरा नाम की एक विद्यार्थी.
- [ ] geography: ऊर्जा त्रिदुविधा (energy trilemma), पट्टीदार खेती (strip cropping), जल अंतरण योजना, प्राकृतिक
      पानी से पकड़े गए जानवर (wild catch), आईआर8 / एचवाईवी-1970 in options, मरुस्थलीकरण asked in Hindi.

- [ ] contents of the new chapters 13: अभिलंब (normal, asked with the English), कक्षा (orbit), परिनालिका
      (solenoid), ऊष्मा का कुचालक (thermal insulator), सर्वांगसम, the Qur'an line in its followers' terms.

Please check, as a reviewer (Gujarati):

- [ ] maths: the order-safe forms 10 મિનિટ ઉપર 9, 20 મિનિટ ઓછા 6 and X% લેખે Y ના; લીના for Lina (the same as
      Ling); ફણસી, પઝલ; in 12-17: એકરૂપ glossed twice in ma-1214-c12, સ્પર્શક, આંતરવું (subtend), પ્રતીપ
      (converse), પ્રતિઉદાહરણ, ટ્રેસિંગ કાગળ, અચળ (rigid).
- [ ] science: the switch words બંધ (જોડાયેલી) / ખોલો and the explaining sentence on sc-911-c12 lesson 1 page 4;
      એલઇડી (LED); ચાલુ લૅમ્પ; in 12-17: ઉષ્માવાહકતા (coined), બાષ્પાયનની / ગલનની ગુપ્ત ઉષ્મા, જૂલમીટર, ડ્રાફ્ટ
      એક્સક્લૂડર, વજનિયાં, નાભિ for a nucleus, રસોડાનો વજનકાંટો.
- [ ] history: વીશી (inn), કેટલાય મિલિયન, મૂળ for a source's origin, 2000વાળા દાયકામાં, અમેરિકા / યુકે for US /
      UK, મોટી વ્યક્તિ for the adult.
- [ ] geography: ઊર્જાની ત્રિ-મૂંઝવણ (energy trilemma), પટ્ટી પાક પદ્ધતિ (strip cropping), IR8 નામની જાત, commas
      in thousands (100,000) where older books write a space, બ્રેડ for a loaf of bread, એસિ (Esi) and આદે (Ade), પુનઃપ્રાપ્ય મીઠું પાણી.
- [ ] contents of the new chapters 13: શંકુનો આડછેદ (frustum, always in full, asked with the English),
      લંબ (normal, the perpendicular key word, so asked with the English), ભ્રમણકક્ષા, લોખંડનો ગર્ભ (iron core),
      ઉષ્માનો અવાહક, ઇસ્લામિક જગત, સૂત્ર (motto), સ્ટિકી નોટ, ફેરો (turn).

### Round 37: chapter 13 of maths and science 6-17 and of history and geography 6-11, and the contents of the twelve new chapters

Round 37 translated two sets into both languages:

- chapter 13 of the maths and science books for ages 6 to 17, and of the history and geography books for ages 6 to 11 (12 chapters per language, D-237);
- the contents of the twelve new English chapters: maths and science 6-17 chapter 14, and history and geography 12-17 chapter 13 (D-235).

One helper drafted each file and another rechecked it, working every question again (notes in `docs/research/course-checks/notes-r37-*.md`). Done:

- [x] The round 36 leftover: the Gujarati frustum is always written in full as શંકુનો આડછેદ, and normal is asked with the English word (Hindi अभिलंब, Gujarati લંબ) and glossed once (D-206).
- [x] Questions where the word shows its own answer now ask with the English word, glossed once before (D-206):
  - apartheid, commemorate, national emblem, oasis and Hijra (history 6-11);
  - conserve and ore (geography 6-11);
  - refraction (Gujarati science 9-11);
  - normal (science 9-11).
- [x] One word each:
  - the Berbers are अमाज़ीग़ (बर्बर) / અમાઝીગ (બર્બર) at their first mention in a lesson;
  - the rebellion key word stays बग़ावत / વિપ્લવ;
  - Hindi ampere is एम्पियर;
  - Gujarati acrylic is ઍક્રિલિક (the sc-911-c13 contents mended);
  - Gujarati real is વાસ્તવિક / ખરેખરનું, never સાચું (which reads as correct);
  - Gujarati tally chart is ટૅલી કોષ્ટક;
  - the geography 9-11 tutor-step labels follow chapters 7 to 12;
  - Global Electricity Review stays in Latin letters in Gujarati, as geography 12-17 writes it.
- [x] English slips mended in all three languages:
  - the never-a-charger line (geography 9-11 chapter 13);
  - the whole Sun line in five light activities (science 9-11 chapter 13) and in one remember line (science 6-8 chapter 13);
  - when, not where, the Sun is highest (science 6-8 chapter 13).

Please check, as a reviewer (Hindi):

- [ ] maths: प्रमाण for proof (12-14); समकोण वाले कोने; वामावर्त dropped for plain words; बंटन for a distribution.
- [ ] science 6-11:
  - Ling and Lena are both लीना, though they never meet in one lesson; should Lena be लेना as in Gujarati?
  - the Moon phases अमावस्या, हँसिया चाँद (coined), आधा चाँद, पूरा चाँद, and साबुत गोल घेरा;
  - किरण-पुंज for a beam.
- [ ] science 12-17:
  - fluids as बहने वाले पदार्थ, glossed with the English;
  - हीटर for a radiator, and हवा रोकने वाली पट्टियाँ for draught strips;
  - दाएँ हाथ की पकड़ का नियम (NCERT दक्षिण-हस्त अंगुष्ठ नियम);
  - विभक्त वलय दिक्परिवर्तक, सर्पी वलय and उच्चायी / अपचायी;
  - विद्युन्मय / उदासीन तार;
  - कई लाख वोल्ट;
  - मिलियनवें भाग.
- [ ] history:
  - अमाज़ीग़;
  - गरुड़ for eagle;
  - राजचिह्न also for Mexico's coat of arms;
  - स्लेटी ताजधारी सारस;
  - उमर for both the caliph Umar and the child Omar.
- [ ] geography: the conserve gloss; the initials प्र / लो for nature and people; लगभग 97 हिस्से, हर 100 हिस्सों में.
- [ ] contents of the new chapters 14 and 13: the new key words (tally chart, bar graph, rotational symmetry, net,
      surface area, stratified sample, modal class, the three rock types, charge, voltmeter, static electricity,
      cash crop, Human Development Index, landlocked, three pillars, cost-benefit analysis, rights and duties).
- [ ] science 12-17 (more): उलटी / उल्टी spelt both ways in sc-1517-c13; तंत्र for system; पंखुड़ियाँ for fan
      blades; चालक for a driver (also a conductor); ऑफ़ for an appliance switched off, kept apart from बंद (ऑन);
      लागत for the cost key word, ख़र्च only for money spent.

Please check, as a reviewer (Gujarati):

- [ ] maths:
  - શંકુનો આડછેદ in full;
  - પ્રિઝમનો આડછેદ named in full;
  - રોજિંદા દાખલા and ખરેખરની for real;
  - કાઈ નામનો એક છોકરો (કાઈ reads as કાંઈ);
  - સારાહ for Sara.
- [ ] science 6-11:
  - the Moon phases પૂનમનો ચંદ્ર, અમાસ, ચંદ્રકોર and અડધો ચંદ્ર;
  - શેરડો for a beam (or પ્રકાશનો પુંજ?);
  - ઘેરા રંગનાં ચશ્માં and તડકાનાં ચશ્માં;
  - the eye words કીકી, લેન્સ (નેત્રમણિ) and નેત્રપટલ (રેટિના);
  - the ray and angle words આપાત / પરાવર્તિત કિરણ;
  - તેનું એક પિતરાઈ;
  - ભાત for pattern.
- [ ] history:
  - ફરી કાયદેસર બનાવી;
  - રાખોડી મુગટધારી સારસ and ગર્જનાનો ડ્રેગન;
  - ફ્રીડમ ડે and સર્વાઇવલ ડે;
  - ખુલફા-એ-રાશિદીન, ઝિમ્મી, જજિયા and રણદ્વીપ;
  - અનુવાદનું આંદોલન;
  - 'પાછું જોડવું' for al-jabr.
- [ ] geography:
  - the initials ક / લ;
  - પૃથ્વીના પાણીમાંથી આશરે 97 ભાગ (દર 100 ભાગમાંથી);
  - 5નું એક જૂથ અને તે ઉપરાંત 1 લીટી;
  - ત્યારે જઈને 1 સેમી ઉપલી માટી બને;
  - વંશવૃક્ષ, કૉડ માછલીનો ભંડાર, ફરકડી, સ્તંભાલેખ and ખરાની નિશાની;
  - આશા as a name.
- [ ] science 12-17: તરલ for fluid (GSEB; the books write liquid as પ્રવાહી); ઉષ્માવહન / ઉષ્માનયન; ડ્રાફ્ટ
      એક્સક્લૂડર; બારી પરનાં છજાં (window shades); હીટિંગ; લાઇવ / ન્યૂટ્રલ વાયર; વિભાજિત વલય કૉમ્યુટેટર and સરકતાં
      વલયો (slip rings); ગજિયું ચુંબક in a 15-17 book; કેન્દ્ર for the Earth's core; the full વિદ્યુતસ્થિતિમાનનો
      તફાવત on every board (or વોલ્ટેજ?); કેટલાય લાખ વોલ્ટ; મિલિયનમા ભાગ.

### Round 38: chapter 14 of maths and science 6-17 and chapter 13 of history and geography 12-17, and the contents of the twelve new chapters

Round 38 translated two sets into both languages:

- chapter 14 of the maths and science books for ages 6 to 17, and chapter 13 of the history and geography books for ages 12 to 17 (12 chapters per language, D-240);
- the contents of the twelve new English chapters: maths and science 9-17 chapter 15, and history and geography 9-17 chapter 14 (D-239).

One helper drafted each file and another rechecked it, working every question again (notes in `docs/research/course-checks/notes-r38-*.md`). Done:

- [x] The round 37 leftovers (D-238):
  - no bare बर्बर / બર્બર is left: the older chapters say अमाज़ीग़ (बर्बर) / અમાઝીગ (બર્બર);
  - Hindi Lena stays लीना (लेना is the verb to take; Ling and Lena never meet in one lesson);
  - the conserve gloss is in the geography 6-8 contents;
  - science 15-17 chapter 13 writes उलटा;
  - the history 6-8 flag option is reworded;
  - m/s² is मी/से² / મી/સે².
- [x] One word each:
  - Gujarati axis is અક્ષ for a graph or a lens, ધરી for the Earth and ધરી રાષ્ટ્રો for the Axis powers (house glossary);
  - the Gujarati circuit loop is બંધ માર્ગ, as the other Gujarati science books write it (the sc-1214-c14 contents mended);
  - a Hindi table column is कॉलम, kept apart from the pillar key word;
  - the Gujarati unit options of science 15-17 chapter 14 take the book's form, the full name with the symbol;
  - a constitution Article is अनुच्छेद in Hindi and કલમ in Gujarati, as each book family writes it.
- [x] A question whose Hindi word showed its answer (सीमा, the carrying-capacity word) now asks what has been passed, as the English does (D-200).
- [x] English slips mended in all three languages: the whole Sun line in science 6-8 chapter 14 lesson 1 and science 9-11 chapter 14 lessons 2 and 4; the reflection and refraction sentence of science 15-17 chapter 15.

Please check, as a reviewer (Hindi):

- [ ] maths: फाटक for a gate of five tally marks; बनावटी उदाहरण डेटा; वस्तु / प्रतिबिंब; सरकाव; त्रिज्यखंड /
      वृत्तखंड; अनुप्रस्थ काट; नमूना ढाँचा, स्व-चयन, बाहरी मान, व्हिस्कर; उल्टा in the maths books, while science
      15-17 writes उलटा.
- [ ] science: चिकनी मिट्टी वाली मिट्टी, मडस्टोन, ढलाई (cast); the kJ form (N kJ (किलोजूल) in science 9-11 and 15-17,
      bare किलोजूल in 12-14); लूप, जंक्शन, प्लॉटिंग कंपास, परिनालिका; नोक-से-पूँछ; संतुलन for equilibrium in physics
      and साम्यावस्था in chemistry; ढलान for a ramp in science 15-17 (D-228 says रैंप); the unit options
      न्यूटन/किग्रा² and J/किग्रा.
- [ ] history: ओझा for a spirit medium (it may sound loaded; the Gujarati now says ધાર્મિક આગેવાન); पैग़ंबरों for
      prophets; विद्रोह for both the Mutiny and an uprising; 'सभ्य बनाने का मिशन'; अनुच्छेद 51क (अनुच्छेद also
      means a paragraph in the same chapter); the new names हॉकशिल्ड, हॉल्बवाक्स, जूनटीन्थ, गैल्वेस्टन; a few
      sentences keep the English number order and read a little stiff.
- [ ] geography: बड़े अर्थ में जीवन की गुणवत्ता; HDR 2025 on a 12-14 board (younger readers may not know the
      abbreviation); गोडावण (great Indian bustard); भारित तालिका / निर्णय तालिका; Ade अदे here and अदे / अडे in
      geography 15-17.

Please check, as a reviewer (Gujarati):

- [ ] maths: સ્તંભ for both a table column and a bar of a bar chart in maths 6-8 (or ખાનું / કૉલમ?); ટ્રેસિંગ પેપર;
      ઊલટું and ઉલટાવવું; આંતરવેશન / બહિર્વેશન; અલગ પડતું મૂલ્ય for an outlier.
- [ ] science: ઊર્જાનું સ્થાનાંતર (transfer) next to ઊર્જાનું રૂપાંતરણ (change); ડેલ્ટા asked bare after the gloss;
      શિલાખંડ, કાંપ-માટી, ગોરાડુ માટી, નિશાન-અશ્મિ, બીબું / ઢાળો; રૂઢિગત વિદ્યુતપ્રવાહ (coined); પ્લોટિંગ હોકાયંત્ર here
      but પ્લોટિંગ કંપાસ in science 15-17 chapter 13; બ્રેક લગાવ્યા પછીનું અંતર, વિચારવાનું અંતર; સ્તંભ for a table
      column in science 15-17 chapter 14; દૃષ્ટિસ્થાનભેદની ત્રુટિ (parallax error).
- [ ] history: હજારો ને હજારો for tens of thousands; પયગંબર for prophets; અશ્વેત અમેરિકનો; મૂળ વતની રાષ્ટ્રો;
      સભ્યતા ફેલાવવાનું મિશન; સ્મરણ-સમારોહ; ઇટાલીનું રાજ્ય for the Kingdom of Italy (may read as the state of
      Italy); કલમ 51A; ધાર્મિક આગેવાન for a spirit medium.
- [ ] geography: સ્તંભ for both the pillar key word and a table column in geography 15-17 chapter 13; હાર for a
      row; કાયમી નોકરીઓ; the names એસી (Esi) and અદે (Ade); આંતરરાષ્ટ્રીય ડૉલર; ટકા-બિંદુ; સૂક્ષ્મ ધિરાણ;
      ભારાંકિત કોષ્ટક; દૃઢ (robust); ઘોરાડ (bustard); ભીની ભૂમિ (wetland); સમાધાન for a trade-off; કાંકરી for counters.
- [ ] contents of the new chapters 15 and 14 (both languages): the new key words (order of operations, the
      term-to-term and position-to-term rules, stem-and-leaf diagram, misleading, universal set, mutually
      exclusive, conditional probability, fair game, dwarf planet, tilt, pitch, ultrasound, focal point,
      transverse and longitudinal, ionising, early medieval, chronicle, militarism, no man's land, home front,
      armistice, thematic study, pace of change, food miles, fair trade, ice core, mitigation and adaptation,
      relief, regional inequality, remittance).

### Round 39: chapter 15 of maths and science 9-17 and chapter 14 of history and geography 9-17, and the contents of the twelve new chapters

Round 39 translated two sets into both languages:

- chapter 15 of the maths and science books for ages 9 to 17, and chapter 14 of the history and geography books for ages 9 to 17 (12 chapters per language, D-244);
- the contents of the twelve new English chapters: maths and science 9-17 chapter 16, and history and geography 9-17 chapter 15 (D-243).

One helper drafted each file and another rechecked it, working every question again (notes in `docs/research/course-checks/notes-r39-*.md`). Every recheck found 0 wrong answers. Done:

- [x] The round 38 leftovers (D-242):
  - one ramp word per chapter;
  - the Hindi unit options with the full name and the symbol;
  - kJ after a number in Hindi;
  - the Gujarati table column કૉલમ of geography 15-17 chapter 13;
  - Hindi Ade अदे;
  - मानव विकास रिपोर्ट 2025 in full for ages 12-14;
  - the spirit medium धार्मिक अगुआ;
  - the Gujarati plotting compass પ્લોટિંગ હોકાયંત્ર.
- [x] A question whose own word showed its answer now asks through the English word, with the term glossed once in the text (D-206). These are waxing and waning, medieval, armistice, conscientious objector, barter, interdependence, relief, census, urbanisation, remittance and interglacial.
- [x] Rus is रुस / રુસ, written apart from Russia. A quoted barbarian is 'असभ्य' / 'અસભ્ય' (barbarian), and there is never a bare बर्बर / બર્બર.
- [x] House words: Hindi column कॉलम and liquid तरल; Gujarati column સ્તંભ and billion અબજ; Gujarati pseudocode and trace table as in the algorithms module.
- [x] English slips mended in all three languages:
  - the new Moon (science 9-11 chapter 15);
  - 0 points (maths 15-17 chapter 15);
  - Justinian and Theodora, and three views of the same past (history 9-11 chapter 14);
  - the continents question (geography 9-11 chapter 14).

Please check, as a reviewer (Hindi):

- [ ] maths: सप्रतिबंध प्रायिकता with दिया होने पर for |; प्रतिदर्श समष्टि; बराबर संभव; निशान for a suit (पान, ईंट, चिड़ी, हुकुम); डाली / रास्ता on a tree diagram; ओवरलैप (the contents of maths 12-14 chapter 15 say एक-दूसरे पर चढ़ना).
- [ ] science: अमावस्या / पूर्णिमा; हँसिया चाँद; गिबस; शुक्ल पक्ष / कृष्ण पक्ष for waxing / waning; अयनांत, विषुव; तरंगाग्र, क्रांतिक कोण, पूर्ण आंतरिक परावर्तन; प्रकाशीय तंतु (NCERT may write प्रकाशिक तंतु); अवश्रव्य ध्वनि; दूरबीन / टेलीस्कोप; दसियों लाख for millions.
- [ ] history: अंतरात्मा के आधार पर इनकार करने वाले (conscientious objectors); कैरियर (बोझ ढोने वाले), or भारवाहक?; डोमिनियन glossed two ways in 12-14 and 15-17; था / थे for Mustafa Kemal in 12-14; रुस for Rus; 'असभ्य' for the quoted barbarian; मूल: / उद्देश्य: as source labels; छपाई के कारीगर.
- [ ] geography: वस्तु-विनिमय (barter); उच्चावच (relief, now asked through the English word: the earlier books ask in Hindi); जनगणना, शहरीकरण, धन-प्रेषण asked through the English word, while earlier books ask जनगणना क्या है?; प्रवाल विरंजन; अंतर-हिमनदीय काल; करोड़ों for tens of millions; the rice label with यूएई; years placed after their figures to keep the number order.

Please check, as a reviewer (Gujarati):

- [ ] maths: ♥ લાલ for hearts (with ♠ કાળી, ♦ ચોકટ, ♣ ફલ્લી); પૉઇન્ટ; કૉલમ for a table column in maths 12-14 chapter 15, where the house word is સ્તંભ.
- [ ] science: શુક્લ પક્ષ / કૃષ્ણ પક્ષ next to વધતો / ઘટતો ચંદ્ર; અડધાથી વધુ ચંદ્ર (gibbous); અયનાંત, વિષુવદિન; ઉલુગબેગ here and ઉલૂગ બેગ in history; સંઘનન / વિઘનન; સંગત / લંબગત; તરંગઅગ્ર; ક્રાંતિકોણ; ઇકોલોકેશન; ગિગાહર્ટ્ઝ; વિસ્થાપન (displacement) and સ્થાનાંતર (transfer); the names ઇનેસ, લિન, મૅક્સવેલ, હર્શલ, રૉન્ટજન, પૉલ વિલાર્ડ.
- [ ] history: કૅરિયરો; શાહી યુદ્ધ સંગ્રહાલયો and the other institutions translated (the Hindi transliterates them); about 50 new place names of the First World War (ઇપ્રે, સૉમ, પાશેનડેલ); 'અસભ્ય' for the quoted barbarian; મૂળ / હેતુ as source labels; કેટલાય મિલિયન / કરોડો.
- [ ] geography: સાટા પદ્ધતિ (barter); મુંદ્રા; કુદરતી વાયુ / વાયુ for gas; ભૂપૃષ્ઠ (relief); હિમનદીય કાળ / આંતરહિમનદીય કાળ; છેલ્લો હિમનદીય મહત્તમ; પરવાળાંનું વિરંજન; ડેન્ડ્રોક્રોનોલૉજી; બોયા; the name રવિ (also the sun); રાતવાસો કરનારા મુલાકાતીઓ; ટકા-બિંદુ; years placed in brackets after their figures.
- [ ] contents of the new chapters 16 and 15 (both languages): the new key words. These include even chance, trial, biased, pseudocode, trace table, converge, truth table, weathering, plate, isotope, half-life, light year, first peoples, memorial, investigation, research log, utility, plagiarism, risk, evacuate, watershed, perennial river, rain shadow and recovery (Hindi बहाली).

### Round 40: chapter 16 of maths and science 9-17 and chapter 15 of history and geography 9-17, and the contents of the five last English chapters

Round 40 translated two sets into both languages:

- chapter 16 of the maths and science books for ages 9 to 17, and chapter 15 of the history and geography books for ages 9 to 17, in full (12 chapters per language, D-249);
- the contents of the five last English chapters: history 9-11 and 12-14 chapter 16 (the Your country chapters) and geography 9-17 chapter 16 (fieldwork) (D-248).

The English class book is now complete (280 of 280 chapters). One helper drafted each file and another rechecked it, working every question again (notes in `docs/research/course-checks/notes-r40-*.md`). Every recheck found 0 wrong answers. Done:

- [x] The round 39 leftovers (D-246): the Gujarati column સ્તંભ in the maths data chapters, one Hindi dominion gloss, Mustafa Kemal थे, ओवरलैप in Hindi maths 12-14 chapter 15, Gujarati ઉલૂગ બેગ, the Gujarati galaxy તારાવિશ્વ, institutions written by their names, and census, urbanisation, counter-urbanisation and relief asked through the English word.
- [x] A question whose own word showed its answer now asks through the English word, glossed once in the text (D-206): umbra, nuclear fission and fusion, investigation, bushfire, build back better, watershed, perennial river, isohyet, provenance, and migration (Gujarati).
- [x] English slips mended in all three languages: five boxes (science 9-11 chapter 16), the split Sun line on the star-life board (science 15-17 chapter 16), two explanations in history 12-14 chapter 15, a doubled and and the pencil line (geography 15-17 chapter 15), and the flash-flood options (geography 9-11 chapter 15).

Please check, as a reviewer (Hindi):

- [ ] maths: चढ़ (overlap) in maths 12-14 chapter 16, where chapter 15 says ओवरलैप; कोटि (rank).
- [ ] science: आग्नेय, अवसादी, कायांतरित asked as Hindi words although they show their meaning; बृहत् ज्वार / लघु ज्वार (geography 15-17 writes दीर्घ ज्वार); ऐल्फ़ा / अस्थिर in science 15-17 chapter 16 against अल्फ़ा / अस्थायी in chapter 8; जनित्र against जनरेटर; शृंखला अभिक्रिया, मंदक, नियंत्रक छड़ें, शीतलक; आदितारा, लाल दानव / महादानव, श्वेत वामन; किरणन, संदूषण, संतति नाभिक, गणन दर, अनुरेखक; स्थिर अवस्था सिद्धांत; परम शून्य; शांत उद्गार; नौवहन (नेविगेशन).
- [ ] history: प्रथम निवासी; खिंचाव वाले / धक्के वाले कारण against the geography खिंचाव कारक / धक्का कारक; परख / परखना for test and for judge; राजचिह्न; -आबाद in a place-name question; transliterations सर्वाइवल डे, टेरिटरी, ग्रेट ट्रिगोनोमेट्रिकल सर्वे, बरजील; PEEL in Latin letters; English bibliography entries kept in Latin letters.
- [ ] geography: आपातकालीन थैला (grab bag); बचाव / राहत / बहाली; the IMD colour meanings; तूफ़ानी लहर asked in Hindi; दसियों हज़ार; मौसमी नदी (seasonal river); वर्ग for map classes and चौकोर for a square; कमज़ोर / प्रबल for weak and strong correlation; आश्रित चर and व्यवस्थित नमूना लेना asked in Hindi; असामान्य नतीजा (anomaly); साइट / जगह.

Please check, as a reviewer (Gujarati):

- [ ] maths: પ્રતિધનાત્મક વિધાન (contrapositive), પ્રતીપ (converse), સત્યાર્થતા મૂલ્ય, અપસારી; NOT, AND, OR, T and F in Latin letters with a gloss; ચોક્કસ for exact in maths 15-17 chapter 16.
- [ ] science: અગ્નિકૃત, રૂપાંતરિત asked as Gujarati words although they show their meaning; શૃંખલા પ્રક્રિયા, મંદક, નિયંત્રક સળિયા, શીતક, ગર્ભ (reactor core); નિહારિકા, આદ્યતારો, લાલ દાનવ / મહાદાનવ, શ્વેત વામન; બ્રહ્માંડીય માઇક્રોવેવ પૃષ્ઠભૂમિ; નિરપેક્ષ શૂન્ય; ઉધાન / લઘુ ભરતી; પ્રચ્છાયા / ઉપચ્છાયા / કિરીટ; થોડાં લાખ વર્ષ; number options with a word added (દળાંક 144).
- [ ] history: પછાત, in quote marks, for a quoted primitive; રાજ્યચિહ્ન and રાજચિહ્ન; અભિપ્રાય for judgement; the English place-name endings in Latin letters; English sources kept in Latin letters with a Gujarati note.
- [ ] geography: the map key સૂચિ and the north arrow ઉત્તર દિશાનું તીર; કેટલાક દસ હજાર (tens of thousands; is it too formal?); the fire danger names (અતિ ઊંચું for Extreme); the IMD colour warnings; નીલગિરિ for gum trees; NDRF; ઇમારત / મકાન; INCOIS, INGV and the Sendai Framework in Gujarati. Geography 12-17 chapter 15: ઉચ્ચપ્રદેશ asked natively, as geography 6-8 does, though ઉચ્ચ hints the answer; પ્રકારો for categories next to the data-type પ્રકાર; ત્રિજ્યાના વર્ગ (ત્રિજ્યા × ત્રિજ્યા); ભેદ for contrast; ક્વૉન્ટાઇલ; સેંકડો મિલિયન / કેટલાય મિલિયન; બહુલક (mode); વ્યવસ્થિત નમૂના પસંદગી; ત્રિકોણીય ચકાસણી (triangulation).
- [ ] contents of the five new chapters (both languages): the new key words, among them sketch map (Gujarati કાચો નકશો or રેખાચિત્ર-નકશો?), north arrow, protectorate, null hypothesis, quadrat, clinometer and Spearman's rank.

### Round 41: the five last chapters, so the whole class book reads in Hindi and Gujarati

Round 41 translated chapter 16 of history 9-11 and 12-14 (the Your country chapters) and of geography 9-11,
12-14 and 15-17 (fieldwork) in full into both languages (D-251), after the round 40 leftovers (D-250). **All
280 chapters now read in full in English, Hindi and Gujarati** (1,226 lessons per language, about 217,000 review
texts per language in `<lang>-class-book.csv`). One helper drafted each chapter and another rechecked it,
working every question again (notes in `docs/research/course-checks/notes-r41-*.md`). Every recheck found 0
wrong answers. Done:

- [x] One spelling per book (D-250): Hindi science 15-17 ऐल्फ़ा, अस्थिर and जनरेटर; Hindi spring tide बृहत् ज्वार;
  Hindi push and pull reasons धक्का कारक / खिंचाव कारक; Hindi overlap ओवरलैप all through maths 12-14; the Gujarati
  table column સ્તંભ in every book except geography 15-17 chapter 13; the sketch map कच्चा नक्शा / કાચો નકશો.
- [x] Asked through the English word, glossed once (D-206): north arrow, sketch map, mental map, enquiry,
  protectorate (history 12-14 chapters 13 and 16) and null hypothesis.

Please check, as a reviewer (Hindi):

- [ ] history: हिमालय जैसी भूल (Gandhi's own title in the Hindi edition?); Gandhi's autobiography named by its
  English title in Devanagari, as the English does (Hindi readers know सत्य के प्रयोग); दांडी मार्च; श्वेत / अश्वेत;
  अछूत, दलित, पूना समझौता; राष्ट्रपिता; कल्चर्ड मोती; नाख़ुदा; ट्रूशियल with truce (युद्धविराम); अधिकार-पत्र (charter);
  दंतकथा (legend, in the 12-14 book; किंवदंती in 9-11); अफ़लाज / फ़लज; बंगलो (bungalow) and the other loan-word options.
- [ ] geography: क्षेत्र-चित्र (field sketch, coined); परिसर (range); कदम (pace); संकट (hazard); गहरी ढलानें for
  drops (weaker than a sheer drop?); स्तरित नमूना; रडार ग्राफ़ with तीली; सटीक / विश्वसनीय; दूरी के साथ गिरावट
  (distance decay, asked in Hindi); क्रांतिक मान, सार्थकता स्तर, एक-पुच्छीय / द्वि-पुच्छीय; तैरने वाली चीज़, इम्पेलर,
  कैलिपर्स, द्विध्रुवी पैमाना, आनुपातिक दंड, मापन केंद्र, कूड़ा उठाने वाला चिमटा; 40%, 30 में से = 12 (the English digit order).

Please check, as a reviewer (Gujarati):

- [ ] history: હિમાલય જેવડી ભૂલ; નીચેથી જોયેલો ઇતિહાસ (history from below, coined); the pearling words ગૈસ, સૈબ,
  નહ્હામ, તવાવીશ, મુતવ્વા; નાખુદા (Gulf) and નખોદા (Malay); દક્ષિણ રોડેશિયા; એલિઝાબેથ પ્રથમ; about લગભગ in history
  12-14 chapters 13 to 16 against આશરે in chapters 1 to 12 (one form for the book?).
- [ ] geography: મનનો નકશો (mental map), ક્ષેત્ર-રેખાચિત્ર (field sketch); નોંધ (annotation); દ્વિતીયક માહિતી and
  ગૌણ સ્રોત; the number style X (Nમાંથી); ક્રાંતિક મૂલ્ય, સાર્થકતાનું સ્તર (GSEB may write સાર્થકતાની સપાટી),
  એકપુચ્છીય / દ્વિપુચ્છીય; દ્વિધ્રુવી માપક્રમ; હાથમાં રાખવાનું ગણતરી-યંત્ર (tally counter); અજમાયશી સર્વે (pilot);
  માપન મથક; ઊર્ધ્વ અતિશયોક્તિ (vertical exaggeration); નીચવાસ (downstream).

### Round 42: one word per book, and an errors-only recheck of the 3-5, 6-8 and 9-11 books

Round 42 first made one form per book (D-252): Gujarati about is આશરે in every book but history 9-11,
mathematics 9-11 and science 3-5 (લગભગ), about 920 lines, history 12-14 and its contents included; Hindi units
after a digit are one form per book and unit, about 1,370 lines; Gujarati real is વાસ્તવિક / ખરેખરનું, about 860
lines. Then it rechecked the 24 oldest books, errors only (D-253): a helper worked every question, worked example and
safety line again, the lead read and merged each finding, and the next pass ran on the fixed book until one found 0.
Counts are real errors per pass, after rejected findings (Ling and Lena names, plural-of-respect adults):

| Book | Hindi passes | Gujarati passes |
|---|---|---|
| mathematics 3-5 | 0 | 4, 0 |
| science 3-5 | 2, 0 | 3, 0 |
| history 3-5 | 5, 7, 0 | 3, 0 |
| geography 3-5 | 0 | 23, 0 |
| mathematics 6-8 | 0 | 1, 0 |
| science 6-8 | 8, 1, 0 | 4, 3, 0 |
| history 6-8 | 19, 0 | 5, 0 |
| geography 6-8 | 3, 1, 1, 0 | 4, 0 |
| mathematics 9-11 | 4, 1, 0 | 0 |
| science 9-11 | 1, 0 | 1, 0 |
| history 9-11 | 8, 1, 1, 1, 0 | 5, 2, 2, 1, 0 |
| geography 9-11 | 4, 0 | 1, 0 |

The most common kinds were safety lines whose adult was a bare बड़ा ही (fixed to कोई बड़ा ही in every book),
key words that show their own meaning (now asked with the English word, D-206), answers given away by gender
agreement, and a few meanings (fingerless gloves for mittens, deep soil for dark soil, a conquered ruler for a
winning one). Two errors were in the English itself (history 9-11: the BCE to CE mark of a timeline, and three
cards, not two), fixed in all three languages. Every kind is pinned by `tests/round42.test.ts`.

Please check, as a reviewer (Hindi):

- [ ] the plural of respect for the adult in safety lines (तुम्हारे बड़े करेंगे) and a bare बड़े inside a sentence
  (सिर्फ़ बड़े के साथ): kept as style, since the rule is as strong; should every book say कोई बड़ा instead?
- [ ] the polite आप forms (करें, रखें) in a few safety lines of science 9-11 and maths 9-11, where the book says तुम.
- [ ] the goat's kid मेमना (science 3-5 chapter 2) against छौना (chapter 5); duckling बत्तख का चूज़ा.
- [ ] the questions now asked with the English word: barometer, wind, meteorologist, wadi, democracy, ostracism,
  cuneiform, decipher.

Please check, as a reviewer (Gujarati):

- [ ] about: the book map (આશરે, or લગભગ in history 9-11, maths 9-11 and science 3-5); lines that say about the same
  or about right keep લગભગ.
- [ ] the Lena of the class book is લેના (Ling is લીના); Sara written સારાહ in some chapters and સારા in others;
  Ana આના / અના; Tomás તોમાસ / ટોમસ.
- [ ] the questions now asked with the English word: kitten, joey, anthem, frogspawn, surplus, causeway, pilgrimage,
  democracy, decipher; the 1800s asked as 1800વાળાં વર્ષો so that સદી does not give the answer away.
- [ ] પિતરાઈ for every cousin in the pairs class book; કેટલાક દસ હજાર for tens of thousands (geography 9-11).

### Round 43: safety adults, one spelling per name, and an errors-only recheck of the 12-14 and 15-17 books

Round 43 first settled the round 42 leftovers: one style for the adult of a Hindi safety line (D-254, about 210
lines) and one spelling per name and word, with Hindi hot as गर्म everywhere (D-255). Then it rechecked the 16 older
books, errors only (D-253). The first pass read the whole book; the later passes read, in full, only the chapters
where something had changed since a helper last read them (D-256), until none was left with an error. Counts are real
errors per pass, after rejected findings; a fault of the English is counted in the language where it was found:

| Book | Hindi passes | Gujarati passes |
|---|---|---|
| mathematics 12-14 | 3, 1, 0 | 1, 0, 0 |
| science 12-14 | 1, 1, 1, 0 | 3, 0, 0 |
| history 12-14 | 9, 5, 6, 1, 0 | 10, 1, 10, 1, 0 |
| geography 12-14 | 15, 0, 2, 0, 1, 0 | 10, 5, 5, 3, 0 |
| mathematics 15-17 | 3, 1, 2, 0 | 1, 2, 0 |
| science 15-17 | 3, 0, 0 | 12, 1, 0 |
| history 15-17 | 17, 6, 0 | 15, 3, 0, 0 |
| geography 15-17 | 22, 0 | 10, 1, 1, 1, 0 |

Most were questions whose key word explains itself in Hindi or Gujarati (now asked with the English word, D-206; the
whole list is the table ASKED in `tests/round43.test.ts`). Others: a wrong option that the translation made right
(महानगर / મહાનગર for a megacity), a two to one vote turned round, every other part of Africa, a door-to-door safety limit
turned round, whole numbers for integers. Errors of the English fixed in all three languages: the map scale and the
HCF question of the maths books, the ripple tank's ten gaps, Locke's Two Treatises and William and Mary, the
Cromford streams, Gorbachev's nearly four years, the Caribbean from the 1960s, the suffrage leaflet's title, the
Bhadla district (Phalodi), the eight white religious leaders of the 1963 letter, the Brandt Line, and the
National Assembly at Versailles in August 1789.

Please check, as a reviewer (Hindi):

- [ ] हिमरेखा is used for the snow line as well as the frost line; मंदक for moderator.
- [ ] vulnerability is संवेदनशीलता in some chapters of geography 15-17 and असुरक्षा in others (chapters 2 to 4).
- [ ] commemoration glossed as स्मरण समारोह (history 15-17 chapter 13): too narrow for statues and street names?
- [ ] the questions now asked with the English word (the table ASKED).

Please check, as a reviewer (Gujarati):

- [ ] actual size as સાચું કદ (science 12-14 chapter 2); real roots ખરો (maths 12-14 chapter 4).
- [ ] group and nucleus in science 15-17: સમૂહ and કેન્દ્ર in chapter 10, જૂથ and નાભિ in chapters 8 and 16.
- [ ] convention as સંમેલન against સંધિ, range as શ્રેણી against ગાળો (history 15-17); backbone as કરોડરજ્જુ (science 12-14).
- [ ] names spelled two ways between chapters of history 12-14 (Mainz, Worms, Speyer, Henry, Florence).

Please check, as a reviewer (English):

- [ ] m/s^2 written with a caret in maths 15-17 chapter 6; the Salt March is about 385 km in history 15-17 chapter 10
  and about 390 km in chapter 13.
- [ ] geography 15-17 chapter 16: the dips at 3 km and 6 km are both put down to a deeper channel, but the steps show
  it only for 6 km; India's figure of the 2026 Human Development Report (chapter 10:
  about 0.700, ranked 127th) could not be confirmed in this round.
- [ ] history 15-17: Kate Sheppard as the writer of the Sixteen Reasons leaflet of the early 1890s (the library catalogue names no author).

### Round 44: the older lesson text, an errors-only recheck of every lesson, step and practice item

Round 44 rechecked, errors only (D-253, D-260), all translated lesson text outside the class book: the 305 LEARN IT lessons
with their steps, the 487 practice items, the country history and geography items and the other core items. Before the
first pass 32 unused second copies were removed (D-257), 108 missing Hindi answers written (D-258) and the settled words
of the class book carried over (D-259, about 50 Hindi and 415 Gujarati places). The first pass read everything; each later
pass read every section that had changed since a helper last read it, until none was left with an error. Counts are texts
corrected per pass; a fault that both languages share counts in both:

| Text | Hindi passes | Gujarati passes |
|---|---|---|
| maths lessons | 24, 2, 0 | 20, 0, 0 |
| maths practice | 2, 0 | 4, 0 |
| science lessons | 30, 0, 0 | 28, 4, 0 |
| science practice | 16, 0 | 13, 0 |
| reading lessons | 30, 2, 0, 0 | 25, 5, 4, 0 |
| reading practice | 6, 0, 0 | 8, 0, 0 |
| writing lessons | 19, 2, 0, 0 | 17, 0, 3, 0 |
| writing practice | 6, 0, 1, 0 | 7, 1, 1, 0 |
| history lessons | 26, 0, 0 | 30, 0, 0 |
| history practice | 4, 0 | 4, 0 |
| history, country items | 7, 0 | 8, 0 |
| geography lessons | 28, 2, 0 | 33, 7, 0 |
| geography practice | 10, 0 | 10, 0 |
| geography, country items | 16, 0 | 9, 0 |
| other core items | 1, 3, 0 | 1, 0, 0 |

Between passes 2 and 3 the 105 Gujarati meanings were written that Hindi already had (an English sentence a reading or
writing lesson works on, with its meaning after it); pass 3 of those lessons read them all. The lead's own reading
corrected a few more lines, which the next pass read as well.

Most errors were questions whose word explains itself in Hindi or Gujarati (now asked with the English word, D-206; the
list is the table ASKED in `tests/round44.test.ts`). Others: options that told by their gloss whether they were right,
a plural or gender only one option had, a gloss that no longer matched, and English left without a meaning. Errors of
the English fixed in all three languages: Australia is south of the equator (the marked answer was wrong); the Paris
Agreement was agreed, not signed, in 2015; a tally of five is four strokes and a line across; the plant in the sun is
greener and stronger; CO2 causes climate change; the paragraph of Bleak House; a chart bar 2.5 times as tall; Lake Retba;
three wrappings of the ice; a five-minute warm-up; T starts across the top; the question about brush; the village in
Kenya; the one-sentence summary; the cyclones of Odisha; the mill child of 1860 is eight (the 1844 Act); Gulf cloth from
India and timber from Africa; the Bayeux Tapestry belongs to Bayeux; an adult cuts grapes lengthways, and the bread.

Please check, as a reviewer (Hindi):

- [ ] आवास for habitat, दुष्प्रचार for disinformation, अनचाहा for unintended, विरोधाभास for antithesis (also paradox?).
- [ ] पतझड़ for autumn in the seasons lesson (the word itself says leaf fall), and गर्मी beside the hottest season.
- [ ] circle as गोला in lessons for the young and वृत्त in the older ones; range as परिसर or परास in the research lesson.
- [ ] फ़व्वारा for a drinking fountain, सूखे मेवे for dried fruit, पत्तागोभी for lettuce; ध्वन्यात्मक शब्द for onomatopoeia.
- [ ] करोड़ों for millions of people in the climate change lesson (15-17).

Please check, as a reviewer (Gujarati):

- [ ] ગુણક and અવયવી for multiple; વિરોધાભાસ for antithesis; એકાલાપ for monologue; પાનખર for autumn in the seasons lesson.
- [ ] the wording for a prescribed burn; the 105 meanings beside the English sentences (they are for sense, not style).

Please check, as a reviewer (English):

- [ ] the UK population of about 68 million (the newest estimate is nearer 69); 1800 to 1899 taught as the nineteenth century.

### Round 45: activities, careers, books, titles, trees, games and screen texts, an errors-only recheck

Round 45 rechecked, errors only (D-261), all translated text that rounds 43 and 44 had not: about 10,400 texts, each compared
with the English in both languages. The first pass read everything. The second read what had changed (753 texts) and, by another
helper, every safety line of the activities once more (842 texts). The third read what the second and the book check had
changed (48 texts) and found nothing. Findings of the first pass:

| Text | Texts read | Hindi | Gujarati | English or all three |
|---|---|---|---|---|
| life skills, skill trees | 1,198 | 1 | 5 | 0 |
| nature and animals | 616 | 8 | 14 | 0 |
| physical education, languages | 982 | 0 | 6 | 0 |
| projects, environment | 939 | 17 | 3 | 0 |
| technology and AI, civics, small games | 1,223 | 29 | 38 | 0 |
| arts, special interests | 978 | 31 | 11 | 1 |
| independent learning, careers area, financial literacy | 1,030 | 4 | 18 | 0 |
| philosophy, careers, books (first half) | 834 | 1 | 9 | 12 (4 book notes, three languages each) |
| books (second half), titles (first half) | 873 | 0 | 9 | 0 |
| titles (second half) | 416 | 0 | 4 | 0 |
| screen texts | 1,307 | 16 | 8 | 1 |
| **Pass 1 in all** | **10,396** | **107** | **125** | **14** |
| **Pass 2, changed texts** | 753 | 2 | 1 | 0 |
| **Pass 2, safety lines again** | 842 | 0 | 1 | 5 (2 activities) |
| **Pass 3, changed texts** | 48 | **0** | **0** | **0** |

The lead's own reading corrected about 30 more places, mostly the adult of a Hindi safety line (D-254), and all of them were
read by the next pass. The book check on the web (D-263) corrected 22 notes and 7 publication years.

Kinds of fault: Not quite in the games read as approximately; the Hindi privacy page asked for a surname (उपनाम) instead of a
nickname; Gujarati સાચું for real; a bare बड़ा for the adult; and safety lines too weak in the English itself.

Please check, as a reviewer (Hindi):

- [ ] निकनेम for nickname; झाऊ चूहा for hedgehog; उकाब for eagle; पीला for the amber level of risk.
- [ ] नकली चुनाव for a mock election (Grace for President); यौन हमले की कोशिश in the note for adults on Florante at Laura.
- [ ] the names उरे (Ure) and सेंगी (sengi).

Please check, as a reviewer (Gujarati):

- [ ] શેળો for hedgehog, શિયાળ for fox; વસ્તુ લંબાવો કે ફેંકો for reach or throw.
- [ ] નકલી ચૂંટણી for a mock election; the names ઉરે (Ure) and સેંગી (sengi).

Please check, as a reviewer (English):

- [ ] rice balls: within an hour, or chilled and eaten within a day.

### Round 46: the privacy notice, the delete questions, the choking lines and five book notes

New text, drafted and then read by an independent helper against the English and the code (errors only). The first reader found 0 errors in the
Gujarati, the choking lines, the magnet line and the book notes, one wrong Hindi word (न्योता for a tutor invite; the app says
इनवाइट) and six places where the English notice was not fully true; all were corrected. A second reader read the six changed
paragraphs again and found 3 errors (2 Hindi, 1 Gujarati), corrected as proposed.

Please check, as a reviewer (Hindi and Gujarati):

- [ ] the whole privacy page, above all the words for hash, passkey, marker, counter and internet address.
- [ ] the two choking lines (small things; grapes cut lengthways into quarters) and the magnet line of science 3-5.
- [ ] the notes of Chike and the River, Frankenstein, Pele King of Soccer, Sadako and Philippine Folk Tales.

Please check, as a reviewer (English, medical): the two choking lines.

### Round 47: the note for the adult of the 305 LEARN IT lessons, and the group delete

Drafted by one helper per language, then read in full by a second helper (errors only): 10 findings in Hindi and 12 in Gujarati, all corrected. A third helper per language
read every changed note and every note with a safety line again (184 of the 305) with the new screen texts: 3 findings in Hindi and 3 in Gujarati, wording only, no safety
clause lost or weakened; corrected, and the changed words read once more by the lead. No native speaker has read them.

Please check, as a reviewer (Hindi):

- [ ] the safety lines of the science notes, above all button batteries, balloons, the sealed bag and the Sun.
- [ ] चोटी को सीध में लाना for sighting; ख़ानेदार काग़ज़ for squared paper; विषय-वस्तु for theme.
- [ ] the question before a group is deleted, and the group lines of the privacy page.

Please check, as a reviewer (Gujarati):

- [ ] the same safety lines; ચાલવા માટેના રસ્તા for a footpath, so that it is never the road.
- [ ] ચિત્ર-નવલકથા for graphic novel; વિજાતીય પદો for unlike terms; ઊંચો/નીચો સૂર for high and low pitch.
- [ ] the question before a group is deleted, and the group lines of the privacy page.

Please check, as a reviewer (English): the eleven safety notes made stricter (D-272); Earth is perfectly safe in the lesson on the universe.

### Round 48: the things you need at home (1,367 phrases in 1,051 core lessons) and the line for a failed download

Drafted by one helper per language from the words of the lessons, then checked by a second helper (errors only), who read every phrase; the lessons themselves were compared by a script and read where it
found a mismatch, not all in full. Findings: 43 in Hindi and 11 in Gujarati, all corrected, and the Gujarati of 10 more lines brought in step with the Hindi. The corrected lines and the two screen texts
were read once more by a third helper. No native speaker has read them.

Please check, as a reviewer (Hindi):

- [ ] धागा and डोरी for string; चिपकने वाली पर्चियाँ for sticky notes; नापने वाला फ़ीता for a tape measure; फ़ॉइल for foil; गद्दी and तकिया for a cushion.
- [ ] सूखे राजमा for dried beans; प्ले डो (खेलने वाला आटा); क्रोकोडाइल क्लिप; खिलौना ब्लॉक for building blocks.

Please check, as a reviewer (Gujarati):

- [ ] કાઉન્ટર, ટોકન, ગોટી and કૂકરી for counters (each lesson keeps its own word); થાળી for a plate; માપપટ્ટી (ટેપ) for a tape measure; ખાવાનો સોડા for baking soda.
- [ ] નોંધ-કાર્ડ for index cards; અસેળિયો for cress; ક્રોકોડાઇલ ક્લિપ; કઠણ બાફેલું ઈંડું.

Please check, as a reviewer (English): grapes and raisins in lessons for children of six and older carry no reminder to cut them.

### Round 49: the food line and the lists of things at home

- `safety.smallFood` (both languages) is new in part: whole nuts is साबुत मेवे (नट्स, जैसे मूँगफली, बादाम) and આખા નટ્સ (સીંગદાણા, બદામ જેવા), because मेवे and સૂકા મેવા alone also mean raisins; hard or chewy sweets are
  सख़्त या चिपचिपी टॉफ़ी and કડક કે ચીકણી ટૉફી. Please check that the line is clear to a grandparent.
- 43 lists of things at home changed (39 from the sample, the cup phone and three phrase-only ones), with their English (D-281).

### Round 50: safety lines, versions, substitutions and notes for the adult of the core practice lessons

79 safety lines with their hazards, the versions and substitutions of 70 lessons and 496 notes for the adult, drafted in both languages by helpers and read in full against the English by others (Hindi 13 and Gujarati 7 findings,
corrected); then 146 English places made exact and carried over, and read once more (13 findings, corrected). 173 lists of things at home changed with their English. No native speaker has read them.

Please check, as a reviewer (Hindi):

- [ ] the safety lines of the science lessons above all: सुरक्षा चश्मा for safety goggles, तुरंत आपातकालीन डॉक्टरी मदद लें, धूप का चश्मा; the adult is कोई बड़ा.
- [ ] कद्दूकस करना for grating; आधा छोटा चम्मच for half a small spoon; the adult is addressed as आप, the child as तुम.

Please check, as a reviewer (Gujarati):

- [ ] the same safety lines: સલામતી ચશ્માં, તરત કટોકટીની તબીબી મદદ લો, છતાં દુખે તો તબીબી મદદ લો; the adult is મોટી વ્યક્તિ.
- [ ] છીણવાનું કામ for grating; અડધી નાની ચમચી for half a small spoon; રાઉન્ડ કરવું for rounding.

### Round 51: one form of address in Gujarati, and 18 safety lines

About 1,660 Gujarati lines went from the તું form to the તમે form (D-286). Drafted line by line by helpers, then every kind of change read again. 18 safety lines outside the core subjects have a new sentence in both languages (D-287).
No native speaker has read them.

Please check, as a reviewer (Gujarati):

- [ ] the lessons for ages 3 to 8 in the તમે form: does it sound warm enough for a small child?
- [ ] તમે with the plural participle for one child: તમે શીખ્યા, તમે વાંચતા હો, ઊભા રહો.

Please check, as a reviewer (both):

- [ ] the new safety sentences: the smell of gas, a burn under running water, dry beans with the youngest.

### Round 52: activities without a hands-on part

43 places in 33 activities outside the core subjects changed (D-289), drafted by helpers and read again by another one (one finding, corrected). No native speaker has read them.

Please check, as a reviewer (both):

- [ ] the new safety sentences: never looking at the Sun, links, codes and paying in a scam, somebody in trouble in the water, a new mentor.
- [ ] लिटर पिकर या चिमटा / કચરો ઉપાડવાનું પિકર કે ચીપિયો for litter picker or tongs; पर्चियाँ / ચિઠ્ઠીઓ for paper slips.

### Round 53: the check questions

204 texts in 75 lessons and activities changed (D-291): questions, options and explanations, drafted by helpers and read again in part by another one. No native speaker has read them.

Please check, as a reviewer (both):

- [ ] that the corrected explanations read naturally beside their question, above all in writing (first sentences, questions and exclamations).
- [ ] Hindi questions now begin पढ़ो, as the rest of the app.

### Round 54: one form of address in Hindi

461 lines in 70 lessons and activities and 14 screen texts now say तुम (D-292). No native speaker has read them.

Please check, as a reviewer (Hindi):

- [ ] that तुम reads well for ages 15 to 17 too, and that the safety lines in the polite form (करें, रखें) beside it do not disturb.
- [ ] यह सीखने को मिलेगा for You will learn to, and आज का लक्ष्य for Today you will.

### Round 55: the tutor guides of science and maths 9 to 14

The guides of 297 lessons were read beside the English in both languages (D-294), and about 110 lines in Hindi and Gujarati changed. No native speaker has read them.

Please check, as a reviewer (both):

- [ ] 'यह क्यों ज़रूरी है' वाला हिस्सा पढ़ें / 'આ કેમ મહત્ત્વનું છે' વાળો ભાગ વાંચો, the name of the part on the screen.
- [ ] શબ્દસૂચિ for glossary (D-293), and कई / ઘણા before the followers of each religion.

### Round 56: what to get ready

About 320 lines per language in the lists and steps of the class book changed (D-295), drafted by helpers and read again by another one (3 faults, corrected). No native speaker has read them.

Please check, as a reviewer (both):

- [ ] अगर बच्चा अटक जाए, तो ... काम आएँगी / બાળક અટકે તો ... કામ લાગશે, for the things that only help a stuck child.
- [ ] the names of everyday things: स्प्लिट पिन, ख़ानेदार काग़ज़, नापने वाला फ़ीता / પેપર ફાસ્ટનર, ખાનાંવાળો કાગળ, માપપટ્ટી.

### Round 57: the names of the parts of a lesson in the tutor guide

About 500 Hindi and 300 Gujarati guide lines now use the names on the screen (D-296). The change was made by pattern, the odd lines by hand. No native speaker has read them.

Please check, as a reviewer (both):

- [ ] फिर 'यह क्यों ज़रूरी है' वाला हिस्सा पढ़ें / પછી 'આ કેમ મહત્ત્વનું છે' વાળો ભાગ વાંચો: does it read naturally?
- [ ] शुरुआत वाला सवाल / શરૂઆતનો પ્રશ્ન for the warm-up question, साथ वाले सवाल for the together questions.

### Rounds 58 to 60: the other tutor guides read beside the English

The guides of the 929 lessons not read in round 55 (ages 3 to 8 and 15 to 17, and history and geography for ages 9 to 14) were read in full in both languages (D-297 to D-299). About 80 lines in Hindi and 80 in Gujarati changed. No native speaker has read them.

Please check, as a reviewer (both):

- [ ] गुनगुना पानी / હૂંફાળું પાણી for warm tap water that a person handles.
- [ ] टेस्ट बटन / ટેસ્ટ બટન for the test button of a smoke alarm.
- [ ] प्रकृति में (Hindi) for in the wild, and प्रकृति में विलुप्त for extinct in the wild.
- [ ] જરથુષ્ટ્રી for Zoroastrian in Gujarati (many Parsis say જરથોસ્તી), and થેમ્સ for the Thames.
