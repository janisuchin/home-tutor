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

This writes five CSV files per language into `i18n-review/` (the folder is not committed):

| File | What it holds | Texts per language |
|---|---|---|
| `<lang>-ui.csv` | every word on the app's screens and buttons | about 1,140 |
| `<lang>-titles.csv` | titles and one-line summaries of the most used activities | about 370 |
| `<lang>-lessons.csv` | the LEARN IT lessons of every ladder step and the top activities | about 25,000 |
| `<lang>-practice.csv` | the practice activities of the ladder steps | about 7,500 |
| `<lang>-steps.csv` | the names of the 305 ladder steps | 305 |

Start with `ui`, `steps` and `titles` (small and seen most), then `practice`, then `lessons`. The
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

- [ ] See the list at the end of D-126 in `docs/DECISIONS.md`.
