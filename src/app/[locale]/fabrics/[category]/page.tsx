import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MessageCircle } from "lucide-react";
import { FABRIC_CATEGORIES } from "@/data/catalog";
import { LOCALES, isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import {
  buildLiveWhatsAppUrl,
  getLiveApplications,
  getLiveCategories,
  getLiveCategory,
  getLiveCompany,
  getLiveFinishedProducts,
  getLiveProducts,
} from "@/lib/catalog-data";
import { FabricVisual } from "@/components/FabricVisual";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export function generateStaticParams() {
  const params: { locale: string; category: string }[] = [];
  for (const locale of LOCALES) {
    for (const cat of FABRIC_CATEGORIES) {
      params.push({ locale, category: cat.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};

  const [cat, dict] = await Promise.all([
    getLiveCategory(category, locale),
    getLiveDictionary(locale),
  ]);
  if (!cat) return {};

  const title = cat.seoTitle ?? `${cat.name} ${dict.categoryPage.titleSuffix}`;
  const description = cat.seoDescription ?? cat.intro;

  return {
    title,
    description,
    alternates: buildLocalizedAlternates(locale, `/fabrics/${cat.slug}`, company.locales),
    openGraph: { title, description, type: "website" },
  };
}

export default function FabricCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FabricCategoryContent params={params} />
    </Suspense>
  );
}

async function FabricCategoryContent({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const [cat, dict, allCategories, products, applications, finishedProducts] =
    await Promise.all([
      getLiveCategory(category, locale),
      getLiveDictionary(locale),
      getLiveCategories(locale),
      getLiveProducts(locale, category),
      getLiveApplications(locale),
      getLiveFinishedProducts(locale),
    ]);

  if (!cat) notFound();

  const regionalHubs = applications.filter(
    (a) => a.isRegional && a.recommendedCategories.includes(cat.slug)
  );
  const relatedFinished = cat.relatedFinishedSlugs
    .map((slug) => finishedProducts.find((f) => f.slug === slug))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const categoryHeading = cat.seoH1 ?? cat.name;
  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.productPage.whatsappMessageTemplate.replace("{product}", cat.name),
    company.whatsappDigits
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
    { name: cat.name, url: localizePath(locale, `/fabrics/${cat.slug}`) },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Category Header */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <Link href={localizePath(locale, "/fabrics")} className="hover:text-[#0071BC]">
              {dict.nav.fabrics}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{cat.name}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
                {dict.home.fabricsEyebrow} • #{String(cat.sortOrder).padStart(2, "0")}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
                {categoryHeading}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-700">{cat.intro}</p>

              {cat.verifiedNote ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#0071BC]/20 bg-[#0071BC]/5 p-4 text-xs leading-relaxed text-[#0A2540]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                  <span>{cat.verifiedNote}</span>
                </div>
              ) : null}

              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(cat.name)}`
                  )}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F5821F] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C]"
                >
                  <span>
                    {dict.categoryPage.enquireCategoryCta} {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ category: cat.slug }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.common.enquireWhatsApp}</span>
                </AnalyticsActionLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <FabricVisual
                imageUrl={cat.imageUrl}
                pattern={cat.pattern}
                label={`${cat.name} textile swatch`}
                badgeText={dict.common.awaitingPhotoLabel}
                logoUrl={company.logoUrl}
                brandName={company.brandName}
                className="rounded-2xl shadow-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Regional SEO Category Paragraph */}
      {cat.regionalCopy ? (
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
              <h2 className="text-base font-bold text-[#0A2540]">
                {dict.categoryPage.regionalApplicationsHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {cat.regionalCopy}
              </p>
              <p className="mt-3 text-xs text-slate-500">{dict.categoryPage.regionalDisclaimer}</p>

              {regionalHubs.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {regionalHubs.map((hub) => (
                    <Link
                      key={hub.slug}
                      href={localizePath(locale, `/applications/${hub.slug}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0071BC] hover:border-[#0071BC]"
                    >
                      <span>{hub.title}</span>
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Qualities & Product Cards */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#0A2540]">
                {dict.categoryPage.qualitiesHeading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{cat.shortTagline}</p>
            </div>
          </div>

          {cat.listedQualities.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {cat.listedQualities.map((qName) => (
                <span
                  key={qName}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#0A2540]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0071BC]" aria-hidden="true" />
                  <span>{qName}</span>
                </span>
              ))}
            </div>
          ) : null}

          {products.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((prod) => (
                <div
                  key={prod.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-shadow hover:shadow-md"
                >
                  <Link
                    href={localizePath(
                      locale,
                      `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                    )}
                  >
                    <FabricVisual
                      imageUrl={prod.images.main}
                      pattern={prod.pattern}
                      label={prod.tradeName}
                      badgeText={dict.common.awaitingPhotoLabel}
                      logoUrl={company.logoUrl}
                      brandName={company.brandName}
                      aspectClass="aspect-[16/10]"
                      className="border-x-0 border-t-0"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#0A2540]">
                        <Link
                          href={localizePath(
                            locale,
                            `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                          )}
                          className="hover:text-[#0071BC]"
                        >
                          {prod.tradeName}
                        </Link>
                      </h3>
                      {prod.canonicalCategory !== cat.slug ? (
                        <span className="shrink-0 rounded bg-[#0071BC]/10 px-2 py-0.5 text-[10px] font-bold text-[#0071BC]">
                          {dict.productPage.crossCategoriesHeading}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {prod.shortSummary}
                    </p>

                    {prod.applications.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {prod.applications.slice(0, 3).map((app) => (
                          <span
                            key={app}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {app}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <Link
                        href={localizePath(
                          locale,
                          `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                        )}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#0071BC] hover:underline"
                      >
                        <span>{dict.common.viewSpecifications}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      </Link>
                      <Link
                        href={localizePath(
                          locale,
                          `/contact-us?product=${encodeURIComponent(prod.tradeName)}`
                        )}
                        className="text-xs font-semibold text-[#F5821F] hover:underline"
                      >
                        {dict.nav.requestQuote}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
              {dict.common.emptyCatalogLabel}
            </div>
          )}

          {relatedFinished.length > 0 ? (
            <div className="mt-12 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#0A2540]">
                {dict.categoryPage.relatedFinishedHeading}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedFinished.map((fin) => (
                  <Link
                    key={fin.slug}
                    href={localizePath(locale, `/finished-textile-products/${fin.slug}`)}
                    className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#0071BC]"
                  >
                    <div>
                      <h3 className="text-base font-bold text-[#0A2540] group-hover:text-[#0071BC]">
                        {fin.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{fin.shortDesc}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#0071BC] rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Sibling Category Quick Navigator */}
      <section className="bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            {dict.common.backToFabrics}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {allCategories.map((sibling) => (
              <Link
                key={sibling.slug}
                href={localizePath(locale, `/fabrics/${sibling.slug}`)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sibling.slug === cat.slug
                    ? "bg-[#0A2540] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0071BC] hover:text-[#0071BC]"
                }`}
              >
                {sibling.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
