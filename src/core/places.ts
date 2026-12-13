/**
 * Country-native learning (round 4, D-063 and D-064): currency for money items, regions for the
 * reading list, and the text tokens {cur}, {curName} and {country} that universal items use.
 */
import { COUNTRIES } from './countries';

const CURRENCY: Record<string, { symbol: string; name: string }> = {
  IN: { symbol: '₹', name: 'rupees' },
  GB: { symbol: '£', name: 'pounds' },
  US: { symbol: '$', name: 'dollars' },
  CA: { symbol: '$', name: 'dollars' },
  AU: { symbol: '$', name: 'dollars' },
  NZ: { symbol: '$', name: 'dollars' },
  DE: { symbol: '€', name: 'euros' },
  FR: { symbol: '€', name: 'euros' },
  ES: { symbol: '€', name: 'euros' },
  IT: { symbol: '€', name: 'euros' },
  NL: { symbol: '€', name: 'euros' },
  IE: { symbol: '€', name: 'euros' },
  AE: { symbol: 'AED ', name: 'dirhams' },
  SA: { symbol: 'SAR ', name: 'riyals' },
  PK: { symbol: 'Rs ', name: 'rupees' },
  BD: { symbol: '৳', name: 'taka' },
  NP: { symbol: 'Rs ', name: 'rupees' },
  LK: { symbol: 'Rs ', name: 'rupees' },
  JP: { symbol: '¥', name: 'yen' },
  CN: { symbol: '¥', name: 'yuan' },
  KR: { symbol: '₩', name: 'won' },
  SG: { symbol: '$', name: 'dollars' },
  ID: { symbol: 'Rp ', name: 'rupiah' },
  PH: { symbol: '₱', name: 'pesos' },
  ZA: { symbol: 'R', name: 'rand' },
  NG: { symbol: '₦', name: 'naira' },
  KE: { symbol: 'KSh ', name: 'shillings' },
  EG: { symbol: 'E£', name: 'pounds' },
  BR: { symbol: 'R$', name: 'reais' },
  MX: { symbol: '$', name: 'pesos' },
  RU: { symbol: '₽', name: 'roubles' },
  TR: { symbol: '₺', name: 'lira' },
};
const DEFAULT_CURRENCY = { symbol: '$', name: 'coins' };

export function currencyFor(country: string | undefined) {
  return (country && CURRENCY[country]) || DEFAULT_CURRENCY;
}

export function countryName(code: string | undefined): string {
  const c = COUNTRIES.find((x) => x.code === code);
  return c && c.code !== 'OTHER' ? c.name : 'your country';
}

/** Regions for "From your region" on the Books screen. */
export const REGIONS: Record<string, string[]> = {
  'south-asia': ['IN', 'PK', 'BD', 'NP', 'LK', 'BT', 'MV', 'AF'],
  'arab-world': ['AE', 'SA', 'EG', 'JO', 'LB', 'SY', 'PS', 'IQ', 'KW', 'QA', 'BH', 'OM', 'YE', 'MA', 'DZ', 'TN', 'LY', 'SD'],
  'east-asia': ['CN', 'JP', 'KR', 'TW', 'MN', 'HK'],
  'southeast-asia': ['SG', 'ID', 'PH', 'MY', 'TH', 'VN', 'KH', 'MM', 'LA'],
  'africa': ['NG', 'KE', 'ZA', 'GH', 'ET', 'UG', 'TZ', 'MW', 'ZW', 'RW', 'SN', 'CM', 'BW', 'ZM'],
  'europe': ['GB', 'IE', 'DE', 'FR', 'ES', 'IT', 'NL', 'SE', 'NO', 'FI', 'DK', 'CH', 'AT', 'BE', 'PT', 'GR', 'PL', 'RU', 'TR'],
  'north-america': ['US', 'CA', 'MX'],
  'latin-america': ['BR', 'AR', 'CL', 'CO', 'PE', 'MX', 'CU', 'VE', 'UY'],
  'oceania': ['AU', 'NZ', 'FJ', 'PG'],
};

export function regionsOf(country: string | undefined): string[] {
  if (!country) return [];
  return Object.entries(REGIONS)
    .filter(([, list]) => list.includes(country))
    .map(([r]) => r);
}

export function sameRegion(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const ra = regionsOf(a);
  return regionsOf(b).some((r) => ra.includes(r));
}

/** Replace {cur}, {curName} and {country} in any text of an item (deep, returns a copy). */
export function localise<T>(value: T, country: string | undefined): T {
  const cur = currencyFor(country);
  const name = countryName(country);
  const fix = (s: string) => s.replace(/\{cur\}/g, cur.symbol).replace(/\{curName\}/g, cur.name).replace(/\{country\}/g, name);
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.includes('{') ? fix(v) : v;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}

/** The countries a learner is native to: the family's chosen country (else the child's), then the heritage country. */
export function learnerCountries(childCountry: string | undefined, familyCountry: string | undefined, heritage: string | undefined) {
  const home = familyCountry && familyCountry !== 'OTHER' ? familyCountry : childCountry;
  return { home: home && home !== 'OTHER' ? home : undefined, heritage: heritage && heritage !== 'OTHER' && heritage !== home ? heritage : undefined };
}

/**
 * Round 21 (D-160): every country whose native items some child of the family can see (each child's
 * home and heritage country, as learnerCountries works them out), lower case and sorted; empty without
 * a family. The background save of Hindi or Gujarati skips the country lessons of the other countries.
 */
export function familyCountries(
  family: { country?: string; heritageCountry?: string } | undefined,
  children: readonly { country?: string; deleted?: boolean }[],
): string[] {
  if (!family) return [];
  const out = new Set<string>();
  const add = (c: { home?: string; heritage?: string }) => {
    if (c.home) out.add(c.home.toLowerCase());
    if (c.heritage) out.add(c.heritage.toLowerCase());
  };
  add(learnerCountries(undefined, family.country, family.heritageCountry));
  for (const ch of children) if (!ch.deleted) add(learnerCountries(ch.country, family.country, family.heritageCountry));
  return [...out].sort();
}
