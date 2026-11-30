"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { Trash2 } from "lucide-react";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type ApiFetchFn,
  type NotifyFn,
  type RequestConfirmFn,
  type UrlRuleItem,
} from "./admin-types";
import { formatApiError } from "./admin-session";
import { DesktopEmptyRow, FieldErrorText, getAdminFieldCls } from "./AdminSharedUi";

interface SeoRulesTabProps {
  rules: UrlRuleItem[];
  setRules: React.Dispatch<React.SetStateAction<UrlRuleItem[]>>;
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  triggerRevalidate: () => Promise<void>;
}

export function SeoRulesTab({
  rules,
  setRules,
  apiFetch,
  notify,
  requestConfirm,
  triggerRevalidate,
}: SeoRulesTabProps) {
  const [ruleSource, setRuleSource] = useState("");
  const [ruleTarget, setRuleTarget] = useState("");
  const [ruleType, setRuleType] = useState<"REDIRECT" | "GONE_SPAM">("REDIRECT");
  const [bulkRuleText, setBulkRuleText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isImportingRules, setIsImportingRules] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const listBottomRef = useRef<HTMLDivElement>(null);
  const { pageItems: pagedRules, safePage } = paginateItems(
    rules,
    page,
    DEFAULT_PAGE_SIZE
  );

  async function saveRule(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const errs: Record<string, string> = {};
    if (!ruleSource.trim().startsWith("/")) {
      errs.ruleSource = 'Source path must start with "/".';
    }
    if (ruleType === "REDIRECT" && !ruleTarget.trim()) {
      errs.ruleTarget = "Target path is required for a 301 redirect.";
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      const res = await apiFetch("/admin/url-rules", {
        method: "POST",
        body: JSON.stringify({
          sourcePath: ruleSource.trim(),
          targetPath: ruleTarget.trim() || null,
          statusCode: ruleType === "GONE_SPAM" ? 410 : 301,
          ruleType,
        }),
      });
      if (res.success) {
        const savedRule = res.rule as UrlRuleItem | undefined;
        if (savedRule) {
          setRules((prev) => [
            savedRule,
            ...prev.filter((r) => r.sourcePath !== savedRule.sourcePath),
          ]);
        }
        setRuleSource("");
        setRuleTarget("");
        await triggerRevalidate();
        notify(typeof res.message === "string" ? res.message : "URL Rule saved.");
      } else {
        notify(formatApiError(res, "Failed to save rule"), true);
      }
    } catch {
      notify("Unable to save URL rule.", true);
    } finally {
      setIsSaving(false);
    }
  }

  async function importBulkRules(e: React.FormEvent) {
    e.preventDefault();
    if (isImportingRules) return;
    const lines = bulkRuleText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    if (lines.length === 0) {
      notify("Paste at least one URL line (e.g. /old-page -> /fabrics or /spam-url).", true);
      return;
    }

    const parsedRules: {
      sourcePath: string;
      targetPath: string | null;
      statusCode: 301 | 410;
      ruleType: "REDIRECT" | "GONE_SPAM";
    }[] = [];

    for (const line of lines) {
      const parts = line.includes("->")
        ? line.split("->")
        : line.includes(",")
          ? line.split(",")
          : line.split(/\s+/);
      const sourcePath = (parts[0] || "").trim();
      const second = (parts[1] || "").trim();
      if (!sourcePath.startsWith("/")) continue;

      if (!second || second === "410" || second.toUpperCase() === "GONE") {
        parsedRules.push({
          sourcePath,
          targetPath: null,
          statusCode: 410,
          ruleType: "GONE_SPAM",
        });
      } else {
        parsedRules.push({
          sourcePath,
          targetPath: second,
          statusCode: 301,
          ruleType: "REDIRECT",
        });
      }
    }

    if (parsedRules.length === 0) {
      notify('No valid lines found. Each path must start with "/".', true);
      return;
    }

    setIsImportingRules(true);
    try {
      const res = await apiFetch("/admin/url-rules/bulk", {
        method: "POST",
        body: JSON.stringify({ rules: parsedRules }),
      });
      if (res.success) {
        if (Array.isArray(res.rules)) {
          setRules(res.rules as UrlRuleItem[]);
        }
        setBulkRuleText("");
        await triggerRevalidate();
        notify(
          typeof res.message === "string"
            ? res.message
            : `Imported ${parsedRules.length} URL rules.`
        );
      } else {
        notify(formatApiError(res, "Bulk import failed."), true);
      }
    } catch {
      notify("Unable to import bulk URL rules.", true);
    } finally {
      setIsImportingRules(false);
    }
  }

  function handleDeleteRule(r: UrlRuleItem) {
    requestConfirm(
      "Delete URL Rule?",
      `Are you sure you want to remove the ${r.statusCode} rule for "${r.sourcePath}"?`,
      "Delete Rule",
      async () => {
        const res = await apiFetch(`/admin/url-rules/${r._id}`, {
          method: "DELETE",
        });
        if (res.success) {
          setRules((prev) => prev.filter((item) => item._id !== r._id));
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : "URL rule removed.");
        } else {
          notify(formatApiError(res, "Failed to remove rule"), true);
        }
      }
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-[#0A2540]">
          301 Redirects &amp; 410 Spam Cleanup Rules
        </h2>
        <p className="mt-1 mb-5 text-xs text-slate-500">
          Map legitimate legacy URLs with 301 redirects. Spam URLs must return 410 Gone (never redirect spam to homepage).
        </p>
        <form
          onSubmit={saveRule}
          noValidate
          className="grid grid-cols-1 items-start gap-3 sm:grid-cols-4"
        >
          <div>
            <input
              required
              aria-invalid={Boolean(errors.ruleSource)}
              value={ruleSource}
              onChange={(e) => {
                setRuleSource(e.target.value);
                setErrors((prev) => ({ ...prev, ruleSource: "" }));
              }}
              placeholder="/old-path"
              className={getAdminFieldCls(Boolean(errors.ruleSource))}
            />
            <FieldErrorText message={errors.ruleSource} />
          </div>
          <div>
            <input
              aria-invalid={Boolean(errors.ruleTarget)}
              value={ruleTarget}
              onChange={(e) => {
                setRuleTarget(e.target.value);
                setErrors((prev) => ({ ...prev, ruleTarget: "" }));
              }}
              placeholder="/new-path (blank for 410)"
              className={getAdminFieldCls(Boolean(errors.ruleTarget))}
            />
            <FieldErrorText message={errors.ruleTarget} />
          </div>
          <select
            value={ruleType}
            onChange={(e) => {
              setRuleType(e.target.value as "REDIRECT" | "GONE_SPAM");
              setErrors((prev) => ({ ...prev, ruleTarget: "" }));
            }}
            className={ADMIN_INPUT_CLS}
          >
            <option value="REDIRECT">301 Redirect</option>
            <option value="GONE_SPAM">410 Gone (Spam)</option>
          </select>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-xl bg-[#0071BC] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A2540] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Save Rule
          </button>
        </form>

        <form onSubmit={importBulkRules} className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="bulkUrlRules" className={ADMIN_LABEL_CLS}>
              Bulk Import Legacy 301 Redirects &amp; 410 Spam URLs
            </label>
            <span className="text-[11px] text-slate-400">
              One per line: <code>/old-url -&gt; /new-url</code> or{" "}
              <code>/spam-url 410</code>
            </span>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <textarea
              id="bulkUrlRules"
              rows={3}
              value={bulkRuleText}
              onChange={(e) => setBulkRuleText(e.target.value)}
              placeholder={"/products.php?id=5 -> /fabrics/satin\n/legacy-spam-path 410"}
              className={`${ADMIN_INPUT_CLS} min-h-[76px] flex-1 font-mono text-xs`}
            />
            <button
              type="submit"
              disabled={isImportingRules}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#0071BC] bg-[#0071BC]/5 px-4 py-2.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isImportingRules ? "Importing..." : "Bulk Import Rules"}
            </button>
          </div>
        </form>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {rules.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500">
              No 301/410 URL rules configured yet.
            </div>
          ) : (
            pagedRules.map((r) => (
              <div
                key={r._id}
                className="space-y-2.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        r.statusCode === 410
                          ? "bg-red-50 text-[#ED1C24]"
                          : "bg-[#0071BC]/10 text-[#0071BC]"
                      }`}
                    >
                      {r.statusCode}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                      {r.ruleType}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(r)}
                    title="Delete URL Rule"
                    aria-label={`Delete rule ${r.sourcePath}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-[11px]">
                  <div>
                    <span className="font-semibold text-slate-400 uppercase">Source: </span>
                    <span className="font-mono font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                      {r.sourcePath}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400 uppercase">Target: </span>
                    <span className="font-mono text-slate-600 [overflow-wrap:anywhere]">
                      {r.targetPath || "—"}
                    </span>
                  </div>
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
                <th className="px-4 py-3">Source Path</th>
                <th className="px-4 py-3">Target Path</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rules.length === 0 ? (
                <DesktopEmptyRow colSpan={5} message="No 301/410 URL rules configured yet." />
              ) : (
                pagedRules.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-[#0A2540]">{r.sourcePath}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">{r.targetPath || "—"}</td>
                    <td className="px-4 py-3 font-bold">{r.statusCode}</td>
                    <td className="px-4 py-3">{r.ruleType}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(r)}
                        title="Delete URL Rule"
                        aria-label={`Delete rule ${r.sourcePath}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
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
            totalItems={rules.length}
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
