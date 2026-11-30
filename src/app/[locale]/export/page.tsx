import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Container, FileDown, Ship } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { getLiveCompany } from "@/lib/catalog-data";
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
  const dict = await getLiveDictionary(locale);

  return {
    title: dict.exportPage.seoTitle,
    description: dict.exportPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/export", company.locales),
  };
}

export default function ExportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ExportContent params={params} />
    </Suspense>
  );
}

async function ExportContent({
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
    { name: dict.nav.export, url: localizePath(locale, "/export") },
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
            <span className="font-semibold text-[#0A2540]">{dict.nav.export}</span>
          </nav>

          <div className="flex items-center gap-3">
            <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
            <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
              {dict.nav.export}
            </p>
          </div>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
            {dict.exportPage.h1}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-s-2 border-[#0A2540]/25 ps-6">
          <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
            {dict.exportPage.body}
          </p>
        </div>

        {vis.exportContainers ? (
          <>
            <h2 className="mt-10 text-xl font-bold tracking-tight text-[#0A2540]">
              {dict.exportPage.containerHeading}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-md border border-slate-200 border-t-2 border-t-[#0A2540] bg-white p-6">
                <Container className="h-6 w-6 text-[#0A2540]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-[#0A2540]">
                  {dict.exportPage.container20Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {dict.exportPage.container20Desc}
                </p>
              </div>
              <div className="rounded-md border border-slate-200 border-t-2 border-t-[#F5821F] bg-white p-6">
                <Ship className="h-6 w-6 text-[#F5821F]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-[#0A2540]">
                  {dict.exportPage.container40Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {dict.exportPage.container40Desc}
                </p>
              </div>
            </div>
          </>
        ) : null}

        {vis.exportProcessSteps ? (
          <div className="mt-10 rounded-md border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#0A2540]">
              {dict.exportPage.enquiryProcessTitle}
            </h2>
            <ul className="mt-4 space-y-3">
              {dict.exportPage.enquiryProcessSteps.filter(Boolean).map((step) => (
                <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A2540]" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
              <Link
                href={localizePath(locale, "/contact-us")}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A2540] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0071BC]"
              >
                <span>{dict.common.sendBulkEnquiry}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>

              {company.cataloguePdfUrl ? (
                <AnalyticsActionLink
                  href={company.cataloguePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="catalogue_download"
                  eventParams={{ location: "export_page" }}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.common.catalogueDownloadLabel}</span>
                </AnalyticsActionLink>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
