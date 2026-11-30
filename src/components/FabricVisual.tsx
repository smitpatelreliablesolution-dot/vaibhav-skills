"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { WeavePattern } from "@/data/catalog";
import { isSvgUrl } from "@/lib/api-client";
import { TextileSwatchArt } from "@/components/TextileSwatchArt";

const DEFAULT_TEXTILE_PHOTOS: Partial<Record<WeavePattern, string>> = {
  "metallic-jacquard": "/images/textiles/metallic-jacquard.jpg",
  viscose: "/images/textiles/viscose.jpg",
};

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

/**
 * Renders an Admin-uploaded studio textile photograph when present;
 * otherwise renders verified studio textile photography or bespoke
 * architectural macro weave artwork for that exact fabric construction.
 */
export function FabricVisual({
  imageUrl,
  pattern,
  label,
  badgeText,
  className = "",
  aspectClass = "aspect-[4/3]",
}: FabricVisualProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({});

  const validImageUrl =
    imageUrl && !failedUrls[imageUrl] ? imageUrl : null;
  const fallbackPhoto = DEFAULT_TEXTILE_PHOTOS[pattern];
  const validFallbackPhoto =
    fallbackPhoto && !failedUrls[fallbackPhoto] ? fallbackPhoto : null;

  const activePhotoUrl = validImageUrl ?? validFallbackPhoto;

  if (activePhotoUrl) {
    const useNativeImg = isSvgUrl(activePhotoUrl);
    return (
      <div
        className={`relative overflow-hidden bg-slate-100 select-none ${aspectClass} ${className}`}
      >
        {useNativeImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activePhotoUrl}
            alt={label}
            className="h-full w-full object-cover"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [activePhotoUrl]: true }))
            }
          />
        ) : (
          <Image
            src={activePhotoUrl}
            alt={label}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [activePhotoUrl]: true }))
            }
          />
        )}
        {badgeText && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2540]/70 via-[#0A2540]/20 to-transparent px-3 py-2">
            <span className="text-[10px] font-semibold tracking-widest text-white/95 uppercase">
              {badgeText}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <TextileSwatchArt
      pattern={pattern}
      label={label}
      badgeText={badgeText}
      aspectClass={aspectClass}
      className={className}
    />
  );
}
