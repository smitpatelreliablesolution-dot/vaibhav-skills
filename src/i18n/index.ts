import { cacheLife, cacheTag } from "next/cache";
import { getServerApiBaseUrl } from "@/lib/api-client";
import {
  VISIBILITY_TRANSLATION_KEY,
  parseSiteVisibility,
  type SiteVisibilityPayload,
} from "@/lib/visibility";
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

function setDictionaryKeyPath(
  root: Record<string, unknown>,
  keyPath: string,
  value: string
) {
  const parts = keyPath.split(".");
  let cur: unknown = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const seg = parts[i];
    if (Array.isArray(cur)) {
      const idx = Number(seg);
      if (Number.isInteger(idx) && idx >= 0 && idx < cur.length) {
        cur = cur[idx];
      } else {
        return;
      }
    } else if (cur && typeof cur === "object") {
      const obj = cur as Record<string, unknown>;
      if (seg in obj && obj[seg] !== null) {
        cur = obj[seg];
      } else {
        return;
      }
    } else {
      return;
    }
  }
  const last = parts[parts.length - 1];
  if (!last || cur === null || cur === undefined) return;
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

function applyOverridesAndVisibility(
  base: Dictionary,
  locale: string,
  overrides: Record<string, string>,
  hiddenKeys: string[]
): Dictionary {
  const clone = structuredClone(base) as unknown as Record<string, unknown>;
  for (const [keyPath, value] of Object.entries(overrides)) {
    if (keyPath === VISIBILITY_TRANSLATION_KEY) continue;
    setDictionaryKeyPath(clone, keyPath, value);
  }
  for (const rawKey of hiddenKeys) {
    if (rawKey.includes("::")) {
      const [targetLoc, cleanKey] = rawKey.split("::", 2);
      if (targetLoc === locale && cleanKey) {
        setDictionaryKeyPath(clone, cleanKey, "");
      }
    } else {
      setDictionaryKeyPath(clone, rawKey, "");
    }
  }
  return clone as unknown as Dictionary;
}

async function fetchRawTranslationOverrides(
  locale: string
): Promise<Record<string, string>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const apiUrl = getServerApiBaseUrl();
  if (!apiUrl) return {};

  try {
    const res = await fetch(`${apiUrl}/api/v1/translations/${encodeURIComponent(locale)}`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      success?: boolean;
      overrides?: Record<string, string>;
    };
    return data.success && data.overrides ? data.overrides : {};
  } catch {
    return {};
  }
}

export async function getSiteVisibility(): Promise<SiteVisibilityPayload> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const enOverrides = await fetchRawTranslationOverrides("en");
  return parseSiteVisibility(enOverrides[VISIBILITY_TRANSLATION_KEY]);
}

/**
 * Loads the locale dictionary, merges manual translation overrides, and blanks any
 * content keys hidden by the administrator via Visibility Controls.
 */
export async function getLiveDictionary(locale: Locale): Promise<Dictionary> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const base = getDictionary(locale);
  const [overrides, visibility] = await Promise.all([
    fetchRawTranslationOverrides(locale),
    getSiteVisibility(),
  ]);

  if (
    Object.keys(overrides).length === 0 &&
    visibility.hiddenKeys.length === 0
  ) {
    return base;
  }

  return applyOverridesAndVisibility(
    base,
    locale,
    overrides,
    visibility.hiddenKeys
  );
}
