"use client";

import React, { useMemo, useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { Eye, EyeOff, Pencil, RotateCcw, Search, Sparkles, Trash2 } from "lucide-react";
import { VISIBILITY_TRANSLATION_KEY } from "@/lib/visibility";
import { persistSiteVisibility, readVisibilityFromTranslations } from "./admin-visibility";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { es } from "@/i18n/dictionaries/es";
import { fr } from "@/i18n/dictionaries/fr";
import { pt } from "@/i18n/dictionaries/pt";
import type { Dictionary } from "@/i18n/types";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type LocaleItem,
  type NotifyFn,
  type RequestConfirmFn,
  type TranslationItem,
} from "./admin-types";
import {
  DesktopEmptyRow,
  FieldErrorText,
  MobileEmptyState,
  getAdminFieldCls,
  getEmptyMessage,
} from "./AdminSharedUi";

const BASE_DICTS: Record<string, Dictionary> = { en, fr, ar, es, pt };

const SECTION_LABELS: Record<string, string> = {
  home: "Homepage (Hero, Sections, Quality & Heritage)",
  common: "Global Buttons, Badges & Notices",
  nav: "Header Navigation Menu",
  aboutPage: "About Us Page",
  exportPage: "Export & Container Orders Page",
  enquiryForm: "B2B Enquiry Form Labels & Validation",
  contactDetails: "Contact Page Details & WhatsApp CTA",
  categoryPage: "Fabric Category Pages",
  productPage: "Fabric Product Detail Pages",
  finishedPage: "Finished Textile Products Pages",
  applicationsPage: "Applications & Regional Hubs Pages",
  footer: "Footer Content",
  privacyPage: "Privacy Notice Page",
};

interface FlattenedDictEntry {
  keyPath: string;
  section: string;
  sectionLabel: string;
  defaultValue: string;
}

function flattenDictionary(obj: unknown, prefix = ""): FlattenedDictEntry[] {
  const results: FlattenedDictEntry[] = [];
  if (typeof obj === "string") {
    const top = prefix.split(".")[0] || "common";
    results.push({
      keyPath: prefix,
      section: top,
      sectionLabel: SECTION_LABELS[top] || top,
      defaultValue: obj,
    });
    return results;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      results.push(...flattenDictionary(item, prefix ? `${prefix}.${idx}` : String(idx)));
    });
    return results;
  }
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      results.push(...flattenDictionary(v, prefix ? `${prefix}.${k}` : k));
    }
  }
  return results;
}

interface PageContentEditorProps {
  translations: TranslationItem[];
  setTranslations: React.Dispatch<React.SetStateAction<TranslationItem[]>>;
  locales: LocaleItem[];
  setLocales: React.Dispatch<React.SetStateAction<LocaleItem[]>>;
  userEmail: string;
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  triggerRevalidate: () => Promise<void>;
  onRefreshCatalog?: () => Promise<void>;
  onOpenVisibilityTab?: () => void;
  scrollToTop: () => void;
}

export function PageContentEditor({
  translations,
  setTranslations,
  locales,
  setLocales,
  userEmail,
  apiFetch,
  notify,
  requestConfirm,
  triggerRevalidate,
  onRefreshCatalog,
  onOpenVisibilityTab,
  scrollToTop,
}: PageContentEditorProps) {
  const [transLocale, setTransLocale] = useState("en");
  const [transKey, setTransKey] = useState("");
  const [transValue, setTransValue] = useState("");
  const [transSectionFilter, setTransSectionFilter] = useState("all");
  const [transSearch, setTransSearch] = useState("");
  const [localesPage, setLocalesPage] = useState(1);
  const [contentPage, setContentPage] = useState(1);
  const localesBottomRef = useRef<HTMLDivElement>(null);
  const contentBottomRef = useRef<HTMLDivElement>(null);

  const [locCode, setLocCode] = useState("");
  const [locName, setLocName] = useState("");
  const [locNative, setLocNative] = useState("");
  const [locDir, setLocDir] = useState<"ltr" | "rtl">("ltr");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [translatingCode, setTranslatingCode] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  const siteVisibility = useMemo(
    () => readVisibilityFromTranslations(translations),
    [translations]
  );
  const hiddenKeySet = useMemo(
    () => new Set(siteVisibility.hiddenKeys),
    [siteVisibility.hiddenKeys]
  );

  const overrideMap = useMemo(() => {
    const map = new Map<string, TranslationItem>();
    for (const t of translations) {
      map.set(`${t.locale}::${t.keyPath}`, t);
    }
    return map;
  }, [translations]);

  const baseEntries = useMemo(() => {
    const base = BASE_DICTS[transLocale] ?? en;
    return flattenDictionary(base);
  }, [transLocale]);

  const combinedContentRows = useMemo(() => {
    const knownKeys = new Set(baseEntries.map((b) => b.keyPath));
    const customExtras: FlattenedDictEntry[] = translations
      .filter(
        (t) =>
          t.locale === transLocale &&
          !knownKeys.has(t.keyPath) &&
          t.keyPath !== VISIBILITY_TRANSLATION_KEY
      )
      .map((t) => {
        const top = t.keyPath.split(".")[0] || "custom";
        return {
          keyPath: t.keyPath,
          section: top,
          sectionLabel: SECTION_LABELS[top] || "Custom Keys",
          defaultValue: "",
        };
      });
    const merged = [...baseEntries, ...customExtras];
    const q = transSearch.trim().toLowerCase();
    return merged.filter((entry) => {
      if (transSectionFilter === "overridden") {
        if (!overrideMap.has(`${transLocale}::${entry.keyPath}`)) return false;
      } else if (transSectionFilter === "hidden") {
        if (!hiddenKeySet.has(entry.keyPath)) return false;
      } else if (transSectionFilter !== "all" && entry.section !== transSectionFilter) {
        return false;
      }
      if (!q) return true;
      const customVal = overrideMap.get(`${transLocale}::${entry.keyPath}`)?.value || "";
      return (
        entry.keyPath.toLowerCase().includes(q) ||
        entry.defaultValue.toLowerCase().includes(q) ||
        customVal.toLowerCase().includes(q)
      );
    });
  }, [baseEntries, translations, transLocale, transSectionFilter, transSearch, overrideMap, hiddenKeySet]);

  async function handleToggleKeyVisibility(keyPath: string) {
    if (togglingKey) return;
    setTogglingKey(keyPath);
    try {
      const nextHidden = new Set(siteVisibility.hiddenKeys);
      const willHide = !nextHidden.has(keyPath);
      if (willHide) {
        nextHidden.add(keyPath);
      } else {
        nextHidden.delete(keyPath);
      }
      const res = await persistSiteVisibility({
        nextPayload: {
          hiddenSections: siteVisibility.hiddenSections,
          hiddenKeys: Array.from(nextHidden),
        },
        userEmail,
        apiFetch,
        setTranslations,
        triggerRevalidate,
      });
      if (res.ok) {
        notify(
          willHide
            ? `Hid "${keyPath}" on live website.`
            : `Shown "${keyPath}" on live website.`
        );
      } else {
        notify(res.error || "Unable to update visibility", true);
      }
    } catch {
      notify("Unable to toggle visibility.", true);
    } finally {
      setTogglingKey(null);
    }
  }

  function loadEntryForEdit(keyPath: string, currentVal: string) {
    setTransKey(keyPath);
    setTransValue(currentVal);
    setErrors({});
    scrollToTop();
  }

  async function saveTranslation(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const errs: Record<string, string> = {};
    if (transKey.trim().length < 2) {
      errs.transKey = "Content key path is required (select a section key below or type one).";
    }
    if (!transValue.trim()) {
      errs.transValue = "Text value is required.";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      const cleanKey = transKey.trim();
      const res = await apiFetch("/admin/translations", {
        method: "PUT",
        body: JSON.stringify({ locale: transLocale, keyPath: cleanKey, value: transValue }),
      });
      if (res.success) {
        const saved: TranslationItem = (res.translation as TranslationItem | undefined) || {
          locale: transLocale,
          keyPath: cleanKey,
          value: transValue,
          updatedBy: userEmail || "admin",
        };
        setTranslations((prev) => [
          ...prev.filter((t) => !(t.locale === saved.locale && t.keyPath === saved.keyPath)),
          saved,
        ]);
        await triggerRevalidate();
        notify((res.message as string) || "Page text updated.");
      } else {
        notify((res.error as string) || "Failed to save content update", true);
      }
    } catch {
      notify("Unable to save page content.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleRevertTranslation(localeCode: string, keyPath: string) {
    requestConfirm(
      "Revert to Default Text?",
      `Remove custom override for "${keyPath}" (${localeCode.toUpperCase()}) and restore the built-in text?`,
      "Revert Text",
      async () => {
        const res = await apiFetch(
          `/admin/translations?locale=${encodeURIComponent(localeCode)}&keyPath=${encodeURIComponent(
            keyPath
          )}`,
          { method: "DELETE" }
        );
        if (res.success) {
          setTranslations((prev) =>
            prev.filter((t) => !(t.locale === localeCode && t.keyPath === keyPath))
          );
          if (transLocale === localeCode && transKey === keyPath) {
            setTransKey("");
            setTransValue("");
          }
          await triggerRevalidate();
          notify((res.message as string) || `Reverted "${keyPath}".`);
        } else {
          notify((res.error as string) || "Failed to revert override", true);
        }
      }
    );
  }

  function getAutoTranslateSourceTexts(code: string): Record<string, string> | undefined {
    if (code in BASE_DICTS) return undefined;
    return Object.fromEntries(flattenDictionary(en).map((entry) => [entry.keyPath, entry.defaultValue]));
  }

  async function syncAutoTranslatedResult(code: string, res: Record<string, unknown>) {
    const newTrans = res.updatedTranslations as TranslationItem[] | undefined;
    if (Array.isArray(newTrans) && newTrans.length > 0) {
      setTranslations((prev) => [
        ...prev.filter((t) => t.locale !== code),
        ...newTrans,
      ]);
    }
    if (onRefreshCatalog) {
      await onRefreshCatalog();
    }
    await triggerRevalidate();
  }

  async function addLocale(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const code = locCode.trim().toLowerCase();
    const errs: Record<string, string> = {};
    if (!/^[a-z]{2,5}$/.test(code)) {
      errs.locCode = "ISO code must be 2–5 lowercase letters (e.g. pt).";
    }
    if (locName.trim().length < 2) {
      errs.locName = "English name is required (min 2 characters).";
    }
    if (locNative.trim().length < 2) {
      errs.locNative = "Native name is required (min 2 characters).";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      const sourceTexts = getAutoTranslateSourceTexts(code);
      const res = await apiFetch("/admin/locales", {
        method: "POST",
        body: JSON.stringify({
          code,
          name: locName.trim(),
          nativeName: locNative.trim(),
          dir: locDir,
          hreflang: code,
          ...(sourceTexts ? { sourceTexts } : {}),
        }),
      });
      if (res.success) {
        const savedLoc = (res.locale as LocaleItem | undefined) || {
          code,
          name: locName.trim(),
          nativeName: locNative.trim(),
          dir: locDir,
          isActive: true,
        };
        setLocales((prev) => [...prev.filter((l) => l.code !== code), savedLoc]);
        setLocCode("");
        setLocName("");
        setLocNative("");
        await syncAutoTranslatedResult(code, res);
        notify((res.message as string) || `Language '${code}' added & translated.`);
      } else {
        notify((res.error as string) || "Failed to add language", true);
      }
    } catch {
      notify("Unable to add language.", true);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAutoTranslateLocale(loc: LocaleItem) {
    if (translatingCode) return;
    setTranslatingCode(loc.code);
    try {
      const sourceTexts = getAutoTranslateSourceTexts(loc.code);
      const res = await apiFetch(`/admin/locales/${loc.code}/auto-translate`, {
        method: "POST",
        body: JSON.stringify(sourceTexts ? { sourceTexts } : {}),
      });
      if (res.success) {
        await syncAutoTranslatedResult(loc.code, res);
        notify((res.message as string) || `Translated content updated for "${loc.name}".`);
      } else {
        notify((res.error as string) || "Auto-translation failed", true);
      }
    } catch {
      notify("Unable to run auto-translation.", true);
    } finally {
      setTranslatingCode(null);
    }
  }

  async function toggleLocaleActive(loc: LocaleItem) {
    const nextActive = loc.isActive === false;
    const res = await apiFetch(`/admin/locales/${loc.code}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: nextActive }),
    });
    if (res.success) {
      setLocales((prev) =>
        prev.map((item) => (item.code === loc.code ? { ...item, isActive: nextActive } : item))
      );
      await triggerRevalidate();
      notify(
        (res.message as string) || `${loc.name} is now ${nextActive ? "active" : "hidden"}.`
      );
    } else {
      notify((res.error as string) || "Failed to update language", true);
    }
  }

  function handleDeleteLocale(loc: LocaleItem) {
    requestConfirm(
      "Delete Language?",
      `Are you sure you want to remove "${loc.name}" (${loc.code}) from available website languages?`,
      "Delete Language",
      async () => {
        const res = await apiFetch(`/admin/locales/${loc.code}`, {
          method: "DELETE",
        });
        if (res.success) {
          setLocales((prev) => prev.filter((item) => item.code !== loc.code));
          if (transLocale === loc.code) setTransLocale("en");
          await triggerRevalidate();
          notify((res.message as string) || `Language "${loc.code}" removed.`);
        } else {
          notify((res.error as string) || "Failed to remove language", true);
        }
      }
    );
  }

  const { pageItems: pagedLocales, safePage: safeLocalesPage } = paginateItems(
    locales,
    localesPage,
    DEFAULT_PAGE_SIZE
  );
  const { pageItems: pagedContentRows, safePage: safeContentPage } = paginateItems(
    combinedContentRows,
    contentPage,
    DEFAULT_PAGE_SIZE
  );

  const contentEmptyText = getEmptyMessage(
    combinedContentRows.length,
    "No matching page text keys found."
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        <form
          onSubmit={saveTranslation}
          noValidate
          className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
        >
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              Site Page Text &amp; Translation Editor
            </h2>
            <p className="text-xs text-slate-500">
              Edit ANY website heading, hero metric, Quality pillar, About Us, Export step, Footer or Privacy text live. Click Edit on any item below to load it here.
            </p>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Target Language</label>
            <select
              value={transLocale}
              onChange={(e) => setTransLocale(e.target.value)}
              className={ADMIN_INPUT_CLS}
            >
              {locales.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.code} · {l.dir.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Content Key Path *</label>
            <input
              required
              aria-invalid={Boolean(errors.transKey)}
              value={transKey}
              onChange={(e) => {
                setTransKey(e.target.value);
                setErrors((prev) => ({ ...prev, transKey: "" }));
              }}
              placeholder="Click Edit below or enter path e.g. home.heroH1"
              className={getAdminFieldCls(Boolean(errors.transKey), "font-mono text-xs")}
            />
            <FieldErrorText message={errors.transKey} />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Live Website Text ({transLocale.toUpperCase()}) *</label>
            <textarea
              required
              rows={3}
              aria-invalid={Boolean(errors.transValue)}
              value={transValue}
              onChange={(e) => {
                setTransValue(e.target.value);
                setErrors((prev) => ({ ...prev, transValue: "" }));
              }}
              placeholder="Enter exact text to display on live site..."
              className={getAdminFieldCls(Boolean(errors.transValue))}
            />
            <FieldErrorText message={errors.transValue} />
            <p className="mt-1 text-[11px] text-slate-400">
              Placeholders like {"{count}"} or {"{year}"} update automatically from live database counts.
            </p>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full cursor-pointer rounded-xl bg-[#0071BC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0A2540] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving..." : "Save Live Site Text"}
          </button>
        </form>

        <form
          onSubmit={addLocale}
          noValidate
          className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
        >
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              Add Website Language (e.g. Portuguese)
            </h2>
            <p className="text-xs text-slate-500">
              Use standard ISO 639-1 codes (e.g. <code className="font-mono text-[#0A2540]">fr</code> for French,{" "}
              <code className="font-mono text-[#0A2540]">pt</code> for Portuguese). Built-in full dictionaries load automatically for{" "}
              <code className="font-mono text-[#0A2540]">en, fr, ar, es</code>.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[
                { code: "fr", name: "French", nativeName: "Français", dir: "ltr" as const },
                { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl" as const },
                { code: "es", name: "Spanish", nativeName: "Español", dir: "ltr" as const },
                { code: "pt", name: "Portuguese", nativeName: "Português", dir: "ltr" as const },
              ].map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() => {
                    setLocCode(preset.code);
                    setLocName(preset.name);
                    setLocNative(preset.nativeName);
                    setLocDir(preset.dir);
                    setErrors((prev) => ({
                      ...prev,
                      locCode: "",
                      locName: "",
                      locNative: "",
                    }));
                  }}
                  className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:bg-[#0071BC]/5 hover:text-[#0071BC]"
                >
                  + {preset.name} ({preset.code})
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>ISO Code *</label>
              <input
                required
                aria-invalid={Boolean(errors.locCode)}
                value={locCode}
                onChange={(e) => {
                  setLocCode(e.target.value);
                  setErrors((prev) => ({ ...prev, locCode: "" }));
                }}
                placeholder="pt"
                className={getAdminFieldCls(Boolean(errors.locCode))}
              />
              <FieldErrorText message={errors.locCode} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Direction</label>
              <select
                value={locDir}
                onChange={(e) => {
                  setLocDir(e.target.value as "ltr" | "rtl");
                }}
                className={ADMIN_INPUT_CLS}
              >
                <option value="ltr">LTR (Left-to-Right)</option>
                <option value="rtl">RTL (Right-to-Left)</option>
              </select>
            </div>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>English Name *</label>
            <input
              required
              aria-invalid={Boolean(errors.locName)}
              value={locName}
              onChange={(e) => {
                setLocName(e.target.value);
                setErrors((prev) => ({ ...prev, locName: "" }));
              }}
              placeholder="Portuguese"
              className={getAdminFieldCls(Boolean(errors.locName))}
            />
            <FieldErrorText message={errors.locName} />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Native Name *</label>
            <input
              required
              aria-invalid={Boolean(errors.locNative)}
              value={locNative}
              onChange={(e) => {
                setLocNative(e.target.value);
                setErrors((prev) => ({ ...prev, locNative: "" }));
              }}
              placeholder="Português"
              className={getAdminFieldCls(Boolean(errors.locNative))}
            />
            <FieldErrorText message={errors.locNative} />
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full cursor-pointer rounded-xl bg-[#F5821F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Adding & Translating..." : "Add Language"}
          </button>
        </form>
      </div>

      {/* Languages List */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">
            Configured Languages ({locales.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100 md:hidden">
          {locales.length === 0 ? (
            <MobileEmptyState message="No languages configured yet." />
          ) : (
            pagedLocales.map((l) => (
              <div key={l.code} className="flex items-center justify-between gap-3 p-4 text-xs">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#0A2540] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      {l.code}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                      {l.dir}
                    </span>
                    {l.isDefault ? (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        DEFAULT
                      </span>
                    ) : null}
                  </div>
                  <div className="font-bold text-[#0A2540]">
                    {l.name} ({l.nativeName})
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {!l.isDefault ? (
                    <>
                      <button
                        type="button"
                        disabled={translatingCode === l.code}
                        onClick={() => handleAutoTranslateLocale(l)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#0071BC]/30 bg-[#0071BC]/5 px-2 py-1.5 text-[11px] font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{translatingCode === l.code ? "..." : "Translate"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLocaleActive(l)}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#0A2540] hover:border-[#0071BC]"
                      >
                        {l.isActive === false ? "Enable" : "Disable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLocale(l)}
                        title={`Delete ${l.name}`}
                        aria-label={`Delete ${l.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {locales.length === 0 ? (
                <DesktopEmptyRow colSpan={5} message="No languages configured yet." />
              ) : (
                pagedLocales.map((l) => (
                  <tr key={l.code} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#0A2540] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        {l.code}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0A2540]">
                      {l.name} ({l.nativeName})
                    </td>
                    <td className="px-4 py-3 uppercase text-slate-600">{l.dir}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          l.isActive === false
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {l.isDefault ? "Default (Active)" : l.isActive === false ? "Hidden" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!l.isDefault ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={translatingCode === l.code}
                            onClick={() => handleAutoTranslateLocale(l)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#0071BC]/30 bg-[#0071BC]/5 px-2.5 py-1 text-[11px] font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>
                              {translatingCode === l.code ? "Translating..." : "Auto-Translate"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLocaleActive(l)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0A2540] hover:border-[#0071BC]"
                          >
                            {l.isActive === false ? "Enable" : "Disable"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLocale(l)}
                            title={`Delete ${l.name}`}
                            aria-label={`Delete ${l.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Protected</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div ref={localesBottomRef}>
          <PaginationBar
            variant="admin"
            currentPage={safeLocalesPage}
            totalItems={locales.length}
            pageSize={DEFAULT_PAGE_SIZE}
            onPageChange={(next) => {
              setLocalesPage(next);
              localesBottomRef.current?.closest("section")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          />
        </div>
      </section>

      {/* Full Website Content & Overrides Browser */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h3 className="text-sm font-bold text-[#0A2540]">
              All Website Pages &amp; Sections ({transLocale.toUpperCase()} · {combinedContentRows.length} fields)
            </h3>
            <p className="text-[11px] text-slate-500">
              Browse every text string on Home, About, Export, Contact, Footer &amp; Privacy pages. Edit text or Hide/Show any key live.{" "}
              {onOpenVisibilityTab ? (
                <button
                  type="button"
                  onClick={onOpenVisibilityTab}
                  className="cursor-pointer font-semibold text-[#0071BC] hover:underline"
                >
                  Hide Sections or Images →
                </button>
              ) : null}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <select
              value={transSectionFilter}
              onChange={(e) => {
                setTransSectionFilter(e.target.value);
                setContentPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] sm:w-auto"
            >
              <option value="all">All Page Sections</option>
              <option value="overridden">Custom Overrides Only</option>
              <option value="hidden">Hidden on Site Only</option>
              {Object.entries(SECTION_LABELS).map(([secKey, secTitle]) => (
                <option key={secKey} value={secKey}>
                  {secTitle}
                </option>
              ))}
            </select>
            <div className="relative w-full sm:w-auto">
              <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={transSearch}
                onChange={(e) => {
                  setTransSearch(e.target.value);
                  setContentPage(1);
                }}
                placeholder="Search key or text..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
              />
            </div>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {combinedContentRows.length === 0 ? (
            <MobileEmptyState message={contentEmptyText} />
          ) : (
            pagedContentRows.map((row) => {
              const override = overrideMap.get(`${transLocale}::${row.keyPath}`);
              const liveText = override?.value ?? row.defaultValue;
              const isHiddenKey = hiddenKeySet.has(row.keyPath);
              return (
                <div
                  key={`${transLocale}-${row.keyPath}`}
                  className={`space-y-2 p-4 text-xs transition-colors hover:bg-slate-50/40 ${
                    isHiddenKey ? "bg-amber-50/40" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#0A2540] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                          {transLocale}
                        </span>
                        {override ? (
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            CUSTOM
                          </span>
                        ) : null}
                        {isHiddenKey ? (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            HIDDEN
                          </span>
                        ) : null}
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 [overflow-wrap:anywhere]">
                        {row.keyPath}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={togglingKey === row.keyPath}
                        onClick={() => void handleToggleKeyVisibility(row.keyPath)}
                        title={isHiddenKey ? `Show ${row.keyPath}` : `Hide ${row.keyPath}`}
                        aria-label={isHiddenKey ? `Show ${row.keyPath}` : `Hide ${row.keyPath}`}
                        className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                          isHiddenKey
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                            : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-500 hover:text-white"
                        }`}
                      >
                        {isHiddenKey ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Show</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hide</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => loadEntryForEdit(row.keyPath, liveText)}
                        title={`Edit ${row.keyPath}`}
                        aria-label={`Edit ${row.keyPath}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#0071BC]/20 bg-[#0071BC]/8 text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {override ? (
                        <button
                          type="button"
                          onClick={() => handleRevertTranslation(transLocale, row.keyPath)}
                          title={`Revert ${row.keyPath}`}
                          aria-label={`Revert ${row.keyPath}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div
                    className={`text-sm [overflow-wrap:anywhere] ${
                      isHiddenKey ? "text-slate-400 line-through" : "text-slate-800"
                    }`}
                  >
                    {liveText}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Key Path &amp; Section</th>
                <th className="px-4 py-3">Current Live Text</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {combinedContentRows.length === 0 ? (
                <DesktopEmptyRow colSpan={4} message={contentEmptyText} />
              ) : (
                pagedContentRows.map((row) => {
                  const override = overrideMap.get(`${transLocale}::${row.keyPath}`);
                  const liveText = override?.value ?? row.defaultValue;
                  const isHiddenKey = hiddenKeySet.has(row.keyPath);
                  return (
                    <tr
                      key={`${transLocale}-${row.keyPath}`}
                      className={isHiddenKey ? "bg-amber-50/35 hover:bg-amber-50/55" : "hover:bg-slate-50/60"}
                    >
                      <td className="px-4 py-3 align-top">
                        <div className="font-mono font-semibold text-[#0A2540]">{row.keyPath}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{row.sectionLabel}</div>
                      </td>
                      <td
                        className={`max-w-md px-4 py-3 break-words ${
                          isHiddenKey ? "text-slate-400 line-through" : "text-slate-800"
                        }`}
                      >
                        {liveText}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {override ? (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              Admin Override
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                              Default
                            </span>
                          )}
                          {isHiddenKey ? (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={togglingKey === row.keyPath}
                            onClick={() => void handleToggleKeyVisibility(row.keyPath)}
                            title={isHiddenKey ? `Show ${row.keyPath}` : `Hide ${row.keyPath}`}
                            aria-label={isHiddenKey ? `Show ${row.keyPath}` : `Hide ${row.keyPath}`}
                            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                              isHiddenKey
                                ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                                : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-500 hover:text-white"
                            }`}
                          >
                            {isHiddenKey ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Show</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Hide</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => loadEntryForEdit(row.keyPath, liveText)}
                            title={`Edit ${row.keyPath}`}
                            aria-label={`Edit ${row.keyPath}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#0071BC]/20 bg-[#0071BC]/8 text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {override ? (
                            <button
                              type="button"
                              onClick={() => handleRevertTranslation(transLocale, row.keyPath)}
                              title={`Revert ${row.keyPath} to default`}
                              aria-label={`Revert ${row.keyPath}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div ref={contentBottomRef}>
          <PaginationBar
            variant="admin"
            currentPage={safeContentPage}
            totalItems={combinedContentRows.length}
            pageSize={DEFAULT_PAGE_SIZE}
            onPageChange={(next) => {
              setContentPage(next);
              contentBottomRef.current?.closest("section")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          />
        </div>
      </section>
    </div>
  );
}
