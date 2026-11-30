"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { WeavePattern } from "@/data/catalog";
import { isSvgUrl } from "@/lib/api-client";

interface FabricVisualProps {
  imageUrl?: string | null;
  pattern: WeavePattern;
  label: string;
  badgeText?: string;
  logoUrl?: string | null;
  brandName?: string;
  className?: string;
  aspectClass?: string;
}

const DEFAULT_LOGO_PATH = "/brand/vaibhav-main-logo.svg";

export function FabricVisual({
  imageUrl,
  label,
  badgeText,
  logoUrl = null,
  brandName = "Vaibhav Silks",
  className = "",
  aspectClass = "aspect-[4/3]",
}: FabricVisualProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  const validImageUrl = imageUrl && imageUrl !== failedImageUrl ? imageUrl : null;

  if (validImageUrl) {
    return (
      <div
        className={`relative overflow-hidden border border-slate-200/80 bg-slate-100 ${aspectClass} ${className}`}
      >
        <Image
          key={validImageUrl}
          src={validImageUrl}
          alt={label}
          fill
          unoptimized={isSvgUrl(validImageUrl)}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          onError={() => setFailedImageUrl(validImageUrl)}
        />
      </div>
    );
  }

  const activeLogoSrc =
    logoUrl && logoUrl !== failedLogoUrl ? logoUrl : DEFAULT_LOGO_PATH;

  return (
    <div
      className={`relative overflow-hidden border border-slate-200/80 bg-gradient-to-br from-slate-50/60 via-white to-slate-100/60 ${aspectClass} ${className}`}
      role="img"
      aria-label={label}
    >
      <div
        className="bg-weave-grid pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
      />
      <div className="relative h-full w-full p-4 sm:p-5">
        <div className="relative h-full w-full">
          <Image
            key={activeLogoSrc}
            src={activeLogoSrc}
            alt={brandName}
            fill
            unoptimized={isSvgUrl(activeLogoSrc)}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain"
            onError={() => {
              if (logoUrl && activeLogoSrc === logoUrl) {
                setFailedLogoUrl(logoUrl);
              }
            }}
          />
        </div>
      </div>
      {badgeText ? (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex justify-center">
          <span className="line-clamp-1 max-w-full rounded-full border border-slate-200/90 bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-slate-600 shadow-2xs backdrop-blur-[1px]">
            {badgeText}
          </span>
        </div>
      ) : null}
    </div>
  );
}
