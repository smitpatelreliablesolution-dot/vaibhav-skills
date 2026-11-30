import { resolveBrowserApiBase } from "@/lib/api-client";

export function adminApiUrl(path: string): string {
  const base = resolveBrowserApiBase();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}/api/v1${normalized}`;
}

export const ADMIN_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ADMIN_TOKEN_EVENT = "vs-admin-token-change";
const TOKEN_STORAGE_KEY = "vs_admin_token";

export function subscribeAdminToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ADMIN_TOKEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ADMIN_TOKEN_EVENT, callback);
  };
}

export function getClientAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function getServerAdminToken(): string | null {
  // Return "" (not null) so useSyncExternalStore starts in "no token = show login" state.
  // Returning null triggers a third "loading" branch that can hang if the store never fires.
  return "";
}

export function writeStoredAdminToken(nextToken: string) {
  try {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } finally {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(ADMIN_TOKEN_EVENT));
    }
  }
}

export function formatApiError(res: Record<string, unknown>, fallback: string): string {
  const base = typeof res.error === "string" ? res.error : fallback;
  const fieldErrors = (res.details as { fieldErrors?: Record<string, string[]> } | undefined)
    ?.fieldErrors;
  if (!fieldErrors) return base;
  const parts = Object.entries(fieldErrors)
    .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
    .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`);
  return parts.length > 0 ? `${base} (${parts.join("; ")})` : base;
}

export function mapApiFieldErrors(
  res: Record<string, unknown>,
  keyMap: Record<string, string> = {}
): Record<string, string> {
  const fieldErrors = (res.details as { fieldErrors?: Record<string, string[]> } | undefined)
    ?.fieldErrors;
  if (!fieldErrors) return {};
  const next: Record<string, string> = {};
  for (const [field, msgs] of Object.entries(fieldErrors)) {
    if (Array.isArray(msgs) && msgs.length > 0) {
      next[keyMap[field] || field] = msgs[0];
    }
  }
  return next;
}
