import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe2, Layers } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { getLiveApplications, getLiveCompany } from "@/lib/catalog-data";
import { PageSkeleton } from "@/components/PageSkeleton";
import { PaginatedApplicationsGrid } from "@/components/StorefrontPaginatedLists";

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
    title: dict.applicationsPage.seoTitle,
    description: dict.applicationsPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/applications", company.locales),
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
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [dict, visibilityPayload, applications] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
    getLiveApplications(locale),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const regional = applications.filter((a) => a.isRegional);
  const industry = applications.filter((a) => !a.isRegional);
  const showBody = vis.applicationsRegionalHubs || vis.applicationsIndustryHubs;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.applications, url: localizePath(locale, "/applications") },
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
            <span className="font-semibold text-[#0A2540]">{dict.nav.applications}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                {dict.nav.applications}
              </p>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
              {dict.applicationsPage.h1}
            </h1>
            {dict.applicationsPage.introBody ? (
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {dict.applicationsPage.introBody}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {showBody ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          {/* Regional Hubs */}
          {vis.applicationsRegionalHubs ? (
            <div>
              {dict.applicationsPage.regionalHeading ? (
                <div className="flex items-center gap-2 text-[#0071BC]">
                  <Globe2 className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-xl font-bold text-[#0A2540]">
                    {dict.applicationsPage.regionalHeading}
                  </h2>
                </div>
              ) : null}

              <PaginatedApplicationsGrid
                locale={locale}
                isRegional
                queryKey="regionPage"
                items={regional.map((hub) => ({
                  slug: hub.slug,
                  title: hub.title,
                  summary: hub.summary,
                  countriesOrFocus: hub.countriesOrFocus,
                }))}
                viewCategoryLabel={dict.common.viewCategory}
                emptyCatalogLabel={dict.common.emptyCatalogLabel}
                paginationLabels={dict.pagination}
              />
            </div>
          ) : null}

          {/* Industry Application Hubs */}
          {vis.applicationsIndustryHubs ? (
            <div className={vis.applicationsRegionalHubs ? "mt-14" : ""}>
              {dict.applicationsPage.industryHeading ? (
                <div className="flex items-center gap-2 text-[#F5821F]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-xl font-bold text-[#0A2540]">
                    {dict.applicationsPage.industryHeading}
                  </h2>
                </div>
              ) : null}

              <PaginatedApplicationsGrid
                locale={locale}
                isRegional={false}
                queryKey="industryPage"
                items={industry.map((hub) => ({
                  slug: hub.slug,
                  title: hub.title,
                  summary: hub.summary,
                }))}
                viewCategoryLabel={dict.common.viewCategory}
                emptyCatalogLabel={dict.common.emptyCatalogLabel}
                paginationLabels={dict.pagination}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
