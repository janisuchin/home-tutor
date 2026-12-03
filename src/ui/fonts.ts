/** Native: Kalam Bold (SIL OFL) from @expo-google-fonts/kalam, loaded only with the chalkboard or notebook theme (D-066). */
import * as Font from 'expo-font';
import { HANDWRITING_FONT, markHandwritingReady } from './theme';

let started = false;
export function loadHandwritingFont(): void {
  if (started) return;
  started = true;
  Font.loadAsync({ [HANDWRITING_FONT]: require('@expo-google-fonts/kalam/700Bold/Kalam_700Bold.ttf') })
    .then(markHandwritingReady)
    .catch(() => {
      started = false;
    });
}
