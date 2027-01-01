/**
 * Career families (brief section 31): exposure, never an early choice.
 * Round 18 (D-147): in Hindi or Gujarati the titles, descriptions, things to try at home, family
 * headings and subject pills come from the language's careers chunk (src/i18n/careers.ts); English
 * until it has loaded.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Card, Grid, Pill, Row, Screen, Section, Txt } from '../../../ui/kit';
import { colors, useTheme } from '../../../ui/theme';
import { getLanguage, useT } from '../../../i18n';
import { careerText, familyLabel, subjectLabel, useCareerChunk } from '../../../i18n/careers';
import { useChild } from '../../../data/hooks';
import { loadCareers } from '../../../content/loader';
import { keepTrying } from '../../../core/keep-trying';
import type { Career } from '../../../core/content-types';
import { ageBandFor, ageFromBirth } from '../../../core/model';
import { isUnlocked } from '../../../core/edition';
import { usePhotoData } from '../../../data/photos';
import { photosFor } from '../../../core/photos';
import { Photo } from '../../../ui/Photo';
import { SmallThingsNote } from '../../../ui/SmallThings';

export default function Careers() {
  const t = useT();
  const th = useTheme();
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const child = useChild(childId)!;
  const [careers, setCareers] = useState<Career[]>([]);
  const photoData = usePhotoData();
  const lang = getLanguage();
  const chunk = useCareerChunk(lang);
  useEffect(() => {
    return keepTrying(loadCareers, setCareers);
  }, []);
  const band = ageBandFor(ageFromBirth(child.birth));
  const families = useMemo(() => {
    const list = careers.filter((c) => isUnlocked() || c.ageBands.includes(band));
    const fams = [...new Set(list.map((c) => c.family))];
    const score = (c: Career) => c.interests.filter((i) => child.interests.includes(i)).length;
    return fams.map((f) => ({
      family: f,
      careers: list
        .filter((c) => c.family === f)
        .sort((a, b) => score(b) - score(a))
        .map((c) => careerText(c, chunk)),
    }));
  }, [careers, band, child.interests, chunk]);
  return (
    <Screen title={t('careers.title')} testID="careers">
      <Txt>{t('careers.intro')}</Txt>
      {families.map((f) => (
        <Section key={f.family} title={familyLabel(f.family, chunk)} testID={`career-family-${f.family.replace(/ /g, '-')}`}>
          <Grid columns={th.layout === 'phone' ? 1 : 2}>
            {f.careers.map((c) => (
              <Card key={c.id} testID={`career-${c.id}`} tint={c.interests.some((i) => child.interests.includes(i)) ? colors.amberSoft : undefined}>
                <Txt variant="h3">
                  {c.emoji} {c.title}
                </Txt>
                {photoData ? photosFor(photoData.index, [c.id]).map((p) => <Photo key={p.id} photo={p} thumb maxHeight={180} />) : null}
                <Txt variant="small">{c.description}</Txt>
                {c.tryAtHome.length ? <Txt>🏠 {t('careers.try', { list: c.tryAtHome.slice(0, 2).join('; ') })}</Txt> : null}
                {band === '3-5' ? <SmallThingsNote kind={c.smallThings} /> : null}
                <Row wrap>
                  {c.subjects.slice(0, 4).map((s) => (
                    <Pill key={s} text={subjectLabel(s, chunk)} />
                  ))}
                </Row>
              </Card>
            ))}
          </Grid>
        </Section>
      ))}
    </Screen>
  );
}
