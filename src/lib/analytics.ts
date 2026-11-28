"use client";

export type AnalyticsEventName =
  | "generate_lead"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "catalogue_download"
  | "product_enquiry";

declare global {
  interface Window {
    gtag?: (command: string, eventName: string, params?: Record<string, string>) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Fires GA4 / dataLayer events without sending personal details (PII).
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string> = {}
): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
    }
  } catch {
    // Non-blocking analytics
  }
}
