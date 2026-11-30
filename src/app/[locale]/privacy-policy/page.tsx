import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localizePath } from "@/i18n/config";
import { getLiveDictionary } from "@/i18n";
import { buildLocalizedAlternates } from "@/lib/seo";
import { getLiveCompany } from "@/lib/catalog-data";
import { EmailLink, RichEmailText } from "@/components/EmailLink";
import { PageSkeleton } from "@/components/PageSkeleton";

function interpolateCompanyTokens(
  template: string,
  company: {
    brandName: string;
    address: string;
    primaryEmail: string;
    additionalEmail: string;
  }
) {
  return template
    .replaceAll("{brandName}", company.brandName)
    .replaceAll("{address}", company.address)
    .replaceAll("{primaryEmail}", company.primaryEmail)
    .replaceAll("{additionalEmail}", company.additionalEmail);
}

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
    title: `${dict.privacyPage.seoTitle} | ${company.brandName}`,
    description: `${company.brandName} — ${dict.privacyPage.seoDescription}`,
    alternates: buildLocalizedAlternates(locale, "/privacy-policy", company.locales),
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
  const company = await getLiveCompany();
  if (!isValidLocale(locale, company.locales.map((l) => l.code))) notFound();
  const dict = await getLiveDictionary(locale);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link href={localizePath(locale, "/")} className="hover:text-[#0071BC]">
            {dict.common.breadcrumbHome}
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#0A2540]">{dict.privacyPage.h1}</span>
        </nav>

        <h1 className="text-3xl font-extrabold text-[#0A2540]">{dict.privacyPage.h1}</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            <RichEmailText
              text={interpolateCompanyTokens(dict.privacyPage.paragraph1, company)}
              locale={locale}
              analyticsLocation="privacy_policy"
            />
          </p>
          <p>
            <RichEmailText
              text={interpolateCompanyTokens(dict.privacyPage.paragraph2, company)}
              locale={locale}
              analyticsLocation="privacy_policy"
            />
          </p>
          <p>
            {dict.privacyPage.paragraph3Prefix}{" "}
            <EmailLink
              email={company.primaryEmail}
              locale={locale}
              analyticsLocation="privacy_policy"
              className="font-semibold text-[#0071BC] underline-offset-2 hover:underline"
            />
            .
          </p>
        </div>
      </div>
    </div>
  );
}
