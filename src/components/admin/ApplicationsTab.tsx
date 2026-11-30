"use client";

import React, { useMemo, useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { Plus, Search, Trash2 } from "lucide-react";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type ApplicationHubItem,
  type ApplicationLocaleData,
  type ApplicationSubSection,
  type LocaleItem,
  type NotifyFn,
  type RequestConfirmFn,
} from "./admin-types";
import {
  ActionIconButtons,
  DesktopEmptyRow,
  FieldErrorText,
  LocaleTabsBar,
  MobileEmptyState,
  getAdminFieldCls,
  getEmptyMessage,
} from "./AdminSharedUi";

interface ApplicationsTabProps {
  applications: ApplicationHubItem[];
  setApplications: React.Dispatch<React.SetStateAction<ApplicationHubItem[]>>;
  locales: LocaleItem[];
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  triggerRevalidate: () => Promise<void>;
  scrollToTop: () => void;
}

export function ApplicationsTab({
  applications,
  setApplications,
  locales,
  apiFetch,
  notify,
  requestConfirm,
  triggerRevalidate,
  scrollToTop,
}: ApplicationsTabProps) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isRegional, setIsRegional] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [recCats, setRecCats] = useState("");
  const [activeLoc, setActiveLoc] = useState("en");
  const [translations, setTranslations] = useState<Record<string, ApplicationLocaleData>>({});
  const [subSections, setSubSections] = useState<ApplicationSubSection[]>([]);

  const [typeFilter, setTypeFilter] = useState<"all" | "regional" | "industry">("all");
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
          .filter(([, val]) => Boolean(val?.title?.trim() || val?.summary?.trim()))
          .map(([k]) => k)
      ),
    [translations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (typeFilter === "regional" && !a.isRegional) return false;
      if (typeFilter === "industry" && a.isRegional) return false;
      if (!q) return true;
      return (
        a.slug.toLowerCase().includes(q) ||
        (a.translations?.en?.title || "").toLowerCase().includes(q) ||
        (a.translations?.en?.countriesOrFocus || "").toLowerCase().includes(q)
      );
    });
  }, [applications, typeFilter, search]);

  const { pageItems: paged, safePage } = paginateItems(
    filtered,
    page,
    DEFAULT_PAGE_SIZE
  );

  function resetForm() {
    setEditingSlug(null);
    setSlug("");
    setSortOrder(String(applications.length + 1));
    setIsRegional(false);
    setIsActive(true);
    setRecCats("");
    setActiveLoc("en");
    setTranslations({});
    setSubSections([]);
    setErrors({});
  }

  function loadForEdit(item: ApplicationHubItem) {
    setEditingSlug(item.slug);
    setSlug(item.slug);
    setSortOrder(String(item.sortOrder ?? 1));
    setIsRegional(Boolean(item.isRegional));
    setIsActive(item.isActive !== false);
    setRecCats((item.recommendedCategories || []).join(", "));
    setTranslations(structuredClone(item.translations || {}));
    setSubSections(structuredClone(item.subSections || []));
    setActiveLoc("en");
    setErrors({});
    scrollToTop();
  }

  function updateLocField(field: keyof ApplicationLocaleData, value: string) {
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

  function updateSubSection(index: number, part: "heading" | "body", value: string) {
    setSubSections((prev) =>
      prev.map((sec, idx) =>
        idx === index
          ? {
              ...sec,
              [part]: { ...(sec[part] || {}), [activeLoc]: value },
            }
          : sec
      )
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;

    const cleanSlug = (slug.trim() || translations.en?.title?.trim() || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.slug = "Valid hub slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (
      sortOrder.trim() === "" ||
      !Number.isInteger(Number(sortOrder)) ||
      Number(sortOrder) < 0
    ) {
      errs.sortOrder = "Sort order must be 0 or greater.";
    }
    if ((translations.en?.title || "").trim().length < 2) {
      errs.title = "English hub title is required (min 2 characters).";
    }
    if (!(translations.en?.summary || "").trim()) {
      errs.summary = "English summary is required.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      if ((errs.title || errs.summary) && activeLoc !== "en") {
        setActiveLoc("en");
      }
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      const normalizedTrans: Record<string, ApplicationLocaleData> = { ...translations };
      if (!normalizedTrans.en?.h1?.trim() && normalizedTrans.en?.title) {
        normalizedTrans.en = { ...normalizedTrans.en, h1: normalizedTrans.en.title };
      }

      const payload = {
        slug: cleanSlug,
        sortOrder: Number(sortOrder),
        isRegional,
        isActive,
        recommendedCategories: recCats
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
        translations: normalizedTrans,
        subSections,
      };
      const res = await apiFetch("/admin/applications", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.success) {
        const saved = (res.application as ApplicationHubItem | undefined) || payload;
        setApplications((prev) =>
          [...prev.filter((a) => a.slug !== cleanSlug), saved].sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
          )
        );
        setEditingSlug(cleanSlug);
        setSlug(cleanSlug);
        await triggerRevalidate();
        notify((res.message as string) || `Application hub "${cleanSlug}" saved.`);
      } else {
        notify((res.error as string) || "Failed to save application hub", true);
      }
    } catch {
      notify("Unable to save application hub.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete(item: ApplicationHubItem) {
    const label = item.translations?.en?.title || item.slug;
    requestConfirm(
      "Delete Application / Market Hub?",
      `Are you sure you want to delete "${label}" (${item.slug})? It will also be removed from live application pages.`,
      "Delete Hub",
      async () => {
        const res = await apiFetch(`/admin/applications/${item.slug}`, {
          method: "DELETE",
        });
        if (res.success) {
          setApplications((prev) => prev.filter((a) => a.slug !== item.slug));
          if (editingSlug === item.slug) resetForm();
          await triggerRevalidate();
          notify((res.message as string) || `Deleted "${label}".`);
        } else {
          notify((res.error as string) || "Failed to delete hub", true);
        }
      }
    );
  }

  const emptyMessage = getEmptyMessage(
    applications.length,
    "No application or regional export hubs configured yet.",
    "No hubs match your current filter."
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              {editingSlug
                ? `Editing Application / Market Hub: ${editingSlug}`
                : "Add Application or Regional Export Market Hub"}
            </h2>
            <p className="text-xs text-slate-500">
              Manage regional markets (Morocco, West Africa, Gulf) &amp; industry applications (Apparel, Embroidery, Digital Print) with multilingual sub-sections.
            </p>
          </div>
          {editingSlug ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Hub</span>
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSave} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={ADMIN_LABEL_CLS}>Hub Slug *</label>
              <input
                required
                aria-invalid={Boolean(errors.slug)}
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setErrors((prev) => ({ ...prev, slug: "" }));
                }}
                placeholder="e.g. north-africa-caftan"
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
                placeholder="e.g. 0, 1"
                className={getAdminFieldCls(Boolean(errors.sortOrder))}
              />
              <FieldErrorText message={errors.sortOrder} />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>Hub Classification</label>
              <select
                value={isRegional ? "regional" : "industry"}
                onChange={(e) => {
                  setIsRegional(e.target.value === "regional");
                }}
                className={ADMIN_INPUT_CLS}
              >
                <option value="industry">Apparel / Processing Hub</option>
                <option value="regional">Regional Export Market Hub</option>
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

          <div>
            <label className={ADMIN_LABEL_CLS}>
              Recommended Category Slugs (comma-separated)
            </label>
            <input
              value={recCats}
              onChange={(e) => {
                setRecCats(e.target.value);
              }}
              placeholder="e.g. satin, crepe, metallic-jacquard, chiffon"
              className={ADMIN_INPUT_CLS}
            />
          </div>

          <LocaleTabsBar
            locales={locales}
            activeLocale={activeLoc}
            onSelectLocale={setActiveLoc}
            populatedLocales={populatedLocales}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>
                Title ({activeLoc.toUpperCase()}) {activeLoc === "en" ? "*" : ""}
              </label>
              <input
                aria-invalid={activeLoc === "en" && Boolean(errors.title)}
                value={locData.title || ""}
                onChange={(e) => updateLocField("title", e.target.value)}
                placeholder="e.g. Moroccan Caftans & North Africa"
                className={getAdminFieldCls(activeLoc === "en" && Boolean(errors.title))}
              />
              {activeLoc === "en" ? <FieldErrorText message={errors.title} /> : null}
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>
                Countries / Market Focus Label ({activeLoc.toUpperCase()})
              </label>
              <input
                value={locData.countriesOrFocus || ""}
                onChange={(e) => updateLocField("countriesOrFocus", e.target.value)}
                placeholder="e.g. Morocco, Algeria, Tunisia"
                className={ADMIN_INPUT_CLS}
              />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>
                Page H1 Heading ({activeLoc.toUpperCase()})
              </label>
              <input
                value={locData.h1 || ""}
                onChange={(e) => updateLocField("h1", e.target.value)}
                placeholder="Page hero heading (defaults to Title)"
                className={ADMIN_INPUT_CLS}
              />
            </div>

            <div>
              <label className={ADMIN_LABEL_CLS}>SEO Meta Title ({activeLoc.toUpperCase()})</label>
              <input
                value={locData.seoTitle || ""}
                onChange={(e) => updateLocField("seoTitle", e.target.value)}
                placeholder="SEO title tag..."
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLS}>
              SEO Meta Description ({activeLoc.toUpperCase()})
            </label>
            <input
              value={locData.seoDescription || ""}
              onChange={(e) => updateLocField("seoDescription", e.target.value)}
              placeholder="Concise search engine meta description..."
              className={ADMIN_INPUT_CLS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLS}>
              Short Card Summary ({activeLoc.toUpperCase()}) {activeLoc === "en" ? "*" : ""}
            </label>
            <input
              aria-invalid={activeLoc === "en" && Boolean(errors.summary)}
              value={locData.summary || ""}
              onChange={(e) => updateLocField("summary", e.target.value)}
              placeholder="Short summary shown on Homepage & Applications overview..."
              className={getAdminFieldCls(activeLoc === "en" && Boolean(errors.summary))}
            />
            {activeLoc === "en" ? <FieldErrorText message={errors.summary} /> : null}
          </div>

          <div>
            <label className={ADMIN_LABEL_CLS}>Detailed Overview Body ({activeLoc.toUpperCase()})</label>
            <textarea
              rows={3}
              value={locData.body || ""}
              onChange={(e) => updateLocField("body", e.target.value)}
              placeholder="Full application & regional export guide body..."
              className={ADMIN_INPUT_CLS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLS}>CTA Disclaimer / Note ({activeLoc.toUpperCase()})</label>
            <input
              value={locData.ctaNote || ""}
              onChange={(e) => updateLocField("ctaNote", e.target.value)}
              placeholder="Optional disclaimer / compliance note shown under sections..."
              className={ADMIN_INPUT_CLS}
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#0071BC] uppercase">
                  Garment / Application Sub-Sections ({subSections.length})
                </p>
                <p className="text-[11px] text-slate-500">
                  Each sub-section renders as a dedicated suitability block in the active language ({activeLoc.toUpperCase()}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubSections((prev) => [...prev, { heading: {}, body: {} }]);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0A2540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0071BC]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Sub-Section</span>
              </button>
            </div>

            {subSections.length === 0 ? (
              <p className="text-xs text-slate-500">
                No sub-sections added yet. Click &ldquo;Add Sub-Section&rdquo; if you want detailed garment breakdowns.
              </p>
            ) : (
              subSections.map((sec, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#0A2540] uppercase">
                      Sub-Section #{idx + 1} ({activeLoc.toUpperCase()})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm(
                          "Remove Sub-Section?",
                          `Remove sub-section #${idx + 1}? Save the hub to persist changes.`,
                          "Remove",
                          () => {
                            setSubSections((prev) => prev.filter((_, i) => i !== idx));
                          }
                        )
                      }
                      title="Remove Sub-Section"
                      aria-label={`Remove sub-section ${idx + 1}`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={sec.heading?.[activeLoc] || ""}
                    onChange={(e) => updateSubSection(idx, "heading", e.target.value)}
                    placeholder={`Heading (${activeLoc.toUpperCase()}) e.g. Caftan & Takchita`}
                    className={ADMIN_INPUT_CLS}
                  />
                  <textarea
                    rows={2}
                    value={sec.body?.[activeLoc] || ""}
                    onChange={(e) => updateSubSection(idx, "body", e.target.value)}
                    placeholder={`Details (${activeLoc.toUpperCase()})...`}
                    className={ADMIN_INPUT_CLS}
                  />
                </div>
              ))
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full cursor-pointer rounded-xl bg-[#F5821F] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving..." : "Save Application Hub"}
          </button>
        </form>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">
            Applications &amp; Export Markets ({filtered.length})
          </h3>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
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
                placeholder="Search hubs..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as "all" | "regional" | "industry");
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] sm:w-auto"
            >
              <option value="all">All Hubs</option>
              <option value="regional">Regional Export Hubs</option>
              <option value="industry">Apparel / Processing Hubs</option>
            </select>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filtered.length === 0 ? (
            <MobileEmptyState message={emptyMessage} />
          ) : (
            paged.map((item) => {
              const title = item.translations?.en?.title || item.slug;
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
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.isRegional
                              ? "bg-[#0071BC]/10 text-[#0071BC]"
                              : "bg-orange-50 text-[#F5821F]"
                          }`}
                        >
                          {item.isRegional ? "REGIONAL" : "INDUSTRY"}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#0A2540]">{title}</div>
                      {item.translations?.en?.countriesOrFocus ? (
                        <div className="text-[11px] text-slate-500">
                          {item.translations.en.countriesOrFocus}
                        </div>
                      ) : null}
                    </div>
                    <ActionIconButtons
                      itemName={title}
                      onEdit={() => loadForEdit(item)}
                      onDelete={() => handleDelete(item)}
                    />
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 [overflow-wrap:anywhere]">
                    /applications/{item.slug}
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
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">URL Slug</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <DesktopEmptyRow colSpan={5} message={emptyMessage} />
              ) : (
                paged.map((item) => {
                  const title = item.translations?.en?.title || item.slug;
                  return (
                    <tr key={item.slug} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-600">
                        #{item.sortOrder}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#0A2540]">{title}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            item.isRegional
                              ? "bg-[#0071BC]/10 text-[#0071BC]"
                              : "bg-orange-50 text-[#F5821F]"
                          }`}
                        >
                          {item.isRegional ? "Regional Market" : "Industry Hub"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">/applications/{item.slug}</td>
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
