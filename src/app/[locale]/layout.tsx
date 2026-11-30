import React from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import Script from "next/script";
import "@/app/globals.css";
import {
  LOCALES,
  getLocaleMeta,
  isValidLocale,
  type Locale,
} from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import {
  getLiveCategories,
  getLiveCompany,
  getLiveFinishedProducts,
  getLiveProducts,
} from "@/lib/catalog-data";
import { buildLocalBusinessJsonLd, buildOrganizationJsonLd } from "@/lib/seo";

const inter = localFont({
  src: [
    { path: "../fonts/inter-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = localFont({
  src: [
    {
      path: "../fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "../fonts/plus-jakarta-sans-latin-wght-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

const notoArabic = localFont({
  src: [
    {
      path: "../fonts/noto-sans-arabic-arabic-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-arabic",
  display: "swap",
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const company = await getLiveCompany();
  const extraCodes = company.locales.map((l) => l.code);
  const activeLocale: Locale = isValidLocale(locale, extraCodes) ? locale : "en";
  const dict = await getLiveDictionary(activeLocale);

  return {
    metadataBase: new URL(company.siteUrl),
    title: {
      default: dict.home.seoTitle,
      template: "%s",
    },
    description: dict.home.seoDescription,
    ...(company.gscVerificationToken
      ? { verification: { google: company.gscVerificationToken } }
      : {}),
    openGraph: {
      type: "website",
      siteName: company.brandName,
      title: dict.home.seoTitle,
      description: dict.home.seoDescription,
      locale: activeLocale,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.home.seoTitle,
      description: dict.home.seoDescription,
    },
  };
}

export default async function LocaleRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const company = await getLiveCompany();
  const extraCodes = company.locales.map((l) => l.code);
  if (!isValidLocale(locale, extraCodes)) {
    notFound();
  }

  const meta = getLocaleMeta(locale, company.locales);
  const [dict, visibilityPayload, categories, finishedProducts, allProducts] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
    getLiveCategories(locale),
    getLiveFinishedProducts(locale),
    getLiveProducts(locale),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);

  const gaId = company.gaMeasurementId;
  const orgJsonLd = buildOrganizationJsonLd(company.raw, company.locales);
  const localBusinessJsonLd = buildLocalBusinessJsonLd(company.raw);

  const navCategories = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    productCount: allProducts.filter(
      (p) => p.canonicalCategory === c.slug || p.crossLinkedCategories.includes(c.slug)
    ).length,
  }));
  const navFinished = finishedProducts.map((f) => ({ slug: f.slug, name: f.name }));
  const companyInfo = {
    brandName: company.brandName,
    establishedYear: company.establishedYear,
    address: company.address,
    logoUrl: company.logoUrl,
    primaryEmail: company.primaryEmail,
    phoneDisplay: company.mobile,
    phoneHref: company.phoneHref,
    whatsappDigits: company.whatsappDigits,
    cataloguePdfUrl: company.cataloguePdfUrl,
  };

  return (
    <html
      lang={meta.code}
      dir={meta.dir}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-white text-slate-900">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0A2540] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {dict.common.skipToContent}
        </a>

        <Header
          locale={locale}
          dict={dict}
          categories={navCategories}
          finishedProducts={navFinished}
          dynamicLocales={company.locales}
          visibility={vis}
          companyInfo={companyInfo}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer
          locale={locale}
          dict={dict}
          categories={navCategories}
          finishedProducts={navFinished}
          visibility={vis}
          companyInfo={companyInfo}
        />
        {vis.floatingWhatsApp ? (
          <FloatingWhatsApp
            label={dict.common.enquireWhatsApp}
            defaultMessage={dict.contactDetails.whatsappDefaultMessage}
            whatsappDigits={company.whatsappDigits}
          />
        ) : null}
      </body>
    </html>
  );
}
