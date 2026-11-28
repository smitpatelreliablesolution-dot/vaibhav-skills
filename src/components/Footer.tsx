"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { COMPANY, buildWhatsAppUrl } from "@/data/company";
import { FABRIC_CATEGORIES, FINISHED_PRODUCTS } from "@/data/catalog";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(dict.contactDetails.whatsappDefaultMessage);

  return (
    <footer className="border-t border-slate-200 bg-[#0A2540] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <BrandLogo variant="footer" subtitle={dict.common.establishedBadge} />
            <p className="text-sm leading-relaxed text-slate-300">
              {dict.footer.companySummary}
            </p>
            <p className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed text-slate-300">
              {dict.common.noMillClaimNote}
            </p>
          </div>

          {/* 13 Fabric Categories Links */}
          <div>
            <h2 className="text-xs font-bold tracking-wider text-white uppercase">
              {dict.footer.fabricsColTitle}
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {FABRIC_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={localizePath(locale, `/fabrics/${cat.slug}`)}
                    className="text-slate-300 transition-colors hover:text-[#F5821F]"
                  >
                    {cat.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Finished Products & Regional Export */}
          <div>
            <h2 className="text-xs font-bold tracking-wider text-white uppercase">
              {dict.footer.solutionsColTitle}
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {FINISHED_PRODUCTS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                    className="text-slate-300 transition-colors hover:text-[#F5821F]"
                  >
                    {item.name[locale]}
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

          {/* Official Corporate Contact Details */}
          <div>
            <h2 className="text-xs font-bold tracking-wider text-white uppercase">
              {dict.footer.contactColTitle}
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                <address className="not-italic leading-relaxed text-slate-300">
                  <strong className="block text-white">{COMPANY.brandName}</strong>
                  {COMPANY.address.line1}
                  <br />
                  {COMPANY.address.line2}
                  <br />
                  {COMPANY.address.cityPostal} {COMPANY.address.country}
                </address>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                <a
                  href={COMPANY.contact.phoneHref}
                  onClick={() => trackAnalyticsEvent("phone_click", { location: "footer" })}
                  className="text-slate-200 hover:text-white"
                  dir="ltr"
                >
                  {COMPANY.contact.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F5821F]" aria-hidden="true" />
                <a
                  href={`mailto:${COMPANY.contact.primaryEmail}`}
                  onClick={() => trackAnalyticsEvent("email_click", { location: "footer" })}
                  className="text-slate-200 hover:text-white"
                  dir="ltr"
                >
                  {COMPANY.contact.primaryEmail}
                </a>
              </div>

              <div className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "footer" })}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.contactDetails.whatsappDirectCta}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>{dict.common.copyright}</p>
            <p className="text-[11px] text-slate-400">{dict.footer.approvalPreviewNotice}</p>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href={localizePath(locale, "/privacy-policy")}
              className="hover:text-white"
            >
              {dict.common.privacyLink}
            </Link>
            <Link
              href={localizePath(locale, "/contact-us")}
              className="hover:text-white"
            >
              {dict.nav.requestQuote}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
