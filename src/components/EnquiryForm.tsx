"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import { CheckCircle2, FileUp, Info, Loader2, Send } from "lucide-react";
import type { Dictionary } from "@/i18n/types";
import type { Locale } from "@/i18n/config";
import { submitEnquiry } from "@/lib/api-client";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { RichEmailText } from "./EmailLink";

interface EnquiryFormProps {
  locale: Locale;
  dict: Dictionary;
}

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TURNSTILE_SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim();

export function EnquiryForm({ locale, dict }: EnquiryFormProps) {
  const searchParams = useSearchParams();
  const preselectedProduct = searchParams.get("product")?.trim() || "";
  const vCopy = dict.enquiryForm.validation;
  const formRenderedAtRef = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRenderedAtRef.current = Date.now();
  }, []);

  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [businessType, setBusinessType] = useState("Importer");
  const [editedFabricQuality, setEditedFabricQuality] = useState<string | null>(null);
  const fabricQuality = editedFabricQuality ?? preselectedProduct;
  const [quantity, setQuantity] = useState("");
  const [gsm, setGsm] = useState("");
  const [width, setWidth] = useState("");
  const [colourDesign, setColourDesign] = useState("");
  const [application, setApplication] = useState("");
  const [destinationPort, setDestinationPort] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successRefId, setSuccessRefId] = useState<string | null>(null);

  function clearFieldError(name: string) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorMsg("");
    clearFieldError("attachment");
    const file = e.target.files?.[0] || null;
    if (!file) {
      setAttachment(null);
      return;
    }
    const lowerName = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validExt || file.size > MAX_FILE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        attachment: dict.enquiryForm.attachmentHint || vCopy.fileInvalid,
      }));
      e.target.value = "";
      setAttachment(null);
      return;
    }
    setAttachment(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");

    const nextErrors: Record<string, string> = {};
    if (companyName.trim().length < 2) nextErrors.companyName = vCopy.requiredMin2;
    if (contactPerson.trim().length < 2) nextErrors.contactPerson = vCopy.requiredMin2;
    if (country.trim().length < 2) nextErrors.country = vCopy.requiredMin2;
    if (!email.trim()) {
      nextErrors.email = vCopy.emailRequired;
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = vCopy.emailInvalid;
    }
    if (fabricQuality.trim().length < 2) nextErrors.fabricQuality = vCopy.requiredMin2;
    if (!quantity.trim()) nextErrors.quantity = vCopy.required;
    if (!privacyConsent) nextErrors.privacyConsent = vCopy.consentRequired;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMsg(vCopy.fixErrorsBanner);
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) document.getElementById(firstKey)?.focus();
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("locale", locale);
      fd.append("companyName", companyName.trim());
      fd.append("contactPerson", contactPerson.trim());
      fd.append("country", country.trim());
      fd.append("email", email.trim());
      fd.append("phoneWhatsapp", phoneWhatsapp.trim());
      fd.append("businessType", businessType);
      fd.append("fabricQuality", fabricQuality.trim());
      fd.append("quantity", quantity.trim());
      fd.append("gsm", gsm.trim());
      fd.append("width", width.trim());
      fd.append("colourDesign", colourDesign.trim());
      fd.append("application", application.trim());
      fd.append("destinationPort", destinationPort.trim());
      fd.append("additionalRequirements", additionalRequirements.trim());
      fd.append("privacyConsent", String(privacyConsent));
      fd.append("website_url", honeypot);
      if (formRenderedAtRef.current > 0) {
        fd.append("formElapsedMs", String(Math.max(0, Date.now() - formRenderedAtRef.current)));
      }
      if (TURNSTILE_SITE_KEY && formRef.current) {
        const turnstileInput = formRef.current.querySelector<HTMLInputElement>(
          'input[name="cf-turnstile-response"]'
        );
        if (turnstileInput?.value) {
          fd.append("cf-turnstile-response", turnstileInput.value);
        }
      }
      if (attachment) {
        fd.append("attachment", attachment);
      }

      const result = await submitEnquiry(fd);
      if (!result.success) {
        const apiFieldErrs = (result as { details?: Record<string, string[]> }).details;
        if (apiFieldErrs && typeof apiFieldErrs === "object") {
          const mapped: Record<string, string> = {};
          for (const [k, msgs] of Object.entries(apiFieldErrs)) {
            if (Array.isArray(msgs) && msgs.length > 0) {
              mapped[k] = msgs[0];
            }
          }
          if (Object.keys(mapped).length > 0) setFieldErrors(mapped);
        }
        setErrorMsg(result.error || dict.enquiryForm.errorGeneric);
        return;
      }

      setSuccessRefId(result.referenceId || "VS-ENQ-RECORDED");
      // Track conversion ONLY after confirmed submission (no PII sent)
      trackAnalyticsEvent("generate_lead", {
        locale,
        business_type: businessType,
        has_attachment: String(Boolean(attachment)),
      });
    } catch {
      setErrorMsg(dict.enquiryForm.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSuccessRefId(null);
    setErrorMsg("");
    setFieldErrors({});
    setQuantity("");
    setGsm("");
    setWidth("");
    setColourDesign("");
    setApplication("");
    setDestinationPort("");
    setAdditionalRequirements("");
    setAttachment(null);
    setPrivacyConsent(false);
  }

  if (successRefId) {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-8 shadow-xs">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-[#0A2540]">{dict.enquiryForm.successTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              <RichEmailText
                text={dict.enquiryForm.successMessage}
                locale={locale}
                analyticsLocation="enquiry_success"
              />
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0A2540]">
              <span>{dict.enquiryForm.referenceIdLabel}</span>
              <span className="font-mono text-[#0071BC]" dir="ltr">
                {successRefId}
              </span>
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0071BC]"
              >
                {dict.enquiryForm.resetButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0071BC] focus:ring-2 focus:ring-[#0071BC]/15 focus:outline-none";
  const getInputClass = (name: string) =>
    `${inputClass}${fieldErrors[name] ? " !border-[#ED1C24] !ring-[#ED1C24]/15" : ""}`;
  const renderFieldError = (name: string) =>
    fieldErrors[name] ? (
      <p id={`${name}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#ED1C24]">
        {fieldErrors[name]}
      </p>
    ) : null;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-md border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      noValidate
    >
      <div className="border-b border-slate-100 pb-5">
        <h2 className="text-xl font-bold text-[#0A2540] sm:text-2xl">
          {dict.enquiryForm.formHeading}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{dict.enquiryForm.formSubheading}</p>
      </div>

      {preselectedProduct ? (
        <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#0071BC]/25 bg-[#0071BC]/5 px-4 py-3 text-sm">
          <Info className="h-4 w-4 shrink-0 text-[#0071BC]" aria-hidden="true" />
          <span className="font-medium text-[#0A2540]">
            {dict.enquiryForm.preselectedBanner}{" "}
            <strong className="text-[#0071BC]">{preselectedProduct}</strong>
          </span>
        </div>
      ) : null}

      {/* Anti-spam honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* 1. Company Name* */}
        <div>
          <label htmlFor="companyName" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.companyName} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.companyName)}
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              clearFieldError("companyName");
            }}
            placeholder={dict.enquiryForm.placeholders.companyName}
            className={getInputClass("companyName")}
          />
          {renderFieldError("companyName")}
        </div>

        {/* 2. Contact Person* */}
        <div>
          <label htmlFor="contactPerson" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.contactPerson} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="contactPerson"
            name="contactPerson"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.contactPerson)}
            value={contactPerson}
            onChange={(e) => {
              setContactPerson(e.target.value);
              clearFieldError("contactPerson");
            }}
            placeholder={dict.enquiryForm.placeholders.contactPerson}
            className={getInputClass("contactPerson")}
          />
          {renderFieldError("contactPerson")}
        </div>

        {/* 3. Country* */}
        <div>
          <label htmlFor="country" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.country} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="country"
            name="country"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.country)}
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              clearFieldError("country");
            }}
            placeholder={dict.enquiryForm.placeholders.country}
            className={getInputClass("country")}
          />
          {renderFieldError("country")}
        </div>

        {/* 4. Email Address* */}
        <div>
          <label htmlFor="email" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.email} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            dir="ltr"
            aria-invalid={Boolean(fieldErrors.email)}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder={dict.enquiryForm.placeholders.email}
            className={getInputClass("email")}
          />
          {renderFieldError("email")}
        </div>

        {/* 5. Contact Number / WhatsApp Number */}
        <div>
          <label htmlFor="phoneWhatsapp" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.phoneWhatsapp}
          </label>
          <input
            id="phoneWhatsapp"
            name="phoneWhatsapp"
            type="tel"
            dir="ltr"
            value={phoneWhatsapp}
            onChange={(e) => setPhoneWhatsapp(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.phoneWhatsapp}
            className={getInputClass("phoneWhatsapp")}
          />
          {renderFieldError("phoneWhatsapp")}
        </div>

        {/* 6. Business Type */}
        <div>
          <label htmlFor="businessType" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.businessType}
          </label>
          <select
            id="businessType"
            name="businessType"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className={getInputClass("businessType")}
          >
            <option value="Importer">{dict.enquiryForm.businessTypes.importer}</option>
            <option value="Wholesaler">{dict.enquiryForm.businessTypes.wholesaler}</option>
            <option value="Distributor">{dict.enquiryForm.businessTypes.distributor}</option>
            <option value="Garment Manufacturer">
              {dict.enquiryForm.businessTypes.garmentManufacturer}
            </option>
            <option value="Other">{dict.enquiryForm.businessTypes.other}</option>
          </select>
        </div>

        {/* 7. Required Fabric Quality* */}
        <div>
          <label htmlFor="fabricQuality" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.fabricQuality} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="fabricQuality"
            name="fabricQuality"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.fabricQuality)}
            value={fabricQuality}
            onChange={(e) => {
              setEditedFabricQuality(e.target.value);
              clearFieldError("fabricQuality");
            }}
            placeholder={dict.enquiryForm.placeholders.fabricQuality}
            className={getInputClass("fabricQuality")}
          />
          {renderFieldError("fabricQuality")}
        </div>

        {/* 8. Required Quantity* */}
        <div>
          <label htmlFor="quantity" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.quantity} <span className="text-[#ED1C24]">*</span>
          </label>
          <input
            id="quantity"
            name="quantity"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.quantity)}
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              clearFieldError("quantity");
            }}
            placeholder={dict.enquiryForm.placeholders.quantity}
            className={getInputClass("quantity")}
          />
          {renderFieldError("quantity")}
        </div>

        {/* 9. Fabric GSM */}
        <div>
          <label htmlFor="gsm" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.gsm}
          </label>
          <input
            id="gsm"
            name="gsm"
            type="text"
            value={gsm}
            onChange={(e) => setGsm(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.gsm}
            className={inputClass}
          />
        </div>

        {/* 10. Fabric Width */}
        <div>
          <label htmlFor="width" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.width}
          </label>
          <input
            id="width"
            name="width"
            type="text"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.width}
            className={inputClass}
          />
        </div>

        {/* 11. Colour / Design Requirements */}
        <div>
          <label htmlFor="colourDesign" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.colourDesign}
          </label>
          <input
            id="colourDesign"
            name="colourDesign"
            type="text"
            value={colourDesign}
            onChange={(e) => setColourDesign(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.colourDesign}
            className={inputClass}
          />
        </div>

        {/* 12. Intended Fabric Application */}
        <div>
          <label htmlFor="application" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.application}
          </label>
          <input
            id="application"
            name="application"
            type="text"
            value={application}
            onChange={(e) => setApplication(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.application}
            className={inputClass}
          />
        </div>

        {/* 13. Destination Port */}
        <div className="sm:col-span-2">
          <label htmlFor="destinationPort" className="block text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.destinationPort}
          </label>
          <input
            id="destinationPort"
            name="destinationPort"
            type="text"
            value={destinationPort}
            onChange={(e) => setDestinationPort(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.destinationPort}
            className={inputClass}
          />
        </div>

        {/* 14. Additional Requirements */}
        <div className="sm:col-span-2">
          <label
            htmlFor="additionalRequirements"
            className="block text-xs font-bold text-[#0A2540]"
          >
            {dict.enquiryForm.labels.additionalRequirements}
          </label>
          <textarea
            id="additionalRequirements"
            name="additionalRequirements"
            rows={3}
            value={additionalRequirements}
            onChange={(e) => setAdditionalRequirements(e.target.value)}
            placeholder={dict.enquiryForm.placeholders.additionalRequirements}
            className={inputClass}
          />
        </div>

        {/* 15. Sample / Spec Upload */}
        <div className="sm:col-span-2">
          <label htmlFor="attachment" className="block cursor-pointer text-xs font-bold text-[#0A2540]">
            {dict.enquiryForm.labels.attachment}
          </label>
          <div
            className={`mt-1.5 flex items-center gap-3 rounded-xl border border-dashed bg-slate-50 px-4 py-3 ${
              fieldErrors.attachment ? "border-[#ED1C24]" : "border-slate-300"
            }`}
          >
            <FileUp className="h-5 w-5 shrink-0 text-[#0071BC]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <input
                id="attachment"
                name="attachment"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
                className="block w-full cursor-pointer text-xs text-slate-600 file:me-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#0A2540] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0071BC]"
              />
              <p className="mt-1 text-[11px] text-slate-500">{dict.enquiryForm.attachmentHint}</p>
            </div>
          </div>
          {renderFieldError("attachment")}
        </div>
      </div>

      {/* Privacy Notice Consent */}
      <div className="mt-6">
        <div className="flex items-start gap-3">
          <input
            id="privacyConsent"
            name="privacyConsent"
            type="checkbox"
            required
            aria-invalid={Boolean(fieldErrors.privacyConsent)}
            checked={privacyConsent}
            onChange={(e) => {
              setPrivacyConsent(e.target.checked);
              clearFieldError("privacyConsent");
            }}
            className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300 text-[#0071BC] focus:ring-[#0071BC]"
          />
          <label htmlFor="privacyConsent" className="cursor-pointer text-xs leading-relaxed text-slate-600">
            {dict.enquiryForm.labels.privacyConsent} <span className="text-[#ED1C24]">*</span>
          </label>
        </div>
        {renderFieldError("privacyConsent")}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {errorMsg}
        </div>
      ) : null}

      {TURNSTILE_SITE_KEY ? (
        <div className="mt-5">
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
            strategy="afterInteractive"
          />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />
        </div>
      ) : null}

      <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
        <span className="text-xs text-slate-500">{dict.enquiryForm.requiredNote}</span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-md bg-[#0A2540] px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-xs transition-colors hover:bg-[#0071BC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{dict.enquiryForm.submittingButton}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{dict.enquiryForm.submitButton}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
