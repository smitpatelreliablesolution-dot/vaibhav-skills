"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import Image from "next/image";
import { ExternalLink, FileText, Trash2, Upload } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type MediaItem,
  type NotifyFn,
  type RequestConfirmFn,
} from "./admin-types";
import { formatApiError } from "./admin-session";
import { DesktopEmptyRow, FieldErrorText } from "./AdminSharedUi";

interface MediaTabProps {
  media: MediaItem[];
  setMedia: React.Dispatch<React.SetStateAction<MediaItem[]>>;
  settings: Record<string, unknown>;
  setSettings: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  triggerRevalidate: () => Promise<void>;
}

export function MediaTab({
  media,
  setMedia,
  settings,
  setSettings,
  apiFetch,
  notify,
  requestConfirm,
  triggerRevalidate,
}: MediaTabProps) {
  const [mediaKind, setMediaKind] = useState("fabric");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [mediaFileErr, setMediaFileErr] = useState("");
  const [page, setPage] = useState(1);
  const listBottomRef = useRef<HTMLDivElement>(null);
  const { pageItems: pagedMedia, safePage } = paginateItems(
    media,
    page,
    DEFAULT_PAGE_SIZE
  );

  async function uploadMedia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSaving) return;
    if (!mediaFile) {
      setMediaFileErr("Please select a file to upload (max 5 MB).");
      return;
    }
    if (mediaFile.size > 5 * 1024 * 1024) {
      setMediaFileErr("Selected file exceeds the 5 MB limit.");
      return;
    }
    setMediaFileErr("");
    const formEl = e.currentTarget;
    setIsSaving(true);
    try {
      const fd = new FormData();
      fd.append("assetKind", mediaKind);
      fd.append("file", mediaFile);
      const res = await apiFetch("/admin/media", { method: "POST", body: fd });
      if (res.success && typeof res.urlPath === "string") {
        const nextItem: MediaItem = {
          filename: String(res.filename || mediaFile.name),
          originalName: mediaFile.name,
          assetKind: mediaKind,
          urlPath: res.urlPath,
          sizeBytes: fileSizeOrZero(mediaFile),
        };
        setMedia((prev) => [nextItem, ...prev]);
        setMediaFile(null);
        formEl.reset();
        await triggerRevalidate();
        notify(`Uploaded "${mediaFile.name}" successfully.`);
      } else {
        notify(formatApiError(res, "Upload failed"), true);
      }
    } catch {
      notify("Upload failed.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function fileSizeOrZero(file: File): number {
    return typeof file.size === "number" ? file.size : 0;
  }

  function handleDeleteMedia(m: MediaItem) {
    requestConfirm(
      "Delete Uploaded Asset?",
      `Permanently remove "${m.originalName}" (${m.filename}) from media storage? Any live pages referencing this URL will no longer load it.`,
      "Delete Asset",
      async () => {
        const res = await apiFetch(`/admin/media/${encodeURIComponent(m.filename)}`, {
          method: "DELETE",
        });
        if (res.success) {
          setMedia((prev) => prev.filter((item) => item.filename !== m.filename));
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted "${m.originalName}".`);
        } else {
          notify(formatApiError(res, "Failed to delete media asset"), true);
        }
      }
    );
  }

  async function setActiveCatalogue(urlPath: string) {
    try {
      const nextSettings = { ...settings, approvedCataloguePdfUrl: urlPath };
      const res = await apiFetch("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(nextSettings),
      });
      if (res.success) {
        setSettings(nextSettings);
        await triggerRevalidate();
        notify(
          typeof res.message === "string"
            ? res.message
            : "Approved Catalogue PDF updated on live website."
        );
      } else {
        notify(formatApiError(res, "Failed to update catalogue"), true);
      }
    } catch {
      notify("Unable to update catalogue PDF.", true);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              Upload Original Fabric Photos &amp; Approved Catalogue PDF
            </h2>
            <p className="text-xs text-slate-500">
              Max 5 MB per file (JPG, PNG, WEBP, AVIF, PDF). You can also upload images directly inside Product and Category forms.
            </p>
          </div>
          {settings.approvedCataloguePdfUrl ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <FileText className="h-3.5 w-3.5" />
              <span>Active Catalogue Linked</span>
            </span>
          ) : null}
        </div>

        <form
          onSubmit={uploadMedia}
          noValidate
          className="flex flex-col items-stretch gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:flex-wrap sm:items-start sm:p-5"
        >
          <div className="w-full sm:w-auto">
            <label className={ADMIN_LABEL_CLS}>Asset Kind</label>
            <select
              value={mediaKind}
              onChange={(e) => setMediaKind(e.target.value)}
              className={ADMIN_INPUT_CLS}
            >
              <option value="fabric">Fabric Photograph</option>
              <option value="brand">Brand Logo / Mark</option>
              <option value="hero">Homepage Hero Banner</option>
              <option value="facility">Surat Facility Photo</option>
              <option value="catalogue">Approved Catalogue PDF</option>
            </select>
          </div>
          <div className="w-full min-w-0 sm:min-w-[220px] sm:flex-1">
            <label className={ADMIN_LABEL_CLS}>Select File *</label>
            <input
              type="file"
              accept={
                mediaKind === "catalogue"
                  ? "application/pdf,.pdf"
                  : "image/jpeg,image/png,image/webp,image/avif"
              }
              required
              aria-invalid={Boolean(mediaFileErr)}
              onChange={(e) => {
                setMediaFile(e.target.files?.[0] || null);
                setMediaFileErr("");
              }}
              className="block w-full cursor-pointer text-xs text-slate-600 file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#0A2540] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0071BC]"
            />
            <FieldErrorText message={mediaFileErr} />
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0071BC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0A2540] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-5 sm:w-auto"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{isSaving ? "Uploading..." : "Upload Asset"}</span>
          </button>
        </form>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">Uploaded Assets ({media.length})</h3>
        </div>
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {media.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500">
              No uploaded assets yet.
            </div>
          ) : (
            pagedMedia.map((m) => {
              const isPdf =
                m.assetKind === "catalogue" ||
                m.urlPath.toLowerCase().endsWith(".pdf");
              const resolved = resolveMediaUrl(m.urlPath) || m.urlPath;
              return (
                <div
                  key={m.filename}
                  className="space-y-2.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
                >
                  <div className="flex items-start gap-3">
                    {isPdf ? (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#F5821F]">
                        <FileText className="h-4 w-4" />
                      </div>
                    ) : (
                      <Image
                        src={resolved}
                        alt={m.originalName}
                        width={44}
                        height={44}
                        unoptimized
                        className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                        {m.originalName}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                          {m.assetKind}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {Math.round(m.sizeBytes / 1024)} KB
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <a
                        href={resolved}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open uploaded file"
                        aria-label={`Open ${m.originalName}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(m)}
                        title={`Delete ${m.originalName}`}
                        aria-label={`Delete ${m.originalName}`}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {m.assetKind === "catalogue" ? (
                    <button
                      type="button"
                      onClick={() => setActiveCatalogue(m.urlPath)}
                      className="w-full rounded-lg bg-[#F5821F] py-2 text-xs font-semibold text-white hover:bg-[#D96B0C]"
                    >
                      Set Active Catalogue
                    </button>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">File Name</th>
                <th className="px-4 py-3">Kind</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {media.length === 0 ? (
                <DesktopEmptyRow colSpan={5} message="No uploaded assets yet." />
              ) : (
                pagedMedia.map((m) => {
                  const isPdf =
                    m.assetKind === "catalogue" ||
                    m.urlPath.toLowerCase().endsWith(".pdf");
                  const resolved = resolveMediaUrl(m.urlPath) || m.urlPath;
                  return (
                    <tr key={m.filename} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        {isPdf ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#F5821F]">
                            <FileText className="h-4 w-4" />
                          </div>
                        ) : (
                          <Image
                            src={resolved}
                            alt={m.originalName}
                            width={40}
                            height={40}
                            unoptimized
                            className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-cover"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0A2540]">{m.originalName}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                          {m.assetKind}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {Math.round(m.sizeBytes / 1024)} KB
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={resolved}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open uploaded file"
                            aria-label={`Open ${m.originalName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          {m.assetKind === "catalogue" ? (
                            <button
                              type="button"
                              onClick={() => setActiveCatalogue(m.urlPath)}
                              className="rounded-lg bg-[#F5821F] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#D96B0C]"
                            >
                              Set Active Catalogue
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(m)}
                            title={`Delete ${m.originalName}`}
                            aria-label={`Delete ${m.originalName}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div ref={listBottomRef}>
          <PaginationBar
            variant="admin"
            currentPage={safePage}
            totalItems={media.length}
            pageSize={DEFAULT_PAGE_SIZE}
            onPageChange={(next) => {
              setPage(next);
              listBottomRef.current?.closest("section")?.scrollIntoView({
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
