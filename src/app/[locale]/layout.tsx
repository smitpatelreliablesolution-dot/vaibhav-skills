import React from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import Script from "next/script";
import "@/app/globals.css";
import { LOCALES, LOCALE_META, isValidLocale, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { COMPANY } from "@/data/company";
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
  const activeLocale: Locale = isValidLocale(locale) ? locale : "en";
  const dict = await getLiveDictionary(activeLocale);

  return {
    metadataBase: new URL(COMPANY.contact.siteUrl),
    title: {
      default: dict.home.seoTitle,
      template: "%s",
    },
    description: dict.home.seoDescription,
    openGraph: {
      type: "website",
      siteName: COMPANY.brandName,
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
  if (!isValidLocale(locale)) {
    notFound();
  }

  const meta = LOCALE_META[locale];
  const dict = await getLiveDictionary(locale);
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const orgJsonLd = buildOrganizationJsonLd();
  const localBusinessJsonLd = buildLocalBusinessJsonLd();

  return (
    <html
      lang={meta.code}
      dir={meta.dir}
      className={`${inter.variable} ${jakarta.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900">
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

        <Header locale={locale} dict={dict} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer locale={locale} dict={dict} />
        <FloatingWhatsApp
          label={dict.common.enquireWhatsApp}
          defaultMessage={dict.contactDetails.whatsappDefaultMessage}
        />
      </body>
    </html>
  );
}
