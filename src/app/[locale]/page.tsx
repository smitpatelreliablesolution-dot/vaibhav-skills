import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Container,
  FileDown,
  Globe2,
  Layers,
  MessageCircle,
  Package,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { formatDynamicCount, formatEstablishedYear } from "@/i18n/format";
import { buildLocalizedAlternates } from "@/lib/seo";
import {
  buildLiveWhatsAppUrl,
  getLiveApplications,
  getLiveCategories,
  getLiveCompany,
  getLiveFinishedProducts,
  getLiveProducts,
} from "@/lib/catalog-data";
import { FabricVisual } from "@/components/FabricVisual";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { EmailLink } from "@/components/EmailLink";
import { PageSkeleton } from "@/components/PageSkeleton";
import { isSvgUrl } from "@/lib/api-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const company = await getLiveCompany();
  const extraCodes = company.locales.map((l) => l.code);
  if (!isValidLocale(locale, extraCodes)) return {};

  const dict = await getLiveDictionary(locale);

  return {
    title: dict.home.seoTitle,
    description: dict.home.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/", company.locales),
    openGraph: {
      title: dict.home.seoTitle,
      description: dict.home.seoDescription,
      type: "website",
    },
  };
}

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeContent params={params} />
    </Suspense>
  );
}

async function HomeContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getLiveCompany();
  const extraCodes = company.locales.map((l) => l.code);
  if (!isValidLocale(locale, extraCodes)) notFound();

  const [dict, categories, products, finishedProducts, applications] = await Promise.all([
    getLiveDictionary(locale),
    getLiveCategories(locale),
    getLiveProducts(locale),
    getLiveFinishedProducts(locale),
    getLiveApplications(locale),
  ]);

  const regionalHubs = applications.filter((a) => a.isRegional);
  const industryHubs = applications.filter((a) => !a.isRegional);
  const featuredProduct = products.find((p) => p.isFeaturedDemo) ?? products[0];
  const spotlightProducts = products.slice(0, 4);
  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.contactDetails.whatsappDefaultMessage,
    company.whatsappDigits
  );

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-weave-grid">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0071BC]/20 bg-[#0071BC]/5 px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#0071BC] uppercase sm:px-3.5 sm:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#F5821F]" aria-hidden="true" />
                <span>{dict.home.heroEyebrow}</span>
              </div>

              <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-[#0A2540] sm:mt-5 sm:text-5xl lg:leading-[1.12]">
                {dict.home.heroH1}
              </h1>

              <p className="mt-3.5 max-w-2xl text-base leading-relaxed font-medium text-slate-600 sm:mt-4 sm:text-xl">
                {dict.home.heroSubtitle}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link
                  href={localizePath(locale, "/fabrics")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0071BC] sm:px-6 sm:py-3.5"
                >
                  <span>{dict.common.exploreFabrics}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <Link
                  href={localizePath(locale, "/contact-us")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F5821F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D96B0C] sm:px-6 sm:py-3.5"
                >
                  <span>{dict.common.sendBulkEnquiry}</span>
                </Link>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ location: "hero" }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 sm:py-3.5"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.common.enquireWhatsApp}</span>
                </AnalyticsActionLink>

                {company.cataloguePdfUrl ? (
                  <AnalyticsActionLink
                    href={company.cataloguePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="catalogue_download"
                    eventParams={{ location: "hero" }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC] sm:py-3.5"
                  >
                    <FileDown className="h-4 w-4 text-[#0071BC]" aria-hidden="true" />
                    <span>{dict.common.catalogueDownloadLabel}</span>
                  </AnalyticsActionLink>
                ) : null}
              </div>

              {/* 4 Trust Metrics Strip */}
              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:mt-10 sm:grid-cols-4 sm:pt-8">
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.estLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {formatEstablishedYear(
                      dict.home.heroMetrics.estValue,
                      company.establishedYear,
                      locale
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.categoriesLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {formatDynamicCount(
                      dict.home.heroMetrics.categoriesValue,
                      categories.length,
                      locale
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.exportLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {dict.home.heroMetrics.exportValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.facilityLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {dict.home.heroMetrics.facilityValue}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Architectural Swatch Preview */}
            {featuredProduct || company.heroBannerUrl ? (
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-lg sm:p-4">
                  {company.heroBannerUrl ? (
                    <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                      <Image
                        src={company.heroBannerUrl}
                        alt={company.brandName}
                        width={640}
                        height={360}
                        unoptimized={isSvgUrl(company.heroBannerUrl)}
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  ) : null}
                  {featuredProduct ? (
                    <>
                      <div className="mb-3.5 flex flex-col gap-2.5 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold tracking-wider text-[#0071BC] uppercase sm:text-[11px]">
                            {dict.productPage.canonicalBadge}
                          </p>
                          <p className="mt-0.5 text-base font-bold text-[#0A2540] sm:text-sm">
                            {featuredProduct.tradeName}
                          </p>
                        </div>
                        <Link
                          href={localizePath(
                            locale,
                            `/fabrics/${featuredProduct.canonicalCategory}/${featuredProduct.slug}`
                          )}
                          className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#0A2540] transition-colors hover:bg-[#0071BC] hover:text-white sm:w-auto sm:py-1.5"
                        >
                          <span>{dict.common.viewSpecifications}</span>
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        {spotlightProducts.map((prod) => (
                          <Link
                            key={prod.slug}
                            href={localizePath(
                              locale,
                              `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                            )}
                            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/50 p-1.5 transition-all hover:border-[#0071BC]/40 hover:bg-white hover:shadow-xs sm:p-2"
                          >
                            <FabricVisual
                              imageUrl={prod.images.main}
                              pattern={prod.pattern}
                              label={`${prod.tradeName} swatch`}
                              logoUrl={company.logoUrl}
                              brandName={company.brandName}
                              className="rounded-lg border-slate-200/70 transition-transform group-hover:scale-[1.01]"
                            />
                            <span className="mt-2 line-clamp-2 px-1 pb-0.5 text-center text-[11px] leading-snug font-semibold text-[#0A2540] group-hover:text-[#0071BC] sm:text-start sm:text-xs">
                              {prod.tradeName}
                            </span>
                          </Link>
                        ))}
                      </div>

                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500 sm:text-start">
                        {dict.common.awaitingPhotoLabel}
                      </p>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.aboutEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {dict.home.aboutHeading}
              </h2>
              <Link
                href={localizePath(locale, "/about-us")}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071BC] hover:underline"
              >
                <span>{dict.nav.about}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-8">
              <p className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 text-base leading-relaxed text-slate-700 sm:p-8">
                {dict.home.aboutBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR FABRIC RANGE — CLICKABLE TILES (MongoDB + Static Fallback) */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.fabricsEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {formatDynamicCount(dict.home.fabricsHeading, categories.length, locale)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.fabricsSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/fabrics")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC] sm:w-auto"
            >
              <span>{formatDynamicCount(dict.common.allCategories, categories.length, locale)}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {categories.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category) => {
                const catProductCount = products.filter(
                  (p) =>
                    p.canonicalCategory === category.slug ||
                    p.crossLinkedCategories.includes(category.slug)
                ).length;
                return (
                <Link
                  key={category.slug}
                  href={localizePath(locale, `/fabrics/${category.slug}`)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-[#0071BC]/50 hover:shadow-md"
                >
                  <FabricVisual
                    imageUrl={category.imageUrl}
                    pattern={category.pattern}
                    label={category.name}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[16/10]"
                    className="border-x-0 border-t-0"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {category.name}
                      </h3>
                      <div className="flex shrink-0 items-center gap-1">
                        <span
                          title="Products in category"
                          className="inline-flex items-center gap-0.5 rounded bg-[#0071BC]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0071BC]"
                        >
                          <Package className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>{catProductCount}</span>
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                          {String(category.sortOrder).padStart(2, "0")}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                      {category.shortTagline}
                    </p>
                    <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                      <span>{dict.common.viewCategory}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. FINISHED TEXTILE PRODUCTS */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-[#F5821F] uppercase">
                {dict.home.finishedEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {formatDynamicCount(dict.home.finishedHeading, finishedProducts.length, locale)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.finishedSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/finished-textile-products")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC] sm:w-auto"
            >
              <span>
                {formatDynamicCount(dict.nav.viewAllFinished, finishedProducts.length, locale)}
              </span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {finishedProducts.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {finishedProducts.map((item) => (
                <Link
                  key={item.slug}
                  href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 transition-all hover:border-[#0071BC]/50 hover:bg-white hover:shadow-sm"
                >
                  <FabricVisual
                    imageUrl={item.imageUrl}
                    pattern="specialty"
                    label={item.name}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[16/10]"
                    className="border-x-0 border-t-0"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Layers className="h-5 w-5 text-[#0071BC]" aria-hidden="true" />
                        {item.linkFromUniformHub ? (
                          <span className="rounded-full bg-[#0A2540]/5 px-2.5 py-0.5 text-[10px] font-semibold text-[#0A2540]">
                            {dict.nav.fabrics}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.shortDesc}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                      {dict.common.viewSpecifications}
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. APPLICATIONS */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.applicationsEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {dict.home.applicationsHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.applicationsSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/applications")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC] sm:w-auto"
            >
              <span>{dict.nav.viewAllApplications}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {industryHubs.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {industryHubs.map((app) => (
                <Link
                  key={app.slug}
                  href={localizePath(locale, `/applications/${app.slug}`)}
                  className="group rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-[#0071BC]/50 hover:shadow-sm"
                >
                  <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                    {app.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{app.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                    {dict.common.viewCategory}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. INTERNATIONAL MARKETS */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.marketsEyebrow}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {dict.home.marketsHeading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                {dict.home.marketsBody}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {dict.home.marketsRegionBadges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {regionalHubs.length === 0 ? (
                <div className="col-span-full rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
                  {dict.common.emptyCatalogLabel}
                </div>
              ) : (
                regionalHubs.map((region) => (
                  <Link
                    key={region.slug}
                    href={localizePath(locale, `/applications/${region.slug}`)}
                    className="group rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:border-[#0071BC]/50 hover:bg-white hover:shadow-sm"
                  >
                    {region.countriesOrFocus ? (
                      <p className="text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                        {region.countriesOrFocus}
                      </p>
                    ) : null}
                    <h3 className="mt-1.5 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                      {region.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{region.summary}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. QUALITY & OPERATIONS */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
              {dict.home.qualityEyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
              {dict.home.qualityHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {dict.home.qualityBody}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {dict.home.qualityPillars.map((pillar, idx) => {
              const Icon = idx === 0 ? ShieldCheck : idx === 1 ? PackageCheck : Container;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0071BC]/10 text-[#0071BC]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0A2540]">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. HERITAGE */}
      <section className="border-b border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center sm:gap-8 sm:p-8 md:flex-row md:items-center md:text-start">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#ED1C24] uppercase">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.heritageEyebrow}</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-[#0A2540] sm:text-2xl">{dict.home.heritageHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {dict.home.heritageBody}
              </p>
            </div>
            <div className="w-full max-w-[210px] shrink-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs md:w-auto">
              <Image
                src={company.logoUrl || "/brand/vaibhav-main-logo.svg"}
                alt={company.brandName}
                width={100}
                height={72}
                unoptimized={isSvgUrl(company.logoUrl || "/brand/vaibhav-main-logo.svg")}
                className="mx-auto h-16 w-auto max-w-[140px] rounded object-contain"
              />
              {company.brandName !== "Vaibhav Silks" || company.logoUrl ? (
                <p className="mt-3 text-center text-sm font-extrabold tracking-tight text-[#0A2540]">
                  {company.brandName}
                </p>
              ) : (
                <Image
                  src="/brand/vaibhav-silks-wordmark.svg"
                  alt={company.brandName}
                  width={150}
                  height={16}
                  unoptimized
                  className="mx-auto mt-3 h-4 w-auto"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. BULK ENQUIRY CTA */}
      <section className="bg-[#0A2540] py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-7 text-center lg:grid-cols-12 lg:gap-8 lg:text-start">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold tracking-widest text-[#F5821F] uppercase">
                {dict.home.enquiryEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {dict.home.enquiryHeading}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:mx-0">
                {dict.home.enquiryBody}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300 lg:justify-start">
                <EmailLink
                  email={company.primaryEmail}
                  locale={locale}
                  analyticsLocation="home_cta"
                  className="inline-flex items-center gap-1.5 text-slate-200 underline-offset-2 transition-colors hover:text-white hover:underline"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#F5821F]" aria-hidden="true" />
                  <span dir="ltr">{company.primaryEmail}</span>
                </EmailLink>
                <AnalyticsActionLink
                  href={company.phoneHref}
                  eventName="phone_click"
                  eventParams={{ location: "home_cta" }}
                  className="inline-flex items-center gap-1.5 text-slate-200 underline-offset-2 transition-colors hover:text-white hover:underline"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#F5821F]" aria-hidden="true" />
                  <span dir="ltr">{company.mobile}</span>
                </AnalyticsActionLink>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:justify-center lg:col-span-4 lg:justify-end">
              <Link
                href={localizePath(locale, "/contact-us")}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F5821F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#D96B0C]"
              >
                <span>{dict.common.sendBulkEnquiry}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href={localizePath(locale, "/export")}
                className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                {dict.nav.export}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
