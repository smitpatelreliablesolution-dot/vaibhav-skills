import type { MetadataRoute } from "next";
import { getActiveLocaleCodes, getLocaleMeta, localizePath } from "@/i18n/config";
import {
  getLiveApplications,
  getLiveCategories,
  getLiveCompany,
  getLiveFinishedProducts,
  getLiveProducts,
} from "@/lib/catalog-data";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const [company, categories, products, finishedProducts, applications] =
    await Promise.all([
      getLiveCompany(),
      getLiveCategories("en"),
      getLiveProducts("en"),
      getLiveFinishedProducts("en"),
      getLiveApplications("en"),
    ]);

  const activeLocales = getActiveLocaleCodes(company.locales);

  const dynamicPaths = [
    ...categories.map((c) => `/fabrics/${c.slug}`),
    ...products.map((p) => `/fabrics/${p.canonicalCategory}/${p.slug}`),
    ...finishedProducts.map((f) => `/finished-textile-products/${f.slug}`),
    ...applications.map((a) => `/applications/${a.slug}`),
  ];

  const allPaths = [...staticPaths, ...dynamicPaths];
  const entries: MetadataRoute.Sitemap = [];
  const generatedAt = new Date();

  for (const routePath of allPaths) {
    const alternatesLanguages: Record<string, string> = {};
    for (const loc of activeLocales) {
      const meta = getLocaleMeta(loc, company.locales);
      alternatesLanguages[meta.hreflang] = absoluteUrl(localizePath(loc, routePath), company.siteUrl);
    }

    for (const loc of activeLocales) {
      entries.push({
        url: absoluteUrl(localizePath(loc, routePath), company.siteUrl),
        lastModified: generatedAt,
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
