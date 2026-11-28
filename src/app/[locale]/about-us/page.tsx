import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, Building2, ShieldCheck } from "lucide-react";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { COMPANY } from "@/data/company";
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
    title: dict.aboutPage.seoTitle,
    description: dict.aboutPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/about-us"),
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
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.about, url: localizePath(locale, "/about-us") },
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
          <span className="font-semibold text-[#0A2540]">{dict.nav.about}</span>
        </nav>

        <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
          {dict.common.establishedBadge}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
          {dict.aboutPage.h1}
        </h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
          <p className="text-base leading-relaxed text-slate-700">{dict.aboutPage.introBody}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.visionTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {dict.aboutPage.visionBody}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.missionTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {dict.aboutPage.missionBody}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#0071BC]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.operationsTitle}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {dict.aboutPage.operationsBody}
            </p>
            <p className="mt-3 text-xs font-medium text-slate-500">
              {COMPANY.address.full}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#F5821F]">
              <Award className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0A2540]">{dict.aboutPage.founderTitle}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {dict.aboutPage.founderBody}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0A2540] p-6 text-white sm:p-8">
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-[#F5821F]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">{dict.home.enquiryHeading}</p>
              <p className="text-xs text-slate-300">{COMPANY.contact.primaryEmail}</p>
            </div>
          </div>
          <Link
            href={localizePath(locale, "/contact-us")}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F5821F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D96B0C]"
          >
            <span>{dict.common.sendBulkEnquiry}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
