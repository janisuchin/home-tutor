/**
 * Dynamic learning map: all 17 areas with the child's level, plus interest pathways and careers.
 * Round 15 (D-135): a search box finds activities by title and summary, in English and in the
 * family's Hindi or Gujarati (src/core/search.ts, texts from src/i18n/search.ts).
 * Round 17 (D-143): it also finds the child's books and the careers of the child's age.
 * Round 18 (D-147): careers are found and shown in the family's Hindi or Gujarati too.
 * Round 19 (D-151): books too: found by why they are suggested, their genre, type and interests in
 * the family's Hindi or Gujarati (the title and author as published), and shown in that language.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Field, Grid, Notice, Pill, Row, Screen, Section, Tile, Txt } from '../../../ui/kit';
import { areaColors, colors, useTheme } from '../../../ui/theme';
import { getLanguage, useT } from '../../../i18n';
import { useCatalog, useChild, useProgress } from '../../../data/hooks';
import { useAppState } from '../../../data/store';
import { isVisible } from '../../../core/engine/gating';
import { bookSearchTexts, careerSearchTexts, MIN_QUERY, normalise, searchActivities } from '../../../core/search';
import { loadBooks, loadCareers } from '../../../content/loader';
import { booksFor } from '../../../core/engine/books';
import { ageBandFor, ageFromBirth } from '../../../core/model';
import { isUnlocked } from '../../../core/edition';
import { BookCard } from '../../../ui/BookCard';
import type { Book, Career } from '../../../core/content-types';
import { loadSearchTexts, searchState, searchTexts, useSearchVersion } from '../../../i18n/search';
import { careerText, localCareerSearchTexts, useCareerChunk } from '../../../i18n/careers';
import { localBookSearchTexts, useBookChunk } from '../../../i18n/books';
import { learnerCountries, localise } from '../../../core/places';

/** At most this many results are listed; more words narrow them down. */
const SHOW = 30;
/** Round 17 (D-143): at most this many books and careers each; the full lists are one tap away. */
const SHOW_MORE = 5;

export default function Explore() {
  const t = useT();
  const th = useTheme();
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const child = useChild(childId)!;
  const family = useAppState((s) => s.family);
  const catalog = useCatalog();
  const progress = useProgress(child);

  const areas = useMemo(() => {
    if (!catalog || !progress) return [];
    return catalog.areas
      .filter((a) => !child.areasOff.includes(a.area))
      .map((a) => {
        const items = catalog.items.filter((i) => i.area === a.area && isVisible(i, child, family));
        const done = items.filter((i) => progress.completed.has(i.id)).length;
        return { ...a, visible: items.length, done };
      })
      .filter((a) => a.visible > 0);
  }, [catalog, progress, child, family]);

  const map = useMemo(() => {
    if (!catalog || !progress) return [];
    // The learning map shows the child's level per subject (brief section 23).
    const subjects = new Map<string, { area: string; count: number }>();
    for (const i of catalog.items) if (isVisible(i, child, family)) subjects.set(i.subject, { area: i.area, count: (subjects.get(i.subject)?.count ?? 0) + 1 });
    return [...subjects.entries()]
      .filter(([, v]) => v.count >= 2)
      .map(([s, v]) => ({ subject: s, area: v.area, level: progress.subjectLevels.get(s) ?? 1 }))
      .sort((a, b) => a.area.localeCompare(b.area))
      .slice(0, 24);
  }, [catalog, progress, child, family]);

  const pathways = (catalog?.pathways ?? []).filter((p) => child.interests.includes(p.interest) || true);

  // Search (D-135): the texts load on the first search; until then (or offline) English titles from
  // the catalogue are searched, and every chunk that arrives widens the search.
  const lang = getLanguage();
  const [query, setQuery] = useState('');
  const searching = normalise(query).length >= MIN_QUERY;
  const searchVersion = useSearchVersion();
  useEffect(() => {
    if (searching) void loadSearchTexts(lang);
  }, [searching, lang]);
  const country = learnerCountries(child.country, family?.country, family?.heritageCountry).home;
  const visible = useMemo(
    () => (catalog ? catalog.items.filter((i) => !child.areasOff.includes(i.area) && isVisible(i, child, family)) : []),
    [catalog, child, family],
  );
  const hits = useMemo(
    () => (searching ? searchActivities(visible, query, { en: searchTexts('en'), local: lang === 'en' ? undefined : searchTexts(lang) }, (s) => (s.includes('{') ? localise(s, country) : s)) : []),
    [searching, visible, query, lang, country, searchVersion],
  );
  const state = useMemo(() => {
    const langs = [...new Set(['en', lang])].map((l) => searchState(l));
    return { pending: langs.some((x) => x.pending > 0 && x.loaded === 0), partial: langs.some((x) => x.failed > 0) };
  }, [lang, searchVersion]);
  const meta = useMemo(() => new Map(visible.map((i) => [i.id, i])), [visible]);
  // Round 17 (D-143): books and careers load on the first search, like the activity texts; a list
  // that cannot load (offline before it was cached) is simply not searched.
  const [books, setBooks] = useState<Book[]>();
  const [careers, setCareers] = useState<Career[]>();
  useEffect(() => {
    if (!searching) return;
    if (!books) loadBooks().then(setBooks).catch(() => {});
    if (!careers) loadCareers().then(setCareers).catch(() => {});
  }, [searching, books, careers]);
  const myBooks = useMemo(() => (books ? booksFor(books, child, family) : []), [books, child, family]);
  const band = ageBandFor(ageFromBirth(child.birth));
  const myCareers = useMemo(() => (careers ?? []).filter((c) => isUnlocked() || c.ageBands.includes(band)), [careers, band]);
  const bookTexts = useMemo(() => bookSearchTexts(myBooks), [myBooks]);
  const careerTexts = useMemo(() => careerSearchTexts(myCareers), [myCareers]);
  // Round 18 (D-147): the careers chunk of the family's language loads with the first search.
  const careerChunk = useCareerChunk(lang, searching);
  const careerLocal = useMemo(() => (lang === 'en' ? undefined : localCareerSearchTexts(myCareers, careerChunk)), [lang, myCareers, careerChunk]);
  // Round 19 (D-151): the books chunk of the family's language loads with the first search too.
  const bookChunk = useBookChunk(lang, searching);
  const bookLocal = useMemo(
    () => (lang === 'en' ? undefined : localBookSearchTexts(myBooks, bookChunk, (b) => [t(b.type === 'fiction' ? 'books.fiction' : 'books.nonFiction'), ...b.interests.map((i) => t(`interest.${i}`)).filter((x) => !x.startsWith('interest.'))])),
    [lang, myBooks, bookChunk, t],
  );
  const bookHits = useMemo(() => (searching ? searchActivities(myBooks, query, { en: bookTexts, local: bookLocal }) : []), [searching, myBooks, query, bookTexts, bookLocal]);
  const careerHits = useMemo(() => (searching ? searchActivities(myCareers, query, { en: careerTexts, local: careerLocal }) : []), [searching, myCareers, query, careerTexts, careerLocal]);
  const bookById = useMemo(() => new Map(myBooks.map((b) => [b.id, b])), [myBooks]);
  const careerById = useMemo(() => new Map(myCareers.map((c) => [c.id, careerText(c, careerChunk)])), [myCareers, careerChunk]);
  const found = hits.length + bookHits.length + careerHits.length;

  return (
    <Screen title={t('explore.title')} back={`/learn/${childId}`} testID="explore-screen">
      <View style={{ gap: 8 }} testID="explore-search-box">
        <Field testID="explore-search" label={`🔎 ${t('explore.search')}`} placeholder={t('explore.searchHint')} value={query} onChangeText={(v) => setQuery(v.slice(0, 80))} />
        {query ? <Button small variant="ghost" label={t('explore.searchClear')} testID="explore-search-clear" onPress={() => setQuery('')} /> : null}
      </View>
      {searching ? (
        <Section title={`🔎 ${t('explore.search')}`} testID="explore-search-results">
          <Txt variant="small" accessibilityLiveRegion="polite" testID="explore-search-count">
            {hits.length || (found && !state.pending) ? t('explore.searchCount', { n: hits.length }) : state.pending ? t('explore.searchLoading') : t('explore.searchNone', { q: query.trim() })}
          </Txt>
          {state.partial ? <Notice tone="warn" text={t('explore.searchPartial')} /> : null}
          {hits.slice(0, SHOW).map((h) => {
            const m = meta.get(h.id);
            return (
              <Card
                key={h.id}
                testID={`search-result-${h.id}`}
                onPress={() => router.push(`/learn/${childId}/item/${h.id}`)}
                accessibilityLabel={h.title}
                tint={m ? areaColors[m.area]?.bg : undefined}
              >
                <Txt variant="h3">
                  {m?.emoji ?? ''} {h.title}
                </Txt>
                {h.summary ? (
                  <Txt variant="small" numberOfLines={2}>
                    {h.summary}
                  </Txt>
                ) : null}
                {h.uses ? (
                  <Txt variant="small" numberOfLines={2} testID={`search-uses-${h.id}`}>
                    🧺 {t('explore.searchUses', { list: h.uses })}
                  </Txt>
                ) : null}
              </Card>
            );
          })}
          {hits.length > SHOW ? <Txt variant="small">{t('explore.searchMore', { n: SHOW })}</Txt> : null}
        </Section>
      ) : null}
      {searching && bookHits.length ? (
        <Section title={`📚 ${t('explore.searchBooks', { n: bookHits.length })}`} testID="explore-search-books">
          {bookHits.slice(0, SHOW_MORE).map((h) => {
            const b = bookById.get(h.id);
            return b ? <BookCard key={h.id} book={b} testID={`search-book-${h.id}`} /> : null;
          })}
          <Button small variant="soft" icon="📚" testID="explore-search-see-books" label={t('explore.searchSeeBooks')} onPress={() => router.push(`/learn/${childId}/books`)} />
        </Section>
      ) : null}
      {searching && careerHits.length ? (
        <Section title={`🧭 ${t('explore.searchCareers', { n: careerHits.length })}`} testID="explore-search-careers">
          {careerHits.slice(0, SHOW_MORE).map((h) => {
            const c = careerById.get(h.id);
            return c ? (
              <Card key={h.id} testID={`search-career-${h.id}`} onPress={() => router.push(`/learn/${childId}/careers`)} accessibilityLabel={c.title}>
                <Txt variant="h3">
                  {c.emoji} {c.title}
                </Txt>
                <Txt variant="small" numberOfLines={2}>
                  {c.description}
                </Txt>
              </Card>
            ) : null;
          })}
          <Button small variant="soft" icon="🧭" testID="explore-search-see-careers" label={t('explore.searchSeeCareers')} onPress={() => router.push(`/learn/${childId}/careers`)} />
        </Section>
      ) : null}
      {searching ? null : (
        <>
          <Section title={`🗺️ ${t('explore.areas')}`}>
            <Grid columns={th.layout === 'phone' ? 2 : th.layout === 'tablet' ? 3 : 4}>
              {areas.map((a) => (
                <Tile
                  key={a.area}
                  testID={`area-${a.area}`}
                  emoji={a.emoji}
                  title={a.title}
                  subtitle={t('explore.done', { a: a.done, b: a.visible })}
                  tint={areaColors[a.area]?.bg}
                  onPress={() => router.push(`/learn/${childId}/area/${a.area}`)}
                />
              ))}
            </Grid>
          </Section>

          {pathways.length ? (
            <Section title={`🧭 ${t('explore.pathways')}`}>
              <Txt variant="small">{t('explore.pathwaysHint')}</Txt>
              <Grid columns={th.layout === 'phone' ? 1 : 2}>
                {pathways.map((p) => (
                  <Card key={p.id} testID={`pathway-${p.id}`} onPress={() => router.push(`/learn/${childId}/pathway/${p.id}`)} accessibilityLabel={p.title} tint={child.interests.includes(p.interest) ? colors.primarySoft : undefined}>
                    <Txt variant="h3">
                      {p.emoji} {p.title}
                    </Txt>
                    <Txt variant="small">{p.steps.slice(0, 5).map((s) => s.title).join(' → ')} …</Txt>
                  </Card>
                ))}
              </Grid>
            </Section>
          ) : null}

          <Section title={`📈 ${t('explore.map')}`}>
            <Txt variant="small">{t('explore.mapHint')}</Txt>
            <Row wrap>
              {map.map((m) => (
                <Pill key={m.subject} text={`${m.subject} · ${t('common.level', { level: m.level })}`} fg={areaColors[m.area]?.fg} bg={areaColors[m.area]?.bg} />
              ))}
            </Row>
          </Section>

          <Card onPress={() => router.push(`/learn/${childId}/careers`)} tint={colors.amberSoft} accessibilityLabel={t('explore.careers')}>
            <Txt variant="h3">💼 {t('explore.careers')}</Txt>
            <Txt variant="small">{t('explore.careersHint')}</Txt>
          </Card>
        </>
      )}
    </Screen>
  );
}
