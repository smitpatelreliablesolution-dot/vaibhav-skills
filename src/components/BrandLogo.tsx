import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "header" | "footer";
  subtitle?: string;
}

export function BrandLogo({ variant = "header", subtitle = "Est. 1990 • Surat, India" }: BrandLogoProps) {
  if (variant === "footer") {
    return (
      <div className="inline-flex items-center gap-3.5 rounded-xl bg-white px-4 py-2.5 shadow-sm">
        <Image
          src="/brand/vaibhav-main-logo.svg"
          alt="Vaibhav Brand Mark"
          width={64}
          height={46}
          unoptimized
          className="h-11 w-auto object-contain"
        />
        <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
        <div className="flex flex-col">
          <Image
            src="/brand/vaibhav-silks-wordmark.svg"
            alt="Vaibhav Silks"
            width={140}
            height={16}
            unoptimized
            className="h-4 w-auto object-contain"
          />
          <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            {subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3">
      <Image
        src="/brand/vaibhav-mark.svg"
        alt=""
        width={42}
        height={31}
        unoptimized
        priority
        className="h-8 w-auto shrink-0 sm:h-9"
        aria-hidden="true"
      />
      <div className="flex flex-col">
        <Image
          src="/brand/vaibhav-silks-wordmark.svg"
          alt="Vaibhav Silks"
          width={148}
          height={16}
          unoptimized
          priority
          className="h-3.5 w-auto object-contain sm:h-4"
        />
        <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
