import type { Metadata } from "next";
import { COMPANY } from "@/data/company";
import { getActiveLocaleCodes, getLocaleMeta, localizePath, type Locale } from "@/i18n/config";
import { resolveMediaUrl, type ApiCompanyProfile, type ApiLocale } from "@/lib/api-client";

export function absoluteUrl(path: string, customBase?: string): string {
  const rawBase = (customBase || COMPANY.contact.siteUrl).trim().replace(/\/+$/, "");
  const base =
    rawBase.startsWith("http://") || rawBase.startsWith("https://")
      ? rawBase
      : `https://${rawBase}`;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? `${base}/` : `${base}${cleanPath}`;
}

/**
 * Generates self-canonical URL + reciprocal hreflang tags across all active locales
 * plus x-default pointing to English canonical.
 */
export function buildLocalizedAlternates(
  locale: Locale,
  routePath: string,
  dynamicLocales: ApiLocale[] = []
): NonNullable<Metadata["alternates"]> {
  const codes = getActiveLocaleCodes(dynamicLocales);
  const languages: Record<string, string> = {};
  for (const loc of codes) {
    const meta = getLocaleMeta(loc, dynamicLocales);
    languages[meta.hreflang] = absoluteUrl(localizePath(loc, routePath));
  }
  languages["x-default"] = absoluteUrl(localizePath("en", routePath));

  return {
    canonical: absoluteUrl(localizePath(locale, routePath)),
    languages,
  };
}

function buildPostalAddress(customAddress?: string | null) {
  const trimmed = customAddress?.trim();
  const useDefaultRegional = !trimmed || /surat|395002/i.test(trimmed);
  return {
    "@type": "PostalAddress",
    streetAddress: trimmed || COMPANY.address.full,
    ...(useDefaultRegional
      ? {
          addressLocality: COMPANY.address.city,
          addressRegion: COMPANY.address.region,
          postalCode: COMPANY.address.postalCode,
          addressCountry: COMPANY.address.countryCode,
        }
      : {}),
  };
}

export function buildOrganizationJsonLd(
  company?: ApiCompanyProfile | null,
  dynamicLocales: ApiLocale[] = []
) {
  const brandName = company?.brandName || COMPANY.brandName;
  const email = company?.primaryEmail || COMPANY.contact.primaryEmail;
  const phone = company?.mobile || COMPANY.contact.phoneDisplay;
  const founded = company?.establishedYear
    ? String(company.establishedYear)
    : String(COMPANY.establishedYear);
  const siteBase = company?.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : COMPANY.contact.siteUrl;
  const rawLogo = resolveMediaUrl(company?.logoUrl ?? null);
  const logoSrc = rawLogo
    ? rawLogo.startsWith("http")
      ? rawLogo
      : absoluteUrl(rawLogo, siteBase)
    : absoluteUrl("/brand/vaibhav-main-logo.svg", siteBase);
  const languages =
    dynamicLocales.length > 0
      ? dynamicLocales.map((l) => l.name)
      : ["English", "French", "Arabic", "Spanish"];

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brandName,
    url: siteBase,
    logo: logoSrc,
    foundingDate: founded,
    email,
    telephone: phone,
    address: buildPostalAddress(company?.address),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: phone,
        email,
        availableLanguage: languages,
      },
    ],
  };
}

export function buildLocalBusinessJsonLd(company?: ApiCompanyProfile | null) {
  const brandName = company?.brandName || COMPANY.brandName;
  const email = company?.primaryEmail || COMPANY.contact.primaryEmail;
  const phone = company?.mobile || COMPANY.contact.phoneDisplay;
  const siteBase = company?.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : COMPANY.contact.siteUrl;
  const rawLogo = resolveMediaUrl(company?.logoUrl ?? null);
  const logoSrc = rawLogo
    ? rawLogo.startsWith("http")
      ? rawLogo
      : absoluteUrl(rawLogo, siteBase)
    : absoluteUrl("/brand/vaibhav-main-logo.svg", siteBase);

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: brandName,
    url: siteBase,
    image: logoSrc,
    telephone: phone,
    email,
    address: buildPostalAddress(company?.address),
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

/**
 * Truthful Product schema (no invented price, ratings or stock availability per PDF A8).
 */
export function buildProductJsonLd(params: {
  name: string;
  description: string;
  url: string;
  category: string;
  material?: string;
  image?: string | null;
  brandName?: string;
  siteUrl?: string;
}) {
  const siteBase = params.siteUrl || COMPANY.contact.siteUrl;
  const brandName = params.brandName || COMPANY.brandName;
  const imgUrl = params.image
    ? params.image.startsWith("http")
      ? params.image
      : absoluteUrl(params.image, siteBase)
    : null;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: params.name,
    description: params.description,
    url: absoluteUrl(params.url, siteBase),
    category: params.category,
    ...(imgUrl ? { image: imgUrl } : {}),
    ...(params.material ? { material: params.material } : {}),
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    manufacturer: {
      "@type": "Organization",
      name: brandName,
    },
  };
}
