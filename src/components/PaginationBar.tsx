"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const DEFAULT_PAGE_SIZE = 10;

const PAGINATION_EVENT = "vs-pagination-change";

function subscribeQueryPage(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(PAGINATION_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(PAGINATION_EVENT, callback);
  };
}

function getServerQueryPage(): number {
  return 1;
}

/**
 * Syncs client pagination state with `?page=N` (or a custom query key)
 * without causing SSR hydration mismatch or Cache-Components suspense blocking.
 */
export function useQueryPage(paramKey = "page"): [number, (nextPage: number) => void] {
  const getClientPage = useCallback(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get(paramKey);
      const parsed = raw ? Number.parseInt(raw, 10) : 1;
      return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
    } catch {
      return 1;
    }
  }, [paramKey]);

  const currentPage = useSyncExternalStore(
    subscribeQueryPage,
    getClientPage,
    getServerQueryPage
  );

  const setQueryPage = useCallback(
    (nextPage: number) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextPage <= 1) {
        url.searchParams.delete(paramKey);
      } else {
        url.searchParams.set(paramKey, String(nextPage));
      }
      window.history.pushState(null, "", url.pathname + url.search + url.hash);
      window.dispatchEvent(new Event(PAGINATION_EVENT));
    },
    [paramKey]
  );

  return [currentPage, setQueryPage];
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number = DEFAULT_PAGE_SIZE
): {
  pageItems: T[];
  safePage: number;
  totalPages: number;
  totalItems: number;
  from: number;
  to: number;
} {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (safePage - 1) * pageSize;
  const end = Math.min(start + pageSize, totalItems);
  return {
    pageItems: items.slice(start, end),
    safePage,
    totalPages,
    totalItems,
    from: totalItems === 0 ? 0 : start + 1,
    to: end,
  };
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push("ellipsis");
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export interface PaginationLabels {
  showing?: string;
  previous?: string;
  next?: string;
  pageOf?: string;
}

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  buildHref?: (page: number) => string;
  labels?: PaginationLabels;
  variant?: "storefront" | "admin";
  className?: string;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
  buildHref,
  labels,
  variant = "storefront",
  className = "",
}: PaginationBarProps) {
  if (totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, totalItems);
  const pageTokens = getPageNumbers(safePage, totalPages);

  const showingText = (labels?.showing || "Showing {from}–{to} of {total}")
    .replace("{from}", String(from))
    .replace("{to}", String(to))
    .replace("{total}", String(totalItems));
  const previousLabel = labels?.previous || "Previous";
  const nextLabel = labels?.next || "Next";
  const pageOfText = (labels?.pageOf || "Page {page} of {totalPages}")
    .replace("{page}", String(safePage))
    .replace("{totalPages}", String(totalPages));

  const wrapperCls =
    variant === "admin"
      ? `flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-[#F8FAFC]/80 px-4 py-3 sm:flex-row sm:px-5 ${className}`
      : `mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row ${className}`;

  const renderPageTrigger = (
    pageNum: number,
    content: React.ReactNode,
    cls: string,
    disabled = false,
    ariaLabel?: string,
    isCurrent = false
  ) => {
    if (buildHref && !disabled) {
      return (
        <a
          key={ariaLabel || `p-${pageNum}`}
          href={buildHref(pageNum)}
          onClick={(ev) => {
            ev.preventDefault();
            onPageChange(pageNum);
          }}
          aria-label={ariaLabel}
          aria-current={isCurrent ? "page" : undefined}
          className={cls}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={ariaLabel || `p-${pageNum}`}
        type="button"
        disabled={disabled}
        onClick={() => onPageChange(pageNum)}
        aria-label={ariaLabel}
        aria-current={isCurrent ? "page" : undefined}
        className={cls}
      >
        {content}
      </button>
    );
  };

  const navBtnCls =
    "inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <div className={wrapperCls}>
      <p className="text-xs font-medium text-slate-600 tabular-nums">{showingText}</p>

      <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
        {renderPageTrigger(
          safePage - 1,
          <>
            <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{previousLabel}</span>
          </>,
          navBtnCls,
          safePage <= 1,
          previousLabel
        )}

        <span className="px-2 text-xs font-semibold text-[#0A2540] tabular-nums sm:hidden">
          {pageOfText}
        </span>

        <div className="hidden items-center gap-1 sm:flex">
          {pageTokens.map((tok, idx) =>
            tok === "ellipsis" ? (
              <span
                key={`el-${idx}`}
                className="px-1.5 text-xs font-semibold text-slate-400 select-none"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              renderPageTrigger(
                tok,
                <span>{tok}</span>,
                tok === safePage
                  ? "inline-flex min-w-[32px] cursor-default items-center justify-center rounded-md border border-[#0A2540] border-b-2 border-b-[#F5821F] bg-[#0A2540] px-2.5 py-1.5 text-xs font-bold text-white tabular-nums shadow-2xs"
                  : "inline-flex min-w-[32px] cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 tabular-nums transition-colors hover:border-[#0A2540] hover:text-[#0A2540]",
                false,
                `Page ${tok}`,
                tok === safePage
              )
            )
          )}
        </div>

        {renderPageTrigger(
          safePage + 1,
          <>
            <span>{nextLabel}</span>
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </>,
          navBtnCls,
          safePage >= totalPages,
          nextLabel
        )}
      </nav>
    </div>
  );
}
