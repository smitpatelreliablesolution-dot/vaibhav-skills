export const LOCALES = ["en", "fr", "ar", "es"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const NON_DEFAULT_LOCALES = LOCALES.filter(
  (loc): loc is Exclude<Locale, typeof DEFAULT_LOCALE> => loc !== DEFAULT_LOCALE
);

export interface LocaleMeta {
  code: Locale;
  name: string;
  nativeName: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
  hreflang: string;
}

/**
 * Language registry. To add a future language such as Portuguese ("pt"):
 * 1. Append "pt" to LOCALES above
 * 2. Add its LocaleMeta entry here
 * 3. Add src/i18n/dictionaries/pt.ts (or pull from Backend CMS API)
 */
export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    shortLabel: "EN",
    dir: "ltr",
    hreflang: "en",
  },
  fr: {
    code: "fr",
    name: "French",
    nativeName: "Français",
    shortLabel: "FR",
    dir: "ltr",
    hreflang: "fr",
  },
  ar: {
    code: "ar",
    name: "Arabic",
    nativeName: "العربية",
    shortLabel: "AR",
    dir: "rtl",
    hreflang: "ar",
  },
  es: {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    shortLabel: "ES",
    dir: "ltr",
    hreflang: "es",
  },
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function localizePath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}
