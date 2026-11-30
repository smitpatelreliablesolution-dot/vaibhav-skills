import {
  VISIBILITY_TRANSLATION_KEY,
  parseSiteVisibility,
  serializeSiteVisibility,
  type SiteVisibilityPayload,
} from "@/lib/visibility";
import type { ApiFetchFn, TranslationItem } from "./admin-types";

export function readVisibilityFromTranslations(
  translations: TranslationItem[]
): SiteVisibilityPayload {
  const entry = translations.find(
    (t) => t.locale === "en" && t.keyPath === VISIBILITY_TRANSLATION_KEY
  );
  return parseSiteVisibility(entry?.value);
}

export async function persistSiteVisibility({
  nextPayload,
  userEmail,
  apiFetch,
  setTranslations,
  triggerRevalidate,
}: {
  nextPayload: SiteVisibilityPayload;
  userEmail: string;
  apiFetch: ApiFetchFn;
  setTranslations: React.Dispatch<React.SetStateAction<TranslationItem[]>>;
  triggerRevalidate: () => Promise<void>;
}): Promise<{ ok: boolean; error?: string; payload: SiteVisibilityPayload }> {
  const serialized = serializeSiteVisibility(nextPayload);
  const res = await apiFetch("/admin/translations", {
    method: "PUT",
    body: JSON.stringify({
      locale: "en",
      keyPath: VISIBILITY_TRANSLATION_KEY,
      value: serialized,
    }),
  });

  if (!res.success) {
    return {
      ok: false,
      error: (res.error as string) || "Failed to save visibility settings.",
      payload: nextPayload,
    };
  }

  const savedItem: TranslationItem = (res.translation as TranslationItem | undefined) || {
    locale: "en",
    keyPath: VISIBILITY_TRANSLATION_KEY,
    value: serialized,
    updatedBy: userEmail || "admin",
  };

  setTranslations((prev) => [
    ...prev.filter(
      (t) => !(t.locale === "en" && t.keyPath === VISIBILITY_TRANSLATION_KEY)
    ),
    savedItem,
  ]);

  await triggerRevalidate();
  return { ok: true, payload: parseSiteVisibility(serialized) };
}
