import React, { useEffect, useState } from 'react';
import { I18nManager, Platform, View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Font from 'expo-font';
import { loadState, useAppState } from '../data/store';
import { startAutoSync } from '../data/sync';
import { availableLanguages, isRtl, setLanguage, setLanguageCountries } from '../i18n';
import { familyCountries } from '../core/places';
import { defaultsFromLocale, deviceLocaleTag } from '../core/locale';
import { applyLook, colors } from '../ui/theme';
import { LOOKS, adultLookFor, themeForChild } from '../ui/looks';
import { loadHandwritingFont } from '../ui/fonts';
import { useLookOverride } from '../ui/look-override';
import { Mascot } from '../ui/Mascot';
import { isUnlocked } from '../core/edition';
import { ReviewBanner } from '../ui/ReviewBanner';
import { ContentTrouble } from '../ui/ContentTrouble';
import { ensureReviewFamily } from '../data/review';

let started = false;

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const settings = useAppState((s) => s.family?.settings);
  // Round 4 (D-065): child screens use the child's look. Round 23 (D-165): adult screens use the
  // family's adult look (the chalkboard by default) and the screens that print a white paper look.
  // The palette is applied here, before any screen renders, and a new look remounts the screens.
  const path = usePathname() ?? '/';
  const childId = path.startsWith('/learn/') ? path.split('/')[2] : undefined;
  const child = useAppState((s) => (childId ? s.children[childId] : undefined));
  const lookOverride = useLookOverride();
  // Only the child's side of Teach together (/join) uses a look without a child record.
  const override = path.startsWith('/join') ? lookOverride : undefined;
  const lookId = override ?? (child && !child.deleted ? themeForChild(child).id : adultLookFor(path, settings?.adultLook));
  applyLook(lookId, !!settings?.highContrast);
  useEffect(() => {
    if (LOOKS[lookId]?.handwriting) loadHandwritingFont();
  }, [lookId]);

  useEffect(() => {
    loadState().then(() => {
      if (isUnlocked()) ensureReviewFamily();
      setReady(true);
      if (!started) {
        started = true;
        startAutoSync();
      }
    });
  }, []);

  // Round 21 (D-160): the background save of Hindi or Gujarati keeps only the family's countries'
  // lessons (all of them in the review edition, where every country is open). Before the language
  // effect below, so the first save already knows them.
  const countries = useAppState((s) => familyCountries(s.family, Object.values(s.children)).join(','));
  useEffect(() => {
    setLanguageCountries(isUnlocked() || !countries ? undefined : countries.split(','));
  }, [countries]);

  useEffect(() => {
    // Before a family exists (welcome screen), follow the device locale; English otherwise.
    const lang = settings?.uiLanguage ?? defaultsFromLocale(deviceLocaleTag(), availableLanguages()).uiLanguage;
    setLanguage(lang);
    const rtl = isRtl(lang);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    } else if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
  }, [settings?.uiLanguage]);

  useEffect(() => {
    // The dyslexia-friendly font is only downloaded when a family switches it on (small bundles).
    if (settings?.dyslexiaFont) {
      Font.loadAsync({
        AtkinsonHyperlegible_400Regular: require('@expo-google-fonts/atkinson-hyperlegible/400Regular/AtkinsonHyperlegible_400Regular.ttf'),
        AtkinsonHyperlegible_700Bold: require('@expo-google-fonts/atkinson-hyperlegible/700Bold/AtkinsonHyperlegible_700Bold.ttf'),
      }).catch(() => {});
    }
  }, [settings?.dyslexiaFont]);

  return (
    <SafeAreaProvider>
      <StatusBar style={LOOKS[lookId]?.dark ? 'light' : 'dark'} />
      {isUnlocked() ? <ReviewBanner /> : null}
      {ready ? <ContentTrouble /> : null}
      {ready ? (
        <View key={`${lookId}:${settings?.highContrast ? 'hc' : ''}`} style={{ flex: 1, backgroundColor: colors.bg }}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }} />
        </View>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
          <Mascot size={120} mood="sleep" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
