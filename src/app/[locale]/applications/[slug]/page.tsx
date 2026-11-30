import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Globe2, MessageCircle } from "lucide-react";
import { APPLICATION_HUBS } from "@/data/catalog";
import { LOCALES, isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import {
  buildLiveWhatsAppUrl,
  getLiveApplication,
  getLiveCategories,
  getLiveCompany,
} from "@/lib/catalog-data";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    for (const app of APPLICATION_HUBS) {
      params.push({ locale, slug: app.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};
  const hub = await getLiveApplication(slug, locale);
  if (!hub) return {};

  return {
    title: hub.seoTitle,
    description: hub.seoDescription,
    alternates: buildLocalizedAlternates(locale, `/applications/${hub.slug}`, company.locales),
  };
}

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ApplicationDetailContent params={params} />
    </Suspense>
  );
}

async function ApplicationDetailContent({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [hub, dict, categories] = await Promise.all([
    getLiveApplication(slug, locale),
    getLiveDictionary(locale),
    getLiveCategories(locale),
  ]);
  if (!hub) notFound();

  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.productPage.whatsappMessageTemplate.replace("{product}", hub.englishTitle || hub.title),
    company.whatsappDigits
  );
  const enquiryUrl = localizePath(
    locale,
    `/contact-us?product=${encodeURIComponent(hub.englishTitle || hub.title)}`
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.applications, url: localizePath(locale, "/applications") },
    { name: hub.title, url: localizePath(locale, `/applications/${hub.slug}`) },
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
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
            {dict.common.breadcrumbHome}
          </Link>
          <span>/</span>
          <Link href={localizePath(locale, "/applications")} className="hover:text-[#0071BC]">
            {dict.nav.applications}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{hub.title}</span>
        </nav>

        {hub.countriesOrFocus ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0071BC]/20 bg-[#0071BC]/5 px-3.5 py-1 text-xs font-bold text-[#0071BC]">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hub.countriesOrFocus}</span>
          </div>
        ) : null}

        <h1 className="mt-3 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">{hub.h1}</h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
          <p className="text-base leading-relaxed text-slate-700">{hub.body}</p>
        </div>

        {hub.subSections && hub.subSections.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {hub.subSections.map((sec) => (
              <div key={sec.heading} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-[#0A2540]">{sec.heading}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{sec.body}</p>
              </div>
            ))}
          </div>
        ) : null}

        {hub.ctaNote ? (
          <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
            {hub.ctaNote}
          </p>
        ) : null}

        {/* Recommended Fabric Categories */}
        <div className="mt-10">
          <h2 className="text-lg font-bold text-[#0A2540]">
            {dict.applicationsPage.recommendedFabricsLabel}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hub.recommendedCategories.map((catSlug) => {
              const cat = categories.find((c) => c.slug === catSlug);
              if (!cat) return null;
              return (
                <Link
                  key={cat.slug}
                  href={localizePath(locale, `/fabrics/${cat.slug}`)}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#0071BC]"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.shortTagline}</p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#0071BC] rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-200 pt-8">
          <Link
            href={enquiryUrl}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5821F] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#D96B0C]"
          >
            <span>{dict.common.sendBulkEnquiry}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>

          <AnalyticsActionLink
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            eventName="whatsapp_click"
            eventParams={{ application: hub.slug }}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-6 py-3.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{dict.common.enquireWhatsApp}</span>
          </AnalyticsActionLink>
        </div>
      </div>
    </div>
  );
}
