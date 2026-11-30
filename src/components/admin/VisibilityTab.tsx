"use client";

import React, { useMemo, useState } from "react";
import { Eye, EyeOff, Image as ImageIcon, Layout, RotateCcw, Save, Search, Type } from "lucide-react";
import {
  VISIBILITY_SECTION_GROUPS,
  type SiteVisibilityPayload,
  type VisibilitySectionId,
} from "@/lib/visibility";
import type { ApiFetchFn, NotifyFn, TranslationItem } from "./admin-types";
import { persistSiteVisibility, readVisibilityFromTranslations } from "./admin-visibility";

interface VisibilityTabProps {
  translations: TranslationItem[];
  setTranslations: React.Dispatch<React.SetStateAction<TranslationItem[]>>;
  userEmail: string;
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  triggerRevalidate: () => Promise<void>;
  onOpenTextEditor?: () => void;
}

const HERO_IMAGE_ONLY_HIDDEN: VisibilitySectionId[] = [
  "homeHeroContent",
  "homeHeroActions",
  "homeHeroMetrics",
  "homeHeroFeaturedBar",
];

const HERO_TEXT_ONLY_HIDDEN: VisibilitySectionId[] = ["homeHeroShowcase", "homeHeroImage"];

const ALL_HERO_BLOCK_IDS: VisibilitySectionId[] = [
  "homeHeroSection",
  "homeHeroContent",
  "homeHeroActions",
  "homeHeroMetrics",
  "homeHeroShowcase",
  "homeHeroImage",
  "homeHeroFeaturedBar",
];

export function VisibilityTab({
  translations,
  setTranslations,
  userEmail,
  apiFetch,
  notify,
  triggerRevalidate,
  onOpenTextEditor,
}: VisibilityTabProps) {
  const savedVisibility = useMemo(
    () => readVisibilityFromTranslations(translations),
    [translations]
  );

  const [draftHiddenSections, setDraftHiddenSections] = useState<VisibilitySectionId[] | null>(
    null
  );
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "hidden">("all");
  const [isSaving, setIsSaving] = useState(false);

  const activeHiddenSections = draftHiddenSections ?? savedVisibility.hiddenSections;
  const hiddenSet = useMemo(() => new Set(activeHiddenSections), [activeHiddenSections]);
  const hasUnsavedChanges =
    draftHiddenSections !== null &&
    JSON.stringify([...draftHiddenSections].sort()) !==
      JSON.stringify([...savedVisibility.hiddenSections].sort());

  function toggleSectionDraft(id: VisibilitySectionId) {
    const next = new Set(activeHiddenSections);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setDraftHiddenSections(Array.from(next));
  }

  async function saveSections(
    nextHidden: VisibilitySectionId[],
    successMessage: string,
    overrideKeys?: string[]
  ) {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const payload: SiteVisibilityPayload = {
        hiddenSections: nextHidden,
        hiddenKeys: overrideKeys ?? savedVisibility.hiddenKeys,
      };
      const result = await persistSiteVisibility({
        nextPayload: payload,
        userEmail,
        apiFetch,
        setTranslations,
        triggerRevalidate,
      });
      if (result.ok) {
        setDraftHiddenSections(null);
        notify(successMessage);
      } else {
        notify(result.error || "Unable to save visibility changes.", true);
      }
    } catch {
      notify("Unable to update live site visibility.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function applyHeroPreset(mode: "full" | "image-only" | "text-only") {
    const base = new Set(
      activeHiddenSections.filter((id) => !ALL_HERO_BLOCK_IDS.includes(id))
    );
    if (mode === "image-only") {
      for (const id of HERO_IMAGE_ONLY_HIDDEN) base.add(id);
      void saveSections(
        Array.from(base),
        "Hero updated: Banner Image Only (Hero text, CTAs & metrics hidden)."
      );
      return;
    }
    if (mode === "text-only") {
      for (const id of HERO_TEXT_ONLY_HIDDEN) base.add(id);
      void saveSections(
        Array.from(base),
        "Hero updated: Text & Metrics Only (Hero image showcase hidden)."
      );
      return;
    }
    void saveSections(Array.from(base), "Hero updated: Full Corporate Hero restored.");
  }

  async function unhideSingleKey(keyPath: string) {
    const nextKeys = savedVisibility.hiddenKeys.filter((k) => k !== keyPath);
    await saveSections(
      activeHiddenSections,
      `Restored "${keyPath}" on live website.`,
      nextKeys
    );
  }

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VISIBILITY_SECTION_GROUPS.map((group) => {
      const items = group.items.filter((item) => {
        if (filterMode === "hidden" && !hiddenSet.has(item.id)) return false;
        if (!q) return true;
        return (
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          group.groupTitle.toLowerCase().includes(q)
        );
      });
      return { ...group, items };
    }).filter((g) => g.items.length > 0);
  }, [search, filterMode, hiddenSet]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Action & Hero Quick Presets */}
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              Sitewide Section, Content &amp; Image Visibility Manager
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Show or hide any section, text block, photograph, CTA button or footer column on the live site. Need to hide individual lines of copy? Use{" "}
              {onOpenTextEditor ? (
                <button
                  type="button"
                  onClick={onOpenTextEditor}
                  className="cursor-pointer font-semibold text-[#0071BC] hover:underline"
                >
                  Site Content &amp; Languages
                </button>
              ) : (
                "Site Content & Languages"
              )}
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasUnsavedChanges ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                Unsaved Changes
              </span>
            ) : null}
            <button
              type="button"
              disabled={isSaving || (activeHiddenSections.length === 0 && savedVisibility.hiddenKeys.length === 0)}
              onClick={() =>
                void saveSections([], "All website sections, images & text restored visible.", [])
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Show All Default</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() =>
                void saveSections(activeHiddenSections, "Visibility settings published to live site.")
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F5821F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSaving ? "Publishing..." : "Save & Publish Visibility"}</span>
            </button>
          </div>
        </div>

        {/* One-Click Hero Modes */}
        <div className="mt-4">
          <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            One-Click Hero Banner Presets
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => applyHeroPreset("full")}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-[#0071BC] hover:bg-white"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0A2540] text-white">
                <Layout className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#0A2540]">Full Corporate Hero</p>
                <p className="text-[11px] text-slate-500">Show headline, CTAs, metrics &amp; banner</p>
              </div>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => applyHeroPreset("image-only")}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-[#F5821F] hover:bg-white"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5821F] text-white">
                <ImageIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#0A2540]">Hero Image Only Mode</p>
                <p className="text-[11px] text-slate-500">Hide hero text, metrics &amp; spec bar</p>
              </div>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => applyHeroPreset("text-only")}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-[#0071BC] hover:bg-white"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0071BC] text-white">
                <Type className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#0A2540]">Hero Text Only Mode</p>
                <p className="text-[11px] text-slate-500">Hide hero image &amp; showcase card</p>
              </div>
            </button>
          </div>
        </div>

        {/* Summary Stats & Filters */}
        <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-[#0A2540]">
              Hidden Blocks: {activeHiddenSections.length}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-[#0A2540]">
              Hidden Text Keys: {savedVisibility.hiddenKeys.length}
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as "all" | "hidden")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540]"
            >
              <option value="all">All Sections &amp; Elements</option>
              <option value="hidden">Currently Hidden Only</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter blocks or images..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Individually Hidden Text Keys Quick Unhide Panel */}
      {savedVisibility.hiddenKeys.length > 0 ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-amber-900 uppercase">
                Individually Hidden Page Text Keys ({savedVisibility.hiddenKeys.length})
              </h3>
              <p className="mt-0.5 text-[11px] text-amber-800">
                Hidden via Site Content &amp; Languages editor. Click any chip below to show it again.
              </p>
            </div>
            {onOpenTextEditor ? (
              <button
                type="button"
                onClick={onOpenTextEditor}
                className="cursor-pointer rounded-lg border border-amber-300 bg-white px-3 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
              >
                Open Text Editor →
              </button>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {savedVisibility.hiddenKeys.map((keyPath) => (
              <button
                key={keyPath}
                type="button"
                disabled={isSaving}
                onClick={() => void unhideSingleKey(keyPath)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0A2540] transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <EyeOff className="h-3 w-3 text-amber-700" />
                <span>{keyPath}</span>
                <span className="text-[10px] font-sans font-bold text-[#0071BC]">Show</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* Section Groups Toggle Grid */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
          No matching visibility controls found.
        </div>
      ) : (
        filteredGroups.map((group) => (
          <section
            key={group.groupTitle}
            className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3.5 sm:px-6">
              <h3 className="text-sm font-bold text-[#0A2540]">{group.groupTitle}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">{group.groupDescription}</p>
            </div>
            <div className="divide-y divide-slate-100">
              {group.items.map((item) => {
                const isVisible = !hiddenSet.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors sm:flex-row sm:items-center sm:px-6 ${
                      isVisible ? "bg-white hover:bg-slate-50/50" : "bg-amber-50/35"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isVisible ? "text-[#0A2540]" : "text-slate-500 line-through"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isVisible
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {isVisible ? "Visible" : "Hidden"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">{item.description}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isVisible}
                      aria-label={`${isVisible ? "Hide" : "Show"} ${item.label}`}
                      onClick={() => toggleSectionDraft(item.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isVisible
                          ? "border-slate-200 bg-white text-[#0A2540] hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
                          : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white"
                      }`}
                    >
                      {isVisible ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide on Site</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Show on Site</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
