import {
  APPLICATION_HUBS,
  FABRIC_CATEGORIES,
  FABRIC_PRODUCTS,
  FINISHED_PRODUCTS,
  getApplicationBySlug,
  getCategoryBySlug,
  getFinishedProductBySlug,
  getProductBySlug,
  getProductsForCategory,
  type ApplicationHub,
  type FabricCategory,
  type FabricProduct,
  type FinishedProduct,
  type WeavePattern,
} from "@/data/catalog";
import { COMPANY, buildWhatsAppUrl } from "@/data/company";
import {
  resolveMediaUrl,
  type ApiCompanyProfile,
  type ApiLocale,
} from "@/lib/api-client";
import {
  fetchApplicationBySlug,
  fetchApplications,
  fetchCategories,
  fetchCategoryBySlug,
  fetchCompanyAndLocales,
  fetchFinishedProductBySlug,
  fetchFinishedProducts,
  fetchProductBySlug,
  fetchProducts,
} from "@/lib/server-api";
import type { StaticLocale } from "@/i18n/config";

export interface NormalizedCategory {
  slug: string;
  sortOrder: number;
  pattern: WeavePattern;
  name: string;
  shortTagline: string;
  intro: string;
  seoTitle?: string;
  seoH1?: string;
  seoDescription?: string;
  regionalCopy?: string;
  verifiedNote?: string;
  listedQualities: string[];
  relatedFinishedSlugs: string[];
  imageUrl: string | null;
}

export interface NormalizedProduct {
  slug: string;
  canonicalCategory: string;
  crossLinkedCategories: string[];
  tradeName: string;
  pattern: WeavePattern;
  isFeaturedDemo: boolean;
  shortSummary: string;
  description: string;
  seoDescription: string;
  specs: {
    composition: string;
    gsm: string;
    width: string;
    weave: string;
    finish: string;
    colours: string;
    packing: string;
    moq: string;
    delivery: string;
  };
  applications: string[];
  regionalMarkets: string[];
  images: {
    main: string | null;
    texture: string | null;
    drape: string | null;
  };
}

export interface NormalizedFinishedProduct {
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  dimensions: string;
  fabricChoices: string;
  finishing: string;
  linkFromUniformHub: boolean;
  englishName: string;
  imageUrl: string | null;
}

export interface NormalizedApplicationHub {
  slug: string;
  isRegional: boolean;
  title: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  countriesOrFocus?: string;
  summary: string;
  body: string;
  ctaNote?: string;
  subSections?: { heading: string; body: string }[];
  recommendedCategories: string[];
  englishTitle: string;
}

const VALID_PATTERNS = new Set<string>([
  "chiffon",
  "crepe",
  "satin",
  "georgette",
  "voile",
  "metallic-jacquard",
  "self-jacquard",
  "viscose",
  "nylon",
  "dobby",
  "slub",
  "specialty",
  "uniform",
]);

function toPattern(val: unknown): WeavePattern {
  return typeof val === "string" && VALID_PATTERNS.has(val)
    ? (val as WeavePattern)
    : "chiffon";
}

function pickLocaleStr(
  translations: Record<string, Record<string, unknown>> | undefined,
  locale: string,
  key: string,
  fallback?: string
): string {
  const v =
    (translations?.[locale]?.[key] as string | undefined) ??
    (translations?.["en"]?.[key] as string | undefined);
  return typeof v === "string" && v.trim() ? v : (fallback ?? "");
}

function normalizeCategory(
  apiCat: Record<string, unknown> | null,
  staticCat: FabricCategory | undefined,
  locale: string
): NormalizedCategory | null {
  if (!apiCat && !staticCat) return null;
  if (apiCat?.isActive === false) return null;
  const loc = (locale in (staticCat?.name ?? {}) ? locale : "en") as StaticLocale;
  const t = (apiCat?.translations as Record<string, Record<string, unknown>>) ?? undefined;
  const verifiedObj = (apiCat?.verifiedNote as Record<string, string> | undefined) ?? undefined;
  const imgs = (apiCat?.images as Record<string, string> | undefined) ?? undefined;

  return {
    slug: (apiCat?.slug as string) ?? staticCat!.slug,
    sortOrder: (apiCat?.sortOrder as number) ?? staticCat?.sortOrder ?? 1,
    pattern: toPattern(apiCat?.pattern ?? staticCat?.pattern),
    name: pickLocaleStr(t, locale, "name", staticCat?.name[loc]),
    shortTagline: pickLocaleStr(t, locale, "shortTagline", staticCat?.shortTagline[loc]),
    intro: pickLocaleStr(t, locale, "intro", staticCat?.intro[loc]),
    seoTitle: pickLocaleStr(t, locale, "seoTitle", staticCat?.seoTitle?.[loc]) || undefined,
    seoH1: pickLocaleStr(t, locale, "seoH1", staticCat?.seoH1?.[loc]) || undefined,
    seoDescription:
      pickLocaleStr(t, locale, "seoDescription", staticCat?.seoDescription?.[loc]) || undefined,
    regionalCopy:
      pickLocaleStr(t, locale, "regionalCopy", staticCat?.regionalCopy?.[loc]) || undefined,
    verifiedNote:
      (verifiedObj?.[locale] ??
        verifiedObj?.["en"] ??
        pickLocaleStr(t, locale, "verifiedNote", staticCat?.verifiedNote?.[loc])) ||
      undefined,
    listedQualities:
      (apiCat?.listedQualities as string[] | undefined) ?? staticCat?.listedQualities ?? [],
    relatedFinishedSlugs:
      (apiCat?.relatedFinishedSlugs as string[] | undefined) ??
      staticCat?.relatedFinishedSlugs ??
      [],
    imageUrl: resolveMediaUrl(imgs?.main ?? imgs?.category ?? null),
  };
}

function normalizeProduct(
  apiProd: Record<string, unknown> | null,
  staticProd: FabricProduct | undefined,
  locale: string
): NormalizedProduct | null {
  if (!apiProd && !staticProd) return null;
  if (apiProd?.isActive === false) return null;
  const loc = (locale in (staticProd?.shortSummary ?? {}) ? locale : "en") as StaticLocale;
  const t = (apiProd?.translations as Record<string, Record<string, unknown>>) ?? undefined;

  const tSpecsLocale = t?.[locale]?.specs as Record<string, string> | undefined;
  const tSpecsEn = t?.["en"]?.specs as Record<string, string> | undefined;
  const legacySpecs = apiProd?.specs as Record<string, Record<string, string>> | undefined;

  const getSpec = (key: keyof FabricProduct["specs"]) =>
    tSpecsLocale?.[key] ??
    tSpecsEn?.[key] ??
    legacySpecs?.[locale]?.[key] ??
    legacySpecs?.["en"]?.[key] ??
    staticProd?.specs[key]?.[loc] ??
    staticProd?.specs[key]?.en ??
    "—";

  const appsRaw =
    (t?.[locale]?.applications as string[] | undefined) ??
    (t?.["en"]?.applications as string[] | undefined) ??
    staticProd?.applications[loc] ??
    [];

  const imgs = (apiProd?.images as Record<string, string> | undefined) ?? undefined;

  return {
    slug: (apiProd?.slug as string) ?? staticProd!.slug,
    canonicalCategory:
      (apiProd?.canonicalCategory as string) ??
      (apiProd?.canonicalCategorySlug as string) ??
      staticProd!.canonicalCategory,
    crossLinkedCategories:
      (apiProd?.crossLinkedCategories as string[] | undefined) ??
      staticProd?.crossLinkedCategories ??
      [],
    tradeName: (apiProd?.tradeName as string) ?? staticProd!.tradeName,
    pattern: toPattern(apiProd?.pattern ?? staticProd?.pattern),
    isFeaturedDemo: Boolean(apiProd?.isFeaturedDemo ?? staticProd?.isFeaturedDemo),
    shortSummary: pickLocaleStr(t, locale, "shortSummary", staticProd?.shortSummary[loc]),
    description: pickLocaleStr(t, locale, "description", staticProd?.description[loc]),
    seoDescription: pickLocaleStr(
      t,
      locale,
      "seoDescription",
      staticProd?.seoDescription[loc] ?? staticProd?.shortSummary[loc]
    ),
    specs: {
      composition: getSpec("composition"),
      gsm: getSpec("gsm"),
      width: getSpec("width"),
      weave: getSpec("weave"),
      finish: getSpec("finish"),
      colours: getSpec("colours"),
      packing: getSpec("packing"),
      moq: getSpec("moq"),
      delivery: getSpec("delivery"),
    },
    applications: Array.isArray(appsRaw) ? appsRaw : [],
    regionalMarkets:
      (apiProd?.regionalMarkets as string[] | undefined) ?? staticProd?.regionalMarkets ?? [],
    images: {
      main: resolveMediaUrl(imgs?.main ?? null),
      texture: resolveMediaUrl(imgs?.texture ?? null),
      drape: resolveMediaUrl(imgs?.drape ?? null),
    },
  };
}

function normalizeFinished(
  apiFin: Record<string, unknown> | null,
  staticFin: FinishedProduct | undefined,
  locale: string
): NormalizedFinishedProduct | null {
  if (!apiFin && !staticFin) return null;
  if (apiFin?.isActive === false) return null;
  const loc = (locale in (staticFin?.name ?? {}) ? locale : "en") as StaticLocale;
  const t = (apiFin?.translations as Record<string, Record<string, unknown>>) ?? undefined;
  const imgs = (apiFin?.images as Record<string, string> | undefined) ?? undefined;

  return {
    slug: (apiFin?.slug as string) ?? staticFin!.slug,
    name: pickLocaleStr(t, locale, "name", staticFin?.name[loc]),
    englishName: pickLocaleStr(t, "en", "name", staticFin?.name.en),
    shortDesc: pickLocaleStr(t, locale, "shortDesc", staticFin?.shortDesc[loc]),
    description: pickLocaleStr(t, locale, "description", staticFin?.description[loc]),
    dimensions: pickLocaleStr(t, locale, "dimensions", staticFin?.dimensions[loc]),
    fabricChoices: pickLocaleStr(t, locale, "fabricChoices", staticFin?.fabricChoices[loc]),
    finishing: pickLocaleStr(t, locale, "finishing", staticFin?.finishing[loc]),
    linkFromUniformHub: Boolean(apiFin?.linkFromUniformHub ?? staticFin?.linkFromUniformHub),
    imageUrl: resolveMediaUrl(imgs?.main ?? null),
  };
}

function normalizeApplication(
  apiApp: Record<string, unknown> | null,
  staticApp: ApplicationHub | undefined,
  locale: string
): NormalizedApplicationHub | null {
  if (!apiApp && !staticApp) return null;
  if (apiApp?.isActive === false) return null;
  const loc = (locale in (staticApp?.title ?? {}) ? locale : "en") as StaticLocale;
  const t = (apiApp?.translations as Record<string, Record<string, unknown>>) ?? undefined;

  const rawSubs = apiApp?.subSections as
    | { heading?: Record<string, string>; body?: Record<string, string> }[]
    | undefined;
  const subSections =
    rawSubs && rawSubs.length > 0
      ? rawSubs.map((s) => ({
          heading: s.heading?.[locale] ?? s.heading?.en ?? "",
          body: s.body?.[locale] ?? s.body?.en ?? "",
        }))
      : staticApp?.subSections?.map((s) => ({
          heading: s.heading[loc],
          body: s.body[loc],
        }));

  return {
    slug: (apiApp?.slug as string) ?? staticApp!.slug,
    isRegional: Boolean(apiApp?.isRegional ?? staticApp?.isRegional),
    title: pickLocaleStr(t, locale, "title", staticApp?.title[loc]),
    englishTitle: pickLocaleStr(t, "en", "title", staticApp?.title.en),
    h1: pickLocaleStr(t, locale, "h1", staticApp?.h1[loc]),
    seoTitle: pickLocaleStr(t, locale, "seoTitle", staticApp?.seoTitle[loc]),
    seoDescription: pickLocaleStr(t, locale, "seoDescription", staticApp?.seoDescription[loc]),
    countriesOrFocus:
      pickLocaleStr(t, locale, "countriesOrFocus", staticApp?.countriesOrFocus?.[loc]) || undefined,
    summary: pickLocaleStr(t, locale, "summary", staticApp?.summary[loc]),
    body: pickLocaleStr(t, locale, "body", staticApp?.body[loc]),
    ctaNote: pickLocaleStr(t, locale, "ctaNote", staticApp?.ctaNote?.[loc]) || undefined,
    subSections,
    recommendedCategories:
      (apiApp?.recommendedCategories as string[] | undefined) ??
      staticApp?.recommendedCategories ??
      [],
  };
}

function sortRawCatalogItems(
  items: Record<string, unknown>[],
  field: "sortOrder" | "sortNumber"
): Record<string, unknown>[] {
  return [...items].sort((a, b) => {
    const av = typeof a[field] === "number" ? (a[field] as number) : Number(a[field] ?? 0);
    const bv = typeof b[field] === "number" ? (b[field] as number) : Number(b[field] ?? 0);
    return av - bv;
  });
}

export async function getLiveCategories(locale: string): Promise<NormalizedCategory[]> {
  const apiList = await fetchCategories();
  if (apiList !== null) {
    return sortRawCatalogItems(apiList, "sortOrder")
      .map((c) => normalizeCategory(c, undefined, locale))
      .filter((c): c is NormalizedCategory => Boolean(c));
  }
  return [...FABRIC_CATEGORIES]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => normalizeCategory(null, c, locale))
    .filter((c): c is NormalizedCategory => Boolean(c));
}

export async function getLiveCategory(
  slug: string,
  locale: string
): Promise<NormalizedCategory | null> {
  const { item, live } = await fetchCategoryBySlug(slug);
  if (live) {
    return item ? normalizeCategory(item, undefined, locale) : null;
  }
  return normalizeCategory(null, getCategoryBySlug(slug), locale);
}

export async function getLiveProducts(
  locale: string,
  categorySlug?: string
): Promise<NormalizedProduct[]> {
  const apiList = await fetchProducts(categorySlug);
  if (apiList !== null) {
    return sortRawCatalogItems(apiList, "sortNumber")
      .map((p) => normalizeProduct(p, undefined, locale))
      .filter((p): p is NormalizedProduct => Boolean(p));
  }
  const staticList = categorySlug ? getProductsForCategory(categorySlug) : FABRIC_PRODUCTS;
  return staticList
    .map((p) => normalizeProduct(null, p, locale))
    .filter((p): p is NormalizedProduct => Boolean(p));
}

export async function getLiveProduct(
  slug: string,
  locale: string
): Promise<NormalizedProduct | null> {
  const { item, live } = await fetchProductBySlug(slug);
  if (live) {
    return item ? normalizeProduct(item, undefined, locale) : null;
  }
  return normalizeProduct(null, getProductBySlug(slug), locale);
}

export async function getLiveFinishedProducts(
  locale: string
): Promise<NormalizedFinishedProduct[]> {
  const apiList = await fetchFinishedProducts();
  if (apiList !== null) {
    return sortRawCatalogItems(apiList, "sortOrder")
      .map((f) => normalizeFinished(f, undefined, locale))
      .filter((f): f is NormalizedFinishedProduct => Boolean(f));
  }
  return FINISHED_PRODUCTS.map((f) => normalizeFinished(null, f, locale)).filter(
    (f): f is NormalizedFinishedProduct => Boolean(f)
  );
}

export async function getLiveFinishedProduct(
  slug: string,
  locale: string
): Promise<NormalizedFinishedProduct | null> {
  const { item, live } = await fetchFinishedProductBySlug(slug);
  if (live) {
    return item ? normalizeFinished(item, undefined, locale) : null;
  }
  return normalizeFinished(null, getFinishedProductBySlug(slug), locale);
}

export async function getLiveApplications(
  locale: string
): Promise<NormalizedApplicationHub[]> {
  const apiList = await fetchApplications();
  if (apiList !== null) {
    return sortRawCatalogItems(apiList, "sortOrder")
      .map((a) => normalizeApplication(a, undefined, locale))
      .filter((a): a is NormalizedApplicationHub => Boolean(a));
  }
  return APPLICATION_HUBS.map((a) => normalizeApplication(null, a, locale)).filter(
    (a): a is NormalizedApplicationHub => Boolean(a)
  );
}

export async function getLiveApplication(
  slug: string,
  locale: string
): Promise<NormalizedApplicationHub | null> {
  const { item, live } = await fetchApplicationBySlug(slug);
  if (live) {
    return item ? normalizeApplication(item, undefined, locale) : null;
  }
  return normalizeApplication(null, getApplicationBySlug(slug), locale);
}

export interface LiveCompanyResolved {
  brandName: string;
  establishedYear: number;
  address: string;
  mobile: string;
  phoneHref: string;
  whatsappDigits: string;
  whatsappDisplay: string;
  primaryEmail: string;
  additionalEmail: string;
  websiteDisplay: string;
  siteUrl: string;
  logoUrl: string | null;
  heroBannerUrl: string | null;
  cataloguePdfUrl: string | null;
  gaMeasurementId: string | null;
  gscVerificationToken: string | null;
  raw: ApiCompanyProfile | null;
  locales: ApiLocale[];
}

function normalizeSiteUrl(raw?: string): string {
  if (!raw || !raw.trim()) return COMPANY.contact.siteUrl;
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
}

export async function getLiveCompany(): Promise<LiveCompanyResolved> {
  const { company, locales } = await fetchCompanyAndLocales();
  const mobile = company?.mobile || COMPANY.contact.phoneDisplay;
  const whatsappRaw = company?.whatsapp || COMPANY.contact.whatsappDisplay;
  const digits = whatsappRaw.replace(/\D/g, "") || COMPANY.contact.whatsappNumber;
  const envGa = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const dbGa = company?.gaMeasurementId || "";
  const candidateGa = dbGa || envGa;
  const gaMeasurementId =
    candidateGa && candidateGa !== "G-XXXXXXXXXX" ? candidateGa : null;

  const gscVerificationToken =
    company?.gscVerificationToken || process.env.NEXT_PUBLIC_GSC_VERIFICATION || null;

  return {
    brandName: company?.brandName || COMPANY.brandName,
    establishedYear: company?.establishedYear || COMPANY.establishedYear,
    address: company?.address || COMPANY.address.full,
    mobile,
    phoneHref: `tel:+${mobile.replace(/\D/g, "")}`,
    whatsappDigits: digits,
    whatsappDisplay: whatsappRaw,
    primaryEmail: company?.primaryEmail || COMPANY.contact.primaryEmail,
    additionalEmail: company?.additionalEnquiryEmail || COMPANY.contact.additionalEmail,
    websiteDisplay: company?.website || COMPANY.contact.websiteDisplay,
    siteUrl: normalizeSiteUrl(company?.website),
    logoUrl: resolveMediaUrl(company?.logoUrl ?? null),
    heroBannerUrl: resolveMediaUrl(company?.heroBannerUrl ?? null),
    cataloguePdfUrl: resolveMediaUrl(company?.approvedCataloguePdfUrl ?? null),
    gaMeasurementId,
    gscVerificationToken,
    raw: company,
    locales,
  };
}

export function buildLiveWhatsAppUrl(message: string, digits?: string): string {
  if (digits) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }
  return buildWhatsAppUrl(message);
}
