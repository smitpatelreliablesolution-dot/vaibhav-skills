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
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { formatDynamicCount, formatEstablishedYear } from "@/i18n/format";
import { buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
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

  const [dict, visibilityPayload, categories, products, finishedProducts, applications] =
    await Promise.all([
      getLiveDictionary(locale),
      getSiteVisibility(),
      getLiveCategories(locale),
      getLiveProducts(locale),
      getLiveFinishedProducts(locale),
      getLiveApplications(locale),
    ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const regionalHubs = applications.filter((a) => a.isRegional);
  const industryHubs = applications.filter((a) => !a.isRegional);
  const featuredCategories = categories.slice(0, 8);
  const featuredIndustryHubs = industryHubs.slice(0, 6);
  const featuredProduct = products.find((p) => p.isFeaturedDemo) ?? products[0];
  const heroVisualUrl = company.heroBannerUrl || "/images/textiles/hero-textile-mill.jpg";
  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.contactDetails.whatsappDefaultMessage,
    company.whatsappDigits
  );

  const showHeroText =
    vis.homeHeroContent &&
    Boolean(dict.home.heroEyebrow || dict.home.heroH1 || dict.home.heroSubtitle);
  const showHeroActions =
    vis.homeHeroActions &&
    Boolean(
      dict.common.exploreFabrics ||
        dict.common.sendBulkEnquiry ||
        dict.common.enquireWhatsApp ||
        company.cataloguePdfUrl
    );
  const showHeroMetrics = vis.homeHeroMetrics;
  const hasLeftHero = showHeroText || showHeroActions || showHeroMetrics;

  const showHeroImage = vis.homeHeroImage;
  const showHeroFeatured = vis.homeHeroFeaturedBar && Boolean(featuredProduct);
  const hasRightHero =
    vis.homeHeroShowcase && (showHeroImage || showHeroFeatured);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      {vis.homeHeroSection && (hasLeftHero || hasRightHero) ? (
        <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-weave-grid">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {hasLeftHero ? (
                <div className={hasRightHero ? "lg:col-span-7" : "mx-auto max-w-4xl lg:col-span-12"}>
                  {showHeroText ? (
                    <>
                      {dict.home.heroEyebrow ? (
                        <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase sm:text-xs">
                          <span className="h-0.5 w-7 shrink-0 bg-[#F5821F]" aria-hidden="true" />
                          <span>{dict.home.heroEyebrow}</span>
                        </div>
                      ) : null}

                      {dict.home.heroH1 ? (
                        <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-[#0A2540] sm:mt-5 sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
                          {dict.home.heroH1}
                        </h1>
                      ) : null}

                      {dict.home.heroSubtitle ? (
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                          {dict.home.heroSubtitle}
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {showHeroActions ? (
                    <>
                      <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
                        {dict.common.exploreFabrics ? (
                          <Link
                            href={localizePath(locale, "/fabrics")}
                            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A2540] px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0071BC]"
                          >
                            <span>{dict.common.exploreFabrics}</span>
                            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                          </Link>
                        ) : null}

                        {dict.common.sendBulkEnquiry ? (
                          <Link
                            href={localizePath(locale, "/contact-us")}
                            className="inline-flex items-center justify-center gap-2 rounded-md border border-[#0A2540]/25 bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
                          >
                            <span>{dict.common.sendBulkEnquiry}</span>
                          </Link>
                        ) : null}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
                        {dict.common.enquireWhatsApp ? (
                          <AnalyticsActionLink
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            eventName="whatsapp_click"
                            eventParams={{ location: "hero" }}
                            className="inline-flex items-center gap-1.5 text-slate-700 transition-colors hover:text-[#0A2540]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            <span>{dict.common.enquireWhatsApp}</span>
                          </AnalyticsActionLink>
                        ) : null}

                        {company.cataloguePdfUrl && dict.common.catalogueDownloadLabel ? (
                          <AnalyticsActionLink
                            href={company.cataloguePdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            eventName="catalogue_download"
                            eventParams={{ location: "hero" }}
                            className="inline-flex items-center gap-1.5 text-slate-700 transition-colors hover:text-[#0071BC]"
                          >
                            <FileDown className="h-3.5 w-3.5 text-[#0071BC]" aria-hidden="true" />
                            <span>{dict.common.catalogueDownloadLabel}</span>
                          </AnalyticsActionLink>
                        ) : null}
                      </div>
                    </>
                  ) : null}

                  {/* 4 Trust Metrics Strip */}
                  {showHeroMetrics ? (
                    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-slate-200 pt-7 sm:mt-10 sm:grid-cols-4 sm:pt-8">
                      <div className="border-s-2 border-[#F5821F] ps-3.5">
                        <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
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
                      <div className="border-s-2 border-slate-200 ps-3.5">
                        <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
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
                      <div className="border-s-2 border-slate-200 ps-3.5">
                        <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          {dict.home.heroMetrics.exportLabel}
                        </dt>
                        <dd className="mt-1 text-base font-bold text-[#0A2540]">
                          {dict.home.heroMetrics.exportValue}
                        </dd>
                      </div>
                      <div className="border-s-2 border-slate-200 ps-3.5">
                        <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          {dict.home.heroMetrics.facilityLabel}
                        </dt>
                        <dd className="mt-1 text-base font-bold text-[#0A2540]">
                          {dict.home.heroMetrics.facilityValue}
                        </dd>
                      </div>
                    </dl>
                  ) : null}
                </div>
              ) : null}

              {/* Right Architectural Textile Showcase */}
              {hasRightHero ? (
                <div
                  className={
                    hasLeftHero ? "lg:col-span-5" : "mx-auto w-full max-w-5xl lg:col-span-12"
                  }
                >
                  <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
                    {showHeroImage ? (
                      <div
                        className={`overflow-hidden bg-slate-100 ${
                          showHeroFeatured ? "border-b border-slate-200" : ""
                        }`}
                      >
                        <Image
                          src={heroVisualUrl}
                          alt={company.brandName}
                          width={1200}
                          height={600}
                          unoptimized={isSvgUrl(heroVisualUrl)}
                          priority
                          className={`${
                            hasLeftHero ? "aspect-[4/3]" : "aspect-[21/9]"
                          } w-full object-cover`}
                        />
                      </div>
                    ) : null}
                    {showHeroFeatured && featuredProduct ? (
                      <div className="space-y-3 p-4 sm:p-5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            {dict.productPage.canonicalBadge ? (
                              <p className="text-[10px] font-bold tracking-[0.14em] text-[#0071BC] uppercase">
                                {dict.productPage.canonicalBadge}
                              </p>
                            ) : null}
                            <p className="mt-0.5 truncate text-sm font-bold text-[#0A2540]">
                              {featuredProduct.tradeName}
                            </p>
                          </div>
                          {dict.common.viewSpecifications ? (
                            <Link
                              href={localizePath(
                                locale,
                                `/fabrics/${featuredProduct.canonicalCategory}/${featuredProduct.slug}`
                              )}
                              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white sm:w-auto"
                            >
                              <span>{dict.common.viewSpecifications}</span>
                              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                            </Link>
                          ) : null}
                        </div>
                        <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-[11px]">
                          <div className="min-w-0">
                            <span className="block font-semibold text-slate-400 uppercase">
                              GSM
                            </span>
                            <span className="block truncate font-semibold text-[#0A2540]">
                              {featuredProduct.specs.gsm}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block font-semibold text-slate-400 uppercase">
                              Width
                            </span>
                            <span className="block truncate font-semibold text-[#0A2540]">
                              {featuredProduct.specs.width}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block font-semibold text-slate-400 uppercase">
                              MOQ
                            </span>
                            <span className="block truncate font-semibold text-[#0A2540]">
                              {featuredProduct.specs.moq}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 2. ABOUT INTRODUCTION */}
      {vis.homeAboutSection ? (
        <section className="border-b border-slate-200 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
              <div className={dict.home.aboutBody ? "lg:col-span-5" : "lg:col-span-12"}>
                {dict.home.aboutEyebrow ? (
                  <div className="flex items-center gap-3">
                    <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                    <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                      {dict.home.aboutEyebrow}
                    </p>
                  </div>
                ) : null}
                {dict.home.aboutHeading ? (
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0A2540] sm:text-3xl">
                    {dict.home.aboutHeading}
                  </h2>
                ) : null}
                {vis.homeAboutLinks ? (
                  <div className="mt-5 flex flex-wrap items-center gap-5">
                    <Link
                      href={localizePath(locale, "/about-us")}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] underline-offset-4 hover:text-[#0071BC] hover:underline"
                    >
                      <span>{dict.nav.about}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                    <Link
                      href={localizePath(locale, "/export")}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 underline-offset-4 hover:text-[#0A2540] hover:underline"
                    >
                      <span>{dict.nav.export}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </div>
                ) : null}
              </div>
              {dict.home.aboutBody ? (
                <div className="border-s-2 border-[#0A2540]/20 ps-6 lg:col-span-7">
                  <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
                    {dict.home.aboutBody}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. OUR FABRIC RANGE — CLICKABLE TILES (MongoDB + Static Fallback) */}
      {vis.homeFabricsSection ? (
        <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                  {dict.home.fabricsEyebrow}
                </p>
              </div>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0A2540] sm:text-3xl">
                {formatDynamicCount(dict.home.fabricsHeading, categories.length, locale)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.fabricsSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/fabrics")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white sm:w-auto"
            >
              <span>{formatDynamicCount(dict.common.allCategories, categories.length, locale)}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {categories.length === 0 ? (
            <div className="mt-10 rounded-md border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {featuredCategories.map((category) => {
                  const catProductCount = products.filter(
                    (p) =>
                      p.canonicalCategory === category.slug ||
                      p.crossLinkedCategories.includes(category.slug)
                  ).length;
                  return (
                    <Link
                      key={category.slug}
                      href={localizePath(locale, `/fabrics/${category.slug}`)}
                      className="group flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all hover:border-[#0A2540] hover:shadow-sm"
                    >
                      {vis.mediaCategoryVisuals ? (
                        <FabricVisual
                          imageUrl={category.imageUrl}
                          pattern={category.pattern}
                          label={category.name}
                          logoUrl={company.logoUrl}
                          brandName={company.brandName}
                          aspectClass="aspect-[16/10]"
                          className="border-x-0 border-t-0"
                        />
                      ) : null}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          <span className="font-mono">
                            DIV. {String(category.sortOrder).padStart(2, "0")}
                          </span>
                          <span className="rounded-sm bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0A2540]">
                            {catProductCount}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                          {category.name}
                        </h3>
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                          {category.shortTagline}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#0A2540] group-hover:text-[#0071BC]">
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
              {categories.length > featuredCategories.length ? (
                <div className="mt-8 flex justify-center">
                  <Link
                    href={localizePath(locale, "/fabrics")}
                    className="inline-flex items-center gap-2 rounded-md border border-[#0A2540]/20 bg-white px-6 py-3 text-xs font-semibold tracking-wide text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white"
                  >
                    <span>
                      {formatDynamicCount(dict.common.allCategories, categories.length, locale)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>
      ) : null}

      {/* 4. FINISHED TEXTILE PRODUCTS */}
      {vis.homeFinishedSection ? (
        <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                  {dict.home.finishedEyebrow}
                </p>
              </div>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0A2540] sm:text-3xl">
                {formatDynamicCount(dict.home.finishedHeading, finishedProducts.length, locale)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.finishedSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/finished-textile-products")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white sm:w-auto"
            >
              <span>
                {formatDynamicCount(dict.nav.viewAllFinished, finishedProducts.length, locale)}
              </span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {finishedProducts.length === 0 ? (
            <div className="mt-10 rounded-md border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {finishedProducts.map((item) => (
                <Link
                  key={item.slug}
                  href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                  className="group flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all hover:border-[#0A2540] hover:shadow-sm sm:flex-row"
                >
                  {vis.mediaFinishedVisuals ? (
                    <FabricVisual
                      imageUrl={item.imageUrl}
                      pattern="specialty"
                      label={item.name}
                      logoUrl={company.logoUrl}
                      brandName={company.brandName}
                      aspectClass="aspect-[16/10] sm:aspect-auto"
                      className="w-full shrink-0 border-b border-slate-200 sm:h-auto sm:w-48 sm:border-e sm:border-b-0"
                    />
                  ) : null}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dict.nav.finishedProducts}</span>
                        </span>
                        {item.linkFromUniformHub ? (
                          <span className="rounded-sm border border-[#0A2540]/15 bg-[#0A2540]/5 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#0A2540] uppercase">
                            {dict.nav.fabrics}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.shortDesc}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-[#0A2540] group-hover:text-[#0071BC]">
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
      ) : null}

      {/* 5. APPLICATIONS */}
      {vis.homeApplicationsSection ? (
        <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                  {dict.home.applicationsEyebrow}
                </p>
              </div>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0A2540] sm:text-3xl">
                {dict.home.applicationsHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.applicationsSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/applications")}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-[#0A2540] hover:text-white sm:w-auto"
            >
              <span>{dict.nav.viewAllApplications}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {industryHubs.length === 0 ? (
            <div className="mt-10 rounded-md border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredIndustryHubs.map((app, idx) => (
                <Link
                  key={app.slug}
                  href={localizePath(locale, `/applications/${app.slug}`)}
                  className="group flex flex-col justify-between rounded-md border border-slate-200 border-t-2 border-t-[#0A2540] bg-white p-5 transition-all hover:border-t-[#F5821F] hover:shadow-xs"
                >
                  <div>
                    <span className="font-mono text-[11px] font-bold tracking-wider text-slate-400">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                      {app.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{app.summary}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-[#0A2540] group-hover:text-[#0071BC]">
                    {dict.common.viewCategory}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
      ) : null}

      {/* 6. INTERNATIONAL MARKETS — EXECUTIVE CORRIDOR BAND */}
      {vis.homeMarketsSection ? (
        <section className="border-b border-white/10 bg-[#0A2540] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 text-xs font-bold tracking-[0.14em] text-[#F5821F] uppercase">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.marketsEyebrow}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {dict.home.marketsHeading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {dict.home.marketsBody}
              </p>

              {vis.homeMarketsBadges ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {dict.home.marketsRegionBadges.filter(Boolean).map((badge) => (
                    <span
                      key={badge}
                      className="rounded-sm border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {regionalHubs.length === 0 ? (
                <div className="col-span-full rounded-md border border-white/15 bg-white/5 p-8 text-center text-sm font-medium text-slate-300">
                  {dict.common.emptyCatalogLabel}
                </div>
              ) : (
                regionalHubs.map((region) => (
                  <Link
                    key={region.slug}
                    href={localizePath(locale, `/applications/${region.slug}`)}
                    className="group rounded-md border border-white/15 bg-white/[0.04] p-5 transition-all hover:border-[#F5821F] hover:bg-white/[0.08]"
                  >
                    {region.countriesOrFocus ? (
                      <p className="text-[11px] font-bold tracking-wider text-[#F5821F] uppercase">
                        {region.countriesOrFocus}
                      </p>
                    ) : null}
                    <h3 className="mt-1.5 text-base font-bold text-white group-hover:text-amber-300">
                      {region.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{region.summary}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
      ) : null}

      {/* 7. QUALITY & OPERATIONS */}
      {vis.homeQualitySection ? (
        <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              {dict.home.qualityEyebrow ? (
                <div className="flex items-center gap-3">
                  <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
                  <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                    {dict.home.qualityEyebrow}
                  </p>
                </div>
              ) : null}
              {dict.home.qualityHeading ? (
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0A2540] sm:text-3xl">
                  {dict.home.qualityHeading}
                </h2>
              ) : null}
              {dict.home.qualityBody ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {dict.home.qualityBody}
                </p>
              ) : null}
            </div>

            <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
              {dict.home.qualityPillars
                .filter((p) => p.title || p.detail)
                .map((pillar, idx) => {
                  const Icon = idx === 0 ? ShieldCheck : idx === 1 ? PackageCheck : Container;
                  return (
                    <div key={`${idx}-${pillar.title}`} className="p-6 sm:p-7">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#0A2540] text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-300">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      {pillar.title ? (
                        <h3 className="mt-5 text-base font-bold text-[#0A2540]">{pillar.title}</h3>
                      ) : null}
                      {pillar.detail ? (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.detail}</p>
                      ) : null}
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 8. HERITAGE */}
      {vis.homeHeritageSection ? (
        <section className="border-b border-slate-200 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-8 text-center md:flex-row md:items-center md:text-start">
              <div className={vis.homeHeritageLogo ? "max-w-2xl" : "max-w-3xl"}>
                {dict.home.heritageEyebrow ? (
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#0A2540] uppercase">
                    <Award className="h-4 w-4 text-[#F5821F]" aria-hidden="true" />
                    <span>{dict.home.heritageEyebrow}</span>
                  </div>
                ) : null}
                {dict.home.heritageHeading ? (
                  <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#0A2540] sm:text-2xl">
                    {dict.home.heritageHeading}
                  </h2>
                ) : null}
                {dict.home.heritageBody ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {dict.home.heritageBody}
                  </p>
                ) : null}
              </div>
              {vis.homeHeritageLogo ? (
                <div className="w-full max-w-[230px] shrink-0 rounded-md border border-slate-200 bg-white p-6 shadow-xs md:w-auto">
                  <Image
                    src={company.logoUrl || "/brand/vaibhav-main-logo.svg"}
                    alt={company.brandName}
                    width={100}
                    height={72}
                    unoptimized={isSvgUrl(company.logoUrl || "/brand/vaibhav-main-logo.svg")}
                    className="mx-auto h-16 w-auto max-w-[140px] object-contain"
                  />
                  {company.brandName !== "Vaibhav Silks" || company.logoUrl ? (
                    <p className="mt-3 text-center text-sm font-bold tracking-tight text-[#0A2540]">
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
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 9. BULK ENQUIRY CTA */}
      {vis.homeEnquiryCtaSection ? (
        <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-md border-t-4 border-t-[#F5821F] bg-[#0A2540] p-7 text-white shadow-sm sm:p-10">
            <div className="grid grid-cols-1 items-center gap-7 text-center lg:grid-cols-12 lg:gap-8 lg:text-start">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold tracking-[0.14em] text-[#F5821F] uppercase">
                  {dict.home.enquiryEyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {dict.home.enquiryHeading}
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:mx-0">
                  {dict.home.enquiryBody}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-300 lg:justify-start">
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
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2540] shadow-xs transition-colors hover:bg-[#F5821F] hover:text-white"
                >
                  <span>{dict.common.sendBulkEnquiry}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(locale, "/export")}
                  className="inline-flex items-center justify-center rounded-md border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {dict.nav.export}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      ) : null}
    </div>
  );
}
