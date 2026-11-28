/**
 * Decoupled API client connecting Next.js Frontend (vaibhav-skills-web)
 * to the separate Backend API repository (vaibhav-silks-api).
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "";

// ─── Safe JSON fetch (returns null on error/non-JSON) ─────────────────────────
export async function safeFetchJSON<T = unknown>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 60 } }); // cache 60s
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ─── API helpers ──────────────────────────────────────────────────────────────
export async function fetchHomeData() {
  return safeFetchJSON<Record<string, unknown>>(`${API_BASE_URL}/api/v1/home`);
}

export async function fetchCompany() {
  const data = await safeFetchJSON<{ company: Record<string, unknown> }>(`${API_BASE_URL}/api/v1/company`);
  return data?.company ?? null;
}

export async function fetchCategories() {
  const data = await safeFetchJSON<{ categories: unknown[] }>(`${API_BASE_URL}/api/v1/categories`);
  return data?.categories ?? [];
}

export async function fetchCategoryBySlug(slug: string) {
  const data = await safeFetchJSON<{ category: unknown }>(`${API_BASE_URL}/api/v1/categories/${slug}`);
  return data?.category ?? null;
}

export async function fetchProducts(category?: string) {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  const data = await safeFetchJSON<{ products: unknown[] }>(`${API_BASE_URL}/api/v1/products${qs}`);
  return data?.products ?? [];
}

export async function fetchProductBySlug(slug: string) {
  const data = await safeFetchJSON<{ product: unknown }>(`${API_BASE_URL}/api/v1/products/${slug}`);
  return data?.product ?? null;
}

// ─── Enquiry ──────────────────────────────────────────────────────────────────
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
