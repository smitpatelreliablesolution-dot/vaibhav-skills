import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Info, Layers } from "lucide-react";
import { FINISHED_PRODUCTS } from "@/data/catalog";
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
    title: dict.finishedPage.seoTitle,
    description: dict.finishedPage.seoDescription,
    alternates: buildLocalizedAlternates(locale, "/finished-textile-products"),
  };
}

export default function FinishedProductsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FinishedProductsIndexContent params={params} />
    </Suspense>
  );
}

async function FinishedProductsIndexContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.finishedProducts, url: localizePath(locale, "/finished-textile-products") },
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
          <span className="font-semibold text-[#0A2540]">{dict.nav.finishedProducts}</span>
        </nav>

        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-widest text-[#F5821F] uppercase">
            {dict.home.finishedEyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
            {dict.finishedPage.h1}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {dict.finishedPage.introBody}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
            <Info className="h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
            <span>{dict.finishedPage.bulkOnlyNote}</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FINISHED_PRODUCTS.map((item) => (
            <div
              key={item.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Layers className="h-6 w-6 text-[#0071BC]" aria-hidden="true" />
                  {item.linkFromUniformHub ? (
                    <Link
                      href={localizePath(locale, "/fabrics/uniform-fabrics")}
                      className="rounded-full bg-[#0A2540]/5 px-3 py-1 text-[11px] font-semibold text-[#0A2540] hover:bg-[#0071BC] hover:text-white"
                    >
                      Uniform Fabrics Hub
                    </Link>
                  ) : null}
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#0A2540]">
                  <Link
                    href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                    className="hover:text-[#0071BC]"
                  >
                    {item.name[locale]}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description[locale]}
                </p>

                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <dt className="font-bold text-[#0A2540]">{dict.finishedPage.fabricChoicesLabel}</dt>
                    <dd className="text-slate-600">{item.fabricChoices[locale]}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#0A2540]">{dict.finishedPage.dimensionsLabel}</dt>
                    <dd className="text-slate-600">{item.dimensions[locale]}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071BC] hover:underline"
                >
                  <span>{dict.common.viewSpecifications}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(item.name.en)}`
                  )}
                  className="text-xs font-semibold text-[#F5821F] hover:underline"
                >
                  {dict.nav.requestQuote}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
