/**
 * Handwriting headings (chalkboard and notebook themes, D-066): Kalam Bold, SIL Open Font License
 * (public/fonts/OFL-Kalam.txt), subset to Latin as a 22 KB WOFF2 and self-hosted. It downloads
 * only when a child uses one of those themes.
 */
import { HANDWRITING_FONT, markHandwritingReady } from './theme';

let started = false;
export function loadHandwritingFont(): void {
  if (started || typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  started = true;
  const face = new FontFace(HANDWRITING_FONT, 'url(/fonts/kalam-700-latin.woff2) format("woff2")', { weight: '400 900', display: 'swap' });
  face
    .load()
    .then((f) => {
      (document as any).fonts.add(f);
      markHandwritingReady();
    })
    .catch(() => {
      started = false; // offline before it was cached: plain headings until next time
    });
}
