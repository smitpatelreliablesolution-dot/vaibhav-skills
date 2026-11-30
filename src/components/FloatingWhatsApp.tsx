"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { COMPANY } from "@/data/company";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface FloatingWhatsAppProps {
  label: string;
  defaultMessage: string;
  whatsappDigits?: string;
}

export function FloatingWhatsApp({
  label,
  defaultMessage,
  whatsappDigits = COMPANY.contact.whatsappNumber,
}: FloatingWhatsAppProps) {
  const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackAnalyticsEvent("whatsapp_click", { location: "floating_button" })}
      aria-label={label}
      className="fixed end-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#0A2540] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-lg transition-colors hover:bg-[#0071BC]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
