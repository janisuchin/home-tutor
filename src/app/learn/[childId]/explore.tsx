/**
 * Dynamic learning map: all 17 areas with the child's level, plus interest pathways and careers.
 * Round 15 (D-135): a search box finds activities by title and summary, in English and in the
 * family's Hindi or Gujarati (src/core/search.ts, texts from src/i18n/search.ts).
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
import { MIN_QUERY, normalise, searchActivities } from '../../../core/search';
import { loadSearchTexts, searchState, searchTexts, useSearchVersion } from '../../../i18n/search';
import { learnerCountries, localise } from '../../../core/places';

/** At most this many results are listed; more words narrow them down. */
const SHOW = 30;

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

  return (
    <Screen title={t('explore.title')} back={`/learn/${childId}`} testID="explore-screen">
      <View style={{ gap: 8 }} testID="explore-search-box">
        <Field testID="explore-search" label={`🔎 ${t('explore.search')}`} placeholder={t('explore.searchHint')} value={query} onChangeText={(v) => setQuery(v.slice(0, 80))} />
        {query ? <Button small variant="ghost" label={t('explore.searchClear')} testID="explore-search-clear" onPress={() => setQuery('')} /> : null}
      </View>
      {searching ? (
        <Section title={`🔎 ${t('explore.search')}`} testID="explore-search-results">
          <Txt variant="small" accessibilityLiveRegion="polite" testID="explore-search-count">
            {hits.length ? t('explore.searchCount', { n: hits.length }) : state.pending ? t('explore.searchLoading') : t('explore.searchNone', { q: query.trim() })}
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
              </Card>
            );
          })}
          {hits.length > SHOW ? <Txt variant="small">{t('explore.searchMore', { n: SHOW })}</Txt> : null}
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
