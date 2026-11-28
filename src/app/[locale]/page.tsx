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
  Globe2,
  Layers,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import {
  APPLICATION_HUBS,
  FABRIC_CATEGORIES,
  FABRIC_PRODUCTS,
  FINISHED_PRODUCTS,
} from "@/data/catalog";
import { COMPANY, buildWhatsAppUrl } from "@/data/company";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { API_BASE_URL } from "@/lib/api-client";
import { getLiveDictionary } from "@/i18n";
import { buildLocalizedAlternates } from "@/lib/seo";
import { TextileSwatchArt } from "@/components/TextileSwatchArt";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

async function safeFetchJSON(url: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getLiveDictionary(locale);
  const company = (await safeFetchJSON(`${API_BASE_URL}/api/v1/company`))?.company;
  const homeData = await safeFetchJSON(`${API_BASE_URL}/api/v1/home`);
  const home = homeData ? { ...dict.home, ...homeData } : dict.home;

  return {
    title: dict.home.seoTitle,
    description: dict.home.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/"),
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
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);
  const company = (await safeFetchJSON(`${API_BASE_URL}/api/v1/company`))?.company;
  const homeData = await safeFetchJSON(`${API_BASE_URL}/api/v1/home`);
  const home = homeData ? { ...dict.home, ...homeData } : dict.home;
  const regionalHubs = APPLICATION_HUBS.filter((a) => a.isRegional);
  const industryHubs = APPLICATION_HUBS.filter((a) => !a.isRegional);
  const featuredProduct = FABRIC_PRODUCTS.find((p) => p.isFeaturedDemo) ?? FABRIC_PRODUCTS[0];
  const whatsappUrl = buildWhatsAppUrl(dict.contactDetails.whatsappDefaultMessage);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-weave-grid">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0071BC]/20 bg-[#0071BC]/5 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#0071BC] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#F5821F]" aria-hidden="true" />
                <span>{home.heroEyebrow}</span>
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-5xl lg:leading-[1.12]">
                {dict.home.heroH1}
              </h1>

              <p className="mt-4 max-w-2xl text-lg font-medium text-slate-600 sm:text-xl">
                {dict.home.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={localizePath(locale, "/fabrics")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0A2540] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0071BC]"
                >
                  <span>{dict.common.exploreFabrics}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <Link
                  href={localizePath(locale, "/contact-us")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5821F] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D96B0C]"
                >
                  <span>{dict.common.sendBulkEnquiry}</span>
                </Link>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ location: "hero" }}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-5 py-3.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.common.enquireWhatsApp}</span>
                </AnalyticsActionLink>
              </div>

              {/* 4 Trust Metrics Strip */}
              <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-4">
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.estLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {dict.home.heroMetrics.estValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 uppercase">
                    {dict.home.heroMetrics.categoriesLabel}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-[#0A2540]">
                    {dict.home.heroMetrics.categoriesValue}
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
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                      {dict.productPage.canonicalBadge}
                    </p>
                    <p className="text-sm font-bold text-[#0A2540]">{featuredProduct.tradeName}</p>
                  </div>
                  <Link
                    href={localizePath(
                      locale,
                      `/fabrics/${featuredProduct.canonicalCategory}/${featuredProduct.slug}`
                    )}
                    className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-[#0071BC] hover:text-white"
                  >
                    {dict.common.viewSpecifications}
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={localizePath(locale, "/fabrics/satin/japanese-satin-crepe")}
                    className="group block"
                  >
                    <TextileSwatchArt
                      pattern="satin"
                      label="Japanese Satin Crepe swatch"
                      className="rounded-xl transition-transform group-hover:scale-[1.01]"
                    />
                    <span className="mt-1.5 block text-xs font-semibold text-slate-700 group-hover:text-[#0071BC]">
                      Japanese Satin Crepe
                    </span>
                  </Link>

                  <Link
                    href={localizePath(locale, "/fabrics/chiffon/hi-multi-chiffon")}
                    className="group block"
                  >
                    <TextileSwatchArt
                      pattern="chiffon"
                      label="Hi-Multi Chiffon swatch"
                      className="rounded-xl transition-transform group-hover:scale-[1.01]"
                    />
                    <span className="mt-1.5 block text-xs font-semibold text-slate-700 group-hover:text-[#0071BC]">
                      Hi-Multi Chiffon
                    </span>
                  </Link>

                  <Link
                    href={localizePath(locale, "/fabrics/metallic-jacquard/metallic-chiffon-jacquard")}
                    className="group block"
                  >
                    <TextileSwatchArt
                      pattern="metallic-jacquard"
                      label="Metallic Chiffon Jacquard swatch"
                      className="rounded-xl transition-transform group-hover:scale-[1.01]"
                    />
                    <span className="mt-1.5 block text-xs font-semibold text-slate-700 group-hover:text-[#0071BC]">
                      Metallic Jacquard
                    </span>
                  </Link>

                  <Link
                    href={localizePath(locale, "/fabrics/uniform-fabrics/70x68-uniform-georgette")}
                    className="group block"
                  >
                    <TextileSwatchArt
                      pattern="uniform"
                      label="70x68 Uniform Georgette swatch"
                      className="rounded-xl transition-transform group-hover:scale-[1.01]"
                    />
                    <span className="mt-1.5 block text-xs font-semibold text-slate-700 group-hover:text-[#0071BC]">
                      70x68 Uniform Georgette
                    </span>
                  </Link>
                </div>

                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                  {dict.common.awaitingPhotoLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION (PDF A1.2) */}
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

      {/* 3. OUR FABRIC RANGE — 13 CLICKABLE TILES (PDF A1.4) */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.fabricsEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {dict.home.fabricsHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.fabricsSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/fabrics")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
            >
              <span>{dict.common.allCategories}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {FABRIC_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={localizePath(locale, `/fabrics/${category.slug}`)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-[#0071BC]/50 hover:shadow-md"
              >
                <TextileSwatchArt
                  pattern={category.pattern}
                  label={category.name[locale]}
                  aspectClass="aspect-[16/10]"
                  className="border-x-0 border-t-0"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                      {category.name[locale]}
                    </h3>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                      {String(category.sortOrder).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {category.shortTagline[locale]}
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
            ))}
          </div>
        </div>
      </section>

      {/* 4. FINISHED TEXTILE PRODUCTS — 7 SEPARATE TILES (PDF A1.5) */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-widest text-[#F5821F] uppercase">
                {dict.home.finishedEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540] sm:text-3xl">
                {dict.home.finishedHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {dict.home.finishedSubheading}
              </p>
            </div>
            <Link
              href={localizePath(locale, "/finished-textile-products")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
            >
              <span>{dict.nav.viewAllFinished}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FINISHED_PRODUCTS.map((item) => (
              <Link
                key={item.slug}
                href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-5 transition-all hover:border-[#0071BC]/50 hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Layers className="h-5 w-5 text-[#0071BC]" aria-hidden="true" />
                    {item.linkFromUniformHub ? (
                      <span className="rounded-full bg-[#0A2540]/5 px-2.5 py-0.5 text-[10px] font-semibold text-[#0A2540]">
                        Uniform Line
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                    {item.name[locale]}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.shortDesc[locale]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                  {dict.common.viewSpecifications}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. APPLICATIONS (PDF A5) */}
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
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
            >
              <span>{dict.nav.viewAllApplications}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industryHubs.map((app) => (
              <Link
                key={app.slug}
                href={localizePath(locale, `/applications/${app.slug}`)}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-[#0071BC]/50 hover:shadow-sm"
              >
                <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                  {app.title[locale]}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{app.summary[locale]}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                  {dict.common.viewCategory}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INTERNATIONAL MARKETS (PDF A1.6 + A6 Regional Links) */}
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
              {regionalHubs.map((region) => (
                <Link
                  key={region.slug}
                  href={localizePath(locale, `/applications/${region.slug}`)}
                  className="group rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:border-[#0071BC]/50 hover:bg-white hover:shadow-sm"
                >
                  <p className="text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                    {region.countriesOrFocus?.[locale]}
                  </p>
                  <h3 className="mt-1.5 text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                    {region.title[locale]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {region.summary[locale]}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. QUALITY & OPERATIONS (PDF A1.7) */}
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

      {/* 8. HERITAGE (PDF A1.1 Section Order) */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#ED1C24] uppercase">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.heritageEyebrow}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0A2540]">{dict.home.heritageHeading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {dict.home.heritageBody}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <Image
                src="/brand/vaibhav-main-logo.svg"
                alt={COMPANY.brandName}
                width={100}
                height={72}
                unoptimized
                className="mx-auto h-16 w-auto"
              />
              <Image
                src="/brand/vaibhav-silks-wordmark.svg"
                alt="Vaibhav Silks"
                width={150}
                height={16}
                unoptimized
                className="mx-auto mt-3 h-4 w-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. BULK ENQUIRY CTA (PDF A1.1 Final Section) */}
      <section className="bg-[#0A2540] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold tracking-widest text-[#F5821F] uppercase">
                {dict.home.enquiryEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {dict.home.enquiryHeading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {dict.home.enquiryBody}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F5821F]" aria-hidden="true" />
                  <span dir="ltr">{COMPANY.contact.primaryEmail}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F5821F]" aria-hidden="true" />
                  <span dir="ltr">{COMPANY.contact.phoneDisplay}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href={localizePath(locale, "/contact-us")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F5821F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#D96B0C]"
              >
                <span>{dict.common.sendBulkEnquiry}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href={localizePath(locale, "/export")}
                className="inline-flex items-center rounded-lg border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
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
