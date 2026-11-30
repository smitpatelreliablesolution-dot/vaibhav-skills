import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { formatDynamicCount } from "@/i18n/format";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import {
  getLiveCategories,
  getLiveCompany,
  getLiveProducts,
} from "@/lib/catalog-data";
import { PaginatedFabricsGrid } from "@/components/StorefrontPaginatedLists";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};
  const [dict, categories] = await Promise.all([
    getLiveDictionary(locale),
    getLiveCategories(locale),
  ]);

  return {
    title: `${formatDynamicCount(dict.home.fabricsHeading, categories.length, locale)} | ${company.brandName}`,
    description: dict.home.fabricsSubheading,
    alternates: buildLocalizedAlternates(locale, "/fabrics", company.locales),
  };
}

export default function FabricsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FabricsIndexContent params={params} />
    </Suspense>
  );
}

async function FabricsIndexContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [dict, visibilityPayload, categories, allProducts] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
    getLiveCategories(locale),
    getLiveProducts(locale),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Editorial Corporate Page Header */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{dict.nav.fabrics}</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                  {dict.home.fabricsEyebrow}
                </p>
              </div>
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
                {formatDynamicCount(dict.home.fabricsHeading, categories.length, locale)}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {dict.home.fabricsSubheading}
              </p>
            </div>

            {company.cataloguePdfUrl ? (
              <AnalyticsActionLink
                href={company.cataloguePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="catalogue_download"
                eventParams={{ location: "fabrics_index" }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white sm:w-auto"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>{dict.common.catalogueDownloadLabel}</span>
              </AnalyticsActionLink>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <PaginatedFabricsGrid
          locale={locale}
          logoUrl={company.logoUrl}
          brandName={company.brandName}
          showVisuals={vis.mediaCategoryVisuals}
          categories={categories.map((category) => ({
            slug: category.slug,
            sortOrder: category.sortOrder,
            name: category.name,
            intro: category.intro,
            pattern: category.pattern,
            imageUrl: category.imageUrl,
            products: allProducts
              .filter(
                (p) =>
                  p.canonicalCategory === category.slug ||
                  p.crossLinkedCategories.includes(category.slug)
              )
              .map((p) => ({
                slug: p.slug,
                canonicalCategory: p.canonicalCategory,
                tradeName: p.tradeName,
              })),
          }))}
          labels={{
            viewCategory: dict.common.viewCategory,
            requestQuote: dict.nav.requestQuote,
            emptyCatalog: dict.common.emptyCatalogLabel,
            pagination: dict.pagination,
          }}
        />
      </div>
    </div>
  );
}
