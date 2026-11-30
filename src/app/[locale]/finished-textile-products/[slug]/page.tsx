import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Info, MessageCircle } from "lucide-react";
import { FINISHED_PRODUCTS } from "@/data/catalog";
import { LOCALES, isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import {
  buildLiveWhatsAppUrl,
  getLiveCompany,
  getLiveFinishedProduct,
} from "@/lib/catalog-data";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { FabricVisual } from "@/components/FabricVisual";
import { PageSkeleton } from "@/components/PageSkeleton";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    for (const item of FINISHED_PRODUCTS) {
      params.push({ locale, slug: item.slug });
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
  const [item, dict] = await Promise.all([
    getLiveFinishedProduct(slug, locale),
    getLiveDictionary(locale),
  ]);
  if (!item) return {};

  const title = `${item.name} — ${dict.categoryPage.titleSuffix}`;
  return {
    title,
    description: item.description,
    alternates: buildLocalizedAlternates(
      locale,
      `/finished-textile-products/${item.slug}`,
      company.locales
    ),
  };
}

export default function FinishedProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FinishedProductContent params={params} />
    </Suspense>
  );
}

async function FinishedProductContent({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [item, dict, visibilityPayload] = await Promise.all([
    getLiveFinishedProduct(slug, locale),
    getLiveDictionary(locale),
    getSiteVisibility(),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);
  if (!item) notFound();

  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.productPage.whatsappMessageTemplate.replace("{product}", item.englishName || item.name),
    company.whatsappDigits
  );
  const enquiryUrl = localizePath(
    locale,
    `/contact-us?product=${encodeURIComponent(item.englishName || item.name)}`
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.finishedProducts, url: localizePath(locale, "/finished-textile-products") },
    { name: item.name, url: localizePath(locale, `/finished-textile-products/${item.slug}`) },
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
          <Link
            href={localizePath(locale, "/finished-textile-products")}
            className="hover:text-[#0071BC]"
          >
            {dict.nav.finishedProducts}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{item.name}</span>
        </nav>

        <h1 className="text-3xl font-extrabold text-[#0A2540] sm:text-4xl">{item.name}</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-700">{item.description}</p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
          <Info className="h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
          <span>{dict.finishedPage.bulkOnlyNote}</span>
        </div>

        {vis.mediaFinishedVisuals ? (
          <div className="mt-6 max-w-xl">
            <FabricVisual
              imageUrl={item.imageUrl}
              pattern="specialty"
              label={item.name}
              logoUrl={company.logoUrl}
              brandName={company.brandName}
              aspectClass="aspect-[16/9]"
              className="rounded-md border border-slate-200 shadow-xs"
            />
          </div>
        ) : null}

        <div className="mt-8 overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="border-b border-[#0A2540] bg-[#0A2540] px-6 py-3 text-xs font-bold tracking-[0.12em] text-white uppercase">
            {dict.common.viewSpecifications}
          </div>
          <dl className="divide-y divide-slate-200">
            <div className="grid grid-cols-1 gap-2 px-6 py-4 odd:bg-white even:bg-[#F8FAFC] sm:grid-cols-12">
              <dt className="text-sm font-bold text-[#0A2540] sm:col-span-4">
                {dict.finishedPage.dimensionsLabel}
              </dt>
              <dd className="text-sm text-slate-700 sm:col-span-8">{item.dimensions}</dd>
            </div>
            <div className="grid grid-cols-1 gap-2 px-6 py-4 odd:bg-white even:bg-[#F8FAFC] sm:grid-cols-12">
              <dt className="text-sm font-bold text-[#0A2540] sm:col-span-4">
                {dict.finishedPage.fabricChoicesLabel}
              </dt>
              <dd className="text-sm text-slate-700 sm:col-span-8">{item.fabricChoices}</dd>
            </div>
            <div className="grid grid-cols-1 gap-2 px-6 py-4 odd:bg-white even:bg-[#F8FAFC] sm:grid-cols-12">
              <dt className="text-sm font-bold text-[#0A2540] sm:col-span-4">
                {dict.finishedPage.finishingLabel}
              </dt>
              <dd className="text-sm text-slate-700 sm:col-span-8">{item.finishing}</dd>
            </div>
          </dl>
        </div>

        {item.linkFromUniformHub ? (
          <div className="mt-6 rounded-md border border-[#0071BC]/20 bg-[#0071BC]/5 p-4 text-sm">
            <Link
              href={localizePath(locale, "/fabrics/uniform-fabrics")}
              className="font-semibold text-[#0071BC] hover:underline"
            >
              {dict.home.fabricsEyebrow} →
            </Link>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <AnalyticsActionLink
            href={enquiryUrl}
            eventName="product_enquiry"
            eventParams={{ finished_product: item.slug }}
            className="inline-flex items-center gap-2 rounded-md bg-[#0A2540] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0071BC]"
          >
            <span>{dict.productPage.bulkEnquiryCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </AnalyticsActionLink>

          <AnalyticsActionLink
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            eventName="whatsapp_click"
            eventParams={{ finished_product: item.slug }}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{dict.productPage.whatsappProductCta}</span>
          </AnalyticsActionLink>
        </div>
      </div>
    </div>
  );
}
