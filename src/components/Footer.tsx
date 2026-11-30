"use client";

import React from "react";
import Link from "next/link";
import { FileDown, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { EmailLink } from "./EmailLink";
import { COMPANY } from "@/data/company";
import { localizePath, type Locale } from "@/i18n/config";
import { formatEstablishedYear, formatLocalizedNumber } from "@/i18n/format";
import type { Dictionary } from "@/i18n/types";
import type { NavCategoryItem, NavFinishedItem } from "./Header";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface FooterVisibilityProps {
  footerBrandSummary?: boolean;
  footerFabricsLinks?: boolean;
  footerSolutionsLinks?: boolean;
  footerContactColumn?: boolean;
  footerDisclaimerNote?: boolean;
}

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
  categories: NavCategoryItem[];
  finishedProducts: NavFinishedItem[];
  visibility?: FooterVisibilityProps;
  companyInfo?: {
    brandName: string;
    establishedYear?: number;
    address?: string;
    logoUrl?: string | null;
    primaryEmail: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappDigits: string;
    cataloguePdfUrl: string | null;
  };
}

export function Footer({
  locale,
  dict,
  categories,
  finishedProducts,
  visibility,
  companyInfo,
}: FooterProps) {
  const showBrand = visibility?.footerBrandSummary !== false;
  const showFabricsCol = visibility?.footerFabricsLinks !== false;
  const showSolutionsCol = visibility?.footerSolutionsLinks !== false;
  const showContactCol = visibility?.footerContactColumn !== false;
  const showDisclaimer = visibility?.footerDisclaimerNote !== false;
  const activeColsCount = [showBrand, showFabricsCol, showSolutionsCol, showContactCol].filter(
    Boolean
  ).length;
  const lgColsClass =
    activeColsCount <= 1
      ? "lg:grid-cols-1"
      : activeColsCount === 2
        ? "lg:grid-cols-2"
        : activeColsCount === 3
          ? "lg:grid-cols-3"
          : "lg:grid-cols-4";

  if (activeColsCount === 0 && !showDisclaimer) {
    return null;
  }
  const brandName = companyInfo?.brandName || COMPANY.brandName;
  const establishedSubtitle = formatEstablishedYear(
    dict.common.establishedBadge,
    companyInfo?.establishedYear || COMPANY.establishedYear,
    locale
  );
  const addressText = companyInfo?.address || COMPANY.address.full;
  const logoUrl = companyInfo?.logoUrl || null;
  const primaryEmail = companyInfo?.primaryEmail || COMPANY.contact.primaryEmail;
  const phoneDisplay = companyInfo?.phoneDisplay || COMPANY.contact.phoneDisplay;
  const phoneHref = companyInfo?.phoneHref || COMPANY.contact.phoneHref;
  const whatsappDigits = companyInfo?.whatsappDigits || COMPANY.contact.whatsappNumber;
  const cataloguePdfUrl = companyInfo?.cataloguePdfUrl || null;
  const copyrightText =
    brandName !== COMPANY.brandName
      ? dict.common.copyright.replaceAll(COMPANY.brandName, brandName)
      : dict.common.copyright;

  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    dict.contactDetails.whatsappDefaultMessage
  )}`;

  return (
    <footer className="border-t border-slate-200 bg-[#0A2540] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {activeColsCount > 0 ? (
          <div
            className={`grid grid-cols-1 gap-10 text-center md:grid-cols-2 md:text-start ${lgColsClass}`}
          >
            {/* Brand Summary */}
            {showBrand ? (
              <div className="flex flex-col items-center space-y-4 md:items-start">
                <div className="text-start">
                  <BrandLogo
                    variant="footer"
                    brandName={brandName}
                    logoUrl={logoUrl}
                    subtitle={establishedSubtitle}
                  />
                </div>
                {dict.footer.companySummary ? (
                  <p className="max-w-md text-sm leading-relaxed text-slate-300 md:max-w-none">
                    {dict.footer.companySummary}
                  </p>
                ) : null}
                {dict.common.noMillClaimNote ? (
                  <p className="max-w-md rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed text-slate-300 md:max-w-none">
                    {dict.common.noMillClaimNote}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* 13 Fabric Categories Links */}
            {showFabricsCol ? (
              <div>
                <h2 className="text-xs font-bold tracking-wider text-white uppercase">
                  {dict.footer.fabricsColTitle} ({formatLocalizedNumber(categories.length, locale)})
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
                  {categories.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={localizePath(locale, `/fabrics/${cat.slug}`)}
                        className="text-slate-300 transition-colors hover:text-[#F5821F]"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Finished Products & Regional Export */}
            {showSolutionsCol ? (
              <div>
                <h2 className="text-xs font-bold tracking-wider text-white uppercase">
                  {dict.footer.solutionsColTitle} ({formatLocalizedNumber(finishedProducts.length, locale)})
                </h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {finishedProducts.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                        className="text-slate-300 transition-colors hover:text-[#F5821F]"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                  <li className="pt-2">
                    <Link
                      href={localizePath(locale, "/applications")}
                      className="font-medium text-white transition-colors hover:text-[#F5821F]"
                    >
                      {dict.nav.applications}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={localizePath(locale, "/export")}
                      className="font-medium text-white transition-colors hover:text-[#F5821F]"
                    >
                      {dict.nav.export}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={localizePath(locale, "/about-us")}
                      className="font-medium text-white transition-colors hover:text-[#F5821F]"
                    >
                      {dict.nav.about}
                    </Link>
                  </li>
                </ul>
              </div>
            ) : null}

            {/* Official Corporate Contact Details */}
            {showContactCol ? (
              <div>
                <h2 className="text-xs font-bold tracking-wider text-white uppercase">
                  {dict.footer.contactColTitle}
                </h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-col items-center gap-1.5 md:flex-row md:items-start md:gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                    <address className="not-italic leading-relaxed text-slate-300">
                      <strong className="block text-white">{brandName}</strong>
                      <span className="whitespace-pre-line">{addressText}</span>
                    </address>
                  </div>

                  <div className="flex items-center justify-center gap-2.5 md:justify-start">
                    <Phone className="h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                    <a
                      href={phoneHref}
                      onClick={() => trackAnalyticsEvent("phone_click", { location: "footer" })}
                      className="text-slate-200 hover:text-white"
                      dir="ltr"
                    >
                      {phoneDisplay}
                    </a>
                  </div>

                  <div className="flex items-center justify-center gap-2.5 md:justify-start">
                    <Mail className="h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                    <EmailLink
                      email={primaryEmail}
                      locale={locale}
                      analyticsLocation="footer"
                      className="text-slate-200 underline-offset-2 transition-colors hover:text-white hover:underline"
                    >
                      <span dir="ltr">{primaryEmail}</span>
                    </EmailLink>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2 pt-2 md:justify-start">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "footer" })}
                      className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-emerald-500/60 hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{dict.contactDetails.whatsappDirectCta}</span>
                    </a>

                    {cataloguePdfUrl ? (
                      <a
                        href={cataloguePdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackAnalyticsEvent("catalogue_download", { location: "footer" })
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                      >
                        <FileDown className="h-4 w-4" aria-hidden="true" />
                        <span>{dict.common.catalogueDownloadLabel}</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Bottom Legal Bar */}
        {showDisclaimer ? (
          <div
            className={`${
              activeColsCount > 0 ? "mt-12 border-t border-white/10 pt-6" : ""
            } flex flex-col items-center justify-between gap-4 text-center text-xs text-slate-400 md:flex-row md:items-center md:text-start`}
          >
            <div className="space-y-1">
              {copyrightText ? <p>{copyrightText}</p> : null}
              {dict.footer.approvalPreviewNotice ? (
                <p className="text-[11px] text-slate-400">{dict.footer.approvalPreviewNotice}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5">
              {dict.common.privacyLink ? (
                <Link href={localizePath(locale, "/privacy-policy")} className="hover:text-white">
                  {dict.common.privacyLink}
                </Link>
              ) : null}
              {dict.nav.requestQuote ? (
                <Link href={localizePath(locale, "/contact-us")} className="hover:text-white">
                  {dict.nav.requestQuote}
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
