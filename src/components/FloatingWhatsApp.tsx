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
      className="fixed end-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-500"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
