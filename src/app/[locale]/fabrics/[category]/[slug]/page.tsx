import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, MessageCircle, ShieldCheck } from "lucide-react";
import { FABRIC_PRODUCTS } from "@/data/catalog";
import { LOCALES, isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import {
  buildBreadcrumbJsonLd,
  buildLocalizedAlternates,
  buildProductJsonLd,
} from "@/lib/seo";
import {
  buildLiveWhatsAppUrl,
  getLiveCategories,
  getLiveCategory,
  getLiveCompany,
  getLiveProduct,
} from "@/lib/catalog-data";
import { FabricVisual } from "@/components/FabricVisual";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export function generateStaticParams() {
  const params: { locale: string; category: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    for (const product of FABRIC_PRODUCTS) {
      params.push({
        locale,
        category: product.canonicalCategory,
        slug: product.slug,
      });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};

  const [product, dict] = await Promise.all([
    getLiveProduct(slug, locale),
    getLiveDictionary(locale),
  ]);
  if (!product) return {};

  const title = `${product.tradeName} — ${dict.categoryPage.titleSuffix}`;
  const canonicalPath = `/fabrics/${product.canonicalCategory}/${product.slug}`;

  return {
    title,
    description: product.seoDescription,
    alternates: buildLocalizedAlternates(locale, canonicalPath, company.locales),
    openGraph: {
      title,
      description: product.seoDescription,
      type: "website",
    },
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
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();

  const product = await getLiveProduct(slug, locale);
  if (!product) notFound();

  if (category !== product.canonicalCategory) {
    permanentRedirect(
      localizePath(locale, `/fabrics/${product.canonicalCategory}/${product.slug}`)
    );
  }

  const [dict, visibilityPayload, canonicalCategory, allCategories] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
    getLiveCategory(product.canonicalCategory, locale),
    getLiveCategories(locale),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const canonicalPath = `/fabrics/${product.canonicalCategory}/${product.slug}`;

  const whatsappMessage = dict.productPage.whatsappMessageTemplate.replace(
    "{product}",
    product.tradeName
  );
  const whatsappUrl = buildLiveWhatsAppUrl(whatsappMessage, company.whatsappDigits);
  const enquiryUrl = localizePath(
    locale,
    `/contact-us?product=${encodeURIComponent(product.tradeName)}`
  );

  const specRows: { label: string; value: string }[] = [
    { label: dict.productPage.specLabels.composition, value: product.specs.composition },
    { label: dict.productPage.specLabels.gsm, value: product.specs.gsm },
    { label: dict.productPage.specLabels.width, value: product.specs.width },
    { label: dict.productPage.specLabels.weave, value: product.specs.weave },
    { label: dict.productPage.specLabels.finish, value: product.specs.finish },
    { label: dict.productPage.specLabels.colours, value: product.specs.colours },
    { label: dict.productPage.specLabels.packing, value: product.specs.packing },
    { label: dict.productPage.specLabels.moq, value: product.specs.moq },
    { label: dict.productPage.specLabels.delivery, value: product.specs.delivery },
  ];

  const catName = canonicalCategory?.name ?? product.canonicalCategory;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.fabrics, url: localizePath(locale, "/fabrics") },
    { name: catName, url: localizePath(locale, `/fabrics/${product.canonicalCategory}`) },
    { name: product.tradeName, url: localizePath(locale, canonicalPath) },
  ]);

  const productJsonLd = buildProductJsonLd({
    name: product.tradeName,
    description: product.seoDescription,
    url: localizePath(locale, canonicalPath),
    category: catName,
    material: product.specs.composition,
    image: product.images.main,
    brandName: company.brandName,
    siteUrl: company.siteUrl,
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
              href={localizePath(locale, `/fabrics/${product.canonicalCategory}`)}
              className="hover:text-[#0071BC]"
            >
              {catName}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{product.tradeName}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Hero */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* 3-View Fabric Showcase */}
            {vis.mediaProductGallery ? (
              <div className="space-y-4 lg:col-span-6">
                <div>
                  <FabricVisual
                    imageUrl={product.images.main}
                    pattern={product.pattern}
                    label={`${product.tradeName} - ${dict.productPage.galleryCaptions.main}`}
                    badgeText={dict.productPage.galleryCaptions.main}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[4/3]"
                    className="rounded-md border border-slate-200 shadow-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FabricVisual
                    imageUrl={product.images.texture}
                    pattern={product.pattern}
                    label={`${product.tradeName} - ${dict.productPage.galleryCaptions.texture}`}
                    badgeText={dict.productPage.galleryCaptions.texture}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[4/3]"
                    className="rounded-md border border-slate-200"
                  />
                  <FabricVisual
                    imageUrl={product.images.drape}
                    pattern={product.pattern}
                    label={`${product.tradeName} - ${dict.productPage.galleryCaptions.drape}`}
                    badgeText={dict.productPage.galleryCaptions.drape}
                    logoUrl={company.logoUrl}
                    brandName={company.brandName}
                    aspectClass="aspect-[4/3]"
                    className="rounded-md border border-slate-200"
                  />
                </div>
              </div>
            ) : null}

            {/* Product Summary & B2B Action Panel */}
            <div className={vis.mediaProductGallery ? "lg:col-span-6" : "max-w-4xl lg:col-span-12"}>
              <div className="inline-flex items-center gap-2 border-s-2 border-[#F5821F] ps-2.5 text-xs font-bold tracking-[0.12em] text-[#0A2540] uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0071BC]" aria-hidden="true" />
                <span>{dict.productPage.canonicalBadge}</span>
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
                {product.tradeName}
              </h1>

              <p className="mt-2 text-base font-medium text-slate-600">
                {product.shortSummary}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-slate-700 sm:text-base">
                {product.description}
              </p>

              {/* Cross-linked Categories */}
              {vis.productApplications && product.crossLinkedCategories.length > 0 ? (
                <div className="mt-6">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    {dict.productPage.crossCategoriesHeading}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.crossLinkedCategories.map((catSlugItem) => {
                      const linkedCat = allCategories.find((c) => c.slug === catSlugItem);
                      if (!linkedCat) return null;
                      return (
                        <Link
                          key={linkedCat.slug}
                          href={localizePath(locale, `/fabrics/${linkedCat.slug}`)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:border-[#0071BC] hover:text-[#0071BC]"
                        >
                          {linkedCat.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Applications */}
              {vis.productApplications && product.applications.length > 0 ? (
                <div className="mt-6">
                  <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    {dict.productPage.applicationsHeading}
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {product.applications.map((app) => (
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
                  eventParams={{ product: product.slug }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#0A2540] px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0071BC]"
                >
                  <span>{dict.productPage.bulkEnquiryCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </AnalyticsActionLink>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ product: product.slug }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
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
      {vis.productSpecsTable ? (
        <section className="border-t border-slate-200 bg-[#F8FAFC] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold text-[#0A2540]">{dict.productPage.specsHeading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {dict.productPage.specsSubheading}
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xs">
              <div className="border-b border-[#0A2540] bg-[#0A2540] px-5 py-3 text-xs font-bold tracking-[0.12em] text-white uppercase sm:px-6">
                {dict.productPage.specsHeading}
              </div>
              <dl className="divide-y divide-slate-200">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 px-5 py-3.5 odd:bg-white even:bg-[#F8FAFC] sm:grid-cols-12 sm:gap-6 sm:px-6"
                  >
                    <dt className="text-sm font-semibold text-[#0A2540] sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd className="text-sm text-slate-700 sm:col-span-8">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {dict.productPage.verificationNote ? (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
                <span>{dict.productPage.verificationNote}</span>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
