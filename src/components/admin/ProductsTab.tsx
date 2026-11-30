"use client";

import React, { useMemo, useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import { DEFAULT_PAGE_SIZE, PaginationBar, paginateItems } from "@/components/PaginationBar";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type LocaleItem,
  type NotifyFn,
  type ProductItem,
  type ProductLocaleData,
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
  getEmptyMessage,
} from "./AdminSharedUi";

const EMPTY_PRODUCT_SPECS: Record<string, string> = {
  composition: "",
  gsm: "",
  width: "",
  weave: "",
  finish: "",
  colours: "",
  packing: "",
  moq: "",
  delivery: "",
};

interface ProductsTabProps {
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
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

export function ProductsTab({
  products,
  setProducts,
  locales,
  imageLibraryOptions,
  apiFetch,
  notify,
  requestConfirm,
  uploadFileAsset,
  uploadingField,
  triggerRevalidate,
  scrollToTop,
}: ProductsTabProps) {
  const [prodSearch, setProdSearch] = useState("");
  const [page, setPage] = useState(1);
  const tableRef = useRef<HTMLElement>(null);
  const [editingProdSlug, setEditingProdSlug] = useState<string | null>(null);
  const [prodSlug, setProdSlug] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodCat, setProdCat] = useState("satin");
  const [prodCross, setProdCross] = useState("satin");
  const [prodSort, setProdSort] = useState("105");
  const [prodPattern, setProdPattern] = useState("satin");
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodActive, setProdActive] = useState(true);
  const [prodRegionalMarkets, setProdRegionalMarkets] = useState("");
  const [prodImgMain, setProdImgMain] = useState("");
  const [prodImgTexture, setProdImgTexture] = useState("");
  const [prodImgDrape, setProdImgDrape] = useState("");
  const [prodLocale, setProdLocale] = useState("en");
  const [prodTranslations, setProdTranslations] = useState<Record<string, ProductLocaleData>>({
    en: {
      shortSummary: "",
      description: "",
      seoDescription: "",
      specs: { ...EMPTY_PRODUCT_SPECS },
      applications: [],
    },
  });
  const [prodAppsDraft, setProdAppsDraft] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const clearFieldErr = (key: string) =>
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.tradeName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.canonicalCategorySlug.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const { pageItems: pagedProducts, safePage, totalItems } = paginateItems(
    filteredProducts,
    page,
    DEFAULT_PAGE_SIZE
  );

  function clearProductForm() {
    setFormErrors({});
    setEditingProdSlug(null);
    setProdSlug("");
    setProdName("");
    setProdCat("satin");
    setProdCross("satin");
    setProdSort("105");
    setProdPattern("satin");
    setProdFeatured(false);
    setProdActive(true);
    setProdRegionalMarkets("");
    setProdImgMain("");
    setProdImgTexture("");
    setProdImgDrape("");
    setProdLocale("en");
    setProdTranslations({
      en: {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      },
    });
    setProdAppsDraft({});
  }

  function updateProdLocaleField(
    field: "shortSummary" | "description" | "seoDescription",
    value: string
  ) {
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          [field]: value,
        },
      };
    });
    if (prodLocale === "en") {
      if (field === "shortSummary") clearFieldErr("prodSummary");
      if (field === "description") clearFieldErr("prodDesc");
    }
  }

  function updateProdSpecField(specKey: string, value: string) {
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          specs: {
            ...(current.specs || {}),
            [specKey]: value,
          },
        },
      };
    });
  }

  function updateProdAppsRaw(value: string) {
    setProdAppsDraft((prev) => ({ ...prev, [prodLocale]: value }));
    const parsedApps = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          applications: parsedApps,
        },
      };
    });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the image upload to finish before saving.", true);
      return;
    }
    const cleanSlug = (prodSlug.trim() || prodName.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const enData = prodTranslations.en || {};
    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.prodSlug = "Canonical slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (prodName.trim().length < 2) {
      errs.prodName = "Trade name must be at least 2 characters.";
    }
    if (prodCat.trim().length < 2) {
      errs.prodCat = "Canonical category slug is required.";
    }
    if (
      prodSort.trim() === "" ||
      !Number.isInteger(Number(prodSort)) ||
      Number(prodSort) < 0
    ) {
      errs.prodSort = "Sort number must be 0 or greater.";
    }
    if (prodPattern.trim().length < 2) {
      errs.prodPattern = "Weave / pattern theme is required (min 2 characters).";
    }
    if (!String(enData.shortSummary || "").trim()) {
      errs.prodSummary = "English short summary is required.";
    }
    if (!String(enData.description || "").trim()) {
      errs.prodDesc = "English full description is required.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      setProdSlug(cleanSlug);
      const existing = products.find((p) => p.slug === cleanSlug);
      const mergedRaw: Record<string, ProductLocaleData> = {
        ...(existing?.translations || {}),
        ...prodTranslations,
      };
      const enSpecs = mergedRaw.en?.specs || {};
      const translationsPayload: Record<string, ProductLocaleData> = {};
      for (const [locCode, locVal] of Object.entries(mergedRaw)) {
        const specsObj = locVal?.specs || {};
        const appsList = (locVal?.applications || []).map((s) => s.trim()).filter(Boolean);
        if (locCode === "en") {
          translationsPayload.en = {
            ...(locVal || {}),
            shortSummary: String(locVal?.shortSummary || "").trim(),
            description: String(locVal?.description || "").trim(),
            ...(String(locVal?.seoDescription || "").trim()
              ? { seoDescription: String(locVal?.seoDescription || "").trim() }
              : {}),
            specs: {
              composition: String(enSpecs.composition || "").trim() || "Confirmed per master sheet",
              gsm: String(enSpecs.gsm || "").trim() || "Per buyer spec",
              width: String(enSpecs.width || "").trim() || "44 in / 58 in range",
              weave: String(enSpecs.weave || "").trim() || "Woven",
              finish: String(enSpecs.finish || "").trim() || "Solid-dyed / printed",
              colours: String(enSpecs.colours || "").trim() || "Custom shade card",
              packing: String(enSpecs.packing || "").trim() || "Export roll / bale",
              moq: String(enSpecs.moq || "").trim() || "Confirmed on quotation",
              delivery: String(enSpecs.delivery || "").trim() || "Order-specific",
            },
            applications: appsList,
          };
        } else {
          const cleanSpecs: Record<string, string> = {};
          for (const [sk, sv] of Object.entries(specsObj)) {
            if (String(sv || "").trim()) cleanSpecs[sk] = String(sv).trim();
          }
          const summaryStr = String(locVal?.shortSummary || "").trim();
          const descStr = String(locVal?.description || "").trim();
          const seoDescStr = String(locVal?.seoDescription || "").trim();
          if (
            summaryStr ||
            descStr ||
            seoDescStr ||
            Object.keys(cleanSpecs).length > 0 ||
            appsList.length > 0
          ) {
            translationsPayload[locCode] = {
              ...(summaryStr ? { shortSummary: summaryStr } : {}),
              ...(descStr ? { description: descStr } : {}),
              ...(seoDescStr ? { seoDescription: seoDescStr } : {}),
              ...(Object.keys(cleanSpecs).length > 0 ? { specs: cleanSpecs } : {}),
              ...(appsList.length > 0 ? { applications: appsList } : {}),
            };
          }
        }
      }

      const payload: ProductItem = {
        slug: cleanSlug,
        tradeName: prodName.trim(),
        canonicalCategorySlug: prodCat.trim().toLowerCase(),
        crossLinkedCategories: prodCross
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sortNumber: Number(prodSort),
        pattern: prodPattern.trim() || prodCat.trim(),
        isFeaturedDemo: prodFeatured,
        isActive: prodActive,
        regionalMarkets: prodRegionalMarkets
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: {
          ...(prodImgMain.trim() ? { main: prodImgMain.trim() } : {}),
          ...(prodImgTexture.trim() ? { texture: prodImgTexture.trim() } : {}),
          ...(prodImgDrape.trim() ? { drape: prodImgDrape.trim() } : {}),
        },
        translations: translationsPayload,
      };
      const res = await apiFetch("/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.success) {
        const updatedItem = (res.product as ProductItem | undefined) || payload;
        setProducts((prev) => {
          const exists = prev.some((p) => p.slug === updatedItem.slug);
          const next = exists
            ? prev.map((p) => (p.slug === updatedItem.slug ? updatedItem : p))
            : [...prev, updatedItem];
          return [...next].sort((a, b) => (a.sortNumber ?? 0) - (b.sortNumber ?? 0));
        });
        setEditingProdSlug(updatedItem.slug);
        await triggerRevalidate();
        const successMsg =
          typeof res.message === "string"
            ? res.message
            : typeof res.duplicateSortWarning === "string"
              ? res.duplicateSortWarning
              : "Product saved & published.";
        notify(successMsg);
      } else {
        const mapped = mapApiFieldErrors(res, {
          slug: "prodSlug",
          tradeName: "prodName",
          canonicalCategorySlug: "prodCat",
          sortNumber: "prodSort",
          pattern: "prodPattern",
        });
        if (Object.keys(mapped).length > 0) setFormErrors(mapped);
        notify(formatApiError(res, "Failed to save product"), true);
      }
    } catch {
      notify("Network error while saving product.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function loadProductForEdit(p: ProductItem) {
    setFormErrors({});
    const nextTranslations: Record<string, ProductLocaleData> = {};
    const nextAppsDraft: Record<string, string> = {};
    for (const [locCode, locVal] of Object.entries(p.translations || {})) {
      const apps = [...(locVal?.applications || [])];
      nextTranslations[locCode] = {
        shortSummary: locVal?.shortSummary || "",
        description: locVal?.description || "",
        seoDescription: locVal?.seoDescription || "",
        specs: { ...(locVal?.specs || {}) },
        applications: apps,
      };
      nextAppsDraft[locCode] = apps.join(", ");
    }
    const enT = nextTranslations.en || {};
    nextTranslations.en = {
      shortSummary: enT.shortSummary || "",
      description: enT.description || "",
      seoDescription: enT.seoDescription || "",
      specs: { ...EMPTY_PRODUCT_SPECS, ...(enT.specs || {}) },
      applications: [...(enT.applications || [])],
    };

    setEditingProdSlug(p.slug);
    setProdSlug(p.slug);
    setProdName(p.tradeName);
    setProdCat(p.canonicalCategorySlug);
    setProdCross((p.crossLinkedCategories || []).join(", "));
    setProdSort(String(p.sortNumber ?? 100));
    setProdPattern(p.pattern);
    setProdFeatured(Boolean(p.isFeaturedDemo));
    setProdActive(p.isActive !== false);
    setProdRegionalMarkets((p.regionalMarkets || []).join(", "));
    setProdImgMain(p.images?.main || "");
    setProdImgTexture(p.images?.texture || "");
    setProdImgDrape(p.images?.drape || "");
    setProdTranslations(nextTranslations);
    setProdAppsDraft(nextAppsDraft);
    setProdLocale("en");
    scrollToTop();
  }

  function handleDeleteProduct(p: ProductItem) {
    requestConfirm(
      "Delete Product?",
      `Are you sure you want to permanently delete "${p.tradeName}" (${p.slug})? This action cannot be undone.`,
      "Delete Product",
      async () => {
        const res = await apiFetch(`/admin/products/${p.slug}`, {
          method: "DELETE",
        });
        if (res.success) {
          setProducts((prev) => prev.filter((item) => item.slug !== p.slug));
          if (editingProdSlug === p.slug) {
            clearProductForm();
          }
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted product ${p.slug}`);
        } else {
          notify(formatApiError(res, "Failed to delete product"), true);
        }
      }
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              {editingProdSlug
                ? `Editing Product: ${editingProdSlug}`
                : "Add New Fabric Product & Technical Specifications"}
            </h2>
            <p className="text-xs text-slate-500">
              Canonical URLs are normalized automatically. Duplicate sort numbers trigger a safe warning without deleting records.
            </p>
          </div>
          {editingProdSlug ? (
            <button
              type="button"
              onClick={clearProductForm}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Product</span>
            </button>
          ) : null}
        </div>

        <form onSubmit={saveProduct} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={ADMIN_LABEL_CLS}>Canonical Slug *</label>
              <input
                required
                aria-invalid={Boolean(formErrors.prodSlug)}
                value={prodSlug}
                onChange={(e) => {
                  setProdSlug(e.target.value);
                  clearFieldErr("prodSlug");
                }}
                placeholder="e.g. moss-satin"
                className={getAdminFieldCls(Boolean(formErrors.prodSlug))}
              />
              <FieldErrorText message={formErrors.prodSlug} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Trade Name *</label>
              <input
                required
                aria-invalid={Boolean(formErrors.prodName)}
                value={prodName}
                onChange={(e) => {
                  setProdName(e.target.value);
                  clearFieldErr("prodName");
                }}
                placeholder="e.g. Moss Satin"
                className={getAdminFieldCls(Boolean(formErrors.prodName))}
              />
              <FieldErrorText message={formErrors.prodName} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Canonical Category Slug *</label>
              <input
                required
                aria-invalid={Boolean(formErrors.prodCat)}
                value={prodCat}
                onChange={(e) => {
                  setProdCat(e.target.value);
                  clearFieldErr("prodCat");
                }}
                placeholder="e.g. satin"
                className={getAdminFieldCls(Boolean(formErrors.prodCat))}
              />
              <FieldErrorText message={formErrors.prodCat} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Cross-Linked Categories</label>
              <input
                value={prodCross}
                onChange={(e) => setProdCross(e.target.value)}
                placeholder="satin, crepe"
                className={ADMIN_INPUT_CLS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Sort Number *</label>
              <input
                type="number"
                min={0}
                required
                aria-invalid={Boolean(formErrors.prodSort)}
                value={prodSort}
                onChange={(e) => {
                  setProdSort(e.target.value);
                  clearFieldErr("prodSort");
                }}
                placeholder="e.g. 0, 1, 105"
                className={getAdminFieldCls(Boolean(formErrors.prodSort))}
              />
              <FieldErrorText message={formErrors.prodSort} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Weave / Pattern Theme *</label>
              <input
                required
                aria-invalid={Boolean(formErrors.prodPattern)}
                value={prodPattern}
                onChange={(e) => {
                  setProdPattern(e.target.value);
                  clearFieldErr("prodPattern");
                }}
                placeholder="e.g. satin, crepe, chiffon"
                className={getAdminFieldCls(Boolean(formErrors.prodPattern))}
              />
              <FieldErrorText message={formErrors.prodPattern} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={ADMIN_LABEL_CLS}>Homepage Spotlight Demo</label>
              <select
                value={prodFeatured ? "yes" : "no"}
                onChange={(e) => setProdFeatured(e.target.value === "yes")}
                className={ADMIN_INPUT_CLS}
              >
                <option value="no">Standard Catalog Product</option>
                <option value="yes">Featured Hero Demo Swatch</option>
              </select>
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Visibility Status</label>
              <select
                value={prodActive ? "active" : "hidden"}
                onChange={(e) => setProdActive(e.target.value === "active")}
                className={ADMIN_INPUT_CLS}
              >
                <option value="active">Active on Live Site</option>
                <option value="hidden">Hidden (Draft)</option>
              </select>
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Regional Markets (comma-separated)</label>
              <input
                placeholder="e.g. North Africa, Gulf Region, West Africa"
                value={prodRegionalMarkets}
                onChange={(e) => setProdRegionalMarkets(e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-3 text-xs font-bold tracking-wider text-[#0A2540] uppercase">
              Product Photography (Direct File Upload)
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <MediaUploadBox
                label="Main Photo"
                value={prodImgMain}
                accept="image/jpeg,image/png,image/webp,image/avif"
                isUploading={uploadingField === "prodMain"}
                libraryOptions={imageLibraryOptions}
                onSelectLibrary={(url) => setProdImgMain(url)}
                onFileSelect={(file) =>
                  uploadFileAsset("prodMain", file, "fabric", (url) => setProdImgMain(url))
                }
                onClear={() =>
                  requestConfirm(
                    "Remove Main Photo?",
                    "Are you sure you want to remove the Main Photo from this product form? Save the product to persist changes.",
                    "Remove",
                    () => setProdImgMain("")
                  )
                }
              />
              <MediaUploadBox
                label="Texture Close-Up Photo"
                value={prodImgTexture}
                accept="image/jpeg,image/png,image/webp,image/avif"
                isUploading={uploadingField === "prodTexture"}
                libraryOptions={imageLibraryOptions}
                onSelectLibrary={(url) => setProdImgTexture(url)}
                onFileSelect={(file) =>
                  uploadFileAsset("prodTexture", file, "fabric", (url) => setProdImgTexture(url))
                }
                onClear={() =>
                  requestConfirm(
                    "Remove Texture Photo?",
                    "Are you sure you want to remove the Texture Close-Up Photo from this product form?",
                    "Remove",
                    () => setProdImgTexture("")
                  )
                }
              />
              <MediaUploadBox
                label="Drape / Fall Photo"
                value={prodImgDrape}
                accept="image/jpeg,image/png,image/webp,image/avif"
                isUploading={uploadingField === "prodDrape"}
                libraryOptions={imageLibraryOptions}
                onSelectLibrary={(url) => setProdImgDrape(url)}
                onFileSelect={(file) =>
                  uploadFileAsset("prodDrape", file, "fabric", (url) => setProdImgDrape(url))
                }
                onClear={() =>
                  requestConfirm(
                    "Remove Drape Photo?",
                    "Are you sure you want to remove the Drape / Fall Photo from this product form?",
                    "Remove",
                    () => setProdImgDrape("")
                  )
                }
              />
            </div>
          </div>

          <LocaleTabsBar
            locales={locales}
            activeLocale={prodLocale}
            onSelectLocale={setProdLocale}
            populatedLocales={
              new Set(
                Object.entries(prodTranslations)
                  .filter(([, val]) => Boolean(val?.shortSummary?.trim() || val?.description?.trim()))
                  .map(([k]) => k)
              )
            }
          />

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="mb-3 text-xs font-bold tracking-wider text-[#0071BC] uppercase">
              Technical Specification Sheet ({prodLocale.toUpperCase()} · 9 Standard Fields)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                placeholder="Composition (e.g. 100% Polyester)"
                value={prodTranslations[prodLocale]?.specs?.composition || ""}
                onChange={(e) => updateProdSpecField("composition", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="GSM (e.g. 110 GSM)"
                value={prodTranslations[prodLocale]?.specs?.gsm || ""}
                onChange={(e) => updateProdSpecField("gsm", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Width (e.g. 44 in / 58 in)"
                value={prodTranslations[prodLocale]?.specs?.width || ""}
                onChange={(e) => updateProdSpecField("width", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Weave Construction"
                value={prodTranslations[prodLocale]?.specs?.weave || ""}
                onChange={(e) => updateProdSpecField("weave", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Finish / Processing"
                value={prodTranslations[prodLocale]?.specs?.finish || ""}
                onChange={(e) => updateProdSpecField("finish", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Colour Availability"
                value={prodTranslations[prodLocale]?.specs?.colours || ""}
                onChange={(e) => updateProdSpecField("colours", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Export Packing"
                value={prodTranslations[prodLocale]?.specs?.packing || ""}
                onChange={(e) => updateProdSpecField("packing", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="MOQ"
                value={prodTranslations[prodLocale]?.specs?.moq || ""}
                onChange={(e) => updateProdSpecField("moq", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
              <input
                placeholder="Delivery & Lead Time"
                value={prodTranslations[prodLocale]?.specs?.delivery || ""}
                onChange={(e) => updateProdSpecField("delivery", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Suitable Applications ({prodLocale.toUpperCase()} · comma-separated)
              </label>
              <input
                placeholder="Moroccan Caftans, Dresses, Robes"
                value={
                  prodAppsDraft[prodLocale] ??
                  (prodTranslations[prodLocale]?.applications || []).join(", ")
                }
                onChange={(e) => updateProdAppsRaw(e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Short Summary ({prodLocale.toUpperCase()}) {prodLocale === "en" ? "*" : ""}
              </label>
              <input
                required={prodLocale === "en"}
                aria-invalid={prodLocale === "en" && Boolean(formErrors.prodSummary)}
                placeholder={`Concise B2B summary in ${prodLocale.toUpperCase()}...`}
                value={prodTranslations[prodLocale]?.shortSummary || ""}
                onChange={(e) => updateProdLocaleField("shortSummary", e.target.value)}
                className={
                  prodLocale === "en" ? getAdminFieldCls(Boolean(formErrors.prodSummary)) : ADMIN_INPUT_CLS
                }
              />
              {prodLocale === "en" ? <FieldErrorText message={formErrors.prodSummary} /> : null}
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Full Description ({prodLocale.toUpperCase()}) {prodLocale === "en" ? "*" : ""}
              </label>
              <textarea
                required={prodLocale === "en"}
                rows={3}
                aria-invalid={prodLocale === "en" && Boolean(formErrors.prodDesc)}
                placeholder={`Detailed commercial fabric description in ${prodLocale.toUpperCase()}...`}
                value={prodTranslations[prodLocale]?.description || ""}
                onChange={(e) => updateProdLocaleField("description", e.target.value)}
                className={
                  prodLocale === "en" ? getAdminFieldCls(Boolean(formErrors.prodDesc)) : ADMIN_INPUT_CLS
                }
              />
              {prodLocale === "en" ? <FieldErrorText message={formErrors.prodDesc} /> : null}
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>
                SEO Meta Description ({prodLocale.toUpperCase()})
              </label>
              <input
                placeholder="Optional custom SEO meta description..."
                value={prodTranslations[prodLocale]?.seoDescription || ""}
                onChange={(e) => updateProdLocaleField("seoDescription", e.target.value)}
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5821F] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <span>{isSaving ? "Saving..." : "Save / Update Product"}</span>
            </button>
          </div>
        </form>
      </section>

      <section
        ref={tableRef}
        className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
      >
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">
            Catalog Products ({filteredProducts.length})
          </h3>
          <div className="relative w-full sm:w-auto">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={prodSearch}
              onChange={(e) => {
                setProdSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter products..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
            />
          </div>
        </div>
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredProducts.length === 0 ? (
            <MobileEmptyState
              message={getEmptyMessage(
                products.length,
                "No catalog products available yet.",
                "No products match the current filter."
              )}
            />
          ) : (
            pagedProducts.map((p) => (
              <div key={p.slug} className="space-y-2 p-4 text-xs transition-colors hover:bg-slate-50/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                      #{p.sortNumber}
                    </span>
                    <div className="text-sm font-bold text-[#0A2540]">{p.tradeName}</div>
                  </div>
                  <ActionIconButtons
                    itemName={p.tradeName}
                    onEdit={() => loadProductForEdit(p)}
                    onDelete={() => handleDeleteProduct(p)}
                  />
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 [overflow-wrap:anywhere]">
                  /fabrics/{p.canonicalCategorySlug}/{p.slug}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Sort</th>
                <th className="px-4 py-3">Trade Name</th>
                <th className="px-4 py-3">Canonical URL</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <DesktopEmptyRow
                  colSpan={4}
                  message={getEmptyMessage(
                    products.length,
                    "No catalog products available yet.",
                    "No products match the current filter."
                  )}
                />
              ) : (
                pagedProducts.map((p) => (
                  <tr key={p.slug} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-600">
                      #{p.sortNumber}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0A2540]">{p.tradeName}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      /fabrics/{p.canonicalCategorySlug}/{p.slug}
                    </td>
                    <td className="px-4 py-3">
                      <ActionIconButtons
                        itemName={p.tradeName}
                        onEdit={() => loadProductForEdit(p)}
                        onDelete={() => handleDeleteProduct(p)}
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
            tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </section>
    </div>
  );
}
