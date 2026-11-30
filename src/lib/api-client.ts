/**
 * Client-safe API helpers connecting Next.js Frontend (vaibhav-skills-web)
 * to the separate Backend API repository (vaibhav-backend).
 */

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"]);

export function isLoopbackHostname(hostname: string): boolean {
  return LOOPBACK_HOSTS.has(hostname.trim().toLowerCase());
}

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export function getServerApiBaseUrl(): string {
  return (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    ""
  );
}

/**
 * Uses direct NEXT_PUBLIC_API_URL on local loopback dev, and relative same-origin ("")
 * when viewed through an external tunnel/domain (e.g. *.trycloudflare.com) so Next.js rewrites proxy /api/v1/*.
 */
export function resolveBrowserApiBase(): string {
  if (typeof window === "undefined") {
    return getServerApiBaseUrl();
  }
  const configured = API_BASE_URL;
  if (!configured || configured.startsWith("/")) {
    return configured;
  }
  try {
    const parsed = new URL(configured);
    const pageHost = window.location.hostname;
    const isRemoteViewer = Boolean(pageHost) && !isLoopbackHostname(pageHost);
    const isLoopbackTarget = isLoopbackHostname(parsed.hostname);
    const isMixedContent =
      window.location.protocol === "https:" && parsed.protocol === "http:";

    if (isLoopbackTarget && (isRemoteViewer || isMixedContent)) {
      return "";
    }
    return configured;
  } catch {
    return "";
  }
}

export function resolveMediaUrl(urlPath?: string | null): string | null {
  if (!urlPath || !urlPath.trim()) return null;
  const trimmed = urlPath.trim();
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("/brand/")) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      if (isLoopbackHostname(parsed.hostname) && parsed.pathname.startsWith("/uploads/")) {
        return `${parsed.pathname}${parsed.search}`;
      }
    } catch {
      // Keep original URL if parsing fails
    }
    return trimmed;
  }
  const base = API_BASE_URL || getServerApiBaseUrl();
  if (!base) return trimmed;
  return `${base}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function isSvgUrl(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  return clean.endsWith(".svg") || clean.startsWith("data:image/svg+xml");
}

export interface ApiLocale {
  code: string;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  hreflang: string;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface ApiCompanyProfile {
  brandName?: string;
  establishedYear?: number;
  address?: string;
  mobile?: string;
  whatsapp?: string;
  primaryEmail?: string;
  additionalEnquiryEmail?: string;
  confirmationSenderEmail?: string;
  website?: string;
  logoUrl?: string | null;
  heroBannerUrl?: string | null;
  approvedCataloguePdfUrl?: string | null;
  gaMeasurementId?: string;
  gscVerificationToken?: string;
}

export async function safeFetchJSON<T = unknown>(url: string): Promise<T | null> {
  if (!url || url.startsWith("/")) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface EnquirySubmissionPayload {
  locale: string;
  companyName: string;
  contactPerson: string;
  country: string;
  email: string;
  phoneWhatsapp?: string;
  businessType?: string;
  fabricQuality: string;
  quantity: string;
  gsm?: string;
  width?: string;
  colourDesign?: string;
  application?: string;
  destinationPort?: string;
  additionalRequirements?: string;
  attachmentName?: string;
  attachmentSize?: number;
  attachmentType?: string;
}

export interface EnquiryApiResponse {
  success: boolean;
  referenceId?: string;
  routedTo?: string[];
  message?: string;
  error?: string;
}

export async function submitEnquiry(formData: FormData): Promise<EnquiryApiResponse> {
  const base = resolveBrowserApiBase();
  const endpoint = base ? `${base}/api/v1/enquiries` : "/api/enquiries";
  const res = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });
  return (await res.json()) as EnquiryApiResponse;
}
