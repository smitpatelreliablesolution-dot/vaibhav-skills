"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";
import { ADMIN_INPUT_CLS, ADMIN_LABEL_CLS, type LocaleItem } from "./admin-types";

export function getEmptyMessage(
  totalCount: number,
  emptyAllText: string,
  emptyFilteredText?: string
): string {
  return totalCount === 0 || !emptyFilteredText ? emptyAllText : emptyFilteredText;
}

export function MobileEmptyState({ message }: { message: string }) {
  return (
    <div className="px-4 py-10 text-center text-xs font-medium text-slate-500">
      {message}
    </div>
  );
}

export function DesktopEmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-xs font-medium text-slate-500">
        {message}
      </td>
    </tr>
  );
}

export function FieldErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs font-medium text-[#ED1C24]">
      {message}
    </p>
  );
}

export function getAdminFieldCls(hasError: boolean, extra = "") {
  return `${ADMIN_INPUT_CLS} ${extra}${hasError ? " !border-[#ED1C24] !ring-[#ED1C24]/15" : ""}`;
}

export interface MediaUploadBoxProps {
  label: string;
  value: string;
  accept: string;
  isPdf?: boolean;
  isUploading?: boolean;
  helperText?: string;
  libraryOptions?: { label: string; urlPath: string }[];
  onSelectLibrary?: (urlPath: string) => void;
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export function MediaUploadBox({
  label,
  value,
  accept,
  isPdf = false,
  isUploading = false,
  helperText,
  libraryOptions,
  onSelectLibrary,
  onFileSelect,
  onClear,
}: MediaUploadBoxProps) {
  const inputId = useId();
  const [previewFailedUrl, setPreviewFailedUrl] = useState<string | null>(null);
  const resolved = resolveMediaUrl(value) || value;
  const displayName = value ? value.split("/").pop() || value : "";
  const previewBroken = Boolean(resolved && resolved === previewFailedUrl);

  return (
    <div>
      <span className={ADMIN_LABEL_CLS}>{label}</span>
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
        {value ? (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              {isPdf ? (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#F5821F]">
                  <FileText className="h-5 w-5" />
                </div>
              ) : previewBroken ? (
                <Image
                  src="/brand/vaibhav-main-logo.svg"
                  alt={label}
                  width={44}
                  height={44}
                  unoptimized
                  className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                />
              ) : (
                <Image
                  key={resolved}
                  src={resolved}
                  alt={label}
                  width={44}
                  height={44}
                  unoptimized
                  className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                  onError={() => setPreviewFailedUrl(resolved)}
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#0A2540]" title={displayName}>
                  {displayName}
                </p>
                <a
                  href={resolved}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0071BC] hover:underline"
                >
                  <span>Preview</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto sm:justify-start">
              <label
                htmlFor={inputId}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
              >
                {isUploading ? "Uploading..." : "Replace"}
              </label>
              <button
                type="button"
                onClick={onClear}
                title={`Remove ${label}`}
                aria-label={`Remove ${label}`}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            className="flex cursor-pointer flex-col gap-2.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 transition-colors hover:border-[#0071BC] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0071BC]/10 text-[#0071BC]">
                <Upload className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#0A2540]">
                  {isUploading ? "Uploading file..." : isPdf ? "Upload PDF File" : "Choose Image File"}
                </p>
                <p className="text-[11px] leading-snug text-slate-500">
                  {helperText || (isPdf ? "PDF · Max 5 MB" : "JPG, PNG, WEBP, AVIF · Max 5 MB")}
                </p>
              </div>
            </div>
            <span className="shrink-0 self-end rounded-lg bg-[#0A2540] px-2.5 py-1 text-[11px] font-semibold text-white sm:self-auto">
              Browse
            </span>
          </label>
        )}
        <input
          id={inputId}
          type="file"
          accept={accept}
          disabled={isUploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) onFileSelect(f);
          }}
          className="hidden"
        />
        {libraryOptions && libraryOptions.length > 0 && onSelectLibrary ? (
          <select
            value={libraryOptions.some((opt) => opt.urlPath === value) ? value : ""}
            onChange={(e) => {
              if (e.target.value) onSelectLibrary(e.target.value);
            }}
            aria-label={`Select ${label} from uploaded media`}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#0071BC] focus:outline-none"
          >
            <option value="">Or pick from uploaded media ({libraryOptions.length})...</option>
            {libraryOptions.map((opt) => (
              <option key={opt.urlPath} value={opt.urlPath}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : null}
      </div>
    </div>
  );
}

export interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  required,
  minLength,
  autoComplete,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className={ADMIN_LABEL_CLS}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className={getAdminFieldCls(Boolean(error), "pe-10")}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 end-0 flex cursor-pointer items-center px-3 text-slate-400 transition-colors hover:text-[#0A2540]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <FieldErrorText message={error} />
    </div>
  );
}

export function LocaleTabsBar({
  locales,
  activeLocale,
  onSelectLocale,
  populatedLocales,
}: {
  locales: LocaleItem[];
  activeLocale: string;
  onSelectLocale: (code: string) => void;
  populatedLocales?: Set<string>;
}) {
  const list =
    locales.length > 0
      ? locales
      : [
          { code: "en", name: "English", nativeName: "English", dir: "ltr" as const },
          { code: "fr", name: "French", nativeName: "Français", dir: "ltr" as const },
          { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl" as const },
          { code: "es", name: "Spanish", nativeName: "Español", dir: "ltr" as const },
        ];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
      <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
        Editing Language Tab ({activeLocale.toUpperCase()})
      </p>
      <div className="flex flex-wrap gap-1.5">
        {list.map((l) => {
          const isActive = l.code === activeLocale;
          const hasData = populatedLocales?.has(l.code);
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => onSelectLocale(l.code)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "border-[#0071BC] bg-[#0071BC] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-[#0A2540] hover:border-[#0071BC]/50"
              }`}
            >
              <span className="uppercase">{l.code}</span>
              <span className={isActive ? "text-blue-100" : "text-slate-500"}>· {l.name}</span>
              {hasData ? (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-amber-300" : "bg-emerald-500"
                  }`}
                  title="Has translation content"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ActionIconButtons({
  itemName,
  onEdit,
  onDelete,
  alignRightMobile = false,
}: {
  itemName: string;
  onEdit?: () => void;
  onDelete?: () => void;
  alignRightMobile?: boolean;
}) {
  return (
    <div className={`flex items-center gap-1.5 ${alignRightMobile ? "justify-end sm:justify-start" : ""}`}>
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          title={`Edit ${itemName}`}
          aria-label={`Edit ${itemName}`}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#0071BC]/20 bg-[#0071BC]/8 text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          onClick={onDelete}
          title={`Delete ${itemName}`}
          aria-label={`Delete ${itemName}`}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
