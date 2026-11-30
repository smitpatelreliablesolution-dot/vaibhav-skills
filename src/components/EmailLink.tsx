"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface ModalCopy {
  modalTitle: string;
  modalSubtitle: string;
  openGmail: string;
  openOutlook: string;
  openMailApp: string;
  copyEmail: string;
  copied: string;
  toastPrompt: string;
  closeLabel: string;
  defaultSubject: string;
}

const MODAL_COPY: Record<string, ModalCopy> = {
  en: {
    modalTitle: "Send Email",
    modalSubtitle:
      "If your default mail app did not open automatically, choose a webmail service or copy the address below.",
    openGmail: "Compose in Gmail",
    openOutlook: "Compose in Outlook Web",
    openMailApp: "Open Default Mail App",
    copyEmail: "Copy Email",
    copied: "Copied",
    toastPrompt: "Mail app didn't open?",
    closeLabel: "Close dialog",
    defaultSubject: "B2B Textile Enquiry — Vaibhav Silks",
  },
  fr: {
    modalTitle: "Envoyer un e-mail",
    modalSubtitle:
      "Si votre client de messagerie ne s'est pas ouvert automatiquement, choisissez un webmail ou copiez l'adresse ci-dessous.",
    openGmail: "Rédiger dans Gmail",
    openOutlook: "Rédiger dans Outlook Web",
    openMailApp: "Ouvrir l'application mail",
    copyEmail: "Copier l'e-mail",
    copied: "Copié",
    toastPrompt: "La messagerie ne s'est pas ouverte ?",
    closeLabel: "Fermer",
    defaultSubject: "Demande textile B2B — Vaibhav Silks",
  },
  ar: {
    modalTitle: "إرسال بريد إلكتروني",
    modalSubtitle:
      "إذا لم يفتح تطبيق البريد الافتراضي تلقائياً، يمكنك استخدام البريد الإلكتروني عبر الويب أو نسخ العنوان أدناه.",
    openGmail: "الكتابة عبر Gmail",
    openOutlook: "الكتابة عبر Outlook Web",
    openMailApp: "فتح تطبيق البريد",
    copyEmail: "نسخ البريد الإلكتروني",
    copied: "تم النسخ",
    toastPrompt: "لم يفتح تطبيق البريد؟",
    closeLabel: "إغلاق",
    defaultSubject: "استفسار أقمشة B2B — Vaibhav Silks",
  },
  es: {
    modalTitle: "Enviar correo electrónico",
    modalSubtitle:
      "Si su aplicación de correo no se abrió automáticamente, seleccione un correo web o copie la dirección.",
    openGmail: "Redactar en Gmail",
    openOutlook: "Redactar en Outlook Web",
    openMailApp: "Abrir aplicación de correo",
    copyEmail: "Copiar correo",
    copied: "Copiado",
    toastPrompt: "¿No se abrió su correo?",
    closeLabel: "Cerrar",
    defaultSubject: "Consulta textil B2B — Vaibhav Silks",
  },
  pt: {
    modalTitle: "Enviar e-mail",
    modalSubtitle:
      "Se o seu aplicativo de e-mail não abriu automaticamente, escolha um webmail ou copie o endereço abaixo.",
    openGmail: "Escrever no Gmail",
    openOutlook: "Escrever no Outlook Web",
    openMailApp: "Abrir aplicativo de e-mail",
    copyEmail: "Copiar e-mail",
    copied: "Copiado",
    toastPrompt: "O aplicativo de e-mail não abriu?",
    closeLabel: "Fechar",
    defaultSubject: "Cotação Têxtil B2B — Vaibhav Silks",
  },
};

function getCopy(locale?: string): ModalCopy {
  if (!locale) return MODAL_COPY.en;
  return MODAL_COPY[locale.toLowerCase()] || MODAL_COPY.en;
}

export interface EmailLinkProps {
  email: string;
  locale?: string;
  subject?: string;
  analyticsLocation?: string;
  trackAnalytics?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function EmailLink({
  email,
  locale,
  subject,
  analyticsLocation = "site",
  trackAnalytics = true,
  className = "",
  children,
}: EmailLinkProps) {
  const cleanEmail = email.trim();
  const copy = getCopy(locale);
  const resolvedSubject = (subject ?? copy.defaultSubject).trim();
  const titleId = useId();

  const [fallbackMode, setFallbackMode] = useState<"closed" | "modal" | "toast">("closed");
  const [copied, setCopied] = useState(false);

  const timersRef = useRef<{ check?: number; expire?: number; toast?: number }>({});
  const listenersCleanupRef = useRef<(() => void) | null>(null);

  const clearWatchers = () => {
    if (timersRef.current.check !== undefined) {
      window.clearTimeout(timersRef.current.check);
      timersRef.current.check = undefined;
    }
    if (timersRef.current.expire !== undefined) {
      window.clearTimeout(timersRef.current.expire);
      timersRef.current.expire = undefined;
    }
    if (timersRef.current.toast !== undefined) {
      window.clearTimeout(timersRef.current.toast);
      timersRef.current.toast = undefined;
    }
    if (listenersCleanupRef.current) {
      listenersCleanupRef.current();
      listenersCleanupRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearWatchers();
    };
  }, []);

  useEffect(() => {
    if (fallbackMode === "closed") return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setFallbackMode("closed");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fallbackMode]);

  if (!cleanEmail) return null;

  const mailtoHref = resolvedSubject
    ? `mailto:${cleanEmail}?subject=${encodeURIComponent(resolvedSubject)}`
    : `mailto:${cleanEmail}`;

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    cleanEmail
  )}${resolvedSubject ? `&su=${encodeURIComponent(resolvedSubject)}` : ""}`;

  const outlookHref = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(
    cleanEmail
  )}${resolvedSubject ? `&subject=${encodeURIComponent(resolvedSubject)}` : ""}`;

  const handleClick = () => {
    if (trackAnalytics) {
      trackAnalyticsEvent("email_click", { location: analyticsLocation });
    }

    clearWatchers();
    const clickedAt = Date.now();
    let appTookFocus = false;

    const handleBlurOrHide = () => {
      appTookFocus = true;
    };

    const handleQuickReturnFocus = () => {
      const elapsed = Date.now() - clickedAt;
      const tookFocus = appTookFocus;
      clearWatchers();
      // If OS popped up an unconfigured "Pick an app" prompt and user immediately dismissed it
      if (tookFocus && elapsed < 4500) {
        setFallbackMode("toast");
        timersRef.current.toast = window.setTimeout(() => {
          setFallbackMode((curr) => (curr === "toast" ? "closed" : curr));
        }, 9000);
      }
    };

    window.addEventListener("blur", handleBlurOrHide);
    window.addEventListener("pagehide", handleBlurOrHide);
    document.addEventListener("visibilitychange", handleBlurOrHide);
    window.addEventListener("focus", handleQuickReturnFocus);

    listenersCleanupRef.current = () => {
      window.removeEventListener("blur", handleBlurOrHide);
      window.removeEventListener("pagehide", handleBlurOrHide);
      document.removeEventListener("visibilitychange", handleBlurOrHide);
      window.removeEventListener("focus", handleQuickReturnFocus);
    };

    timersRef.current.check = window.setTimeout(() => {
      if (!appTookFocus && document.visibilityState !== "hidden") {
        // Browser silently ignored mailto: (no OS/web handler configured)
        clearWatchers();
        setFallbackMode("modal");
      }
    }, 650);

    timersRef.current.expire = window.setTimeout(() => {
      clearWatchers();
    }, 4600);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement("input");
      input.value = cleanEmail;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const closeOverlay = () => {
    clearWatchers();
    setFallbackMode("closed");
  };

  return (
    <>
      <a
        href={mailtoHref}
        onClick={handleClick}
        className={className}
      >
        {children ?? <span dir="ltr">{cleanEmail}</span>}
      </a>

      {fallbackMode === "modal" && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2540]/60 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              onClick={closeOverlay}
            >
              <div
                className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl"
                onClick={(ev) => ev.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0071BC]/10 text-[#0071BC]">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 id={titleId} className="text-base font-bold text-[#0A2540]">
                        {copy.modalTitle}
                      </h3>
                      <p className="text-xs font-semibold text-[#0071BC]" dir="ltr">
                        {cleanEmail}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeOverlay}
                    aria-label={copy.closeLabel}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">{copy.modalSubtitle}</p>

                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  <a
                    href={gmailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeOverlay}
                    className="inline-flex items-center justify-between rounded-xl bg-[#0A2540] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0071BC]"
                  >
                    <span>{copy.openGmail}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href={outlookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeOverlay}
                    className="inline-flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:bg-white"
                  >
                    <span>{copy.openOutlook}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  </a>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={mailtoHref}
                      onClick={closeOverlay}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#F5821F]" aria-hidden="true" />
                      <span>{copy.openMailApp}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      )}
                      <span>{copied ? copy.copied : copy.copyEmail}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {fallbackMode === "toast" && typeof document !== "undefined"
        ? createPortal(
            <div
              role="region"
              aria-label={copy.modalTitle}
              className="fixed end-4 bottom-4 z-50 max-w-sm rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#0A2540]">{copy.toastPrompt}</p>
                  <p className="text-[11px] font-medium text-[#0071BC]" dir="ltr">
                    {cleanEmail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeOverlay}
                  aria-label={copy.closeLabel}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={gmailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeOverlay}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0A2540] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0071BC]"
                >
                  <span>{copy.openGmail}</span>
                </a>
                <a
                  href={outlookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeOverlay}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-[#0A2540] hover:bg-slate-50"
                >
                  <span>Outlook</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{copied ? copy.copied : copy.copyEmail}</span>
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

const INLINE_EMAIL_SPLIT_RE = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
const INLINE_EMAIL_EXACT_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function RichEmailText({
  text,
  locale,
  analyticsLocation = "inline_text",
  trackAnalytics = true,
  linkClassName = "font-semibold text-[#0071BC] underline-offset-2 hover:underline",
}: {
  text: string;
  locale?: string;
  analyticsLocation?: string;
  trackAnalytics?: boolean;
  linkClassName?: string;
}) {
  const parts = text.split(INLINE_EMAIL_SPLIT_RE);
  return (
    <>
      {parts.map((part, idx) =>
        INLINE_EMAIL_EXACT_RE.test(part) ? (
          <EmailLink
            key={`${part}-${idx}`}
            email={part}
            locale={locale}
            analyticsLocation={analyticsLocation}
            trackAnalytics={trackAnalytics}
            className={linkClassName}
          />
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
