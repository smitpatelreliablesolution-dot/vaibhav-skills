"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail, Menu, MessageCircle, Phone, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { COMPANY, buildWhatsAppUrl } from "@/data/company";
import { FABRIC_CATEGORIES, FINISHED_PRODUCTS } from "@/data/catalog";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function Header({ locale, dict }: HeaderProps) {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: dict.nav.home, path: "/" },
    { label: dict.nav.about, path: "/about-us" },
    { label: dict.nav.fabrics, path: "/fabrics", hasFabricsDropdown: true },
    { label: dict.nav.finishedProducts, path: "/finished-textile-products", hasFinishedDropdown: true },
    { label: dict.nav.applications, path: "/applications" },
    { label: dict.nav.export, path: "/export" },
    { label: dict.nav.contact, path: "/contact-us" },
  ];

  const whatsappUrl = buildWhatsAppUrl(dict.contactDetails.whatsappDefaultMessage);

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      {/* Top Executive Utility Bar */}
      <div className="bg-[#0A2540] text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-white">{dict.common.establishedBadge}</span>
            <span className="hidden text-slate-400 sm:inline">|</span>
            <span className="hidden text-slate-300 md:inline">{dict.common.b2bBulkNotice}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={`mailto:${COMPANY.contact.primaryEmail}`}
              onClick={() => trackAnalyticsEvent("email_click", { location: "top_bar" })}
              className="hidden items-center gap-1.5 text-slate-200 transition-colors hover:text-white lg:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
              <span dir="ltr">{COMPANY.contact.primaryEmail}</span>
            </a>

            <a
              href={COMPANY.contact.phoneHref}
              onClick={() => trackAnalyticsEvent("phone_click", { location: "top_bar" })}
              className="hidden items-center gap-1.5 text-slate-200 transition-colors hover:text-white sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
              <span dir="ltr">{COMPANY.contact.phoneDisplay}</span>
            </a>

            <LanguageSwitcher locale={locale} variant="dark" />
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href={localizePath(locale, "/")}
            className="shrink-0 focus-visible:outline-2"
            aria-label={dict.common.brandFull}
          >
            <BrandLogo variant="header" subtitle={dict.common.establishedBadge} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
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
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "text-[#0071BC]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </Link>

                    <div className="invisible absolute start-0 top-full z-50 w-[540px] pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                            {dict.home.fabricsHeading}
                          </span>
                          <Link
                            href={href}
                            className="text-xs font-semibold text-[#0071BC] hover:underline"
                          >
                            {dict.nav.viewAllFabrics}
                          </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {FABRIC_CATEGORIES.map((cat) => (
                            <Link
                              key={cat.slug}
                              href={localizePath(locale, `/fabrics/${cat.slug}`)}
                              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0071BC]"
                            >
                              {cat.name[locale]}
                            </Link>
                          ))}
                        </div>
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
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "text-[#0071BC]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                    </Link>

                    <div className="invisible absolute start-0 top-full z-50 w-72 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                        <div className="mb-2 border-b border-slate-100 pb-2">
                          <Link
                            href={href}
                            className="text-xs font-semibold text-[#0071BC] hover:underline"
                          >
                            {dict.nav.viewAllFinished}
                          </Link>
                        </div>
                        <div className="flex flex-col gap-1">
                          {FINISHED_PRODUCTS.map((itemFin) => (
                            <Link
                              key={itemFin.slug}
                              href={localizePath(locale, `/finished-textile-products/${itemFin.slug}`)}
                              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0071BC]"
                            >
                              {itemFin.name[locale]}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  href={href}
                  className={`rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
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

          {/* Desktop Action CTAs */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "header" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{dict.common.enquireWhatsApp}</span>
            </a>

            <Link
              href={localizePath(locale, "/contact-us")}
              className="inline-flex items-center rounded-lg bg-[#F5821F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C]"
            >
              {dict.nav.requestQuote}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 xl:hidden"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-lg xl:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={localizePath(locale, item.path)}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "mobile_drawer" })}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{dict.common.enquireWhatsApp}</span>
            </a>
            <Link
              href={localizePath(locale, "/contact-us")}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-lg bg-[#F5821F] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {dict.nav.requestQuote}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
