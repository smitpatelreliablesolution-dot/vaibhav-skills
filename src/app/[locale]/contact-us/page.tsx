import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { COMPANY, buildWhatsAppUrl } from "@/data/company";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { EnquiryForm } from "@/components/EnquiryForm";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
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
    title: dict.enquiryForm.pageSeoTitle,
    description: dict.enquiryForm.pageSeoDescription,
    alternates: buildLocalizedAlternates(locale, "/contact-us"),
  };
}

export default function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ContactContent params={params} />
    </Suspense>
  );
}

async function ContactContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);
  const whatsappUrl = buildWhatsAppUrl(dict.contactDetails.whatsappDefaultMessage);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.contact, url: localizePath(locale, "/contact-us") },
  ]);

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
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
          <span className="font-semibold text-[#0A2540]">{dict.nav.contact}</span>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold text-[#0A2540] sm:text-4xl">
            {dict.enquiryForm.pageH1}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {dict.enquiryForm.pageSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 15-field Enquiry Form */}
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-8" />
              }
            >
              <EnquiryForm locale={locale} dict={dict} />
            </Suspense>
          </div>

          {/* Official Address & Direct Channels */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#0A2540]">
                {dict.contactDetails.officeCardTitle}
              </h2>
              <div className="mt-4 flex items-start gap-3 text-sm text-slate-700">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#F5821F]" aria-hidden="true" />
                <address className="not-italic leading-relaxed">
                  <strong className="block text-[#0A2540]">{COMPANY.brandName}</strong>
                  {COMPANY.address.line1}
                  <br />
                  {COMPANY.address.line2}
                  <br />
                  {COMPANY.address.cityPostal}
                  <br />
                  {COMPANY.address.country}
                </address>
              </div>
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                {dict.common.noMillClaimNote}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#0A2540]">
                {dict.contactDetails.directChannelsTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{dict.contactDetails.exportEmailsNote}</p>

              <div className="mt-4 space-y-3 text-sm">
                <AnalyticsActionLink
                  href={COMPANY.contact.phoneHref}
                  eventName="phone_click"
                  eventParams={{ location: "contact_card" }}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                >
                  <Phone className="h-4 w-4 text-[#0071BC]" aria-hidden="true" />
                  <span dir="ltr">{COMPANY.contact.phoneDisplay}</span>
                </AnalyticsActionLink>

                <AnalyticsActionLink
                  href={`mailto:${COMPANY.contact.primaryEmail}`}
                  eventName="email_click"
                  eventParams={{ location: "contact_card" }}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                >
                  <Mail className="h-4 w-4 text-[#0071BC]" aria-hidden="true" />
                  <span dir="ltr">{COMPANY.contact.primaryEmail}</span>
                </AnalyticsActionLink>

                <AnalyticsActionLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="whatsapp_click"
                  eventParams={{ location: "contact_card" }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactDetails.whatsappDirectCta}</span>
                </AnalyticsActionLink>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
