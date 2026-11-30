import React from "react";
import Image from "next/image";
import { isSvgUrl } from "@/lib/api-client";

interface BrandLogoProps {
  variant?: "header" | "footer";
  subtitle?: string;
  brandName?: string;
  logoUrl?: string | null;
}

export function BrandLogo({
  variant = "header",
  subtitle = "Est. 1990 • Surat, India",
  brandName = "Vaibhav Silks",
  logoUrl = null,
}: BrandLogoProps) {
  const isCustomBrand = brandName.trim() !== "Vaibhav Silks";

  if (variant === "footer") {
    const footerLogoSrc = logoUrl || "/brand/vaibhav-main-logo.svg";
    return (
      <div className="inline-flex items-center gap-3.5 rounded-xl bg-white px-4 py-2.5 shadow-sm">
        <Image
          src={footerLogoSrc}
          alt={brandName}
          width={64}
          height={46}
          unoptimized={isSvgUrl(footerLogoSrc)}
          className="h-11 w-auto max-w-[80px] rounded object-contain"
        />
        <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
        <div className="flex flex-col">
          {isCustomBrand || logoUrl ? (
            <span className="text-base font-extrabold tracking-tight text-[#0A2540]">
              {brandName}
            </span>
          ) : (
            <Image
              src="/brand/vaibhav-silks-wordmark.svg"
              alt={brandName}
              width={140}
              height={16}
              unoptimized
              className="h-4 w-auto object-contain"
            />
          )}
          <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            {subtitle}
          </span>
        </div>
      </div>
    );
  }

  const headerLogoSrc = logoUrl || "/brand/vaibhav-mark.svg";
  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3">
      <Image
        src={headerLogoSrc}
        alt=""
        width={42}
        height={31}
        unoptimized={isSvgUrl(headerLogoSrc)}
        priority
        className="h-8 w-auto max-w-[54px] shrink-0 rounded object-contain sm:h-9"
        aria-hidden="true"
      />
      <div className="flex flex-col">
        {isCustomBrand || logoUrl ? (
          <span className="text-sm font-extrabold tracking-tight text-[#0A2540] sm:text-base">
            {brandName}
          </span>
        ) : (
          <Image
            src="/brand/vaibhav-silks-wordmark.svg"
            alt={brandName}
            width={148}
            height={16}
            unoptimized
            priority
            className="h-3.5 w-auto object-contain sm:h-4"
          />
        )}
        <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
