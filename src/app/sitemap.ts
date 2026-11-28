import type { MetadataRoute } from "next";
import {
  APPLICATION_HUBS,
  FABRIC_CATEGORIES,
  FABRIC_PRODUCTS,
  FINISHED_PRODUCTS,
} from "@/data/catalog";
import { LOCALES, LOCALE_META, localizePath } from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/about-us",
    "/fabrics",
    "/finished-textile-products",
    "/applications",
    "/export",
    "/contact-us",
    "/privacy-policy",
  ];

  const dynamicPaths = [
    ...FABRIC_CATEGORIES.map((c) => `/fabrics/${c.slug}`),
    ...FABRIC_PRODUCTS.map((p) => `/fabrics/${p.canonicalCategory}/${p.slug}`),
    ...FINISHED_PRODUCTS.map((f) => `/finished-textile-products/${f.slug}`),
    ...APPLICATION_HUBS.map((a) => `/applications/${a.slug}`),
  ];

  const allPaths = [...staticPaths, ...dynamicPaths];
  const entries: MetadataRoute.Sitemap = [];

  for (const routePath of allPaths) {
    const alternatesLanguages: Record<string, string> = {};
    for (const loc of LOCALES) {
      alternatesLanguages[LOCALE_META[loc].hreflang] = absoluteUrl(localizePath(loc, routePath));
    }

    for (const loc of LOCALES) {
      entries.push({
        url: absoluteUrl(localizePath(loc, routePath)),
        lastModified: new Date("2026-11-28"),
        changeFrequency: routePath === "/" ? "weekly" : "monthly",
        priority: routePath === "/" ? 1.0 : routePath.startsWith("/fabrics/") ? 0.85 : 0.75,
        alternates: {
          languages: alternatesLanguages,
        },
      });
    }
  }

  return entries;
}
