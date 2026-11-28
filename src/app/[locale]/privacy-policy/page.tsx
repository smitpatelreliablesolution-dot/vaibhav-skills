import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localizePath, type Locale } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildLocalizedAlternates } from "@/lib/seo";
import { COMPANY } from "@/data/company";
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
    title: `${dict.common.privacyLink} | ${COMPANY.brandName}`,
    description: `${COMPANY.brandName} B2B commercial enquiry privacy and data handling notice.`,
    alternates: buildLocalizedAlternates(locale, "/privacy-policy"),
  };
}

export default function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PrivacyPolicyContent params={params} />
    </Suspense>
  );
}

async function PrivacyPolicyContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getLiveDictionary(locale as Locale);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
            {dict.common.breadcrumbHome}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{dict.common.privacyLink}</span>
        </nav>

        <h1 className="text-3xl font-extrabold text-[#0A2540]">{dict.common.privacyLink}</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            {COMPANY.brandName} ({COMPANY.address.full}) collects business contact details, fabric
            specifications and optional sample attachments submitted through our B2B enquiry forms
            solely to respond to wholesale and export quotation requests.
          </p>
          <p>
            Enquiry records are stored securely in our commercial enquiry database and routed to our
            official company desks ({COMPANY.contact.primaryEmail} and{" "}
            {COMPANY.contact.additionalEmail}). Personal details are never transmitted to Google
            Analytics or shared with unauthorized third parties.
          </p>
          <p>
            To update or request deletion of your business enquiry data, contact{" "}
            <a
              href={`mailto:${COMPANY.contact.primaryEmail}`}
              className="font-semibold text-[#0071BC] hover:underline"
            >
              {COMPANY.contact.primaryEmail}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
