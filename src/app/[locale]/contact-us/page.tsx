import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary, getSiteVisibility } from "@/i18n";
import { buildBreadcrumbJsonLd, buildLocalizedAlternates } from "@/lib/seo";
import { buildResolvedVisibilityMap } from "@/lib/visibility";
import { buildLiveWhatsAppUrl, getLiveCompany } from "@/lib/catalog-data";
import { EnquiryForm } from "@/components/EnquiryForm";
import { AnalyticsActionLink } from "@/components/AnalyticsActionLink";
import { EmailLink } from "@/components/EmailLink";
import { PageSkeleton } from "@/components/PageSkeleton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) return {};
  const dict = await getLiveDictionary(locale);

  return {
    title: dict.enquiryForm.pageSeoTitle,
    description: dict.enquiryForm.pageSeoDescription,
    alternates: buildLocalizedAlternates(locale, "/contact-us", company.locales),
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
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();
  const [dict, visibilityPayload] = await Promise.all([
    getLiveDictionary(locale),
    getSiteVisibility(),
  ]);
  const vis = buildResolvedVisibilityMap(visibilityPayload);
  const showSidebar = vis.contactOfficeCard || vis.contactDirectChannels;
  const whatsappUrl = buildLiveWhatsAppUrl(
    dict.contactDetails.whatsappDefaultMessage,
    company.whatsappDigits
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.common.breadcrumbHome, url: localizePath(locale, "/") },
    { name: dict.nav.contact, url: localizePath(locale, "/contact-us") },
  ]);

  return (
    <div className="bg-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Executive Page Header Band */}
      <section className="border-b border-slate-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-500">
            <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
              {dict.common.breadcrumbHome}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0A2540]">{dict.nav.contact}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-6 bg-[#F5821F]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.14em] text-[#0A2540]/80 uppercase">
                {dict.nav.contact}
              </p>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
              {dict.enquiryForm.pageH1}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {dict.enquiryForm.pageSubtitle}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 15-field Enquiry Form */}
          {vis.contactForm ? (
            <div className={showSidebar ? "lg:col-span-8" : "lg:col-span-12"}>
              <Suspense
                fallback={
                  <div className="h-96 animate-pulse rounded-md border border-slate-200 bg-white p-8" />
                }
              >
                <EnquiryForm locale={locale} dict={dict} />
              </Suspense>
            </div>
          ) : null}

          {/* Official Address & Direct Channels */}
          {showSidebar ? (
            <aside className={vis.contactForm ? "space-y-6 lg:col-span-4" : "space-y-6 max-w-2xl lg:col-span-12"}>
              {vis.contactOfficeCard ? (
                <div className="rounded-md border-t-4 border-t-[#F5821F] bg-[#0A2540] p-6 text-white shadow-xs">
                  <h2 className="text-base font-bold text-white">
                    {dict.contactDetails.officeCardTitle}
                  </h2>
                  <div className="mt-4 flex items-start gap-3 text-sm text-slate-200">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#F5821F]" aria-hidden="true" />
                    <address className="not-italic leading-relaxed">
                      <strong className="block text-white">{company.brandName}</strong>
                      <span className="whitespace-pre-line text-slate-300">{company.address}</span>
                    </address>
                  </div>
                  {dict.common.noMillClaimNote ? (
                    <p className="mt-5 rounded-sm border border-white/15 bg-white/[0.06] p-3 text-xs leading-relaxed text-slate-300">
                      {dict.common.noMillClaimNote}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {vis.contactDirectChannels ? (
                <div className="rounded-md border border-slate-200 bg-white p-6 shadow-xs">
                  <h2 className="text-base font-bold text-[#0A2540]">
                    {dict.contactDetails.directChannelsTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{dict.contactDetails.exportEmailsNote}</p>

                  <div className="mt-4 space-y-3 text-sm">
                    <AnalyticsActionLink
                      href={company.phoneHref}
                      eventName="phone_click"
                      eventParams={{ location: "contact_card" }}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                    >
                      <Phone className="h-4 w-4 text-[#0071BC]" aria-hidden="true" />
                      <span dir="ltr">{company.mobile}</span>
                    </AnalyticsActionLink>

                    <EmailLink
                      email={company.primaryEmail}
                      locale={locale}
                      analyticsLocation="contact_card"
                      className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                    >
                      <Mail className="h-4 w-4 text-[#0071BC]" aria-hidden="true" />
                      <span dir="ltr">{company.primaryEmail}</span>
                    </EmailLink>

                    <AnalyticsActionLink
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      eventName="whatsapp_click"
                      eventParams={{ location: "contact_card" }}
                      className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{dict.contactDetails.whatsappDirectCta}</span>
                    </AnalyticsActionLink>
                  </div>
                </div>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
