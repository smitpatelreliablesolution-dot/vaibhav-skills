import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-4 py-16 text-center">
      <div className="max-w-md space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-8 shadow-xs">
        <Image
          src="/brand/vaibhav-mark.svg"
          alt="Vaibhav Silks"
          width={66}
          height={48}
          unoptimized
          className="mx-auto h-12 w-auto"
        />
        <p className="text-xs font-bold tracking-widest text-[#0071BC] uppercase">
          404 — Page Not Found
        </p>
        <h1 className="text-2xl font-bold text-[#0A2540]">Requested URL Not Available</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          The requested URL does not exist or has been removed from Vaibhav Silks. Please browse our
          verified fabric categories or submit a bulk enquiry.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-lg bg-[#0A2540] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0071BC]"
          >
            Return Home
          </Link>
          <Link
            href="/fabrics"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Explore Fabrics
          </Link>
        </div>
      </div>
    </div>
  );
}
