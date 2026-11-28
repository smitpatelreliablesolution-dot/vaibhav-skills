import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "";

// Cache redirect rules in memory for 60s to avoid hitting backend every request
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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  try {
    const rules = await getRedirectRules();
    for (const rule of rules) {
      if (pathname === rule.sourcePath || pathname.startsWith(rule.sourcePath + "/")) {
        const target = req.nextUrl.clone();
        target.pathname = rule.targetPath;

        if (rule.ruleType === "GONE_SPAM" || rule.statusCode === 410) {
          return new NextResponse(null, { status: 410 });
        }

        if (rule.ruleType === "REWRITE") {
          return NextResponse.rewrite(target);
        }

        // 301 or 302 redirect
        return NextResponse.redirect(target, rule.statusCode === 302 ? 302 : 301);
      }
    }
  } catch {
    // Swallow errors — never break site because of redirect rule fetch failure
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except Next.js internals and static files
    "/((?!_next/static|_next/image|favicon.ico|brand|uploads|api).*)",
  ],
};
