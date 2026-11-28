import React from "react";

export function PageSkeleton() {
  return (
    <div className="bg-white py-12 sm:py-16" aria-busy="true" aria-label="Loading page content">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="h-3 w-48 rounded bg-slate-200" />
        <div className="h-9 w-2/3 max-w-xl rounded bg-slate-200" />
        <div className="h-4 w-full max-w-2xl rounded bg-slate-100" />
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="h-44 rounded-2xl border border-slate-100 bg-slate-50" />
          <div className="h-44 rounded-2xl border border-slate-100 bg-slate-50" />
          <div className="h-44 rounded-2xl border border-slate-100 bg-slate-50" />
        </div>
      </div>
    </div>
  );
}
