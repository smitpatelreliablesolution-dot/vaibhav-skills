"use client";

import React, { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { DEFAULT_PAGE_SIZE, PaginationBar, paginateItems } from "@/components/PaginationBar";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  PATTERN_OPTIONS,
  type ApiFetchFn,
  type CategoryItem,
  type CategoryLocaleData,
  type LocaleItem,
  type NotifyFn,
  type RequestConfirmFn,
  type UploadFileAssetFn,
} from "./admin-types";
import { formatApiError, mapApiFieldErrors } from "./admin-session";
import {
  ActionIconButtons,
  DesktopEmptyRow,
  FieldErrorText,
  LocaleTabsBar,
  MediaUploadBox,
  MobileEmptyState,
  getAdminFieldCls,
} from "./AdminSharedUi";

const EMPTY_CATEGORY_LOCALE: CategoryLocaleData = {
  name: "",
  shortTagline: "",
  intro: "",
  seoTitle: "",
  seoH1: "",
  seoDescription: "",
  regionalCopy: "",
  verifiedNote: "",
};

interface CategoriesTabProps {
  categories: CategoryItem[];
  setCategories: React.Dispatch<React.SetStateAction<CategoryItem[]>>;
  locales: LocaleItem[];
  imageLibraryOptions: { label: string; urlPath: string }[];
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  uploadFileAsset: UploadFileAssetFn;
  uploadingField: string | null;
  triggerRevalidate: () => Promise<void>;
  scrollToTop: () => void;
}

export function CategoriesTab({
  categories,
  setCategories,
  locales,
  imageLibraryOptions,
  apiFetch,
  notify,
  requestConfirm,
  uploadFileAsset,
  uploadingField,
  triggerRevalidate,
  scrollToTop,
}: CategoriesTabProps) {
  const [catEditingSlug, setCatEditingSlug] = useState<string | null>(null);
  const [catSlug, setCatSlug] = useState("");
  const [catSortOrder, setCatSortOrder] = useState("14");
  const [catPattern, setCatPattern] = useState("satin");
  const [catActive, setCatActive] = useState(true);
  const [catImg, setCatImg] = useState("");
  const [catQualities, setCatQualities] = useState("");
  const [catRelatedFinished, setCatRelatedFinished] = useState("");
  const [catLocale, setCatLocale] = useState("en");
  const [catTranslations, setCatTranslations] = useState<Record<string, CategoryLocaleData>>({
    en: { ...EMPTY_CATEGORY_LOCALE },
  });
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const listRef = useRef<HTMLElement>(null);

  const { pageItems: pagedCategories, safePage, totalItems } = paginateItems(
    categories,
    page,
    DEFAULT_PAGE_SIZE
  );

  const clearFieldErr = (key: string) =>
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  function clearCategoryForm() {
    setFormErrors({});
    setCatEditingSlug(null);
    setCatSlug("");
    setCatSortOrder(String(categories.length + 1));
    setCatPattern("satin");
    setCatActive(true);
    setCatImg("");
    setCatQualities("");
    setCatRelatedFinished("");
    setCatLocale("en");
    setCatTranslations({ en: { ...EMPTY_CATEGORY_LOCALE } });
  }

  function selectCategoryForEdit(c: CategoryItem) {
    setFormErrors({});
    const nextTrans: Record<string, CategoryLocaleData> = {};
    const verifiedMap = c.verifiedNote && typeof c.verifiedNote === "object" ? c.verifiedNote : {};
    const allLocs = new Set([
      "en",
      ...Object.keys(c.translations || {}),
      ...Object.keys(verifiedMap),
    ]);
    for (const locCode of allLocs) {
      const t = c.translations?.[locCode] || {};
      nextTrans[locCode] = {
        ...EMPTY_CATEGORY_LOCALE,
        ...t,
        verifiedNote: t.verifiedNote || String(verifiedMap[locCode] || ""),
      };
    }

    setCatEditingSlug(c.slug);
    setCatSlug(c.slug);
    setCatSortOrder(String(c.sortOrder ?? 14));
    setCatPattern(c.pattern || "satin");
    setCatActive(c.isActive !== false);
    setCatImg(c.images?.main || "");
    setCatQualities((c.listedQualities || []).join(", "));
    setCatRelatedFinished((c.relatedFinishedSlugs || []).join(", "));
    setCatTranslations(nextTrans);
    setCatLocale("en");
    scrollToTop();
  }

  function updateCatLocaleField(field: keyof CategoryLocaleData, value: string) {
    setCatTranslations((prev) => ({
      ...prev,
      [catLocale]: {
        ...(prev[catLocale] || EMPTY_CATEGORY_LOCALE),
        [field]: value,
      },
    }));
    if (catLocale === "en" && field === "name") {
      clearFieldErr("catNameEn");
    }
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the image upload to finish before saving.", true);
      return;
    }
    const rawSlug = catEditingSlug || catSlug.trim();
    const cleanSlug = rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.catSlug = "Valid category slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (
      catSortOrder.trim() === "" ||
      !Number.isInteger(Number(catSortOrder)) ||
      Number(catSortOrder) < 0
    ) {
      errs.catSortOrder = "Sort order must be 0 or greater.";
    }
    if (String(catTranslations.en?.name || "").trim().length < 2) {
      errs.catNameEn = "English category name is required (min 2 characters).";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      const existing = categories.find((c) => c.slug === cleanSlug);
      const mergedTrans: Record<string, CategoryLocaleData> = {
        ...(existing?.translations || {}),
        ...catTranslations,
      };
      const verifiedNoteMap: Record<string, string> = {};
      const cleanTranslations: Record<string, CategoryLocaleData> = {};

      for (const [locCode, locVal] of Object.entries(mergedTrans)) {
        const note = String(locVal?.verifiedNote || "").trim();
        if (note) verifiedNoteMap[locCode] = note;
        const entry: CategoryLocaleData = {
          ...(String(locVal?.name || "").trim() ? { name: String(locVal?.name).trim() } : {}),
          ...(String(locVal?.shortTagline || "").trim()
            ? { shortTagline: String(locVal?.shortTagline).trim() }
            : {}),
          ...(String(locVal?.intro || "").trim() ? { intro: String(locVal?.intro).trim() } : {}),
          ...(String(locVal?.seoTitle || "").trim()
            ? { seoTitle: String(locVal?.seoTitle).trim() }
            : {}),
          ...(String(locVal?.seoH1 || "").trim() ? { seoH1: String(locVal?.seoH1).trim() } : {}),
          ...(String(locVal?.seoDescription || "").trim()
            ? { seoDescription: String(locVal?.seoDescription).trim() }
            : {}),
          ...(String(locVal?.regionalCopy || "").trim()
            ? { regionalCopy: String(locVal?.regionalCopy).trim() }
            : {}),
          ...(note ? { verifiedNote: note } : {}),
        };
        if (locCode === "en" || Object.keys(entry).length > 0) {
          cleanTranslations[locCode] = entry;
        }
      }

      const bodyPayload = {
        ...(catEditingSlug ? {} : { slug: cleanSlug }),
        sortOrder: Number(catSortOrder),
        pattern: catPattern.trim() || "satin",
        isActive: catActive,
        images: catImg.trim() ? { main: catImg.trim() } : {},
        listedQualities: catQualities
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        relatedFinishedSlugs: catRelatedFinished
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        verifiedNote: Object.keys(verifiedNoteMap).length > 0 ? verifiedNoteMap : null,
        translations: cleanTranslations,
      };

      const res = await apiFetch(
        catEditingSlug ? `/admin/categories/${catEditingSlug}` : "/admin/categories",
        {
          method: catEditingSlug ? "PUT" : "POST",
          body: JSON.stringify(bodyPayload),
        }
      );

      if (res.success) {
        const savedCat = (res.category as CategoryItem | undefined) || {
          slug: cleanSlug,
          sortOrder: Number(catSortOrder),
          pattern: catPattern.trim() || "satin",
          isActive: catActive,
          images: catImg.trim() ? { main: catImg.trim() } : {},
          listedQualities: bodyPayload.listedQualities,
          relatedFinishedSlugs: bodyPayload.relatedFinishedSlugs,
          verifiedNote: bodyPayload.verifiedNote,
          translations: cleanTranslations,
        };
        setCategories((prev) => {
          const exists = prev.some((c) => c.slug === savedCat.slug);
          const next = exists
            ? prev.map((c) => (c.slug === savedCat.slug ? savedCat : c))
            : [...prev, savedCat];
          return [...next].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        });
        setCatEditingSlug(savedCat.slug);
        setCatSlug(savedCat.slug);
        await triggerRevalidate();
        notify(
          typeof res.message === "string" ? res.message : `Saved category "${savedCat.slug}".`
        );
      } else {
        const mapped = mapApiFieldErrors(res, { slug: "catSlug" });
        if (Object.keys(mapped).length > 0) setFormErrors(mapped);
        notify(formatApiError(res, "Category save failed"), true);
      }
    } catch {
      notify("Unable to save category.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteCategory(c: CategoryItem) {
    requestConfirm(
      "Delete Category?",
      `Are you sure you want to permanently delete weave category "${c.translations?.en?.name || c.slug}" (${c.slug})? Products linked to this category should be reassigned.`,
      "Delete Category",
      async () => {
        const res = await apiFetch(`/admin/categories/${c.slug}`, { method: "DELETE" });
        if (res.success) {
          setCategories((prev) => prev.filter((item) => item.slug !== c.slug));
          if (catEditingSlug === c.slug) {
            clearCategoryForm();
          }
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted category "${c.slug}".`);
        } else {
          notify(formatApiError(res, "Failed to delete category"), true);
        }
      }
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              {catEditingSlug
                ? `Edit Category: ${catEditingSlug}`
                : "Create New Fabric Category"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Create or update weave categories in all languages with SEO tags, image &amp; listed qualities.
            </p>
          </div>
          {catEditingSlug ? (
            <button
              type="button"
              onClick={clearCategoryForm}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Category</span>
            </button>
          ) : null}
        </div>

        <form onSubmit={saveCategory} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>Category Slug *</label>
              <input
                readOnly={Boolean(catEditingSlug)}
                aria-invalid={Boolean(formErrors.catSlug)}
                value={catSlug}
                onChange={(e) => {
                  setCatSlug(e.target.value);
                  clearFieldErr("catSlug");
                }}
                placeholder="e.g. silk-blend"
                className={getAdminFieldCls(
                  Boolean(formErrors.catSlug),
                  catEditingSlug ? "bg-slate-100 font-mono" : "font-mono"
                )}
              />
              <FieldErrorText message={formErrors.catSlug} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Sort Order *</label>
              <input
                type="number"
                min={0}
                aria-invalid={Boolean(formErrors.catSortOrder)}
                value={catSortOrder}
                onChange={(e) => {
                  setCatSortOrder(e.target.value);
                  clearFieldErr("catSortOrder");
                }}
                placeholder="e.g. 0, 1, 14"
                className={getAdminFieldCls(Boolean(formErrors.catSortOrder))}
              />
              <FieldErrorText message={formErrors.catSortOrder} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Swatch / Weave Pattern</label>
              <select
                value={catPattern}
                onChange={(e) => setCatPattern(e.target.value)}
                className={ADMIN_INPUT_CLS}
              >
                {PATTERN_OPTIONS.map((pat) => (
                  <option key={pat} value={pat}>
                    {pat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Visibility Status</label>
              <select
                value={catActive ? "active" : "hidden"}
                onChange={(e) => setCatActive(e.target.value === "active")}
                className={ADMIN_INPUT_CLS}
              >
                <option value="active">Active on Live Site</option>
                <option value="hidden">Hidden (Draft)</option>
              </select>
            </div>
          </div>

          <MediaUploadBox
            label="Category Image"
            value={catImg}
            accept="image/jpeg,image/png,image/webp,image/avif"
            isUploading={uploadingField === "catImg"}
            libraryOptions={imageLibraryOptions}
            onSelectLibrary={(url) => setCatImg(url)}
            onFileSelect={(file) =>
              uploadFileAsset("catImg", file, "fabric", (url) => setCatImg(url))
            }
            onClear={() =>
              requestConfirm(
                "Remove Category Image?",
                "Are you sure you want to remove the Category Image from this form? Click Save Category to save changes.",
                "Remove",
                () => setCatImg("")
              )
            }
          />

          <LocaleTabsBar
            locales={locales}
            activeLocale={catLocale}
            onSelectLocale={setCatLocale}
            populatedLocales={
              new Set(
                Object.entries(catTranslations)
                  .filter(([, val]) => Boolean(val?.name?.trim()))
                  .map(([k]) => k)
              )
            }
          />

          <div>
            <label className={ADMIN_LABEL_CLS}>
              Category Name ({catLocale.toUpperCase()}) {catLocale === "en" ? "*" : ""}
            </label>
            <input
              required={catLocale === "en"}
              aria-invalid={catLocale === "en" && Boolean(formErrors.catNameEn)}
              value={catTranslations[catLocale]?.name || ""}
              onChange={(e) => updateCatLocaleField("name", e.target.value)}
              placeholder={`e.g. Satin Fabrics (${catLocale.toUpperCase()})`}
              className={
                catLocale === "en" ? getAdminFieldCls(Boolean(formErrors.catNameEn)) : ADMIN_INPUT_CLS
              }
            />
            {catLocale === "en" ? <FieldErrorText message={formErrors.catNameEn} /> : null}
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Short Tagline ({catLocale.toUpperCase()})</label>
            <input
              value={catTranslations[catLocale]?.shortTagline || ""}
              onChange={(e) => updateCatLocaleField("shortTagline", e.target.value)}
              placeholder="e.g. Soft lustrous drape for bridal, abaya & export lines"
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Category Intro ({catLocale.toUpperCase()})</label>
            <textarea
              rows={3}
              value={catTranslations[catLocale]?.intro || ""}
              onChange={(e) => updateCatLocaleField("intro", e.target.value)}
              placeholder="Commercial overview of applications and qualities..."
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>SEO Title ({catLocale.toUpperCase()})</label>
              <input
                value={catTranslations[catLocale]?.seoTitle || ""}
                onChange={(e) => updateCatLocaleField("seoTitle", e.target.value)}
                placeholder="Optional SEO title tag..."
                className={ADMIN_INPUT_CLS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Page H1 ({catLocale.toUpperCase()})</label>
              <input
                value={catTranslations[catLocale]?.seoH1 || ""}
                onChange={(e) => updateCatLocaleField("seoH1", e.target.value)}
                placeholder="Optional category hero heading..."
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>SEO Meta Description ({catLocale.toUpperCase()})</label>
            <input
              value={catTranslations[catLocale]?.seoDescription || ""}
              onChange={(e) => updateCatLocaleField("seoDescription", e.target.value)}
              placeholder="Optional search meta description..."
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>
              Regional Suitability Copy ({catLocale.toUpperCase()})
            </label>
            <textarea
              rows={2}
              value={catTranslations[catLocale]?.regionalCopy || ""}
              onChange={(e) => updateCatLocaleField("regionalCopy", e.target.value)}
              placeholder="Optional regional buyer suitability notes..."
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>
              Verified Compliance Note ({catLocale.toUpperCase()})
            </label>
            <input
              value={catTranslations[catLocale]?.verifiedNote || ""}
              onChange={(e) => updateCatLocaleField("verifiedNote", e.target.value)}
              placeholder="e.g. LIVA verified fibre specification note..."
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>Listed Qualities (comma-separated)</label>
            <input
              value={catQualities}
              onChange={(e) => setCatQualities(e.target.value)}
              placeholder="e.g. Moss Satin, Diamond Satin, Heavy Satin"
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLS}>
              Related Finished Product Slugs (comma-separated)
            </label>
            <input
              value={catRelatedFinished}
              onChange={(e) => setCatRelatedFinished(e.target.value)}
              placeholder="e.g. uniform-sarees, uniform-dupattas"
              className={ADMIN_INPUT_CLS}
            />
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-xl bg-[#F5821F] py-2.5 text-sm font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : catEditingSlug ? "Update Category" : "Create Category"}
          </button>
        </form>
      </section>

      <section
        ref={listRef}
        className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-7"
      >
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">
            All Fabric Categories ({categories.length})
          </h3>
        </div>
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {categories.length === 0 ? (
            <MobileEmptyState message="No fabric categories available yet." />
          ) : (
            pagedCategories.map((c) => (
              <div
                key={c.slug}
                className="flex items-center justify-between gap-3 p-4 text-xs transition-colors hover:bg-slate-50/40"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                      #{c.sortOrder}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 [overflow-wrap:anywhere]">
                      {c.slug}
                    </span>
                    {c.isActive === false ? (
                      <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        HIDDEN
                      </span>
                    ) : null}
                  </div>
                  <div className="text-sm font-bold text-[#0A2540]">
                    {c.translations?.en?.name || c.slug}
                  </div>
                </div>
                <ActionIconButtons
                  itemName={c.translations?.en?.name || c.slug}
                  onEdit={() => selectCategoryForEdit(c)}
                  onDelete={() => handleDeleteCategory(c)}
                />
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.length === 0 ? (
                <DesktopEmptyRow colSpan={4} message="No fabric categories available yet." />
              ) : (
                pagedCategories.map((c) => (
                  <tr key={c.slug} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-slate-500">{c.sortOrder}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">{c.slug}</td>
                    <td className="px-4 py-3 font-bold text-[#0A2540]">
                      {c.translations?.en?.name || c.slug}
                    </td>
                    <td className="px-4 py-3">
                      <ActionIconButtons
                        itemName={c.translations?.en?.name || c.slug}
                        onEdit={() => selectCategoryForEdit(c)}
                        onDelete={() => handleDeleteCategory(c)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          variant="admin"
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={(next) => {
            setPage(next);
            listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </section>
    </div>
  );
}
