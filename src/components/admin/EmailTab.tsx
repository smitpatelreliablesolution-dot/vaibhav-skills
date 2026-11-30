"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { RichEmailText } from "@/components/EmailLink";
import type { ApiFetchFn, EmailLogItem, NotifyFn } from "./admin-types";
import { DesktopEmptyRow, MobileEmptyState } from "./AdminSharedUi";

interface EmailTabProps {
  emailHealth: Record<string, unknown> | null;
  emailLogs: EmailLogItem[];
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
}

export function EmailTab({ emailHealth, emailLogs, apiFetch, notify }: EmailTabProps) {
  async function testSmtp() {
    try {
      const res = await apiFetch("/admin/email-test", { method: "POST" });
      notify(typeof res.message === "string" ? res.message : "Checked SMTP", !res.success);
    } catch {
      notify("Unable to test SMTP connection.", true);
    }
  }

  const [page, setPage] = useState(1);
  const listBottomRef = useRef<HTMLDivElement>(null);
  const { pageItems: pagedEmailLogs, safePage } = paginateItems(
    emailLogs,
    page,
    DEFAULT_PAGE_SIZE
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:space-y-5 sm:p-6">
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0A2540]">
              Email Routing, SMTP Status &amp; DNS Authentication
            </h2>
            <p className="text-xs text-slate-500">
              Verify live SMTP handshake and inspect SPF / DKIM / DMARC requirements.
            </p>
          </div>
          <button
            type="button"
            onClick={testSmtp}
            className="w-full rounded-xl bg-[#F5821F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D96B0C] sm:w-auto"
          >
            Verify SMTP Connection
          </button>
        </div>

        {emailHealth ? (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:p-5 md:grid-cols-2">
            <div className="min-w-0 space-y-2 break-words">
              <p>
                <strong className="text-[#0A2540]">SMTP Status:</strong>{" "}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    emailHealth.smtpConfigured
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {emailHealth.smtpConfigured
                    ? "Configured & Active"
                    : "Logging Mode (Set SMTP_HOST/USER/PASS in .env)"}
                </span>
              </p>
              <p>
                <strong className="text-[#0A2540]">Enquiry Recipients:</strong>{" "}
                <RichEmailText
                  text={`${String(emailHealth.primaryEnquiryRecipient || "")}, ${String(
                    emailHealth.additionalEnquiryRecipient || ""
                  )}`}
                  trackAnalytics={false}
                />
              </p>
              <p>
                <strong className="text-[#0A2540]">Auto-Confirmation Sender:</strong>{" "}
                <RichEmailText
                  text={String(emailHealth.autoConfirmationSender || "")}
                  trackAnalytics={false}
                />
              </p>
              <p>
                <strong className="text-[#0A2540]">Customer Reply-To:</strong>{" "}
                <RichEmailText
                  text={String(emailHealth.customerReplyTo || "")}
                  trackAnalytics={false}
                />
              </p>
            </div>
            <div className="min-w-0 break-words">
              <p className="mb-1.5 font-bold text-[#0A2540]">DNS Authentication Checklist</p>
              {((emailHealth.dnsChecklist as string[]) || []).length === 0 ? (
                <p className="text-slate-500">No DNS checklist items available.</p>
              ) : (
                <ul className="list-disc space-y-1 pl-4 text-slate-600">
                  {((emailHealth.dnsChecklist as string[]) || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#0A2540]">Outbound Email Logs</h3>
        </div>
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {emailLogs.length === 0 ? (
            <MobileEmptyState message="No outbound email logs recorded yet." />
          ) : (
            pagedEmailLogs.map((l, idx) => (
              <div
                key={idx}
                className="space-y-1.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                    {l.recipient}
                  </div>
                  <span className="shrink-0 rounded-full bg-[#0071BC]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0071BC]">
                    {l.status}
                  </span>
                </div>
                <div className="break-words text-slate-600">{l.subject}</div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {emailLogs.length === 0 ? (
                <DesktopEmptyRow colSpan={3} message="No outbound email logs recorded yet." />
              ) : (
                pagedEmailLogs.map((l, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-medium text-[#0A2540]">{l.recipient}</td>
                    <td className="px-4 py-3 text-slate-700">{l.subject}</td>
                    <td className="px-4 py-3 font-bold text-[#0071BC]">{l.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div ref={listBottomRef}>
          <PaginationBar
            variant="admin"
            currentPage={safePage}
            totalItems={emailLogs.length}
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
