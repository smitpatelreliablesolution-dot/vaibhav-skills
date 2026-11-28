import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MessageCircle } from "lucide-react";
import {
  APPLICATION_HUBS,
  FABRIC_CATEGORIES,
  FINISHED_PRODUCTS,
  getCategoryBySlug,
  getProductsForCategory,
} from "@/data/catalog";
import { buildWhatsAppUrl } from "@/data/company";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { TextileSwatchArt } from "@/components/TextileSwatchArt";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";
import { API_BASE_URL } from "@/lib/api-client";

// Helper to safely fetch JSON from backend
async function safeFetchJSON<T = unknown>(url: string): Promise<T | null> {
  if (!url || url.startsWith("/")) return null; // skip relative URLs (server can't resolve them)
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// Dynamic rendering — no static params, fetch from API at request time
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isValidLocale(locale)) return {};

  // Try API first, fallback to static
  const apiData = await safeFetchJSON<{ category: Record<string, unknown> }>(
    `${API_BASE_URL}/api/v1/categories/${category}`
  );
  const apiCat = apiData?.category as Record<string, unknown> | null;

  const staticCat = getCategoryBySlug(category);
  const dict = await getLiveDictionary(locale);

  if (!apiCat && !staticCat) return {};

  const name = apiCat
    ? ((apiCat.translations as Record<string, Record<string, string>> | undefined)?.[locale]?.name ??
      (apiCat.name as string) ??
      staticCat?.name[locale as Locale] ??
      "")
    : (staticCat?.name[locale as Locale] ?? "");

  const intro = apiCat
    ? ((apiCat.translations as Record<string, Record<string, string>> | undefined)?.[locale]?.intro ??
      (apiCat.intro as string) ??
      staticCat?.intro[locale as Locale] ??
      "")
    : (staticCat?.intro[locale as Locale] ?? "");

  const title = `${name} ${dict.categoryPage.titleSuffix}`;
  const description = intro;

  return {
    title,
    description,
    alternates: buildLocalizedAlternates(locale, `/fabrics/${category}`),
    openGraph: { title, description, type: "website" },
  };
}

export default function FabricCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FabricCategoryContent params={params} />
    </Suspense>
  );
}

async function FabricCategoryContent({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  if (!isValidLocale(locale)) notFound();

  // Fetch from API
  const apiCatData = await safeFetchJSON<{ category: Record<string, unknown> }>(
    `${API_BASE_URL}/api/v1/categories/${category}`
  );
  const apiCat = apiCatData?.category as Record<string, unknown> | null;

  // Fetch products from API for this category
  const apiProductsData = await safeFetchJSON<{ products: Record<string, unknown>[] }>(
    `${API_BASE_URL}/api/v1/products?category=${encodeURIComponent(category)}`
  );
  const apiProducts = apiProductsData?.products ?? [];

  // Fallback to static data if API unavailable
  const staticCat = getCategoryBySlug(category);
  if (!apiCat && !staticCat) notFound();

  const dict = await getLiveDictionary(locale as Locale);

  // Resolve localized values — API first, static fallback
  // apiField is shaped as { [locale]: { [fieldKey]: string } }
  // We want a specific field within the locale object, so callers pass the fieldKey
  function getLocalized(
    apiField: Record<string, Record<string, string>> | undefined,
    fieldKey: string,
    staticVal: string | undefined
  ): string {
    return (
      (apiField?.[locale]?.[fieldKey] as string | undefined) ??
      (apiField?.["en"]?.[fieldKey] as string | undefined) ??
      staticVal ??
      ""
    );
  }

  const apiTranslations =
    (apiCat?.translations as Record<string, Record<string, string>>) ?? undefined;

  const catName = apiCat
    ? (apiTranslations?.[locale]?.name ?? (apiCat.name as string) ?? staticCat?.name[locale as Locale] ?? "")
    : (staticCat?.name[locale as Locale] ?? "");

  const catIntro = apiCat
    ? (apiTranslations?.[locale]?.intro ?? (apiCat.intro as string) ?? staticCat?.intro[locale as Locale] ?? "")
    : (staticCat?.intro[locale as Locale] ?? "");

  const catTagline = apiCat
    ? (apiTranslations?.[locale]?.shortTagline ?? staticCat?.shortTagline[locale as Locale] ?? "")
    : (staticCat?.shortTagline[locale as Locale] ?? "");

  const catSlug = (apiCat?.slug as string) ?? staticCat?.slug ?? category;
  const catSortOrder = (apiCat?.sortOrder as number) ?? staticCat?.sortOrder ?? 1;
  const catPattern = (apiCat?.pattern as string) ?? staticCat?.pattern ?? "chiffon";
  const catVerifiedNote = apiCat
    ? (apiTranslations?.[locale]?.verifiedNote ?? null)
    : (staticCat?.verifiedNote?.[locale as Locale] ?? null);
  const catRegionalCopy = apiCat
    ? (apiTranslations?.[locale]?.regionalCopy ?? null)
    : (staticCat?.regionalCopy?.[locale as Locale] ?? null);
  const catListedQualities: string[] =
    (apiCat?.listedQualities as string[]) ?? staticCat?.listedQualities ?? [];
  const catRelatedFinishedSlugs: string[] =
    (apiCat?.relatedFinishedSlugs as string[]) ?? staticCat?.relatedFinishedSlugs ?? [];

  // Products — use API products if available, else static
  const staticProducts = getProductsForCategory(catSlug);
  const hasApiProducts = apiProducts.length > 0;

  // Related applications
  const regionalHubs = APPLICATION_HUBS.filter(
    (a) => a.isRegional && a.recommendedCategories.includes(catSlug)
  );

  // Related finished products
  const relatedFinished = catRelatedFinishedSlugs
    .map((slug) => FINISHED_PRODUCTS.find((f) => f.slug === slug))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const whatsappUrl = buildWhatsAppUrl(
    dict.productPage.whatsappMessageTemplate.replace("{product}", catName)
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
    { name: catName, url: localizePath(locale, `/fabrics/${catSlug}`) },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Category Header */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <Link href={localizePath(locale, "/fabrics")} className="hover:text-[#0071BC]">
              {dict.nav.fabrics}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{catName}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.fabricsEyebrow} • #{String(catSortOrder).padStart(2, "0")}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
                {catName}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-700">{catIntro}</p>

              {catVerifiedNote ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#0071BC]/20 bg-[#0071BC]/5 p-4 text-xs leading-relaxed text-[#0A2540]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                  <span>{catVerifiedNote}</span>
                </div>
              ) : null}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(catName)}`
                  )}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5821F] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C]"
                >
                  <span>
                    {dict.categoryPage.enquireCategoryCta} {catName}
                  </span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ category: catSlug }}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.common.enquireWhatsApp}</span>
                </AnalyticsActionLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <TextileSwatchArt
                pattern={catPattern as Parameters<typeof TextileSwatchArt>[0]["pattern"]}
                label={`${catName} textile swatch`}
                badgeText={dict.common.awaitingPhotoLabel}
                className="rounded-2xl shadow-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Regional SEO Category Paragraph */}
      {catRegionalCopy ? (
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
              <h2 className="text-base font-bold text-[#0A2540]">
                {dict.categoryPage.regionalApplicationsHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {catRegionalCopy}
              </p>
              <p className="mt-3 text-xs text-slate-500">{dict.categoryPage.regionalDisclaimer}</p>

              {regionalHubs.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {regionalHubs.map((hub) => (
                    <Link
                      key={hub.slug}
                      href={localizePath(locale, `/applications/${hub.slug}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0071BC] hover:border-[#0071BC]"
                    >
                      <span>{hub.title[locale as Locale]}</span>
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Product Cards */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#0A2540]">
                {dict.categoryPage.qualitiesHeading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{catTagline}</p>
            </div>
          </div>

          {/* Listed Quality Chips */}
          {catListedQualities.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {catListedQualities.map((qName) => (
                <span
                  key={qName}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#0A2540]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0071BC]" aria-hidden="true" />
                  <span>{qName}</span>
                </span>
              ))}
            </div>
          ) : null}

          {/* API-sourced Products */}
          {hasApiProducts ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {apiProducts.map((prod) => {
                const prodTranslations =
                  (prod.translations as Record<string, Record<string, string>>) ?? {};
                const prodName =
                  prodTranslations[locale]?.name ??
                  prodTranslations["en"]?.name ??
                  (prod.tradeName as string) ??
                  "";
                const prodSummary =
                  prodTranslations[locale]?.shortSummary ??
                  prodTranslations["en"]?.shortSummary ??
                  (prod.shortSummary as string) ??
                  "";
                const prodSlug = prod.slug as string;
                const prodCategory = (prod.canonicalCategory as string) ?? catSlug;
                const prodPattern =
                  (prod.pattern as string) ?? "chiffon";
                return (
                  <div
                    key={prodSlug}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow hover:shadow-md"
                  >
                    <Link href={localizePath(locale, `/fabrics/${prodCategory}/${prodSlug}`)}>
                      <TextileSwatchArt
                        pattern={prodPattern as Parameters<typeof TextileSwatchArt>[0]["pattern"]}
                        label={prodName}
                        badgeText={dict.common.awaitingPhotoLabel}
                        aspectClass="aspect-[16/10]"
                        className="border-x-0 border-t-0"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-lg font-bold text-[#0A2540]">
                        <Link
                          href={localizePath(locale, `/fabrics/${prodCategory}/${prodSlug}`)}
                          className="hover:text-[#0071BC]"
                        >
                          {prodName}
                        </Link>
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                        {prodSummary}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <Link
                          href={localizePath(locale, `/fabrics/${prodCategory}/${prodSlug}`)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-[#0071BC] hover:underline"
                        >
                          <span>{dict.common.viewSpecifications}</span>
                          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                        </Link>
                        <Link
                          href={localizePath(
                            locale,
                            `/contact-us?product=${encodeURIComponent(prodName)}`
                          )}
                          className="text-xs font-semibold text-[#F5821F] hover:underline"
                        >
                          {dict.nav.requestQuote}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : staticProducts.length > 0 ? (
            /* Static fallback products */
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {staticProducts.map((prod) => (
                <div
                  key={prod.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow hover:shadow-md"
                >
                  <Link
                    href={localizePath(
                      locale,
                      `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                    )}
                  >
                    <TextileSwatchArt
                      pattern={prod.pattern}
                      label={prod.tradeName}
                      badgeText={dict.common.awaitingPhotoLabel}
                      aspectClass="aspect-[16/10]"
                      className="border-x-0 border-t-0"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#0A2540]">
                        <Link
                          href={localizePath(
                            locale,
                            `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                          )}
                          className="hover:text-[#0071BC]"
                        >
                          {prod.tradeName}
                        </Link>
                      </h3>
                      {prod.canonicalCategory !== catSlug ? (
                        <span className="shrink-0 rounded bg-[#0071BC]/10 px-2 py-0.5 text-[10px] font-bold text-[#0071BC]">
                          Cross-linked
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {prod.shortSummary[locale as Locale]}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {prod.applications[locale as Locale].slice(0, 3).map((app) => (
                        <span
                          key={app}
                          className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <Link
                        href={localizePath(
                          locale,
                          `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                        )}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#0071BC] hover:underline"
                      >
                        <span>{dict.common.viewSpecifications}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      </Link>
                      <Link
                        href={localizePath(
                          locale,
                          `/contact-us?product=${encodeURIComponent(prod.tradeName)}`
                        )}
                        className="text-xs font-semibold text-[#F5821F] hover:underline"
                      >
                        {dict.nav.requestQuote}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* Related Finished Products */}
          {relatedFinished.length > 0 ? (
            <div className="mt-12 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#0A2540]">
                {dict.categoryPage.relatedFinishedHeading}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedFinished.map((fin) => (
                  <Link
                    key={fin.slug}
                    href={localizePath(locale, `/finished-textile-products/${fin.slug}`)}
                    className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#0071BC]"
                  >
                    <div>
                      <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {fin.name[locale as Locale]}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{fin.shortDesc[locale as Locale]}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#0071BC] rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Sibling Category Quick Navigator */}
      <section className="bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            {dict.common.backToFabrics}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {FABRIC_CATEGORIES.map((sibling) => (
              <Link
                key={sibling.slug}
                href={localizePath(locale, `/fabrics/${sibling.slug}`)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sibling.slug === catSlug
                    ? "bg-[#0A2540] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0071BC] hover:text-[#0071BC]"
                }`}
              >
                {sibling.name[locale as Locale]}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
