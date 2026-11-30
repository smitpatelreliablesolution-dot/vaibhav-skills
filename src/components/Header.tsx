"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, FileDown, Mail, Menu, MessageCircle, Phone, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { EmailLink } from "./EmailLink";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { COMPANY } from "@/data/company";
import { localizePath, type Locale } from "@/i18n/config";
import { formatDynamicCount, formatEstablishedYear } from "@/i18n/format";
import type { Dictionary } from "@/i18n/types";
import type { ApiLocale } from "@/lib/api-client";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface NavCategoryItem {
  slug: string;
  name: string;
  productCount?: number;
}

export interface NavFinishedItem {
  slug: string;
  name: string;
}

interface HeaderVisibilityProps {
  headerTopBar?: boolean;
  headerLogo?: boolean;
  headerNav?: boolean;
  headerCataloguePdf?: boolean;
  headerQuoteBtn?: boolean;
}

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
  categories: NavCategoryItem[];
  finishedProducts: NavFinishedItem[];
  dynamicLocales?: ApiLocale[];
  visibility?: HeaderVisibilityProps;
  companyInfo?: {
    brandName?: string;
    establishedYear?: number;
    logoUrl?: string | null;
    primaryEmail: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappDigits: string;
    cataloguePdfUrl: string | null;
  };
}

export function Header({
  locale,
  dict,
  categories,
  finishedProducts,
  dynamicLocales = [],
  visibility,
  companyInfo,
}: HeaderProps) {
  const showTopBar = visibility?.headerTopBar !== false;
  const showLogo = visibility?.headerLogo !== false;
  const showNav = visibility?.headerNav !== false;
  const showCataloguePdf = visibility?.headerCataloguePdf !== false;
  const showQuoteBtn = visibility?.headerQuoteBtn !== false;
  const showMainRow = showLogo || showNav || showQuoteBtn;
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = companyInfo?.brandName || dict.common.brandFull;
  const establishedSubtitle = formatEstablishedYear(
    dict.common.establishedBadge,
    companyInfo?.establishedYear || COMPANY.establishedYear,
    locale
  );
  const logoUrl = companyInfo?.logoUrl || null;
  const primaryEmail = companyInfo?.primaryEmail || COMPANY.contact.primaryEmail;
  const phoneDisplay = companyInfo?.phoneDisplay || COMPANY.contact.phoneDisplay;
  const phoneHref = companyInfo?.phoneHref || COMPANY.contact.phoneHref;
  const whatsappDigits = companyInfo?.whatsappDigits || COMPANY.contact.whatsappNumber;
  const cataloguePdfUrl = companyInfo?.cataloguePdfUrl || null;

  const navItems = [
    { label: dict.nav.home, path: "/" },
    { label: dict.nav.about, path: "/about-us" },
    { label: dict.nav.fabrics, path: "/fabrics", hasFabricsDropdown: true },
    {
      label: dict.nav.finishedProducts,
      path: "/finished-textile-products",
      hasFinishedDropdown: true,
    },
    { label: dict.nav.applications, path: "/applications" },
    { label: dict.nav.export, path: "/export" },
    { label: dict.nav.contact, path: "/contact-us" },
  ];

  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    dict.contactDetails.whatsappDefaultMessage
  )}`;

  if (!showTopBar && !showMainRow) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Executive Utility Bar */}
      {showTopBar ? (
        <div className="border-b border-white/10 bg-[#0A2540] text-slate-200">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6 sm:py-2 sm:text-xs lg:px-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-2 font-semibold tracking-wide text-white">
                <span className="h-1.5 w-1.5 shrink-0 bg-[#F5821F]" aria-hidden="true" />
                <span>{establishedSubtitle}</span>
              </span>
              {dict.common.b2bBulkNotice ? (
                <>
                  <span className="hidden h-3 w-px bg-white/20 sm:inline-block" aria-hidden="true" />
                  <span className="hidden text-slate-300 md:inline">{dict.common.b2bBulkNotice}</span>
                </>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {showCataloguePdf && cataloguePdfUrl ? (
                <a
                  href={cataloguePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent("catalogue_download", { location: "top_bar" })}
                  className="hidden items-center gap-1 text-amber-300 transition-colors hover:text-white lg:inline-flex"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </a>
              ) : null}

              <EmailLink
                email={primaryEmail}
                locale={locale}
                analyticsLocation="top_bar"
                className="hidden items-center gap-1.5 text-slate-200 transition-colors hover:text-white hover:underline underline-offset-2 lg:inline-flex"
              >
                <Mail className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
                <span dir="ltr">{primaryEmail}</span>
              </EmailLink>

              <a
                href={phoneHref}
                onClick={() => trackAnalyticsEvent("phone_click", { location: "top_bar" })}
                className="hidden items-center gap-1.5 text-slate-200 transition-colors hover:text-white sm:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
                <span dir="ltr">{phoneDisplay}</span>
              </a>

              <LanguageSwitcher locale={locale} variant="dark" dynamicLocales={dynamicLocales} />
            </div>
          </div>
        </div>
      ) : null}

      {/* Main White Navigation Bar */}
      {showMainRow ? (
        <div className="bg-transparent">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            {showLogo ? (
              <Link
                href={localizePath(locale, "/")}
                className="shrink-0 focus-visible:outline-2"
                aria-label={brandName}
              >
                <BrandLogo
                  variant="header"
                  brandName={brandName}
                  logoUrl={logoUrl}
                  subtitle={establishedSubtitle}
                />
              </Link>
            ) : (
              <div />
            )}

            {/* Desktop Navigation */}
            {showNav ? (
              <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {navItems.map((item) => {
              const href = localizePath(locale, item.path);
              const isActive =
                item.path === "/"
                  ? pathname === "/" || pathname === `/${locale}`
                  : pathname.includes(item.path);

              if (item.hasFabricsDropdown) {
                return (
                  <div key={item.path} className="group relative">
                    <Link
                      href={href}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? "text-[#0071BC]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </Link>

                    <div className="invisible absolute start-0 top-full z-50 w-[560px] pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-lg">
                        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                            {formatDynamicCount(dict.home.fabricsHeading, categories.length, locale)}
                          </span>
                          <Link
                            href={href}
                            className="text-xs font-semibold text-[#0071BC] hover:underline"
                          >
                            {formatDynamicCount(dict.nav.viewAllFabrics, categories.length, locale)}
                          </Link>
                        </div>
                        {categories.length === 0 ? (
                          <p className="py-3 text-center text-xs text-slate-500">
                            {dict.common.emptyCatalogLabel}
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 gap-1.5">
                            {categories.map((cat) => (
                              <Link
                                key={cat.slug}
                                href={localizePath(locale, `/fabrics/${cat.slug}`)}
                                className="flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0071BC]"
                              >
                                <span className="truncate">{cat.name}</span>
                                {typeof cat.productCount === "number" ? (
                                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                                    {cat.productCount}
                                  </span>
                                ) : null}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              if (item.hasFinishedDropdown) {
                return (
                  <div key={item.path} className="group relative">
                    <Link
                      href={href}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? "text-[#0071BC]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </Link>

                    <div className="invisible absolute start-0 top-full z-50 w-72 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                      <div className="rounded-md border border-slate-200 bg-white p-3 shadow-lg">
                        <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <Link
                            href={href}
                            className="text-xs font-semibold text-[#0071BC] hover:underline"
                          >
                            {formatDynamicCount(dict.nav.viewAllFinished, finishedProducts.length, locale)}
                          </Link>
                          <span className="rounded bg-[#0071BC]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0071BC]">
                            {finishedProducts.length}
                          </span>
                        </div>
                        {finishedProducts.length === 0 ? (
                          <p className="py-3 text-center text-xs text-slate-500">
                            {dict.common.emptyCatalogLabel}
                          </p>
                        ) : (
                          <div className="flex flex-col gap-1">
                            {finishedProducts.map((itemFin) => (
                              <Link
                                key={itemFin.slug}
                                href={localizePath(locale, `/finished-textile-products/${itemFin.slug}`)}
                                className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0071BC]"
                              >
                                {itemFin.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  href={href}
                className={`rounded-md px-2 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-[#0071BC]"
                      : "text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
            ) : null}

          {/* Desktop Action CTA */}
          {showQuoteBtn && dict.nav.requestQuote ? (
            <div className="hidden items-center lg:flex">
              <Link
                href={localizePath(locale, "/contact-us")}
                className="inline-flex items-center rounded-md bg-[#0A2540] px-4 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-white transition-colors hover:bg-[#0071BC]"
              >
                {dict.nav.requestQuote}
              </Link>
            </div>
          ) : null}

          {/* Mobile Menu Toggle */}
          {showNav ? (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : null}
        </div>
      </div>
      ) : null}

      {/* Mobile Navigation Drawer */}
      {showNav && mobileOpen ? (
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={localizePath(locale, item.path)}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                <span>{item.label}</span>
                {item.hasFabricsDropdown ? (
                  <span className="rounded-sm bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {categories.length}
                  </span>
                ) : item.hasFinishedDropdown ? (
                  <span className="rounded-sm bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {finishedProducts.length}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "mobile_drawer" })}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-slate-50"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{dict.common.enquireWhatsApp}</span>
            </a>
            <Link
              href={localizePath(locale, "/contact-us")}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-md bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0071BC]"
            >
              {dict.nav.requestQuote}
            </Link>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <EmailLink
                email={primaryEmail}
                locale={locale}
                analyticsLocation="mobile_drawer"
                className="inline-flex items-center gap-1.5 font-medium text-[#0A2540] underline-offset-2 hover:text-[#0071BC] hover:underline"
              >
                <Mail className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
                <span dir="ltr">{primaryEmail}</span>
              </EmailLink>
              <a
                href={phoneHref}
                onClick={() => trackAnalyticsEvent("phone_click", { location: "mobile_drawer" })}
                className="inline-flex items-center gap-1.5 font-medium text-[#0A2540] hover:text-[#0071BC]"
              >
                <Phone className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
                <span dir="ltr">{phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
