import React, { useId } from "react";
import type { WeavePattern } from "@/data/catalog";

interface TextileSwatchArtProps {
  pattern: WeavePattern;
  label: string;
  badgeText?: string;
  className?: string;
  aspectClass?: string;
}

interface SwatchPalette {
  baseTop: string;
  baseMid: string;
  baseBottom: string;
  warp: string;
  weft: string;
  accent: string;
  specular: string;
  weaveCode: string;
}

const PATTERN_PALETTES: Record<WeavePattern, SwatchPalette> = {
  chiffon: {
    baseTop: "#ECE9E2",
    baseMid: "#DFDAD0",
    baseBottom: "#CEC8BC",
    warp: "#FFFFFF",
    weft: "#B4ADA0",
    accent: "#9C9283",
    specular: "rgba(255,255,255,0.45)",
    weaveCode: "60G · HIGH-TWIST PLAIN",
  },
  crepe: {
    baseTop: "#132944",
    baseMid: "#0E2138",
    baseBottom: "#091627",
    warp: "#294D78",
    weft: "#081422",
    accent: "#6086B4",
    specular: "rgba(130,175,230,0.18)",
    weaveCode: "MOSS · PEBBLE TWIST",
  },
  satin: {
    baseTop: "#F1EAE0",
    baseMid: "#E3D8C8",
    baseBottom: "#CFC0AA",
    warp: "#FFFFFF",
    weft: "#C4B198",
    accent: "#B08D57",
    specular: "rgba(255,252,245,0.58)",
    weaveCode: "WARP-FLOAT LUSTER",
  },
  georgette: {
    baseTop: "#2B4666",
    baseMid: "#223955",
    baseBottom: "#182A40",
    warp: "#496D96",
    weft: "#152538",
    accent: "#88A8CC",
    specular: "rgba(180,210,245,0.22)",
    weaveCode: "S/Z CREPE WEAVE",
  },
  voile: {
    baseTop: "#DCE5EE",
    baseMid: "#CBD7E3",
    baseBottom: "#B6C5D5",
    warp: "#F7FAFC",
    weft: "#8EA4BC",
    accent: "#486888",
    specular: "rgba(255,255,255,0.42)",
    weaveCode: "FINE COUNT TABBY",
  },
  "metallic-jacquard": {
    baseTop: "#14263D",
    baseMid: "#0E1D30",
    baseBottom: "#091423",
    warp: "#1D3859",
    weft: "#8B6926",
    accent: "#D9B25F",
    specular: "rgba(235,198,110,0.26)",
    weaveCode: "ZARI BROCADE JACQUARD",
  },
  "self-jacquard": {
    baseTop: "#222A35",
    baseMid: "#192029",
    baseBottom: "#12171F",
    warp: "#364252",
    weft: "#10151C",
    accent: "#66768A",
    specular: "rgba(190,205,225,0.16)",
    weaveCode: "TONAL DAMASK WEAVE",
  },
  viscose: {
    baseTop: "#4B2130",
    baseMid: "#3B1825",
    baseBottom: "#2A101A",
    warp: "#6E3548",
    weft: "#270E17",
    accent: "#B0687E",
    specular: "rgba(230,175,195,0.2)",
    weaveCode: "CELLULOSE FLUID DRAPE",
  },
  nylon: {
    baseTop: "#465568",
    baseMid: "#374454",
    baseBottom: "#283340",
    warp: "#6C8099",
    weft: "#232D38",
    accent: "#9FB3CA",
    specular: "rgba(215,230,248,0.24)",
    weaveCode: "FILAMENT SYNTHETIC",
  },
  dobby: {
    baseTop: "#C6B7A3",
    baseMid: "#B5A38D",
    baseBottom: "#9E8B74",
    warp: "#E0D4C3",
    weft: "#7D6B56",
    accent: "#5C4D3B",
    specular: "rgba(255,248,238,0.28)",
    weaveCode: "MICRO-GEOMETRIC DOBBY",
  },
  slub: {
    baseTop: "#DCD4C6",
    baseMid: "#CCC1B0",
    baseBottom: "#B8AB98",
    warp: "#F0EAE0",
    weft: "#9A8D7A",
    accent: "#6E6150",
    specular: "rgba(255,252,244,0.24)",
    weaveCode: "ARTISAN FLAX SLUB",
  },
  specialty: {
    baseTop: "#173742",
    baseMid: "#112A33",
    baseBottom: "#0B1E25",
    warp: "#2A5766",
    weft: "#0A1A20",
    accent: "#5899AC",
    specular: "rgba(145,215,230,0.18)",
    weaveCode: "TECHNICAL FINISH GRADE",
  },
  uniform: {
    baseTop: "#1F2937",
    baseMid: "#161E29",
    baseBottom: "#0F151E",
    warp: "#344357",
    weft: "#0C1118",
    accent: "#647894",
    specular: "rgba(175,195,220,0.16)",
    weaveCode: "2/2 SUITING GABARDINE",
  },
};

function renderWeavePatternDef(
  patternId: string,
  pattern: WeavePattern,
  p: SwatchPalette
): React.ReactNode {
  switch (pattern) {
    case "uniform":
    case "viscose":
      return (
        <pattern
          id={patternId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9"
            stroke={p.warp}
            strokeWidth="1.6"
            strokeOpacity="0.28"
          />
          <path
            d="M0 6 L6 0 M6 12 L12 6"
            stroke={p.weft}
            strokeWidth="1"
            strokeOpacity="0.35"
          />
        </pattern>
      );

    case "satin":
      return (
        <pattern
          id={patternId}
          width="8"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="2"
            y1="0"
            x2="2"
            y2="16"
            stroke={p.warp}
            strokeWidth="1.4"
            strokeOpacity="0.45"
          />
          <line
            x1="6"
            y1="0"
            x2="6"
            y2="16"
            stroke={p.weft}
            strokeWidth="0.6"
            strokeOpacity="0.2"
          />
          <line
            x1="0"
            y1="4"
            x2="8"
            y2="4"
            stroke={p.weft}
            strokeWidth="0.4"
            strokeOpacity="0.16"
          />
          <line
            x1="0"
            y1="12"
            x2="8"
            y2="12"
            stroke={p.warp}
            strokeWidth="0.4"
            strokeOpacity="0.25"
          />
        </pattern>
      );

    case "metallic-jacquard":
    case "self-jacquard":
      return (
        <pattern
          id={patternId}
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M18 3 L33 18 L18 33 L3 18 Z"
            fill="none"
            stroke={p.accent}
            strokeWidth="0.9"
            strokeOpacity="0.38"
          />
          <path
            d="M18 9 L27 18 L18 27 L9 18 Z"
            fill="none"
            stroke={p.warp}
            strokeWidth="0.7"
            strokeOpacity="0.28"
          />
          <circle cx="18" cy="18" r="2.2" fill={p.accent} fillOpacity="0.42" />
          <line
            x1="0"
            y1="18"
            x2="36"
            y2="18"
            stroke={p.weft}
            strokeWidth="0.5"
            strokeOpacity="0.25"
          />
          <line
            x1="18"
            y1="0"
            x2="18"
            y2="36"
            stroke={p.weft}
            strokeWidth="0.5"
            strokeOpacity="0.25"
          />
        </pattern>
      );

    case "dobby":
      return (
        <pattern
          id={patternId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect
            x="2"
            y="2"
            width="4"
            height="4"
            fill={p.warp}
            fillOpacity="0.25"
          />
          <rect
            x="10"
            y="10"
            width="4"
            height="4"
            fill={p.warp}
            fillOpacity="0.25"
          />
          <rect
            x="10"
            y="2"
            width="4"
            height="4"
            fill={p.weft}
            fillOpacity="0.18"
          />
          <rect
            x="2"
            y="10"
            width="4"
            height="4"
            fill={p.weft}
            fillOpacity="0.18"
          />
          <line
            x1="0"
            y1="8"
            x2="16"
            y2="8"
            stroke={p.accent}
            strokeWidth="0.45"
            strokeOpacity="0.22"
          />
          <line
            x1="8"
            y1="0"
            x2="8"
            y2="16"
            stroke={p.accent}
            strokeWidth="0.45"
            strokeOpacity="0.22"
          />
        </pattern>
      );

    case "slub":
      return (
        <pattern
          id={patternId}
          width="48"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="5"
            x2="48"
            y2="5"
            stroke={p.weft}
            strokeWidth="0.7"
            strokeOpacity="0.28"
          />
          <line
            x1="0"
            y1="14"
            x2="48"
            y2="14"
            stroke={p.warp}
            strokeWidth="1.2"
            strokeOpacity="0.4"
          />
          <line
            x1="8"
            y1="5"
            x2="22"
            y2="5"
            stroke={p.accent}
            strokeWidth="1.8"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="19"
            x2="42"
            y2="19"
            stroke={p.weft}
            strokeWidth="1.5"
            strokeOpacity="0.24"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="0"
            x2="12"
            y2="24"
            stroke={p.warp}
            strokeWidth="0.55"
            strokeOpacity="0.25"
          />
          <line
            x1="34"
            y1="0"
            x2="34"
            y2="24"
            stroke={p.weft}
            strokeWidth="0.55"
            strokeOpacity="0.22"
          />
        </pattern>
      );

    case "crepe":
      return (
        <pattern
          id={patternId}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 4 Q3.5 2 7 4 T14 4"
            fill="none"
            stroke={p.warp}
            strokeWidth="0.8"
            strokeOpacity="0.28"
          />
          <path
            d="M0 11 Q3.5 13 7 11 T14 11"
            fill="none"
            stroke={p.accent}
            strokeWidth="0.7"
            strokeOpacity="0.2"
          />
          <circle cx="3" cy="7" r="0.8" fill={p.warp} fillOpacity="0.26" />
          <circle cx="10" cy="3" r="0.7" fill={p.weft} fillOpacity="0.35" />
          <circle cx="11" cy="10" r="0.9" fill={p.accent} fillOpacity="0.22" />
        </pattern>
      );

    case "specialty":
      return (
        <pattern
          id={patternId}
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <rect
            x="0"
            y="0"
            width="18"
            height="18"
            fill="none"
            stroke={p.warp}
            strokeWidth="1"
            strokeOpacity="0.26"
          />
          <line
            x1="0"
            y1="9"
            x2="18"
            y2="9"
            stroke={p.weft}
            strokeWidth="0.5"
            strokeOpacity="0.3"
          />
          <line
            x1="9"
            y1="0"
            x2="9"
            y2="18"
            stroke={p.weft}
            strokeWidth="0.5"
            strokeOpacity="0.3"
          />
        </pattern>
      );

    default:
      // chiffon, georgette, voile, nylon crisp architectural plain weave
      return (
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="2"
            x2="8"
            y2="2"
            stroke={p.weft}
            strokeWidth="0.55"
            strokeOpacity="0.26"
          />
          <line
            x1="0"
            y1="6"
            x2="8"
            y2="6"
            stroke={p.warp}
            strokeWidth="0.55"
            strokeOpacity="0.32"
          />
          <line
            x1="2"
            y1="0"
            x2="2"
            y2="8"
            stroke={p.warp}
            strokeWidth="0.55"
            strokeOpacity="0.32"
          />
          <line
            x1="6"
            y1="0"
            x2="6"
            y2="8"
            stroke={p.weft}
            strokeWidth="0.55"
            strokeOpacity="0.26"
          />
        </pattern>
      );
  }
}

export function TextileSwatchArt({
  pattern,
  label,
  badgeText,
  className = "",
  aspectClass = "aspect-[4/3]",
}: TextileSwatchArtProps) {
  const uid = useId().replace(/:/g, "");
  const palette = PATTERN_PALETTES[pattern] ?? PATTERN_PALETTES.crepe;
  const gradId = `swatch-bg-${uid}`;
  const weaveId = `swatch-weave-${uid}`;
  const drapeId = `swatch-drape-${uid}`;

  return (
    <div
      className={`relative overflow-hidden bg-slate-100 select-none ${aspectClass} ${className}`}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.baseTop} />
            <stop offset="52%" stopColor={palette.baseMid} />
            <stop offset="100%" stopColor={palette.baseBottom} />
          </linearGradient>

          <linearGradient id={drapeId} x1="0%" y1="0%" x2="100%" y2="35%">
            <stop offset="0%" stopColor={palette.specular} />
            <stop offset="32%" stopColor="rgba(255,255,255,0)" />
            <stop offset="58%" stopColor="rgba(10,20,35,0.16)" />
            <stop offset="76%" stopColor={palette.specular} />
            <stop offset="100%" stopColor="rgba(10,20,35,0.24)" />
          </linearGradient>

          {renderWeavePatternDef(weaveId, pattern, palette)}
        </defs>

        {/* Woven base ground */}
        <rect width="400" height="300" fill={`url(#${gradId})`} />

        {/* Soft architectural studio drape sheen */}
        <rect width="400" height="300" fill={`url(#${drapeId})`} />

        {/* Macro warp & weft repeat */}
        <rect width="400" height="300" fill={`url(#${weaveId})`} />

        {/* Crisp selvedge structural edge accents */}
        <line
          x1="0"
          y1="274"
          x2="400"
          y2="274"
          stroke={palette.accent}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1="14"
          y1="0"
          x2="14"
          y2="300"
          stroke={palette.warp}
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      </svg>

      {/* Subtle corporate corner label */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0A2540]/60 via-[#0A2540]/20 to-transparent px-3 py-2">
        <span className="text-[10px] font-semibold tracking-widest text-white/90 uppercase">
          {badgeText || palette.weaveCode}
        </span>
      </div>
    </div>
  );
}
