"use client";

import React, { useMemo, useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { Plus, Search } from "lucide-react";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type FinishedProductItem,
  type FinishedProductLocaleData,
  type LocaleItem,
  type NotifyFn,
  type RequestConfirmFn,
  type UploadFileAssetFn,
} from "./admin-types";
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

interface FinishedProductsTabProps {
  finishedProducts: FinishedProductItem[];
  setFinishedProducts: React.Dispatch<React.SetStateAction<FinishedProductItem[]>>;
  locales: LocaleItem[];
  mediaLibraryOptions?: { label: string; urlPath: string }[];
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  uploadFileAsset: UploadFileAssetFn;
  uploadingField: string | null;
  triggerRevalidate: () => Promise<void>;
  scrollToTop: () => void;
}

export function FinishedProductsTab({
  finishedProducts,
  setFinishedProducts,
  locales,
  mediaLibraryOptions = [],
  apiFetch,
  notify,
  requestConfirm,
  uploadFileAsset,
  uploadingField,
  triggerRevalidate,
  scrollToTop,
}: FinishedProductsTabProps) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [sortOrder, setSortOrder] = useState("8");
  const [linkUniform, setLinkUniform] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imgMain, setImgMain] = useState("");
  const [activeLoc, setActiveLoc] = useState("en");
  const [translations, setTranslations] = useState<Record<string, FinishedProductLocaleData>>({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const locData = translations[activeLoc] || {};
  const populatedLocales = useMemo(
    () =>
      new Set(
        Object.entries(translations)
          .filter(([, val]) => Boolean(val?.name?.trim() || val?.shortDesc?.trim()))
          .map(([k]) => k)
      ),
    [translations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return finishedProducts;
    return finishedProducts.filter(
      (item) =>
        item.slug.toLowerCase().includes(q) ||
        (item.translations?.en?.name || "").toLowerCase().includes(q)
    );
  }, [finishedProducts, search]);

  const { pageItems: paged, safePage } = paginateItems(
    filtered,
    page,
    DEFAULT_PAGE_SIZE
  );

  function resetForm() {
    setEditingSlug(null);
    setSlug("");
    setSortOrder(String(finishedProducts.length + 1));
    setLinkUniform(false);
    setIsActive(true);
    setImgMain("");
    setActiveLoc("en");
    setTranslations({});
    setErrors({});
  }

  function loadForEdit(item: FinishedProductItem) {
    setEditingSlug(item.slug);
    setSlug(item.slug);
    setSortOrder(String(item.sortOrder ?? 1));
    setLinkUniform(Boolean(item.linkFromUniformHub));
    setIsActive(item.isActive !== false);
    setImgMain(item.images?.main || "");
    setTranslations(structuredClone(item.translations || {}));
    setActiveLoc("en");
    setErrors({});
    scrollToTop();
  }

  function updateLocField(field: keyof FinishedProductLocaleData, value: string) {
    setTranslations((prev) => ({
      ...prev,
      [activeLoc]: {
        ...(prev[activeLoc] || {}),
        [field]: value,
      },
    }));
    if (activeLoc === "en") {
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the image upload to finish before saving.", true);
      return;
    }

    const cleanSlug = (slug.trim() || translations.en?.name?.trim() || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.slug = "Valid slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (
      sortOrder.trim() === "" ||
      !Number.isInteger(Number(sortOrder)) ||
      Number(sortOrder) < 0
    ) {
      errs.sortOrder = "Sort order must be 0 or greater.";
    }
    if ((translations.en?.name || "").trim().length < 2) {
      errs.name = "English product name is required (min 2 characters).";
    }
    if (!(translations.en?.shortDesc || "").trim()) {
      errs.shortDesc = "English short summary is required.";
    }
    if (!(translations.en?.description || "").trim()) {
      errs.description = "English description is required.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      if ((errs.name || errs.shortDesc || errs.description) && activeLoc !== "en") {
        setActiveLoc("en");
      }
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      const payload = {
        slug: cleanSlug,
        sortOrder: Number(sortOrder),
        linkFromUniformHub: linkUniform,
        isActive,
        images: imgMain.trim() ? { main: imgMain.trim() } : {},
        translations,
      };
      const res = await apiFetch("/admin/finished-products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.success) {
        const saved = (res.finishedProduct as FinishedProductItem | undefined) || {
          slug: cleanSlug,
          sortOrder: Number(sortOrder),
          linkFromUniformHub: linkUniform,
          isActive,
          images: imgMain.trim() ? { main: imgMain.trim() } : {},
          translations,
        };
        setFinishedProducts((prev) =>
          [...prev.filter((item) => item.slug !== cleanSlug), saved].sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
          )
        );
        setEditingSlug(cleanSlug);
        setSlug(cleanSlug);
        await triggerRevalidate();
        notify((res.message as string) || `Saved "${cleanSlug}" successfully.`);
      } else {
        notify((res.error as string) || "Failed to save finished product", true);
      }
    } catch {
      notify("Unable to save finished textile product.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete(item: FinishedProductItem) {
    const label = item.translations?.en?.name || item.slug;
    requestConfirm(
      "Delete Finished Product?",
      `Are you sure you want to delete "${label}" (${item.slug})? It will also be removed from the live website.`,
      "Delete Finished Product",
      async () => {
        const res = await apiFetch(`/admin/finished-products/${item.slug}`, {
          method: "DELETE",
        });
        if (res.success) {
          setFinishedProducts((prev) => prev.filter((x) => x.slug !== item.slug));
          if (editingSlug === item.slug) resetForm();
          await triggerRevalidate();
          notify((res.message as string) || `Deleted "${label}".`);
        } else {
          notify((res.error as string) || "Failed to delete finished product", true);
        }
      }
    );
  }

  const emptyMessage = getEmptyMessage(
    finishedProducts.length,
    "No finished textile products configured yet.",
    "No finished products match your search."
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              {editingSlug
                ? `Editing Finished Product: ${editingSlug}`
                : "Add Finished Textile Product Line"}
            </h2>
            <p className="text-xs text-slate-500">
              Manage wholesale scarves, hijabs, Shaylas, dupattas, uniform sarees and custom bulk finishes in all languages.
            </p>
          </div>
          {editingSlug ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Finished Product</span>
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSave} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={ADMIN_LABEL_CLS}>Canonical Slug *</label>
              <input
                required
                aria-invalid={Boolean(errors.slug)}
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setErrors((prev) => ({ ...prev, slug: "" }));
                }}
                placeholder="e.g. uniform-sarees"
                className={getAdminFieldCls(Boolean(errors.slug), "font-mono")}
              />
              <FieldErrorText message={errors.slug} />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>Sort Order *</label>
              <input
                type="number"
                min={0}
                required
                aria-invalid={Boolean(errors.sortOrder)}
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setErrors((prev) => ({ ...prev, sortOrder: "" }));
                }}
                placeholder="e.g. 0, 6"
                className={getAdminFieldCls(Boolean(errors.sortOrder))}
              />
              <FieldErrorText message={errors.sortOrder} />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>Uniform Fabrics Cross-Link</label>
              <select
                value={linkUniform ? "yes" : "no"}
                onChange={(e) => {
                  setLinkUniform(e.target.value === "yes");
                }}
                className={ADMIN_INPUT_CLS}
              >
                <option value="no">No</option>
                <option value="yes">Yes (Badge + Link)</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>Visibility Status</label>
              <select
                value={isActive ? "active" : "hidden"}
                onChange={(e) => {
                  setIsActive(e.target.value === "active");
                }}
                className={ADMIN_INPUT_CLS}
              >
                <option value="active">Active on Live Site</option>
                <option value="hidden">Hidden (Draft)</option>
              </select>
            </div>
          </div>

          <MediaUploadBox
            label="Finished Product Photograph (Optional)"
            value={imgMain}
            accept="image/jpeg,image/png,image/webp,image/avif"
            isUploading={uploadingField === "finImg"}
            libraryOptions={mediaLibraryOptions}
            onSelectLibrary={(url) => setImgMain(url)}
            onFileSelect={(file) =>
              uploadFileAsset("finImg", file, "fabric", (url) => {
                setImgMain(url);
              })
            }
            onClear={() =>
              requestConfirm(
                "Remove Product Image?",
                "Remove this image from the finished product form?",
                "Remove",
                () => {
                  setImgMain("");
                }
              )
            }
          />

          <LocaleTabsBar
            locales={locales}
            activeLocale={activeLoc}
            onSelectLocale={setActiveLoc}
            populatedLocales={populatedLocales}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Product Name ({activeLoc.toUpperCase()}) {activeLoc === "en" ? "*" : ""}
              </label>
              <input
                aria-invalid={activeLoc === "en" && Boolean(errors.name)}
                value={locData.name || ""}
                onChange={(e) => updateLocField("name", e.target.value)}
                placeholder={`Enter product name in ${activeLoc.toUpperCase()} (e.g. Uniform Sarees)`}
                className={getAdminFieldCls(activeLoc === "en" && Boolean(errors.name))}
              />
              {activeLoc === "en" ? <FieldErrorText message={errors.name} /> : null}
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>
                Short Card Summary ({activeLoc.toUpperCase()}) {activeLoc === "en" ? "*" : ""}
              </label>
              <input
                aria-invalid={activeLoc === "en" && Boolean(errors.shortDesc)}
                value={locData.shortDesc || ""}
                onChange={(e) => updateLocField("shortDesc", e.target.value)}
                placeholder="Concise wholesale summary shown on cards..."
                className={getAdminFieldCls(activeLoc === "en" && Boolean(errors.shortDesc))}
              />
              {activeLoc === "en" ? <FieldErrorText message={errors.shortDesc} /> : null}
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLS}>
              Full Specification Description ({activeLoc.toUpperCase()}) {activeLoc === "en" ? "*" : ""}
            </label>
            <textarea
              rows={3}
              aria-invalid={activeLoc === "en" && Boolean(errors.description)}
              value={locData.description || ""}
              onChange={(e) => updateLocField("description", e.target.value)}
              placeholder="Detailed bulk commercial supply description..."
              className={getAdminFieldCls(activeLoc === "en" && Boolean(errors.description))}
            />
            {activeLoc === "en" ? <FieldErrorText message={errors.description} /> : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Dimensions / Options ({activeLoc.toUpperCase()})
              </label>
              <input
                value={locData.dimensions || ""}
                onChange={(e) => updateLocField("dimensions", e.target.value)}
                placeholder="e.g. 5.5m / 6.3m with blouse piece"
                className={ADMIN_INPUT_CLS}
              />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>
                Fabric Choices ({activeLoc.toUpperCase()})
              </label>
              <input
                value={locData.fabricChoices || ""}
                onChange={(e) => updateLocField("fabricChoices", e.target.value)}
                placeholder="e.g. Georgette, Chiffon, Crepe"
                className={ADMIN_INPUT_CLS}
              />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>
                Finishing &amp; Packing ({activeLoc.toUpperCase()})
              </label>
              <input
                value={locData.finishing || ""}
                onChange={(e) => updateLocField("finishing", e.target.value)}
                placeholder="e.g. Baby overlock, bale / carton packing"
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full cursor-pointer rounded-xl bg-[#F5821F] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving..." : "Save Finished Product"}
          </button>
        </form>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">
            Finished Textile Products ({filtered.length})
          </h3>
          <div className="relative w-full sm:w-auto">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              ref={searchInputRef}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter finished products..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
            />
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filtered.length === 0 ? (
            <MobileEmptyState message={emptyMessage} />
          ) : (
            paged.map((item) => {
              const title = item.translations?.en?.name || item.slug;
              return (
                <div
                  key={item.slug}
                  className="space-y-2 p-4 text-xs transition-colors hover:bg-slate-50/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                          #{item.sortOrder}
                        </span>
                        {item.linkFromUniformHub ? (
                          <span className="rounded bg-[#0071BC]/10 px-2 py-0.5 text-[10px] font-bold text-[#0071BC]">
                            UNIFORM LINK
                          </span>
                        ) : null}
                        {item.isActive === false ? (
                          <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            HIDDEN
                          </span>
                        ) : null}
                      </div>
                      <div className="text-sm font-bold text-[#0A2540]">{title}</div>
                    </div>
                    <ActionIconButtons
                      itemName={title}
                      onEdit={() => loadForEdit(item)}
                      onDelete={() => handleDelete(item)}
                    />
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 [overflow-wrap:anywhere]">
                    /finished-textile-products/{item.slug}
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
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug / URL</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <DesktopEmptyRow colSpan={5} message={emptyMessage} />
              ) : (
                paged.map((item) => {
                  const title = item.translations?.en?.name || item.slug;
                  return (
                    <tr key={item.slug} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-600">
                        #{item.sortOrder}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#0A2540]">{title}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">
                        /finished-textile-products/{item.slug}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            item.isActive === false
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {item.isActive === false ? "Hidden" : "Active"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <ActionIconButtons
                          itemName={title}
                          onEdit={() => loadForEdit(item)}
                          onDelete={() => handleDelete(item)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          variant="admin"
          currentPage={safePage}
          totalItems={filtered.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={(next) => {
            setPage(next);
            searchInputRef.current?.closest("section")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />
      </section>
    </div>
  );
}
