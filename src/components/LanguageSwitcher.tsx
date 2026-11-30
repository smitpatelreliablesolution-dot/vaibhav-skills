"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import { getActiveLocaleCodes, getLocaleMeta, localizePath, type Locale } from "@/i18n/config";
import type { ApiLocale } from "@/lib/api-client";

interface LanguageSwitcherProps {
  locale: Locale;
  variant?: "dark" | "light";
  dynamicLocales?: ApiLocale[];
}

function stripLocalePrefix(pathname: string, activeCodes: string[]): string {
  for (const loc of activeCodes) {
    if (pathname === `/${loc}`) return "/";
    if (pathname.startsWith(`/${loc}/`)) return pathname.slice(loc.length + 1);
  }
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname || "/";
}

export function LanguageSwitcher({
  locale,
  variant = "dark",
  dynamicLocales = [],
}: LanguageSwitcherProps) {
  const pathname = usePathname() || "/";
  const codes = getActiveLocaleCodes(dynamicLocales);
  const baseRoute = stripLocalePrefix(pathname, codes);

  return (
    <div className="inline-flex items-center gap-1.5" role="group" aria-label="Language selector">
      <Globe
        className={`h-3.5 w-3.5 shrink-0 ${variant === "dark" ? "text-slate-300" : "text-slate-500"}`}
        aria-hidden="true"
      />
      <div className="inline-flex flex-wrap items-center rounded-md border border-white/15 bg-white/5 p-0.5">
        {codes.map((target) => {
          const active = target === locale;
          const meta = getLocaleMeta(target, dynamicLocales);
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
