/** Game strings live inside each game's own chunk (not in the entry bundle), in English, Hindi and Gujarati. */
import { getLanguage, useT } from '../i18n';

export type Dict<T extends string> = { en: Record<T, string>; hi?: Partial<Record<T, string>>; gu?: Partial<Record<T, string>> };

export function useGameText<T extends string>(dict: Dict<T>): (key: T, vars?: Record<string, string | number>) => string {
  useT(); // re-render when the language changes
  const lang = getLanguage() as 'en' | 'hi' | 'gu';
  const table = (dict[lang] ?? {}) as Partial<Record<T, string>>;
  return (key, vars) => {
    const s = table[key] ?? dict.en[key];
    return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`)) : s;
  };
}
