import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, NON_DEFAULT_LOCALES } from "./i18n/config";

const BACKEND_API_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/+$/, "");

let cachedRules: RedirectRule[] | null = null;
let rulesExpiry = 0;

let cachedExtraLocales: string[] | null = null;
let localesExpiry = 0;

interface RedirectRule {
  sourcePath: string;
  targetPath: string | null;
  statusCode: number;
  ruleType: "REDIRECT" | "REDIRECT_301" | "REDIRECT_302" | "REWRITE" | "GONE_SPAM";
}

async function getRedirectRules(): Promise<RedirectRule[]> {
  const now = Date.now();
  if (cachedRules && now < rulesExpiry) return cachedRules;
  if (!BACKEND_API_URL || BACKEND_API_URL.startsWith("/")) return [];
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/v1/redirects`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return cachedRules ?? [];
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return cachedRules ?? [];
    const data = (await res.json()) as { rules?: RedirectRule[] };
    cachedRules = data.rules ?? [];
    rulesExpiry = now + 5_000;
    return cachedRules;
  } catch {
    return cachedRules ?? [];
  }
}

async function getActiveNonDefaultLocales(): Promise<string[]> {
  const now = Date.now();
  if (cachedExtraLocales && now < localesExpiry) return cachedExtraLocales;
  if (!BACKEND_API_URL || BACKEND_API_URL.startsWith("/")) {
    return [...NON_DEFAULT_LOCALES];
  }
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/v1/locales`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return cachedExtraLocales ?? [...NON_DEFAULT_LOCALES];
    const data = (await res.json()) as { locales?: { code: string }[] };
    const codes = (data.locales ?? [])
      .map((l) => l.code.toLowerCase())
      .filter((c) => c !== DEFAULT_LOCALE);
    cachedExtraLocales = Array.from(new Set(codes));
    localesExpiry = now + 1_000;
    return cachedExtraLocales;
  } catch {
    return cachedExtraLocales ?? [...NON_DEFAULT_LOCALES];
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/__nextjs") ||
    pathname.startsWith("/api/")
  ) {
    return NextResponse.next();
  }

  // ── 1. Backend redirect & spam 410 rules ─────────────────────────────────
  try {
    const rules = await getRedirectRules();
    for (const rule of rules) {
      const exactMatch = pathname === rule.sourcePath;
      const prefixMatch =
        rule.sourcePath !== "/" &&
        rule.sourcePath !== `/${DEFAULT_LOCALE}` &&
        pathname.startsWith(`${rule.sourcePath}/`);

      if (exactMatch || prefixMatch) {
        if (rule.ruleType === "GONE_SPAM" || rule.statusCode === 410) {
          return new NextResponse(null, { status: 410 });
        }
        if (rule.statusCode === 404 || !rule.targetPath) {
          return new NextResponse(null, { status: 404 });
        }

        const target = request.nextUrl.clone();
        target.pathname = rule.targetPath;

        if (rule.ruleType === "REWRITE") {
          return NextResponse.rewrite(target);
        }
        return NextResponse.redirect(target, rule.statusCode === 302 ? 302 : 301);
      }
    }
  } catch {
    // Never break site because of redirect rule fetch failure
  }

  // ── 2. Locale routing ────────────────────────────────────────────────────
  // Canonicalize explicit /en prefix back to root paths (e.g. /en/about-us -> /about-us)
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const stripped = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    const url = request.nextUrl.clone();
    url.pathname = stripped;
    return NextResponse.redirect(url, 308);
  }

  // Non-default locales (/fr, /ar, /es, and any dynamic locale like /pt) pass straight to app/[locale]
  const activeNonDefault = await getActiveNonDefaultLocales();
  const hasNonDefaultLocale = activeNonDefault.some(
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
    "/((?!api|_next/|__nextjs|brand|uploads|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|webp|avif|pdf|ico|woff|woff2|map)$).*)",
  ],
};
