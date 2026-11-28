import { cacheLife } from "next/cache";
import type { Locale } from "./config";
import type { Dictionary } from "./types";
import { en } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { ar } from "./dictionaries/ar";
import { es } from "./dictionaries/es";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  fr,
  ar,
  es,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

function applyOverrides(base: Dictionary, overrides: Record<string, string>): Dictionary {
  const clone = structuredClone(base) as unknown as Record<string, unknown>;
  for (const [keyPath, value] of Object.entries(overrides)) {
    const parts = keyPath.split(".");
    let cur: Record<string, unknown> = clone;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (cur && typeof cur[seg] === "object" && cur[seg] !== null) {
        cur = cur[seg] as Record<string, unknown>;
      } else {
        cur = {};
        break;
      }
    }
    const last = parts[parts.length - 1];
    if (last && typeof cur[last] === "string") {
      cur[last] = value;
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

  const base = getDictionary(locale);
  const apiUrl = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/+$/,
    ""
  );
  if (!apiUrl) {
    return base;
  }

  try {
    const res = await fetch(`${apiUrl}/api/v1/translations/${locale}`, {
      signal: AbortSignal.timeout(1500),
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
