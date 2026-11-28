import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Globe2, Layers } from "lucide-react";
import { APPLICATION_HUBS } from "@/data/catalog";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { PageSkeleton } from "@/components/PageSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = await getLiveDictionary(locale);

  return {
    title: dict.applicationsPage.seoTitle,
    description: dict.applicationsPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/applications"),
  };
}

export default function ApplicationsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ApplicationsIndexContent params={params} />
    </Suspense>
  );
}

async function ApplicationsIndexContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);

  const regional = APPLICATION_HUBS.filter((a) => a.isRegional);
  const industry = APPLICATION_HUBS.filter((a) => !a.isRegional);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.applications, url: localizePath(locale, "/applications") },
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
          <span className="font-semibold text-[#0A2540]">{dict.nav.applications}</span>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
            {dict.applicationsPage.h1}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {dict.applicationsPage.introBody}
          </p>
        </div>

        {/* 5 Regional Hubs (PDF A6) */}
        <div className="mt-12">
          <div className="flex items-center gap-2 text-[#0071BC]">
            <Globe2 className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0A2540]">
              {dict.applicationsPage.regionalHeading}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {regional.map((hub) => (
              <Link
                key={hub.slug}
                href={localizePath(locale, `/applications/${hub.slug}`)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 transition-all hover:border-[#0071BC] hover:bg-white hover:shadow-md"
              >
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                    {hub.countriesOrFocus?.[locale]}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                    {hub.title[locale]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {hub.summary[locale]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                  {dict.common.viewCategory}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* 9 Industry Application Hubs (PDF A5) */}
        <div className="mt-14">
          <div className="flex items-center gap-2 text-[#F5821F]">
            <Layers className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0A2540]">
              {dict.applicationsPage.industryHeading}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {industry.map((hub) => (
              <Link
                key={hub.slug}
                href={localizePath(locale, `/applications/${hub.slug}`)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-[#0071BC] hover:shadow-sm"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                    {hub.title[locale]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {hub.summary[locale]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0071BC]">
                  {dict.common.viewCategory}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
