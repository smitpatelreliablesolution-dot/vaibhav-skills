/**
 * Client-safe API helpers connecting Next.js Frontend (vaibhav-skills-web)
 * to the separate Backend API repository (vaibhav-backend).
 */

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export function getServerApiBaseUrl(): string {
  return (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    ""
  );
}

export function resolveMediaUrl(urlPath?: string | null): string | null {
  if (!urlPath || !urlPath.trim()) return null;
  const trimmed = urlPath.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("/uploads/")) return trimmed;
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
  const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/v1/enquiries` : "/api/enquiries";
  const res = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });
  return (await res.json()) as EnquiryApiResponse;
}
