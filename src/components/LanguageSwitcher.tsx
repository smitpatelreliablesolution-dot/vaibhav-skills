"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { LOCALES, LOCALE_META, localizePath, NON_DEFAULT_LOCALES, type Locale } from "@/i18n/config";

interface LanguageSwitcherProps {
  locale: Locale;
  variant?: "dark" | "light";
}

function stripLocalePrefix(pathname: string): string {
  for (const loc of NON_DEFAULT_LOCALES) {
    if (pathname === `/${loc}`) return "/";
    if (pathname.startsWith(`/${loc}/`)) return pathname.slice(loc.length + 1);
  }
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname || "/";
}

export function LanguageSwitcher({ locale, variant = "dark" }: LanguageSwitcherProps) {
  const pathname = usePathname() || "/";
  const baseRoute = stripLocalePrefix(pathname);

  return (
    <div className="inline-flex items-center gap-1.5" role="group" aria-label="Language selector">
      <Globe
        className={`h-3.5 w-3.5 shrink-0 ${variant === "dark" ? "text-slate-300" : "text-slate-500"}`}
        aria-hidden="true"
      />
      <div className="inline-flex items-center rounded-md border border-white/15 bg-white/5 p-0.5">
        {LOCALES.map((target) => {
          const active = target === locale;
          const meta = LOCALE_META[target];
          const href = localizePath(target, baseRoute);
          const classes =
            variant === "dark"
              ? active
                ? "bg-white text-[#0A2540] shadow-xs"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
              : active
                ? "bg-[#0071BC] text-white"
                : "text-slate-700 hover:bg-slate-100";

          return (
            <Link
              key={target}
              href={href}
              hrefLang={meta.hreflang}
              lang={target}
              className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${classes}`}
              title={meta.nativeName}
            >
              {meta.shortLabel}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
