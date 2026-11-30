"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems, PaginationBar } from "@/components/PaginationBar";
import { Database, Download, Lock, RefreshCw, Trash2, Upload, Users } from "lucide-react";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  type AdminUserItem,
  type ApiFetchFn,
  type NotifyFn,
  type RequestConfirmFn,
  type UploadFileAssetFn,
} from "./admin-types";
import { ADMIN_EMAIL_RE, formatApiError } from "./admin-session";
import { FieldErrorText, MediaUploadBox, PasswordInput, getAdminFieldCls } from "./AdminSharedUi";

interface SettingsTabProps {
  settings: Record<string, unknown>;
  setSettings: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  userRole: "OWNER" | "ADMIN" | "EDITOR";
  teamUsers: AdminUserItem[];
  setTeamUsers: React.Dispatch<React.SetStateAction<AdminUserItem[]>>;
  serverBackups: { filename: string; sizeBytes: number; modifiedAt: string }[];
  setServerBackups: React.Dispatch<
    React.SetStateAction<{ filename: string; sizeBytes: number; modifiedAt: string }[]>
  >;
  imageLibraryOptions: { label: string; urlPath: string }[];
  pdfLibraryOptions: { label: string; urlPath: string }[];
  apiFetch: ApiFetchFn;
  notify: NotifyFn;
  requestConfirm: RequestConfirmFn;
  uploadFileAsset: UploadFileAssetFn;
  uploadingField: string | null;
  triggerRevalidate: () => Promise<void>;
  downloadAuthenticatedFile: (
    apiPath: string,
    fallbackName: string,
    errMessage: string
  ) => Promise<boolean>;
  onRestoreComplete: () => Promise<void>;
}

export function SettingsTab({
  settings,
  setSettings,
  userRole,
  teamUsers,
  setTeamUsers,
  serverBackups,
  setServerBackups,
  imageLibraryOptions,
  pdfLibraryOptions,
  apiFetch,
  notify,
  requestConfirm,
  uploadFileAsset,
  uploadingField,
  triggerRevalidate,
  downloadAuthenticatedFile,
  onRestoreComplete,
}: SettingsTabProps) {
  const [pwdCurrent, setPwdCurrent] = useState("");
  const [pwdNew, setPwdNew] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [isDownloadingBackup, setIsDownloadingBackup] = useState(false);
  const [isTriggeringBackup, setIsTriggeringBackup] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [teamPage, setTeamPage] = useState(1);
  const teamBottomRef = useRef<HTMLDivElement>(null);
  const { pageItems: pagedTeamUsers, safePage: safeTeamPage } = paginateItems(
    teamUsers,
    teamPage,
    DEFAULT_PAGE_SIZE
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const clearFieldErr = (key: string) =>
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the file upload to finish before saving.", true);
      return;
    }
    const errs: Record<string, string> = {};
    const brandName = String(settings.brandName || "").trim();
    const establishedYear = Number(settings.establishedYear);
    const address = String(settings.address || "").trim();
    const primary = String(settings.primaryEmail || "").trim();
    const additional = String(settings.additionalEnquiryEmail || "").trim();
    const sender = String(settings.confirmationSenderEmail || "").trim();
    const replyToEmail = String(settings.customerReplyToEmail || "").trim();
    const whatsapp = String(settings.whatsapp || "").trim();
    if (brandName.length < 2) {
      errs.settingsBrandName = "Company brand name is required (min 2 characters).";
    }
    if (!Number.isInteger(establishedYear) || establishedYear < 1800 || establishedYear > 2100) {
      errs.settingsYear = "Enter a valid 4-digit established year.";
    }
    if (address.length < 5) {
      errs.settingsAddress = "Office & inspection facility address is required.";
    }
    if (!ADMIN_EMAIL_RE.test(primary)) {
      errs.settingsPrimaryEmail = "Enter a valid primary enquiry email address.";
    }
    if (!ADMIN_EMAIL_RE.test(additional)) {
      errs.settingsAdditionalEmail = "Enter a valid additional enquiry email address.";
    }
    if (!ADMIN_EMAIL_RE.test(sender)) {
      errs.settingsConfirmationEmail = "Enter a valid confirmation sender email address.";
    }
    if (replyToEmail && !ADMIN_EMAIL_RE.test(replyToEmail)) {
      errs.settingsReplyToEmail = "Enter a valid customer reply-to email address.";
    }
    if (!whatsapp) {
      errs.settingsWhatsapp = "Mobile / WhatsApp number is required.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      const payload = {
        ...settings,
        brandName,
        establishedYear,
        address,
        website: String(settings.website || "").trim(),
        primaryEmail: primary,
        additionalEnquiryEmail: additional,
        confirmationSenderEmail: sender,
        customerReplyToEmail: replyToEmail || primary,
        whatsapp,
        mobile: whatsapp,
      };
      const res = await apiFetch("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (res.success) {
        setSettings(payload);
        await triggerRevalidate();
        notify(typeof res.message === "string" ? res.message : "Company & SEO settings saved.");
      } else {
        notify(formatApiError(res, "Failed to save settings"), true);
      }
    } catch {
      notify("Unable to save settings.", true);
    } finally {
      setIsSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pwdCurrent) errs.pwdCurrent = "Current password is required.";
    if (!pwdNew) {
      errs.pwdNew = "New password is required.";
    } else if (pwdNew.length < 8) {
      errs.pwdNew = "New password must be at least 8 characters.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    try {
      const res = await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: pwdCurrent, newPassword: pwdNew }),
      });
      if (res.success) {
        notify("Password updated.");
        setPwdCurrent("");
        setPwdNew("");
      } else {
        notify(typeof res.error === "string" ? res.error : "Failed to update password", true);
      }
    } catch {
      notify("Unable to update password.", true);
    }
  }

  async function downloadBackupJson() {
    if (isDownloadingBackup) return;
    setIsDownloadingBackup(true);
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      const ok = await downloadAuthenticatedFile(
        "/admin/backup",
        `vaibhav-silks-backup-${stamp}.json`,
        "Unable to generate backup snapshot."
      );
      if (ok) notify("Full JSON backup downloaded.");
    } finally {
      setIsDownloadingBackup(false);
    }
  }

  async function triggerServerBackup() {
    if (isTriggeringBackup) return;
    setIsTriggeringBackup(true);
    try {
      const res = await apiFetch("/admin/backups", { method: "POST" });
      if (res.success) {
        setServerBackups(
          (res.snapshots as
            | { filename: string; sizeBytes: number; modifiedAt: string }[]
            | undefined) || []
        );
        notify(typeof res.message === "string" ? res.message : "Server backup snapshot saved.");
      } else {
        notify(formatApiError(res, "Unable to create server snapshot."), true);
      }
    } catch {
      notify("Unable to create server snapshot.", true);
    } finally {
      setIsTriggeringBackup(false);
    }
  }

  async function handleRestoreBackupFile(file: File) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      notify("Invalid JSON file selected for restore.", true);
      return;
    }

    requestConfirm(
      "Restore Website Backup?",
      `Restore categories, products, translations, settings, URL rules and enquiries from "${file.name}"? Admin team accounts will not be overwritten.`,
      "Restore Snapshot",
      async () => {
        setIsRestoringBackup(true);
        try {
          const res = await apiFetch("/admin/backup/restore", {
            method: "POST",
            body: JSON.stringify(parsed),
          });
          if (res.success) {
            await onRestoreComplete();
            await triggerRevalidate();
            notify(typeof res.message === "string" ? res.message : "Backup restored successfully.");
          } else {
            notify(formatApiError(res, "Failed to restore backup snapshot."), true);
          }
        } catch {
          notify("Unable to restore backup snapshot.", true);
        } finally {
          setIsRestoringBackup(false);
        }
      }
    );
  }

  async function createTeamUser(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const errs: Record<string, string> = {};
    if (newUserName.trim().length < 2) {
      errs.newUserName = "Full name is required (min 2 characters).";
    }
    if (!ADMIN_EMAIL_RE.test(newUserEmail.trim())) {
      errs.newUserEmail = "Valid team email address is required.";
    }
    if (newUserPassword.length < 8) {
      errs.newUserPassword = "Password must be at least 8 characters.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      const res = await apiFetch("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          role: newUserRole,
          password: newUserPassword,
        }),
      });
      if (res.success && res.user) {
        setTeamUsers((prev) => [...prev, res.user as AdminUserItem]);
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        notify(typeof res.message === "string" ? res.message : "Team user added.");
      } else {
        notify(formatApiError(res, "Unable to create team user"), true);
      }
    } catch {
      notify("Unable to create team user.", true);
    } finally {
      setIsSaving(false);
    }
  }

  async function updateTeamUser(
    userId: string,
    patch: { role?: "ADMIN" | "EDITOR"; isActive?: boolean }
  ) {
    try {
      const res = await apiFetch(`/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (res.success && res.user) {
        const updated = res.user as AdminUserItem;
        setTeamUsers((prev) => prev.map((u) => (u._id === userId ? updated : u)));
        notify(typeof res.message === "string" ? res.message : "Team user updated.");
      } else {
        notify(formatApiError(res, "Unable to update team user"), true);
      }
    } catch {
      notify("Unable to update team user.", true);
    }
  }

  function handleDeleteTeamUser(u: AdminUserItem) {
    requestConfirm(
      "Remove Team User?",
      `Revoke admin portal access for "${u.email}" (${u.role})?`,
      "Remove Access",
      async () => {
        const res = await apiFetch(`/admin/users/${u._id}`, { method: "DELETE" });
        if (res.success) {
          setTeamUsers((prev) => prev.filter((item) => item._id !== u._id));
          notify(typeof res.message === "string" ? res.message : `Removed "${u.email}".`);
        } else {
          notify(formatApiError(res, "Failed to remove team user"), true);
        }
      }
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-8">
        <h2 className="text-base font-bold text-[#0A2540]">
          Company Profile, GA4, Search Console &amp; Catalogue
        </h2>
        <p className="mt-1 mb-5 text-xs text-slate-500">
          Changes sync across footer, contact page, WhatsApp CTAs, JSON-LD structured data and Analytics.
        </p>

        <form onSubmit={saveSettings} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={ADMIN_LABEL_CLS}>Company Brand Name *</label>
              <input
                required
                aria-invalid={Boolean(formErrors.settingsBrandName)}
                value={String(settings.brandName || "")}
                onChange={(e) => {
                  setSettings({ ...settings, brandName: e.target.value });
                  clearFieldErr("settingsBrandName");
                }}
                placeholder="Vaibhav Silks"
                className={getAdminFieldCls(Boolean(formErrors.settingsBrandName))}
              />
              <FieldErrorText message={formErrors.settingsBrandName} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Established Year *</label>
              <input
                type="number"
                required
                aria-invalid={Boolean(formErrors.settingsYear)}
                value={String(settings.establishedYear || "")}
                onChange={(e) => {
                  setSettings({ ...settings, establishedYear: Number(e.target.value) });
                  clearFieldErr("settingsYear");
                }}
                placeholder="1990"
                className={getAdminFieldCls(Boolean(formErrors.settingsYear))}
              />
              <FieldErrorText message={formErrors.settingsYear} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Website Domain</label>
              <input
                value={String(settings.website || "")}
                onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                placeholder="https://www.vaibhavsilks.com"
                className={ADMIN_INPUT_CLS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Mobile / WhatsApp Number *</label>
              <input
                aria-invalid={Boolean(formErrors.settingsWhatsapp)}
                value={String(settings.whatsapp || "")}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    whatsapp: e.target.value,
                    mobile: e.target.value,
                  });
                  clearFieldErr("settingsWhatsapp");
                }}
                placeholder="e.g. +91 8000123187"
                className={getAdminFieldCls(Boolean(formErrors.settingsWhatsapp))}
              />
              <FieldErrorText message={formErrors.settingsWhatsapp} />
            </div>
            <div className="sm:col-span-2">
              <label className={ADMIN_LABEL_CLS}>Office &amp; Inspection Facility Address *</label>
              <textarea
                rows={2}
                required
                aria-invalid={Boolean(formErrors.settingsAddress)}
                value={String(settings.address || "")}
                onChange={(e) => {
                  setSettings({ ...settings, address: e.target.value });
                  clearFieldErr("settingsAddress");
                }}
                placeholder="580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002, Gujarat, INDIA"
                className={getAdminFieldCls(Boolean(formErrors.settingsAddress))}
              />
              <FieldErrorText message={formErrors.settingsAddress} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Primary Enquiry Email *</label>
              <input
                type="email"
                aria-invalid={Boolean(formErrors.settingsPrimaryEmail)}
                value={String(settings.primaryEmail || "")}
                onChange={(e) => {
                  setSettings({ ...settings, primaryEmail: e.target.value });
                  clearFieldErr("settingsPrimaryEmail");
                }}
                placeholder="sales@vaibhavsilks.com"
                className={getAdminFieldCls(Boolean(formErrors.settingsPrimaryEmail))}
              />
              <FieldErrorText message={formErrors.settingsPrimaryEmail} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Additional Enquiry Email *</label>
              <input
                type="email"
                aria-invalid={Boolean(formErrors.settingsAdditionalEmail)}
                value={String(settings.additionalEnquiryEmail || "")}
                onChange={(e) => {
                  setSettings({ ...settings, additionalEnquiryEmail: e.target.value });
                  clearFieldErr("settingsAdditionalEmail");
                }}
                placeholder="vaibhav@vaibhavsilks.com"
                className={getAdminFieldCls(Boolean(formErrors.settingsAdditionalEmail))}
              />
              <FieldErrorText message={formErrors.settingsAdditionalEmail} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Confirmation Sender Email *</label>
              <input
                type="email"
                aria-invalid={Boolean(formErrors.settingsConfirmationEmail)}
                value={String(settings.confirmationSenderEmail || "")}
                onChange={(e) => {
                  setSettings({ ...settings, confirmationSenderEmail: e.target.value });
                  clearFieldErr("settingsConfirmationEmail");
                }}
                placeholder="info@vaibhavsilks.com"
                className={getAdminFieldCls(Boolean(formErrors.settingsConfirmationEmail))}
              />
              <FieldErrorText message={formErrors.settingsConfirmationEmail} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Customer Reply-To Email</label>
              <input
                type="email"
                aria-invalid={Boolean(formErrors.settingsReplyToEmail)}
                value={String(settings.customerReplyToEmail || "")}
                onChange={(e) => {
                  setSettings({ ...settings, customerReplyToEmail: e.target.value });
                  clearFieldErr("settingsReplyToEmail");
                }}
                placeholder="sales@vaibhavsilks.com"
                className={getAdminFieldCls(Boolean(formErrors.settingsReplyToEmail))}
              />
              <FieldErrorText message={formErrors.settingsReplyToEmail} />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>GA4 Measurement ID</label>
              <input
                value={String(settings.gaMeasurementId || "")}
                onChange={(e) => setSettings({ ...settings, gaMeasurementId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className={ADMIN_INPUT_CLS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLS}>Google Search Console Token</label>
              <input
                value={String(settings.gscVerificationToken || "")}
                onChange={(e) =>
                  setSettings({ ...settings, gscVerificationToken: e.target.value })
                }
                placeholder="Verification meta token"
                className={ADMIN_INPUT_CLS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <MediaUploadBox
              label="Custom Brand Logo (Header & Footer)"
              value={String(settings.logoUrl || "")}
              accept="image/jpeg,image/png,image/webp,image/avif"
              isUploading={uploadingField === "settingsLogo"}
              helperText="PNG, WEBP, JPG, AVIF · Max 5 MB"
              libraryOptions={imageLibraryOptions}
              onSelectLibrary={(urlPath) => setSettings((prev) => ({ ...prev, logoUrl: urlPath }))}
              onFileSelect={(file) =>
                uploadFileAsset("settingsLogo", file, "brand", (urlPath) => {
                  setSettings((prev) => ({ ...prev, logoUrl: urlPath }));
                })
              }
              onClear={() =>
                requestConfirm(
                  "Remove Custom Brand Logo?",
                  "Revert to default brand mark? Click Save Company & SEO Settings afterward to apply.",
                  "Remove",
                  () => setSettings((prev) => ({ ...prev, logoUrl: null }))
                )
              }
            />
            <MediaUploadBox
              label="Homepage Hero Banner Image"
              value={String(settings.heroBannerUrl || "")}
              accept="image/jpeg,image/png,image/webp,image/avif"
              isUploading={uploadingField === "settingsHero"}
              helperText="Landscape photo · Max 5 MB"
              libraryOptions={imageLibraryOptions}
              onSelectLibrary={(urlPath) =>
                setSettings((prev) => ({ ...prev, heroBannerUrl: urlPath }))
              }
              onFileSelect={(file) =>
                uploadFileAsset("settingsHero", file, "hero", (urlPath) => {
                  setSettings((prev) => ({ ...prev, heroBannerUrl: urlPath }));
                })
              }
              onClear={() =>
                requestConfirm(
                  "Remove Hero Banner Image?",
                  "Remove the homepage hero banner photo? Click Save Company & SEO Settings afterward to apply.",
                  "Remove",
                  () => setSettings((prev) => ({ ...prev, heroBannerUrl: null }))
                )
              }
            />
          </div>

          <MediaUploadBox
            label="Approved Catalogue PDF"
            value={String(settings.approvedCataloguePdfUrl || "")}
            accept="application/pdf,.pdf"
            isPdf
            isUploading={uploadingField === "settingsPdf"}
            helperText="PDF document · Max 5 MB (click Save Company & SEO Settings after uploading)"
            libraryOptions={pdfLibraryOptions}
            onSelectLibrary={(urlPath) =>
              setSettings((prev) => ({ ...prev, approvedCataloguePdfUrl: urlPath }))
            }
            onFileSelect={(file) =>
              uploadFileAsset("settingsPdf", file, "catalogue", (urlPath) => {
                setSettings((prev) => ({ ...prev, approvedCataloguePdfUrl: urlPath }));
              })
            }
            onClear={() =>
              requestConfirm(
                "Remove Approved Catalogue PDF?",
                "Are you sure you want to remove the Approved Catalogue PDF? Click Save Company & SEO Settings afterward to apply.",
                "Remove",
                () => setSettings((prev) => ({ ...prev, approvedCataloguePdfUrl: null }))
              )
            }
          />

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-xl bg-[#F5821F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving..." : "Save Company, Brand & SEO Settings"}
          </button>
        </form>
      </section>

      <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-4 lg:self-start">
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-[#0A2540]">
            <Lock className="h-4 w-4 text-[#0071BC]" />
            <h3 className="text-base font-bold">Account Security</h3>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Rotate your administrator password regularly to keep company data secure.
          </p>
          <form onSubmit={changePassword} noValidate className="space-y-3">
            <PasswordInput
              id="pwdCurrent"
              label="Current Password *"
              value={pwdCurrent}
              onChange={(val) => {
                setPwdCurrent(val);
                clearFieldErr("pwdCurrent");
              }}
              error={formErrors.pwdCurrent}
              autoComplete="current-password"
              placeholder="Enter current password"
            />
            <PasswordInput
              id="pwdNew"
              label="New Password (min 8 chars) *"
              value={pwdNew}
              onChange={(val) => {
                setPwdNew(val);
                clearFieldErr("pwdNew");
              }}
              error={formErrors.pwdNew}
              minLength={8}
              autoComplete="new-password"
              placeholder="Enter new password (min 8 chars)"
            />
            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#0A2540] py-2.5 text-xs font-semibold text-white hover:bg-[#0071BC]"
            >
              Update Password
            </button>
          </form>
        </section>

        {userRole !== "EDITOR" ? (
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-[#0A2540]">
              <Database className="h-4 w-4 text-[#0071BC]" />
              <h3 className="text-base font-bold">Data Backup, Snapshots &amp; Restore</h3>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-slate-500">
              Download or trigger server snapshots of all products, categories, translations, settings, URL rules and enquiries. Automated daily snapshots keep up to 14 days on the server.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={isDownloadingBackup}
                onClick={downloadBackupJson}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0071BC] bg-[#0071BC]/5 py-2.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloadingBackup ? "Preparing Backup..." : "Download Full JSON"}</span>
              </button>

              <button
                type="button"
                disabled={isTriggeringBackup}
                onClick={triggerServerBackup}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isTriggeringBackup ? "animate-spin" : ""}`} />
                <span>{isTriggeringBackup ? "Saving Snapshot..." : "Save Server Snapshot"}</span>
              </button>
            </div>

            {serverBackups.length > 0 ? (
              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Recent Server Snapshots ({serverBackups.length})
                </p>
                {serverBackups.slice(0, 5).map((snap) => (
                  <div
                    key={snap.filename}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate font-mono text-[#0A2540]">{snap.filename}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void downloadAuthenticatedFile(
                          `/admin/backups/${encodeURIComponent(snap.filename)}`,
                          snap.filename,
                          "Unable to download snapshot."
                        )
                      }
                      className="shrink-0 cursor-pointer font-semibold text-[#0071BC] hover:underline"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {userRole === "OWNER" ? (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Restore from JSON Snapshot (Owner)
                </label>
                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#F5821F] hover:text-[#F5821F]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {isRestoringBackup
                      ? "Restoring Snapshot..."
                      : "Select Backup .JSON to Restore"}
                  </span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    disabled={isRestoringBackup}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void handleRestoreBackupFile(file);
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            ) : null}
          </section>
        ) : null}

        {userRole === "OWNER" ? (
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-[#0A2540]">
              <Users className="h-4 w-4 text-[#0071BC]" />
              <h3 className="text-base font-bold">Team Access &amp; Roles</h3>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-slate-500">
              Add staff Administrators or Catalog Editors so your team can update products and content independently.
            </p>
            <form onSubmit={createTeamUser} noValidate className="space-y-3 border-b border-slate-100 pb-4">
              <div>
                <label className={ADMIN_LABEL_CLS}>Staff Full Name *</label>
                <input
                  value={newUserName}
                  onChange={(e) => {
                    setNewUserName(e.target.value);
                    clearFieldErr("newUserName");
                  }}
                  placeholder="e.g. Export Manager"
                  className={getAdminFieldCls(Boolean(formErrors.newUserName))}
                />
                <FieldErrorText message={formErrors.newUserName} />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLS}>Staff Email *</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => {
                    setNewUserEmail(e.target.value);
                    clearFieldErr("newUserEmail");
                  }}
                  placeholder="team@vaibhavsilks.com"
                  className={getAdminFieldCls(Boolean(formErrors.newUserEmail))}
                />
                <FieldErrorText message={formErrors.newUserEmail} />
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLS}>Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as "ADMIN" | "EDITOR")}
                    className={ADMIN_INPUT_CLS}
                  >
                    <option value="EDITOR">EDITOR (Catalog &amp; CMS)</option>
                    <option value="ADMIN">ADMIN (Full Access)</option>
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLS}>Password *</label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => {
                      setNewUserPassword(e.target.value);
                      clearFieldErr("newUserPassword");
                    }}
                    placeholder="Min 8 chars"
                    className={getAdminFieldCls(Boolean(formErrors.newUserPassword))}
                  />
                </div>
              </div>
              <FieldErrorText message={formErrors.newUserPassword} />
              <button
                type="submit"
                disabled={isSaving}
                className="w-full cursor-pointer rounded-xl bg-[#F5821F] py-2.5 text-xs font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add Team User
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {pagedTeamUsers.map((u) => (
                <div
                  key={u._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#0A2540]">{u.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{u.email}</p>
                  </div>
                  {u.role === "OWNER" ? (
                    <span className="rounded-full bg-[#0A2540] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      OWNER
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          updateTeamUser(u._id, {
                            role: e.target.value as "ADMIN" | "EDITOR",
                          })
                        }
                        aria-label={`Role for ${u.email}`}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-[#0A2540]"
                      >
                        <option value="EDITOR">EDITOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => updateTeamUser(u._id, { isActive: !u.isActive })}
                        className={`cursor-pointer rounded-md px-2 py-1 text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {u.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTeamUser(u)}
                        aria-label={`Remove ${u.email}`}
                        className="cursor-pointer rounded-md p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div ref={teamBottomRef} className="-mx-4 mt-4 -mb-4 sm:-mx-6 sm:-mb-6">
              <PaginationBar
                variant="admin"
                currentPage={safeTeamPage}
                totalItems={teamUsers.length}
                pageSize={DEFAULT_PAGE_SIZE}
                onPageChange={(next) => {
                  setTeamPage(next);
                  teamBottomRef.current?.closest("section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
