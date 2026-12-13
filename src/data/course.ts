/**
 * Round 23 (D-166): the class book on the device. Loads one book (subject and age band), fills the
 * {cur}, {curName} and {country} tokens with the family's own, and keeps it for the session.
 */
import { useEffect, useMemo, useState } from 'react';
import type { AgeBand, CourseBook, CourseSubject } from '../core/content-types';
import { learnerCountries, localise } from '../core/places';
import { loadCourseBook } from '../content/loader';
import { useAppState } from './store';

export function useCourseBook(subject: CourseSubject | undefined, band: AgeBand | undefined, childCountry?: string): { book?: CourseBook; loading: boolean } {
  const family = useAppState((s) => s.family);
  const [state, setState] = useState<{ key: string; book?: CourseBook; loading: boolean }>({ key: '', loading: true });
  const key = subject && band ? `${subject}-${band}` : '';
  useEffect(() => {
    if (!subject || !band) return;
    let live = true;
    setState({ key, loading: true });
    loadCourseBook(subject, band).then((b) => {
      if (live) setState({ key, book: b, loading: false });
    });
    return () => {
      live = false;
    };
  }, [key]);
  const home = learnerCountries(childCountry, family?.country, family?.heritageCountry).home;
  const book = useMemo(() => (state.key === key && state.book ? localise(state.book, home) : undefined), [state, key, home]);
  return { book, loading: state.key !== key || state.loading };
}
