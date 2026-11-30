import { cacheLife, cacheTag } from "next/cache";
import {
  getServerApiBaseUrl,
  safeFetchJSON,
  type ApiCompanyProfile,
  type ApiLocale,
} from "@/lib/api-client";

export async function fetchHomeData(locale = "en") {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const base = getServerApiBaseUrl();
  if (!base) return null;
  return safeFetchJSON<Record<string, unknown>>(
    `${base}/api/v1/home?locale=${encodeURIComponent(locale)}`
  );
}

export async function fetchCompanyAndLocales(): Promise<{
  company: ApiCompanyProfile | null;
  locales: ApiLocale[];
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const base = getServerApiBaseUrl();
  if (!base) return { company: null, locales: [] };
  const data = await safeFetchJSON<{
    company?: ApiCompanyProfile;
    locales?: ApiLocale[];
  }>(`${base}/api/v1/company`);
  return {
    company: data?.company ?? null,
    locales: data?.locales ?? [],
  };
}

export async function fetchCompany() {
  const { company } = await fetchCompanyAndLocales();
  return company;
}

async function fetchCatalogList(path: string, key: string): Promise<Record<string, unknown>[] | null> {
  const base = getServerApiBaseUrl();
  if (!base || base.startsWith("/")) return null;
  try {
    const res = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    const data = (await res.json()) as Record<string, unknown>;
    const list = data?.[key];
    return Array.isArray(list) ? (list as Record<string, unknown>[]) : [];
  } catch {
    return null;
  }
}

async function fetchCatalogItem(
  path: string,
  key: string
): Promise<{ item: Record<string, unknown> | null; live: boolean }> {
  const base = getServerApiBaseUrl();
  if (!base || base.startsWith("/")) return { item: null, live: false };
  try {
    const res = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(2500) });
    if (res.status === 404) return { item: null, live: true };
    if (!res.ok) return { item: null, live: false };
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return { item: null, live: false };
    const data = (await res.json()) as Record<string, unknown>;
    const item = data?.[key];
    return {
      item: item && typeof item === "object" ? (item as Record<string, unknown>) : null,
      live: true,
    };
  } catch {
    return { item: null, live: false };
  }
}

export async function fetchCategories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogList("/api/v1/categories", "categories");
}

export async function fetchCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogItem(`/api/v1/categories/${encodeURIComponent(slug)}`, "category");
}

export async function fetchProducts(category?: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return fetchCatalogList(`/api/v1/products${qs}`, "products");
}

export async function fetchProductBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogItem(`/api/v1/products/${encodeURIComponent(slug)}`, "product");
}

export async function fetchFinishedProducts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogList("/api/v1/finished-products", "finishedProducts");
}

export async function fetchFinishedProductBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogItem(`/api/v1/finished-products/${encodeURIComponent(slug)}`, "finishedProduct");
}

export async function fetchApplications() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogList("/api/v1/applications", "applications");
}

export async function fetchApplicationBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchCatalogItem(`/api/v1/applications/${encodeURIComponent(slug)}`, "application");
}
