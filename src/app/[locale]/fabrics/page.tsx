import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FileDown, Package } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { formatDynamicCount } from "@/i18n/format";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import {
  getLiveCategories,
  getLiveCompany,
  getLiveProducts,
} from "@/lib/catalog-data";
import { FabricVisual } from "@/components/FabricVisual";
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

  const [dict, categories, allProducts] = await Promise.all([
    getLiveDictionary(locale),
    getLiveCategories(locale),
    getLiveProducts(locale),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
  ]);

  return (
    <div className="bg-white py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
            {dict.common.breadcrumbHome}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{dict.nav.fabrics}</span>
        </nav>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
              {dict.home.fabricsEyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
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
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#0071BC] bg-[#0071BC]/5 px-4 py-2.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white sm:w-auto"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{dict.common.catalogueDownloadLabel}</span>
            </AnalyticsActionLink>
          ) : null}
        </div>

        {categories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
            {dict.common.emptyCatalogLabel}
          </div>
        ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const products = allProducts.filter(
              (p) =>
                p.canonicalCategory === category.slug ||
                p.crossLinkedCategories.includes(category.slug)
            );
            return (
              <div
                key={category.slug}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow hover:shadow-md"
              >
                <Link href={localizePath(locale, `/fabrics/${category.slug}`)}>
                  <FabricVisual
                    imageUrl={category.imageUrl}
                    pattern={category.pattern}
                    label={category.name}
                    badgeText={dict.common.awaitingPhotoLabel}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[16/9]"
                    className="border-x-0 border-t-0"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between">
                    <Link
                      href={localizePath(locale, `/fabrics/${category.slug}`)}
                      className="text-lg font-bold text-[#0A2540] hover:text-[#0071BC]"
                    >
                      {category.name}
                    </Link>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        title="Products in category"
                        className="inline-flex items-center gap-1 rounded bg-[#0071BC]/10 px-2 py-0.5 text-xs font-bold text-[#0071BC]"
                      >
                        <Package className="h-3 w-3" aria-hidden="true" />
                        <span>{products.length}</span>
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                        #{category.sortOrder}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{category.intro}</p>

                  {products.length > 0 ? (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {products.map((prod) => (
                          <li key={prod.slug}>
                            <Link
                              href={localizePath(
                                locale,
                                `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                              )}
                              className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#0071BC] hover:text-[#0071BC]"
                            >
                              {prod.tradeName}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-5 flex items-center justify-between pt-2">
                    <Link
                      href={localizePath(locale, `/fabrics/${category.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071BC] hover:underline"
                    >
                      <span>{dict.common.viewCategory}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                    <Link
                      href={localizePath(
                        locale,
                        `/contact-us?product=${encodeURIComponent(category.name)}`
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
        )}
      </div>
    </div>
  );
}
