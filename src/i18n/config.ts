export const LOCALES = ["en", "fr", "ar", "es"] as const;

export type StaticLocale = (typeof LOCALES)[number];
export type Locale = string;

export const DEFAULT_LOCALE: StaticLocale = "en";

export const NON_DEFAULT_LOCALES = LOCALES.filter(
  (loc): loc is Exclude<StaticLocale, typeof DEFAULT_LOCALE> => loc !== DEFAULT_LOCALE
);

export interface LocaleMeta {
  code: string;
  name: string;
  nativeName: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
  hreflang: string;
}

/**
 * Language registry. Future languages (e.g. Portuguese "pt") can be added
 * directly from the Backend Admin Portal (LocaleConfig) or here.
 */
export const LOCALE_META: Record<string, LocaleMeta> = {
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
  pt: {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    shortLabel: "PT",
    dir: "ltr",
    hreflang: "pt",
  },
};

export function getActiveLocaleCodes(
  dynamicLocales: { code: string }[] = []
): string[] {
  if (dynamicLocales.length > 0) {
    return Array.from(new Set(dynamicLocales.map((l) => l.code)));
  }
  return [...LOCALES];
}

export function isValidLocale(
  value: string,
  activeCodes: string[] = []
): value is Locale {
  if (activeCodes.length > 0) {
    return activeCodes.includes(value);
  }
  return (LOCALES as readonly string[]).includes(value);
}

export function getLocaleMeta(
  code: string,
  dynamicLocales: { code: string; name: string; nativeName: string; dir: "ltr" | "rtl"; hreflang: string }[] = []
): LocaleMeta {
  const dyn = dynamicLocales.find((l) => l.code === code);
  if (dyn) {
    return {
      code: dyn.code,
      name: dyn.name,
      nativeName: dyn.nativeName,
      shortLabel: dyn.code.toUpperCase(),
      dir: dyn.dir,
      hreflang: dyn.hreflang,
    };
  }
  return (
    LOCALE_META[code] ?? {
      code,
      name: code.toUpperCase(),
      nativeName: code.toUpperCase(),
      shortLabel: code.toUpperCase(),
      dir: "ltr",
      hreflang: code,
    }
  );
}

export function localizePath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}
