import { cacheLife, cacheTag } from "next/cache";
import { getServerApiBaseUrl } from "@/lib/api-client";
import type { Locale } from "./config";
import type { Dictionary } from "./types";
import { en } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { ar } from "./dictionaries/ar";
import { es } from "./dictionaries/es";
import { pt } from "./dictionaries/pt";

const DICTIONARIES: Record<string, Dictionary> = {
  en,
  fr,
  ar,
  es,
  pt,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

function applyOverrides(base: Dictionary, overrides: Record<string, string>): Dictionary {
  const clone = structuredClone(base) as unknown as Record<string, unknown>;
  for (const [keyPath, value] of Object.entries(overrides)) {
    const parts = keyPath.split(".");
    let cur: unknown = clone;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (Array.isArray(cur)) {
        const idx = Number(seg);
        if (Number.isInteger(idx) && idx >= 0 && idx < cur.length) {
          cur = cur[idx];
        } else {
          cur = null;
          break;
        }
      } else if (cur && typeof cur === "object") {
        const obj = cur as Record<string, unknown>;
        if (seg in obj && obj[seg] !== null) {
          cur = obj[seg];
        } else {
          cur = null;
          break;
        }
      } else {
        cur = null;
        break;
      }
    }
    const last = parts[parts.length - 1];
    if (!last || cur === null || cur === undefined) continue;
    if (Array.isArray(cur)) {
      const idx = Number(last);
      if (Number.isInteger(idx) && idx >= 0 && typeof cur[idx] === "string") {
        cur[idx] = value;
      }
    } else if (typeof cur === "object") {
      const obj = cur as Record<string, unknown>;
      if (typeof obj[last] === "string") {
        obj[last] = value;
      }
    }
  }
  return clone as unknown as Dictionary;
}

/**
 * Loads the locale dictionary and merges manual translation overrides from the
 * decoupled Backend API (vaibhav-backend) when BACKEND_API_URL is configured.
 */
export async function getLiveDictionary(locale: Locale): Promise<Dictionary> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const base = getDictionary(locale);
  const apiUrl = getServerApiBaseUrl();
  if (!apiUrl) {
    return base;
  }

  try {
    const res = await fetch(`${apiUrl}/api/v1/translations/${encodeURIComponent(locale)}`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return base;
    const data = (await res.json()) as {
      success?: boolean;
      overrides?: Record<string, string>;
    };
    if (data.success && data.overrides && Object.keys(data.overrides).length > 0) {
      return applyOverrides(base, data.overrides);
    }
  } catch {
    // Graceful fallback to static dictionary when backend is offline during build
  }

  return base;
}
