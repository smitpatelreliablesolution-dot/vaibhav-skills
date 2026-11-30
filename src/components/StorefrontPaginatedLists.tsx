"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { WeavePattern } from "@/data/catalog";
import { localizePath } from "@/i18n/config";
import { FabricVisual } from "@/components/FabricVisual";
import {
  DEFAULT_PAGE_SIZE,
  PaginationBar,
  paginateItems,
  useQueryPage,
  type PaginationLabels,
} from "@/components/PaginationBar";

function scrollSectionTop(el: HTMLElement | null) {
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function buildQueryHref(paramKey: string, page: number): string {
  return page <= 1 ? "?" : `?${paramKey}=${page}`;
}

export interface SerializedCategoryCard {
  slug: string;
  sortOrder: number;
  name: string;
  intro: string;
  pattern: WeavePattern;
  imageUrl?: string | null;
  products: {
    slug: string;
    canonicalCategory: string;
    tradeName: string;
  }[];
}

export function PaginatedFabricsGrid({
  locale,
  categories,
  logoUrl,
  brandName,
  showVisuals = true,
  labels,
}: {
  locale: string;
  categories: SerializedCategoryCard[];
  logoUrl?: string | null;
  brandName: string;
  showVisuals?: boolean;
  labels: {
    viewCategory: string;
    requestQuote: string;
    emptyCatalog: string;
    pagination?: PaginationLabels;
  };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useQueryPage("page");
  const { pageItems, safePage, totalItems } = paginateItems(
    categories,
    page,
    DEFAULT_PAGE_SIZE
  );

  if (totalItems === 0) {
    return (
      <div className="rounded-md border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
        {labels.emptyCatalog}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pageItems.map((category) => (
          <div
            key={category.slug}
            className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all hover:border-[#0A2540] hover:shadow-sm"
          >
            {showVisuals ? (
              <Link href={localizePath(locale, `/fabrics/${category.slug}`)}>
                <FabricVisual
                  imageUrl={category.imageUrl}
                  pattern={category.pattern}
                  label={category.name}
                  logoUrl={logoUrl}
                  brandName={brandName}
                  aspectClass="aspect-[16/9]"
                  className="border-x-0 border-t-0"
                />
              </Link>
            ) : null}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <span className="font-mono">
                  DIV. {String(category.sortOrder).padStart(2, "0")}
                </span>
                <span className="rounded-sm bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0A2540]">
                  {category.products.length}
                </span>
              </div>
              <Link
                href={localizePath(locale, `/fabrics/${category.slug}`)}
                className="mt-2 text-lg font-bold text-[#0A2540] hover:text-[#0071BC]"
              >
                {category.name}
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{category.intro}</p>

              {category.products.length > 0 ? (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <ul className="flex flex-wrap gap-1.5">
                    {category.products.map((prod) => (
                      <li key={prod.slug}>
                        <Link
                          href={localizePath(
                            locale,
                            `/fabrics/${prod.canonicalCategory}/${prod.slug}`
                          )}
                          className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#0071BC] hover:text-[#0071BC]"
                        >
                          {prod.tradeName}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-5 flex items-center justify-between pt-2">
                <Link
                  href={localizePath(locale, `/fabrics/${category.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071BC] hover:underline"
                >
                  <span>{labels.viewCategory}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(category.name)}`
                  )}
                  className="text-xs font-semibold text-[#0A2540] transition-colors hover:text-[#F5821F] hover:underline"
                >
                  {labels.requestQuote}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PaginationBar
        currentPage={safePage}
        totalItems={totalItems}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={(next) => {
          setPage(next);
          scrollSectionTop(containerRef.current);
        }}
        buildHref={(p) => buildQueryHref("page", p)}
        labels={labels.pagination}
      />
    </div>
  );
}

export interface SerializedCategoryProduct {
  slug: string;
  canonicalCategory: string;
  tradeName: string;
  pattern: WeavePattern;
  shortSummary: string;
  applications: string[];
  imageUrl?: string | null;
}

export function PaginatedCategoryProductsGrid({
  locale,
  categorySlug,
  products,
  logoUrl,
  brandName,
  showVisuals = true,
  labels,
}: {
  locale: string;
  categorySlug: string;
  products: SerializedCategoryProduct[];
  logoUrl?: string | null;
  brandName: string;
  showVisuals?: boolean;
  labels: {
    crossCategoriesHeading: string;
    viewSpecifications: string;
    requestQuote: string;
    emptyCatalog: string;
    pagination?: PaginationLabels;
  };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useQueryPage("page");
  const { pageItems, safePage, totalItems } = paginateItems(
    products,
    page,
    DEFAULT_PAGE_SIZE
  );

  if (totalItems === 0) {
    return (
      <div className="mt-8 rounded-md border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
        {labels.emptyCatalog}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="mt-8 scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pageItems.map((prod) => (
          <div
            key={prod.slug}
            className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all hover:border-[#0A2540] hover:shadow-sm"
          >
            {showVisuals ? (
              <Link
                href={localizePath(locale, `/fabrics/${prod.canonicalCategory}/${prod.slug}`)}
              >
                <FabricVisual
                  imageUrl={prod.imageUrl}
                  pattern={prod.pattern}
                  label={prod.tradeName}
                  logoUrl={logoUrl}
                  brandName={brandName}
                  aspectClass="aspect-[16/10]"
                  className="border-x-0 border-t-0"
                />
              </Link>
            ) : null}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-[#0A2540]">
                  <Link
                    href={localizePath(locale, `/fabrics/${prod.canonicalCategory}/${prod.slug}`)}
                    className="hover:text-[#0071BC]"
                  >
                    {prod.tradeName}
                  </Link>
                </h3>
                {prod.canonicalCategory !== categorySlug ? (
                  <span className="shrink-0 rounded bg-[#0071BC]/10 px-2 py-0.5 text-[10px] font-bold text-[#0071BC]">
                    {labels.crossCategoriesHeading}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {prod.shortSummary}
              </p>

              {prod.applications.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {prod.applications.slice(0, 3).map((app) => (
                    <span
                      key={app}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  href={localizePath(locale, `/fabrics/${prod.canonicalCategory}/${prod.slug}`)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0071BC] hover:underline"
                >
                  <span>{labels.viewSpecifications}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(prod.tradeName)}`
                  )}
                  className="text-xs font-semibold text-[#0A2540] transition-colors hover:text-[#F5821F] hover:underline"
                >
                  {labels.requestQuote}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PaginationBar
        currentPage={safePage}
        totalItems={totalItems}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={(next) => {
          setPage(next);
          scrollSectionTop(containerRef.current);
        }}
        buildHref={(p) => buildQueryHref("page", p)}
        labels={labels.pagination}
      />
    </div>
  );
}

export interface SerializedFinishedProduct {
  slug: string;
  name: string;
  englishName?: string;
  description: string;
  fabricChoices: string;
  dimensions: string;
  linkFromUniformHub?: boolean;
  imageUrl?: string | null;
}

export function PaginatedFinishedProductsGrid({
  locale,
  finishedProducts,
  logoUrl,
  brandName,
  showVisuals = true,
  labels,
}: {
  locale: string;
  finishedProducts: SerializedFinishedProduct[];
  logoUrl?: string | null;
  brandName: string;
  showVisuals?: boolean;
  labels: {
    navFabrics: string;
    fabricChoicesLabel: string;
    dimensionsLabel: string;
    viewSpecifications: string;
    requestQuote: string;
    emptyCatalog: string;
    pagination?: PaginationLabels;
  };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useQueryPage("page");
  const { pageItems, safePage, totalItems } = paginateItems(
    finishedProducts,
    page,
    DEFAULT_PAGE_SIZE
  );

  if (totalItems === 0) {
    return (
      <div className="rounded-md border border-slate-200 bg-slate-50 p-8 text-center text-sm font-medium text-slate-600">
        {labels.emptyCatalog}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pageItems.map((item) => (
          <div
            key={item.slug}
            className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all hover:border-[#0A2540] hover:shadow-sm"
          >
            {showVisuals ? (
              <Link href={localizePath(locale, `/finished-textile-products/${item.slug}`)}>
                <FabricVisual
                  imageUrl={item.imageUrl}
                  pattern="specialty"
                  label={item.name}
                  logoUrl={logoUrl}
                  brandName={brandName}
                  aspectClass="aspect-[16/9]"
                  className="border-x-0 border-t-0"
                />
              </Link>
            ) : null}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <Layers className="h-6 w-6 text-[#0071BC]" aria-hidden="true" />
                  {item.linkFromUniformHub ? (
                    <Link
                      href={localizePath(locale, "/fabrics/uniform-fabrics")}
                      className="rounded-sm border border-[#0A2540]/20 bg-[#0A2540]/5 px-2.5 py-1 text-[11px] font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white"
                    >
                      {labels.navFabrics}
                    </Link>
                  ) : null}
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#0A2540]">
                  <Link
                    href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                    className="hover:text-[#0071BC]"
                  >
                    {item.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>

                <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <dt className="font-bold text-[#0A2540]">{labels.fabricChoicesLabel}</dt>
                    <dd className="text-slate-600">{item.fabricChoices}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#0A2540]">{labels.dimensionsLabel}</dt>
                    <dd className="text-slate-600">{item.dimensions}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  href={localizePath(locale, `/finished-textile-products/${item.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071BC] hover:underline"
                >
                  <span>{labels.viewSpecifications}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link
                  href={localizePath(
                    locale,
                    `/contact-us?product=${encodeURIComponent(item.englishName || item.name)}`
                  )}
                  className="text-xs font-semibold text-[#0A2540] transition-colors hover:text-[#F5821F] hover:underline"
                >
                  {labels.requestQuote}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PaginationBar
        currentPage={safePage}
        totalItems={totalItems}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={(next) => {
          setPage(next);
          scrollSectionTop(containerRef.current);
        }}
        buildHref={(p) => buildQueryHref("page", p)}
        labels={labels.pagination}
      />
    </div>
  );
}

export interface SerializedApplicationHub {
  slug: string;
  title: string;
  summary: string;
  countriesOrFocus?: string;
}

export function PaginatedApplicationsGrid({
  locale,
  items,
  isRegional,
  queryKey = "page",
  viewCategoryLabel,
  emptyCatalogLabel,
  paginationLabels,
}: {
  locale: string;
  items: SerializedApplicationHub[];
  isRegional: boolean;
  queryKey?: string;
  viewCategoryLabel: string;
  emptyCatalogLabel: string;
  paginationLabels?: PaginationLabels;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useQueryPage(queryKey);
  const { pageItems, safePage, totalItems } = paginateItems(
    items,
    page,
    DEFAULT_PAGE_SIZE
  );

  if (totalItems === 0) {
    return (
      <div className="mt-6 rounded-md border border-slate-200 bg-[#F8FAFC] p-8 text-center text-sm font-medium text-slate-600">
        {emptyCatalogLabel}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="mt-6 scroll-mt-24">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {pageItems.map((hub) => (
          <Link
            key={hub.slug}
            href={localizePath(locale, `/applications/${hub.slug}`)}
            className={`group flex flex-col justify-between rounded-md border border-slate-200 p-6 transition-all hover:border-[#0A2540] ${
              isRegional
                ? "bg-[#F8FAFC] hover:bg-white hover:shadow-sm"
                : "border-t-2 border-t-[#0A2540] bg-white hover:border-t-[#F5821F] hover:shadow-xs"
            }`}
          >
            <div>
              {isRegional && hub.countriesOrFocus ? (
                <p className="text-[11px] font-bold tracking-wider text-[#0071BC] uppercase">
                  {hub.countriesOrFocus}
                </p>
              ) : null}
              <h3
                className={`${
                  isRegional ? "mt-2" : ""
                } text-lg font-bold text-[#0A2540] group-hover:text-[#0071BC]`}
              >
                {hub.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{hub.summary}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-[#0071BC]">
              {viewCategoryLabel}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>

      <PaginationBar
        currentPage={safePage}
        totalItems={totalItems}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={(next) => {
          setPage(next);
          scrollSectionTop(containerRef.current);
        }}
        buildHref={(p) => buildQueryHref(queryKey, p)}
        labels={paginationLabels}
      />
    </div>
  );
}
