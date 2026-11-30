import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Container, FileDown, Ship } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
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
  const dict = await getLiveDictionary(locale);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.export, url: localizePath(locale, "/export") },
  ]);

  return (
    <div className="bg-white py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
            {dict.common.breadcrumbHome}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{dict.nav.export}</span>
        </nav>

        <h1 className="text-3xl font-extrabold text-[#0A2540] sm:text-4xl">{dict.exportPage.h1}</h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
          <p className="text-base leading-relaxed text-slate-700">{dict.exportPage.body}</p>
        </div>

        <h2 className="mt-10 text-xl font-bold text-[#0A2540]">
          {dict.exportPage.containerHeading}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <Container className="h-6 w-6 text-[#0071BC]" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-[#0A2540]">
              {dict.exportPage.container20Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {dict.exportPage.container20Desc}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <Ship className="h-6 w-6 text-[#F5821F]" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-[#0A2540]">
              {dict.exportPage.container40Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {dict.exportPage.container40Desc}
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#0A2540]">
            {dict.exportPage.enquiryProcessTitle}
          </h2>
          <ul className="mt-4 space-y-3">
            {dict.exportPage.enquiryProcessSteps.map((step) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
            <Link
              href={localizePath(locale, "/contact-us")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5821F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#D96B0C]"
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
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0071BC] bg-[#0071BC]/5 px-6 py-3 text-sm font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>{dict.common.catalogueDownloadLabel}</span>
              </AnalyticsActionLink>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
