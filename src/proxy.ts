import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, NON_DEFAULT_LOCALES } from "./i18n/config";

const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "";

// Cache redirect rules in-memory for 60s to avoid hitting backend on every request
let cachedRules: RedirectRule[] | null = null;
let cacheExpiry = 0;

interface RedirectRule {
  sourcePath: string;
  targetPath: string;
  statusCode: number;
  ruleType: "REDIRECT_301" | "REDIRECT_302" | "REWRITE" | "GONE_SPAM";
}

async function getRedirectRules(): Promise<RedirectRule[]> {
  const now = Date.now();
  if (cachedRules && now < cacheExpiry) return cachedRules;
  if (!BACKEND_API_URL || BACKEND_API_URL.startsWith("/")) return [];
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/v1/redirects`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return [];
    const data = (await res.json()) as { rules?: RedirectRule[] };
    cachedRules = data.rules ?? [];
    cacheExpiry = now + 60_000;
    return cachedRules;
  } catch {
    return [];
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── 1. Backend redirect rules (301/302/rewrite/410) ──────────────────────
  try {
    const rules = await getRedirectRules();
    for (const rule of rules) {
      if (pathname === rule.sourcePath || pathname.startsWith(rule.sourcePath + "/")) {
        const target = request.nextUrl.clone();
        target.pathname = rule.targetPath;

        if (rule.ruleType === "GONE_SPAM" || rule.statusCode === 410) {
          return new NextResponse(null, { status: 410 });
        }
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
