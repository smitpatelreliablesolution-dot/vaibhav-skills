import React from "react";
import type { WeavePattern } from "@/data/catalog";

interface TextileSwatchArtProps {
  pattern: WeavePattern;
  label?: string;
  badgeText?: string;
  className?: string;
  aspectClass?: string;
}

const PATTERN_PALETTES: Record<
  WeavePattern,
  { bg: string; stroke1: string; stroke2: string; accent: string }
> = {
  chiffon: { bg: "#F8FAFC", stroke1: "#CBD5E1", stroke2: "#94A3B8", accent: "#0071BC" },
  crepe: { bg: "#FAF8F5", stroke1: "#D6CFC2", stroke2: "#B8AE9C", accent: "#0A2540" },
  satin: { bg: "#F4F7FB", stroke1: "#CBD8E8", stroke2: "#9DB7D4", accent: "#0071BC" },
  georgette: { bg: "#F8F7FA", stroke1: "#D4CEDE", stroke2: "#AEA4BF", accent: "#0A2540" },
  voile: { bg: "#F7FAF9", stroke1: "#C7DDD6", stroke2: "#9ABFB3", accent: "#0071BC" },
  "metallic-jacquard": { bg: "#FDF9F3", stroke1: "#E4CFA7", stroke2: "#C9A15B", accent: "#F5821F" },
  "self-jacquard": { bg: "#F5F7FA", stroke1: "#D3DCE6", stroke2: "#AAB8C8", accent: "#0A2540" },
  viscose: { bg: "#F6F9FC", stroke1: "#C9DCEE", stroke2: "#94B8DC", accent: "#0071BC" },
  nylon: { bg: "#F7F9FB", stroke1: "#CED8E3", stroke2: "#9BAEC2", accent: "#0A2540" },
  dobby: { bg: "#FAF8F6", stroke1: "#DDD2C6", stroke2: "#BCA996", accent: "#F5821F" },
  slub: { bg: "#F9F7F3", stroke1: "#D8D0C1", stroke2: "#B4A892", accent: "#0A2540" },
  specialty: { bg: "#FBF7F8", stroke1: "#E5CFD4", stroke2: "#C8A0AA", accent: "#ED1C24" },
  uniform: { bg: "#F3F6FA", stroke1: "#C4D1E0", stroke2: "#8FA6C1", accent: "#0A2540" },
};

export function TextileSwatchArt({
  pattern,
  label,
  badgeText,
  className = "",
  aspectClass = "aspect-[4/3]",
}: TextileSwatchArtProps) {
  const pal = PATTERN_PALETTES[pattern] ?? PATTERN_PALETTES.chiffon;
  const uid = `weave-${pattern}`;

  return (
    <div
      className={`relative overflow-hidden border border-slate-200/80 ${aspectClass} ${className}`}
      style={{ backgroundColor: pal.bg }}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={label || `${pattern} woven textile swatch`}
      >
        <defs>
          <pattern id={uid} width="24" height="24" patternUnits="userSpaceOnUse">
            {pattern === "satin" || pattern === "specialty" ? (
              <>
                <path d="M0 24 L24 0 M-6 6 L6 -6 M18 30 L30 18" stroke={pal.stroke1} strokeWidth="1.2" />
                <path d="M0 12 L12 0 M12 24 L24 12" stroke={pal.stroke2} strokeWidth="0.6" opacity="0.55" />
              </>
            ) : pattern === "metallic-jacquard" || pattern === "self-jacquard" ? (
              <>
                <path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke={pal.stroke1} strokeWidth="1.1" />
                <circle cx="12" cy="12" r="2.2" fill={pal.stroke2} opacity="0.7" />
              </>
            ) : pattern === "dobby" ? (
              <>
                <path d="M0 12 H24 M12 0 V24" stroke={pal.stroke1} strokeWidth="0.8" />
                <rect x="9" y="9" width="6" height="6" fill={pal.stroke2} opacity="0.45" />
              </>
            ) : pattern === "slub" ? (
              <>
                <path d="M0 6 H24 M0 18 H24" stroke={pal.stroke1} strokeWidth="1.2" strokeDasharray="8 3 4 2" />
                <path d="M6 0 V24 M18 0 V24" stroke={pal.stroke2} strokeWidth="0.8" strokeDasharray="5 4" />
              </>
            ) : pattern === "crepe" || pattern === "georgette" ? (
              <>
                <path
                  d="M0 6 Q6 2 12 6 T24 6 M0 18 Q6 14 12 18 T24 18"
                  fill="none"
                  stroke={pal.stroke1}
                  strokeWidth="1.1"
                />
                <path d="M6 0 Q2 12 6 24 M18 0 Q14 12 18 24" fill="none" stroke={pal.stroke2} strokeWidth="0.7" opacity="0.5" />
              </>
            ) : (
              <>
                <path d="M0 8 H24 M0 16 H24 M0 24 H24" stroke={pal.stroke1} strokeWidth="0.9" />
                <path d="M8 0 V24 M16 0 V24 M24 0 V24" stroke={pal.stroke2} strokeWidth="0.8" opacity="0.6" />
              </>
            )}
          </pattern>
          <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.05" />
            <stop offset="100%" stopColor={pal.accent} stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#${uid})`} />
        <rect width="400" height="300" fill={`url(#${uid}-sheen)`} />
        <path
          d="M0 240 C95 215, 195 275, 400 225 L400 300 L0 300 Z"
          fill="#FFFFFF"
          fillOpacity="0.48"
        />
      </svg>

      {badgeText ? (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-md border border-slate-200/90 bg-white/92 px-2.5 py-1.5 backdrop-blur-sm">
          <span className="truncate text-[11px] font-medium text-slate-600">{badgeText}</span>
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: pal.accent }}
            aria-hidden="true"
          />
        </div>
      ) : null}
    </div>
  );
}
