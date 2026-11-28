import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, NON_DEFAULT_LOCALES } from "./i18n/config";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Canonicalize explicit /en prefix back to root paths (e.g. /en/about-us -> /about-us)
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const stripped = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    const url = request.nextUrl.clone();
    url.pathname = stripped;
    return NextResponse.redirect(url, 308);
  }

  // Non-default locales (/fr, /ar, /es, etc.) pass straight to app/[locale]
  const hasNonDefaultLocale = NON_DEFAULT_LOCALES.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`)
  );
  if (hasNonDefaultLocale) {
    return NextResponse.next();
  }

  // Default English paths (/, /about-us, /fabrics/...) internally rewrite to /en/...
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|brand|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|webp|avif|pdf|ico)$).*)",
  ],
};
