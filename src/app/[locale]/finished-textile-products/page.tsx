import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { getLiveCompany, getLiveFinishedProducts } from "@/lib/catalog-data";
import { PaginatedFinishedProductsGrid } from "@/components/StorefrontPaginatedLists";
import { PageSkeleton } from "@/components/PageSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};
  const dict = await getLiveDictionary(locale);

  return {
    title: dict.finishedPage.seoTitle,
    description: dict.finishedPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/finished-textile-products", company.locales),
  };
}

export default function FinishedProductsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FinishedProductsIndexContent params={params} />
    </Suspense>
  );
}

async function FinishedProductsIndexContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [dict, visibilityPayload, finishedProducts] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
    getLiveFinishedProducts(locale),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.finishedProducts, url: localizePath(locale, "/finished-textile-products") },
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
            <span className="font-semibold text-[#0A2540]">{dict.nav.finishedProducts}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                {dict.home.finishedEyebrow}
              </p>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
              {dict.finishedPage.h1}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {dict.finishedPage.introBody}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700">
              <Info className="h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
              <span>{dict.finishedPage.bulkOnlyNote}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <PaginatedFinishedProductsGrid
          locale={locale}
          logoUrl={company.logoUrl}
          brandName={company.brandName}
          showVisuals={vis.mediaFinishedVisuals}
          finishedProducts={finishedProducts.map((item) => ({
            slug: item.slug,
            name: item.name,
            englishName: item.englishName,
            description: item.description,
            fabricChoices: item.fabricChoices,
            dimensions: item.dimensions,
            linkFromUniformHub: item.linkFromUniformHub,
            imageUrl: item.imageUrl,
          }))}
          labels={{
            navFabrics: dict.nav.fabrics,
            fabricChoicesLabel: dict.finishedPage.fabricChoicesLabel,
            dimensionsLabel: dict.finishedPage.dimensionsLabel,
            viewSpecifications: dict.common.viewSpecifications,
            requestQuote: dict.nav.requestQuote,
            emptyCatalog: dict.common.emptyCatalogLabel,
            pagination: dict.pagination,
          }}
        />
      </div>
    </div>
  );
}
