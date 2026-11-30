"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { EmailLink } from "@/components/EmailLink";
import { DEFAULT_PAGE_SIZE, PaginationBar, paginateItems } from "@/components/PaginationBar";
import {
  STATUS_BADGE,
  type ApiFetchFn,
  type EnquiryItem,
  type NotifyFn,
  type RequestConfirmFn,
} from "./admin-types";
import { formatApiError } from "./admin-session";
import { DesktopEmptyRow, MobileEmptyState, getEmptyMessage } from "./AdminSharedUi";

interface EnquiriesTabProps {
  enquiries: EnquiryItem[];
  setEnquiries: React.Dispatch<React.SetStateAction<EnquiryItem[]>>;
  userRole: "OWNER" | "ADMIN" | "EDITOR";
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  downloadAuthenticatedFile: (
    apiPath: string,
    fallbackName: string,
    errMessage: string
  ) => Promise<boolean>;
}

export function EnquiriesTab({
  enquiries,
  setEnquiries,
  userRole,
  apiFetch,
  notify,
  requestConfirm,
  downloadAuthenticatedFile,
}: EnquiriesTabProps) {
  const [enqFilter, setEnqFilter] = useState("");
  const [enqSearch, setEnqSearch] = useState("");
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (enqFilter && e.status !== enqFilter) return false;
      if (!q) return true;
      return (
        e.referenceId.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.contactPerson.toLowerCase().includes(q) ||
        e.fabricQuality.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enqFilter, enqSearch]);

  const { pageItems: pagedEnquiries, safePage, totalItems } = paginateItems(
    filteredEnquiries,
    page,
    DEFAULT_PAGE_SIZE
  );

  async function updateEnquiryStatus(id: string, status: string) {
    try {
      const res = await apiFetch(`/admin/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, status: status as EnquiryItem["status"] } : item
          )
        );
        notify(String(res.message || `Updated enquiry to ${status}`));
      } else {
        notify(formatApiError(res, "Failed to update enquiry"), true);
      }
    } catch {
      notify("Unable to update enquiry.", true);
    }
  }

  function handleDeleteEnquiry(e: EnquiryItem) {
    requestConfirm(
      "Delete B2B Enquiry?",
      `Are you sure you want to permanently delete enquiry "${e.referenceId}" from ${e.companyName}?`,
      "Delete Enquiry",
      async () => {
        const res = await apiFetch(`/admin/enquiries/${e._id}`, { method: "DELETE" });
        if (res.success) {
          setEnquiries((prev) => prev.filter((item) => item._id !== e._id));
          notify(String(res.message || `Enquiry "${e.referenceId}" deleted.`));
        } else {
          notify(formatApiError(res, "Failed to delete enquiry"), true);
        }
      }
    );
  }

  async function saveEnquiryNotes(id: string, internalNotes: string) {
    try {
      const res = await apiFetch(`/admin/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ internalNotes }),
      });
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) => (item._id === id ? { ...item, internalNotes } : item))
        );
        notify(typeof res.message === "string" ? res.message : "Notes saved.");
      } else {
        notify(formatApiError(res, "Failed to save notes"), true);
      }
    } catch {
      notify("Unable to save notes.", true);
    }
  }

  function downloadAttachment(id: string, name?: string) {
    void downloadAuthenticatedFile(
      `/admin/enquiries/${id}/attachment`,
      name || "attachment",
      "Attachment not found"
    );
  }

  async function exportEnquiriesCsv() {
    const stamp = new Date().toISOString().slice(0, 10);
    const qs = enqFilter ? `?status=${encodeURIComponent(enqFilter)}` : "";
    const ok = await downloadAuthenticatedFile(
      `/admin/enquiries/export${qs}`,
      `vaibhav-enquiries-${stamp}.csv`,
      "Unable to export enquiries CSV."
    );
    if (ok) notify("Enquiries CSV exported.");
  }

  return (
    <section
      ref={sectionRef}
      className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
        <div>
          <h2 className="text-base font-bold text-[#0A2540]">B2B Bulk Enquiries</h2>
          <p className="text-xs text-slate-500">
            Track international buyer enquiries, download sample attachments and update desk status.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <div className="relative w-full sm:w-auto">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={enqSearch}
              onChange={(e) => {
                setEnqSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search buyer, quality, ref..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
            />
          </div>
          <select
            value={enqFilter}
            onChange={(e) => {
              setEnqFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="REVIEWED">REVIEWED</option>
            <option value="QUOTED">QUOTED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
          {userRole !== "EDITOR" ? (
            <button
              type="button"
              onClick={exportEnquiriesCsv}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0071BC]/30 bg-[#0071BC]/5 px-3 py-1.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white sm:w-auto"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="divide-y divide-slate-100 md:hidden">
        {filteredEnquiries.length === 0 ? (
          <MobileEmptyState
            message={getEmptyMessage(
              enquiries.length,
              "No B2B enquiries received yet.",
              "No enquiries match the current filter."
            )}
          />
        ) : (
          pagedEnquiries.map((e) => (
            <div key={e._id} className="space-y-3 p-4 text-xs transition-colors hover:bg-slate-50/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#0A2540]">
                    {e.referenceId}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                    {e.locale}
                  </span>
                </div>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    STATUS_BADGE[e.status]
                  }`}
                >
                  {e.status}
                </span>
              </div>

              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#0A2540]">{e.companyName}</div>
                <div className="text-slate-700">
                  {e.contactPerson} • {e.country}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5 text-[11px] text-slate-500">
                  <EmailLink
                    email={e.email}
                    subject={`Re: ${e.referenceId} — Vaibhav Silks`}
                    trackAnalytics={false}
                    className="break-all text-[#0071BC] underline-offset-2 hover:underline"
                  />
                  <span>{e.phoneWhatsapp}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-2">
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Fabric &amp; Volume
                  </div>
                  <div className="mt-0.5 font-bold text-[#0071BC]">{e.fabricQuality}</div>
                  <div className="font-medium text-slate-700">{e.quantity}</div>
                  <div className="text-[11px] text-slate-500">{e.businessType}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Specs &amp; Port
                  </div>
                  <div className="mt-0.5 text-slate-600">
                    GSM: <strong className="text-slate-800">{e.gsm || "-"}</strong> · Width:{" "}
                    <strong className="text-slate-800">{e.width || "-"}</strong>
                  </div>
                  <div className="text-slate-600">Port: {e.destinationPort || "-"}</div>
                  {e.attachmentOriginalName ? (
                    <button
                      type="button"
                      onClick={() => downloadAttachment(e._id, e.attachmentOriginalName)}
                      className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#0071BC]/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                    >
                      <Download className="h-3 w-3 shrink-0" />
                      <span className="truncate">{e.attachmentOriginalName}</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  value={e.status}
                  onChange={(ev) => updateEnquiryStatus(e._id, ev.target.value)}
                  aria-label={`Status for ${e.referenceId}`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-[#0A2540] sm:w-40"
                >
                  <option value="NEW">NEW</option>
                  <option value="REVIEWED">REVIEWED</option>
                  <option value="QUOTED">QUOTED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
                <input
                  type="text"
                  defaultValue={e.internalNotes || ""}
                  placeholder="Add internal desk notes (auto-saves on blur)..."
                  onBlur={(ev) => saveEnquiryNotes(e._id, ev.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteEnquiry(e)}
                  title={`Delete ${e.referenceId}`}
                  aria-label={`Delete ${e.referenceId}`}
                  className="inline-flex h-8 w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white sm:w-8 sm:px-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="sm:hidden">Delete Enquiry</span>
                </button>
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
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Buyer / Company</th>
              <th className="px-4 py-3">Fabric &amp; Volume</th>
              <th className="px-4 py-3">Specs &amp; Port</th>
              <th className="px-4 py-3">Status &amp; Desk Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEnquiries.length === 0 ? (
              <DesktopEmptyRow
                colSpan={5}
                message={getEmptyMessage(
                  enquiries.length,
                  "No B2B enquiries received yet.",
                  "No enquiries match the current filter."
                )}
              />
            ) : (
              pagedEnquiries.map((e) => (
                <tr key={e._id} className="transition-colors hover:bg-slate-50/60">
                  <td className="px-4 py-4 align-top">
                    <span className="font-mono font-bold text-[#0A2540]">
                      {e.referenceId}
                    </span>
                    <div className="mt-1">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                        {e.locale}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="font-bold text-[#0A2540]">{e.companyName}</div>
                    <div className="text-slate-700">
                      {e.contactPerson} • {e.country}
                    </div>
                    <div className="mt-1">
                      <EmailLink
                        email={e.email}
                        subject={`Re: ${e.referenceId} — Vaibhav Silks`}
                        trackAnalytics={false}
                        className="text-[#0071BC] underline-offset-2 hover:underline"
                      />
                    </div>
                    <div className="text-slate-500">{e.phoneWhatsapp}</div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="font-bold text-[#0071BC]">{e.fabricQuality}</div>
                    <div className="mt-0.5 font-medium text-slate-700">{e.quantity}</div>
                    <div className="mt-1 text-[11px] text-slate-500">{e.businessType}</div>
                  </td>
                  <td className="px-4 py-4 align-top text-slate-600">
                    <div>
                      GSM: <strong className="text-slate-800">{e.gsm || "-"}</strong> · Width:{" "}
                      <strong className="text-slate-800">{e.width || "-"}</strong>
                    </div>
                    <div className="mt-0.5">Port: {e.destinationPort || "-"}</div>
                    {e.attachmentOriginalName ? (
                      <button
                        type="button"
                        onClick={() => downloadAttachment(e._id, e.attachmentOriginalName)}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#0071BC]/25 bg-[#0071BC]/5 px-2.5 py-1 text-[11px] font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                      >
                        <Download className="h-3 w-3" />
                        <span>{e.attachmentOriginalName}</span>
                      </button>
                    ) : null}
                  </td>
                  <td className="space-y-2 px-4 py-4 align-top">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGE[e.status]
                        }`}
                      >
                        {e.status}
                      </span>
                      <select
                        value={e.status}
                        onChange={(ev) => updateEnquiryStatus(e._id, ev.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-[#0A2540]"
                      >
                        <option value="NEW">NEW</option>
                        <option value="REVIEWED">REVIEWED</option>
                        <option value="QUOTED">QUOTED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(e)}
                        title={`Delete ${e.referenceId}`}
                        aria-label={`Delete ${e.referenceId}`}
                        className="ms-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      defaultValue={e.internalNotes || ""}
                      placeholder="Add internal desk notes (auto-saves on blur)..."
                      onBlur={(ev) => saveEnquiryNotes(e._id, ev.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none"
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
          sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </section>
  );
}
