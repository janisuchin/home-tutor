/**
 * Round 49 (D-278): the voice follows the text that is read, not the child's first language. A page can show a Hindi title over
 * English steps (health), or English text to a child whose first language is Hindi, so the language is taken from the letters.
 *
 * A Hindi or Gujarati voice also reads the English words inside a sentence, while an English voice cannot read Hindi or Gujarati
 * at all: a text with a quarter or more of its letters in one of those scripts gets that voice. A text with no letters
 * (3 + 4 = 7) is read in the language of the screen.
 */
export function spokenLanguage(text: string, screen: string): string {
  const n = (re: RegExp) => (text.match(re) ?? []).length;
  const hi = n(/(?=\p{L})\p{Script=Devanagari}/gu);
  const gu = n(/(?=\p{L})\p{Script=Gujarati}/gu);
  const en = n(/(?=\p{L})\p{Script=Latin}/gu);
  if (!hi && !gu && !en) return screen;
  if ((hi + gu) * 4 < hi + gu + en) return 'en';
  return gu > hi ? 'gu' : 'hi';
}
