import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, Building2, ShieldCheck } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { formatEstablishedYear } from "@/i18n/format";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { getLiveCompany } from "@/lib/catalog-data";
import { EmailLink } from "@/components/EmailLink";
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
    title: dict.aboutPage.seoTitle,
    description: dict.aboutPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/about-us", company.locales),
  };
}

export default function AboutUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AboutUsContent params={params} />
    </Suspense>
  );
}

async function AboutUsContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();
  const [dict, visibilityPayload] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.about, url: localizePath(locale, "/about-us") },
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
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{dict.nav.about}</span>
          </nav>

          <div className="flex items-center gap-3">
            <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
            <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
              {formatEstablishedYear(dict.common.establishedBadge, company.establishedYear, locale)}
            </p>
          </div>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
            {dict.aboutPage.h1}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-s-2 border-[#0A2540]/25 ps-6">
          <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
            {dict.aboutPage.introBody}
          </p>
        </div>

        {vis.aboutVisionMission ? (
          <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-bold tracking-wider text-[#0071BC]">01</span>
              <h2 className="mt-2 text-lg font-bold text-[#0A2540]">{dict.aboutPage.visionTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {dict.aboutPage.visionBody}
              </p>
            </div>
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-bold tracking-wider text-[#F5821F]">02</span>
              <h2 className="mt-2 text-lg font-bold text-[#0A2540]">{dict.aboutPage.missionTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {dict.aboutPage.missionBody}
              </p>
            </div>
          </div>
        ) : null}

        {vis.aboutOperationsFounder ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-md border border-slate-200 border-t-2 border-t-[#0A2540] bg-white p-6">
              <div className="flex items-center gap-2.5 text-[#0071BC]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.operationsTitle}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {dict.aboutPage.operationsBody}
              </p>
              <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                {company.address}
              </p>
            </div>

            <div className="rounded-md border border-slate-200 border-t-2 border-t-[#F5821F] bg-white p-6">
              <div className="flex items-center gap-2.5 text-[#F5821F]">
                <Award className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.founderTitle}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {dict.aboutPage.founderBody}
              </p>
            </div>
          </div>
        ) : null}

        {vis.aboutBottomCta ? (
          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-md border-t-4 border-t-[#F5821F] bg-[#0A2540] p-6 text-center text-white sm:flex-row sm:p-8 sm:text-start">
            <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:gap-3">
              <Building2 className="h-6 w-6 shrink-0 text-[#F5821F]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">{dict.home.enquiryHeading}</p>
                <EmailLink
                  email={company.primaryEmail}
                  locale={locale}
                  analyticsLocation="about_banner"
                  className="mt-0.5 inline-block text-xs text-slate-300 underline-offset-2 transition-colors hover:text-white hover:underline"
                />
              </div>
            </div>
            <Link
              href={localizePath(locale, "/contact-us")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-[#F5821F] hover:text-white sm:w-auto"
            >
              <span>{dict.common.sendBulkEnquiry}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
