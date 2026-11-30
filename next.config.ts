import type { NextConfig } from "next";

function getExtraTunnelHostnames(): { devOrigins: string[]; actionOrigins: string[] } {
  const devOrigins = [
    "localhost",
    "*.localhost",
    "127.0.0.1",
    "*.trycloudflare.com",
    "**.trycloudflare.com",
    "*.ngrok-free.app",
    "*.ngrok.io",
    "*.loca.lt",
  ];
  const actionOrigins = [
    "localhost:3000",
    "127.0.0.1:3000",
    "*.trycloudflare.com",
    "**.trycloudflare.com",
    "*.ngrok-free.app",
    "*.ngrok.io",
    "*.loca.lt",
  ];

  const rawExtras = [
    process.env.NEXT_PUBLIC_SITE_URL || "",
    ...(process.env.ALLOWED_DEV_ORIGINS || "").split(","),
  ];

  for (const item of rawExtras) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    try {
      const url = trimmed.includes("://") ? new URL(trimmed) : new URL(`https://${trimmed}`);
      if (url.hostname && !devOrigins.includes(url.hostname)) {
        devOrigins.push(url.hostname);
      }
      if (url.host && !actionOrigins.includes(url.host)) {
        actionOrigins.push(url.host);
      }
    } catch {
      // Ignore malformed env origin entries
    }
  }

  return { devOrigins, actionOrigins };
}

const { devOrigins, actionOrigins } = getExtraTunnelHostnames();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: devOrigins,
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ["lucide-react"],
    serverActions: {
      allowedOrigins: actionOrigins,
    },
  },
  images: {
    dangerouslyAllowLocalIP: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "4000", pathname: "/uploads/**" },
      { protocol: "http", hostname: "127.0.0.1", port: "4000", pathname: "/uploads/**" },
      { protocol: "https", hostname: "**", pathname: "/uploads/**" },
    ],
  },
  async rewrites() {
    const backendBase = (
      process.env.BACKEND_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      ""
    ).replace(/\/+$/, "");
    if (!backendBase || backendBase.startsWith("/")) return [];
    return [
      // Proxy all backend API calls so Cloudflare tunnel (HTTPS) → localhost:4000 (HTTP) works without CORS
      {
        source: "/api/v1/:path*",
        destination: `${backendBase}/api/v1/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${backendBase}/uploads/:path*`,
      },
    ];
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      });
    }
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
