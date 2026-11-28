import type { Metadata } from "next";
import { COMPANY } from "@/data/company";
import { LOCALES, LOCALE_META, localizePath, type Locale } from "@/i18n/config";

export function absoluteUrl(path: string): string {
  const base = COMPANY.contact.siteUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? `${base}/` : `${base}${cleanPath}`;
}

/**
 * Generates self-canonical URL + reciprocal hreflang tags across all active locales
 * plus x-default pointing to English canonical.
 */
export function buildLocalizedAlternates(
  locale: Locale,
  routePath: string
): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[LOCALE_META[loc].hreflang] = absoluteUrl(localizePath(loc, routePath));
  }
  languages["x-default"] = absoluteUrl(localizePath("en", routePath));

  return {
    canonical: absoluteUrl(localizePath(locale, routePath)),
    languages,
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY.brandName,
    url: COMPANY.contact.siteUrl,
    logo: absoluteUrl("/brand/vaibhav-main-logo.svg"),
    foundingDate: String(COMPANY.establishedYear),
    email: COMPANY.contact.primaryEmail,
    telephone: COMPANY.contact.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.address.streetAddress,
      addressLocality: COMPANY.address.city,
      addressRegion: COMPANY.address.region,
      postalCode: COMPANY.address.postalCode,
      addressCountry: COMPANY.address.countryCode,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: COMPANY.contact.phoneDisplay,
        email: COMPANY.contact.primaryEmail,
        availableLanguage: ["English", "French", "Arabic", "Spanish"],
      },
    ],
  };
}

export function buildLocalBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: COMPANY.brandName,
    url: COMPANY.contact.siteUrl,
    image: absoluteUrl("/brand/vaibhav-main-logo.svg"),
    telephone: COMPANY.contact.phoneDisplay,
    email: COMPANY.contact.primaryEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.address.streetAddress,
      addressLocality: COMPANY.address.city,
      addressRegion: COMPANY.address.region,
      postalCode: COMPANY.address.postalCode,
      addressCountry: COMPANY.address.countryCode,
    },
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
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: params.name,
    description: params.description,
    url: absoluteUrl(params.url),
    category: params.category,
    ...(params.material ? { material: params.material } : {}),
    brand: {
      "@type": "Brand",
      name: COMPANY.brandName,
    },
    manufacturer: {
      "@type": "Organization",
      name: COMPANY.brandName,
    },
  };
}
