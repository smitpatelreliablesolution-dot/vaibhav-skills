import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MessageCircle, ShieldCheck } from "lucide-react";
import {
  FABRIC_PRODUCTS,
  getCategoryBySlug,
  getProductBySlug,
} from "@/data/catalog";
import { buildWhatsAppUrl } from "@/data/company";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import {
  buildBreadcrumbJsonLd,
  buildLocalizedAlternates,
  buildProductJsonLd,
} from "@/lib/seo";
import { TextileSwatchArt } from "@/components/TextileSwatchArt";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";
import { API_BASE_URL } from "@/lib/api-client";

// Helper to safely fetch JSON — skips relative URLs (server components need absolute)
async function safeFetchJSON<T = unknown>(url: string): Promise<T | null> {
  if (!url || url.startsWith("/")) return null;
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// Dynamic rendering — no static params
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};

  // Try API
  const apiData = await safeFetchJSON<{ product: Record<string, unknown> }>(
    `${API_BASE_URL}/api/v1/products/${slug}`
  );
  const apiProd = apiData?.product as Record<string, unknown> | null;

  // Static fallback
  const staticProd = getProductBySlug(slug);
  if (!apiProd && !staticProd) return {};

  const tradeName =
    (apiProd?.tradeName as string) ??
    staticProd?.tradeName ??
    slug;

  const canonicalCategory =
    (apiProd?.canonicalCategory as string) ??
    staticProd?.canonicalCategory ??
    "";

  const apiTranslations =
    (apiProd?.translations as Record<string, Record<string, string>>) ?? {};

  const description =
    apiTranslations[locale]?.seoDescription ??
    apiTranslations["en"]?.seoDescription ??
    (apiProd?.seoDescription as string) ??
    staticProd?.seoDescription[locale as Locale] ??
    "";

  const title = `${tradeName} Fabric Manufacturer | Vaibhav Silks`;
  const canonicalPath = `/fabrics/${canonicalCategory}/${slug}`;

  return {
    title,
    description,
    alternates: buildLocalizedAlternates(locale, canonicalPath),
    openGraph: { title, description, type: "website" },
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  // Fetch product from API
  const apiProdData = await safeFetchJSON<{ product: Record<string, unknown> }>(
    `${API_BASE_URL}/api/v1/products/${slug}`
  );
  const apiProd = apiProdData?.product as Record<string, unknown> | null;

  // Static fallback
  const staticProd = getProductBySlug(slug);
  if (!apiProd && !staticProd) notFound();

  const dict = await getLiveDictionary(locale as Locale);

  // Helpers for localized text
  const apiTranslations =
    (apiProd?.translations as Record<string, Record<string, string | string[]>>) ?? {};

  function getLocalizedStr(key: string, staticVal?: string): string {
    return (
      (apiTranslations[locale]?.[key] as string | undefined) ??
      (apiTranslations["en"]?.[key] as string | undefined) ??
      staticVal ??
      ""
    );
  }

  function getLocalizedArr(key: string, staticVal?: string[]): string[] {
    const v =
      (apiTranslations[locale]?.[key] as string[] | undefined) ??
      (apiTranslations["en"]?.[key] as string[] | undefined) ??
      staticVal ??
      [];
    return Array.isArray(v) ? v : [];
  }

  const tradeName =
    (apiProd?.tradeName as string) ?? staticProd?.tradeName ?? slug;

  const canonicalCategory =
    (apiProd?.canonicalCategory as string) ?? staticProd?.canonicalCategory ?? category;

  // Enforce canonical URL redirect
  if (category !== canonicalCategory) {
    permanentRedirect(
      localizePath(locale, `/fabrics/${canonicalCategory}/${slug}`)
    );
  }

  const pattern =
    ((apiProd?.pattern as string) ?? staticProd?.pattern ?? "chiffon") as Parameters<
      typeof TextileSwatchArt
    >[0]["pattern"];

  const shortSummary = getLocalizedStr(
    "shortSummary",
    staticProd?.shortSummary[locale as Locale]
  );
  const description = getLocalizedStr(
    "description",
    staticProd?.description[locale as Locale]
  );
  const applications = getLocalizedArr(
    "applications",
    staticProd?.applications[locale as Locale]
  );

  // Specs — from API or static
  const apiSpecs =
    (apiProd?.specs as Record<string, Record<string, string>>) ?? undefined;

  function getSpec(specKey: string, staticSpec?: string): string {
    return (
      apiSpecs?.[locale]?.[specKey] ??
      apiSpecs?.["en"]?.[specKey] ??
      staticProd?.specs[specKey as keyof typeof staticProd.specs]?.[locale as Locale] ??
      staticProd?.specs[specKey as keyof typeof staticProd.specs]?.["en"] ??
      staticSpec ??
      "—"
    );
  }

  // Cross-linked categories
  const crossLinkedCategories: string[] =
    (apiProd?.crossLinkedCategories as string[]) ??
    staticProd?.crossLinkedCategories ??
    [];

  const canonicalPath = `/fabrics/${canonicalCategory}/${slug}`;

  const whatsappMessage = dict.productPage.whatsappMessageTemplate.replace(
    "{product}",
    tradeName
  );
  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);
  const enquiryUrl = localizePath(
    locale,
    `/contact-us?product=${encodeURIComponent(tradeName)}`
  );

  const specRows: { label: string; value: string }[] = [
    {
      label: dict.productPage.specLabels.composition,
      value: getSpec("composition"),
    },
    { label: dict.productPage.specLabels.gsm, value: getSpec("gsm") },
    { label: dict.productPage.specLabels.width, value: getSpec("width") },
    { label: dict.productPage.specLabels.weave, value: getSpec("weave") },
    { label: dict.productPage.specLabels.finish, value: getSpec("finish") },
    { label: dict.productPage.specLabels.colours, value: getSpec("colours") },
    { label: dict.productPage.specLabels.packing, value: getSpec("packing") },
    { label: dict.productPage.specLabels.moq, value: getSpec("moq") },
    { label: dict.productPage.specLabels.delivery, value: getSpec("delivery") },
  ];

  // Fetch category for breadcrumb
  const apiCatData = await safeFetchJSON<{ category: Record<string, unknown> }>(
    `${API_BASE_URL}/api/v1/categories/${canonicalCategory}`
  );
  const apiCat = apiCatData?.category as Record<string, unknown> | null;
  const staticCat = getCategoryBySlug(canonicalCategory);
  const catTranslations =
    (apiCat?.translations as Record<string, Record<string, string>>) ?? {};
  const catName =
    catTranslations[locale]?.name ??
    catTranslations["en"]?.name ??
    staticCat?.name[locale as Locale] ??
    canonicalCategory;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
    {
      name: catName,
      url: localizePath(locale, `/fabrics/${canonicalCategory}`),
    },
    { name: tradeName, url: localizePath(locale, canonicalPath) },
  ]);

  const productJsonLd = buildProductJsonLd({
    name: tradeName,
    description: getLocalizedStr(
      "seoDescription",
      staticProd?.seoDescription[locale as Locale]
    ),
    url: localizePath(locale, canonicalPath),
    category: catName,
    material: getSpec("composition"),
  });

  return (
    <div className="bg-white pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-[#F8FAFC] py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <Link href={localizePath(locale, "/fabrics")} className="hover:text-[#0071BC]">
              {dict.nav.fabrics}
            </Link>
            <span>/</span>
            <Link
              href={localizePath(locale, `/fabrics/${canonicalCategory}`)}
              className="hover:text-[#0071BC]"
            >
              {catName}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{tradeName}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Hero */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* 3-View Fabric Showcase */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <TextileSwatchArt
                  pattern={pattern}
                  label={`${tradeName} - ${dict.productPage.galleryCaptions.main}`}
                  badgeText={`${dict.productPage.galleryCaptions.main} • ${dict.common.awaitingPhotoLabel}`}
                  aspectClass="aspect-[4/3]"
                  className="rounded-2xl shadow-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextileSwatchArt
                  pattern={pattern}
                  label={`${tradeName} - ${dict.productPage.galleryCaptions.texture}`}
                  badgeText={dict.productPage.galleryCaptions.texture}
                  aspectClass="aspect-[4/3]"
                  className="rounded-xl"
                />
                <TextileSwatchArt
                  pattern={pattern}
                  label={`${tradeName} - ${dict.productPage.galleryCaptions.drape}`}
                  badgeText={dict.productPage.galleryCaptions.drape}
                  aspectClass="aspect-[4/3]"
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Product Summary & B2B Action Panel */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0071BC]/20 bg-[#0071BC]/5 px-3 py-1 text-xs font-bold text-[#0071BC]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.productPage.canonicalBadge}</span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
                {tradeName}
              </h1>

              <p className="mt-2 text-base font-medium text-slate-600">
                {shortSummary}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {description}
              </p>

              {/* Cross-linked Categories */}
              {crossLinkedCategories.length > 0 ? (
                <div className="mt-6">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    {dict.productPage.crossCategoriesHeading}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {crossLinkedCategories.map((catSlugItem) => {
                      const linkedCat = getCategoryBySlug(catSlugItem);
                      const linkedName =
                        linkedCat?.name[locale as Locale] ?? catSlugItem;
                      return (
                        <Link
                          key={catSlugItem}
                          href={localizePath(locale, `/fabrics/${catSlugItem}`)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:border-[#0071BC] hover:text-[#0071BC]"
                        >
                          {linkedName}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Applications */}
              {applications.length > 0 ? (
                <div className="mt-6">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    {dict.productPage.applicationsHeading}
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {applications.map((app) => (
                      <li
                        key={app}
                        className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Primary B2B CTAs */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <AnalyticsActionLink
                  href={enquiryUrl}
                  eventName="product_enquiry"
                  eventParams={{ product: slug }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F5821F] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D96B0C]"
                >
                  <span>{dict.productPage.bulkEnquiryCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </AnalyticsActionLink>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ product: slug }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-6 py-3.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{dict.productPage.whatsappProductCta}</span>
                </AnalyticsActionLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications Table */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-[#0A2540]">{dict.productPage.specsHeading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {dict.productPage.specsSubheading}
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
            <dl className="divide-y divide-slate-200">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12 sm:gap-6 sm:px-6"
                >
                  <dt className="text-sm font-semibold text-[#0A2540] sm:col-span-4">
                    {row.label}
                  </dt>
                  <dd className="text-sm text-slate-700 sm:col-span-8">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
            <span>{dict.productPage.verificationNote}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
