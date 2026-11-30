import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MessageCircle } from "lucide-react";
import { FABRIC_CATEGORIES } from "@/data/catalog";
import { LOCALES, isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import {
  buildLiveWhatsAppUrl,
  getLiveApplications,
  getLiveCategories,
  getLiveCategory,
  getLiveCompany,
  getLiveFinishedProducts,
  getLiveProducts,
} from "@/lib/catalog-data";
import { FabricVisual } from "@/components/FabricVisual";
import { PaginatedCategoryProductsGrid } from "@/components/StorefrontPaginatedLists";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export function generateStaticParams() {
  const params: { locale: string; category: string }[] = [];
  for (const locale of LOCALES) {
    for (const cat of FABRIC_CATEGORIES) {
      params.push({ locale, category: cat.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};

  const [cat, dict] = await Promise.all([
    getLiveCategory(category, locale),
    getLiveDictionary(locale),
  ]);
  if (!cat) return {};

  const title = cat.seoTitle ?? `${cat.name} ${dict.categoryPage.titleSuffix}`;
  const description = cat.seoDescription ?? cat.intro;

  return {
    title,
    description,
    alternates: buildLocalizedAlternates(locale, `/fabrics/${cat.slug}`, company.locales),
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
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [cat, dict, visibilityPayload, allCategories, products, applications, finishedProducts] =
    await Promise.all([
      getLiveCategory(category, locale),
      getLiveDictionary(locale),
      getSiteVisibility(),
      getLiveCategories(locale),
      getLiveProducts(locale, category),
      getLiveApplications(locale),
      getLiveFinishedProducts(locale),
    ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  if (!cat) notFound();

  const regionalHubs = applications.filter(
    (a) => a.isRegional && a.recommendedCategories.includes(cat.slug)
  );
  const relatedFinished = cat.relatedFinishedSlugs
    .map((slug) => finishedProducts.find((f) => f.slug === slug))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const categoryHeading = cat.seoH1 ?? cat.name;
  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.productPage.whatsappMessageTemplate.replace("{product}", cat.name),
    company.whatsappDigits
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
    { name: cat.name, url: localizePath(locale, `/fabrics/${cat.slug}`) },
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
            <span className="font-semibold text-[#0A2540]">{cat.name}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className={vis.mediaCategoryVisuals ? "lg:col-span-7" : "max-w-4xl lg:col-span-12"}>
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                  {dict.home.fabricsEyebrow} · DIV. {String(cat.sortOrder).padStart(2, "0")}
                </p>
              </div>
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
                {categoryHeading}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-700">{cat.intro}</p>

              {cat.verifiedNote ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-md border border-[#0071BC]/20 bg-[#0071BC]/5 p-4 text-xs leading-relaxed text-[#0A2540]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                  <span>{cat.verifiedNote}</span>
                </div>
              ) : null}

              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(cat.name)}`
                  )}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A2540] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0071BC]"
                >
                  <span>
                    {dict.categoryPage.enquireCategoryCta} {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ category: cat.slug }}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.common.enquireWhatsApp}</span>
                </AnalyticsActionLink>
              </div>
            </div>

            {vis.mediaCategoryVisuals ? (
              <div className="lg:col-span-5">
                <FabricVisual
                  imageUrl={cat.imageUrl}
                  pattern={cat.pattern}
                  label={`${cat.name} textile swatch`}
                  logoUrl={company.logoUrl}
                  brandName={company.brandName}
                  className="rounded-md border border-slate-200 shadow-sm"
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Regional SEO Category Paragraph */}
      {cat.regionalCopy ? (
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
              <h2 className="text-base font-bold text-[#0A2540]">
                {dict.categoryPage.regionalApplicationsHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {cat.regionalCopy}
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
                      <span>{hub.title}</span>
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Qualities & Product Cards */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#0A2540]">
                {dict.categoryPage.qualitiesHeading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{cat.shortTagline}</p>
            </div>
          </div>

          {cat.listedQualities.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {cat.listedQualities.map((qName) => (
                <span
                  key={qName}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0A2540]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0071BC]" aria-hidden="true" />
                  <span>{qName}</span>
                </span>
              ))}
            </div>
          ) : null}

          <PaginatedCategoryProductsGrid
            locale={locale}
            categorySlug={cat.slug}
            logoUrl={company.logoUrl}
            brandName={company.brandName}
            showVisuals={vis.mediaCategoryVisuals}
            products={products.map((prod) => ({
              slug: prod.slug,
              canonicalCategory: prod.canonicalCategory,
              tradeName: prod.tradeName,
              pattern: prod.pattern,
              shortSummary: prod.shortSummary,
              applications: prod.applications,
              imageUrl: prod.images.main,
            }))}
            labels={{
              crossCategoriesHeading: dict.productPage.crossCategoriesHeading,
              viewSpecifications: dict.common.viewSpecifications,
              requestQuote: dict.nav.requestQuote,
              emptyCatalog: dict.common.emptyCatalogLabel,
              pagination: dict.pagination,
            }}
          />

          {relatedFinished.length > 0 ? (
            <div className="mt-12 rounded-md border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#0A2540]">
                {dict.categoryPage.relatedFinishedHeading}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedFinished.map((fin) => (
                  <Link
                    key={fin.slug}
                    href={localizePath(locale, `/finished-textile-products/${fin.slug}`)}
                    className="group flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 transition-colors hover:border-[#0A2540]"
                  >
                    <div>
                      <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {fin.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{fin.shortDesc}</p>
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
            {allCategories.map((sibling) => (
              <Link
                key={sibling.slug}
                href={localizePath(locale, `/fabrics/${sibling.slug}`)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sibling.slug === cat.slug
                    ? "bg-[#0A2540] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0071BC] hover:text-[#0071BC]"
                }`}
              >
                {sibling.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
