"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Compass,
  Database,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  Inbox,
  Layers,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";
import { EmailLink, RichEmailText } from "@/components/EmailLink";
import {
  ADMIN_INPUT_CLS,
  ADMIN_LABEL_CLS,
  PATTERN_OPTIONS,
  STATUS_BADGE,
  type AdminStats,
  type AdminUserItem,
  type ApplicationHubItem,
  type CategoryItem,
  type CategoryLocaleData,
  type EmailLogItem,
  type EnquiryItem,
  type FinishedProductItem,
  type LocaleItem,
  type MediaItem,
  type ProductItem,
  type ProductLocaleData,
  type TabKey,
  type TranslationItem,
  type UrlRuleItem,
} from "@/components/admin/admin-types";
import {
  ActionIconButtons,
  DesktopEmptyRow,
  LocaleTabsBar,
  MediaUploadBox,
  MobileEmptyState,
  PasswordInput,
  getEmptyMessage,
} from "@/components/admin/AdminSharedUi";
import { FinishedProductsTab } from "@/components/admin/FinishedProductsTab";
import { ApplicationsTab } from "@/components/admin/ApplicationsTab";
import { PageContentEditor } from "@/components/admin/PageContentEditor";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const NAV_GROUPS: {
  group: string;
  items: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    group: "Operations",
    items: [{ key: "enquiries", label: "B2B Enquiries", icon: Inbox }],
  },
  {
    group: "Catalog & CMS",
    items: [
      { key: "products", label: "Products & Specs", icon: Package },
      { key: "categories", label: "Fabric Categories", icon: Layers },
      { key: "finished", label: "Finished Products", icon: Briefcase },
      { key: "applications", label: "Applications & Markets", icon: Compass },
      { key: "translations", label: "Site Content & Languages", icon: Globe },
      { key: "media", label: "Media & Brand Assets", icon: FolderOpen },
    ],
  },
  {
    group: "SEO & Infrastructure",
    items: [
      { key: "seo", label: "301 / 410 URL Rules", icon: RefreshCw },
      { key: "email", label: "Email & SPF/DKIM", icon: Mail },
      { key: "settings", label: "Company, Brand & Settings", icon: Settings },
    ],
  },
];

const EMPTY_PRODUCT_SPECS: Record<string, string> = {
  composition: "",
  gsm: "",
  width: "",
  weave: "",
  finish: "",
  colours: "",
  packing: "",
  moq: "",
  delivery: "",
};

const EMPTY_CATEGORY_LOCALE: CategoryLocaleData = {
  name: "",
  shortTagline: "",
  intro: "",
  seoTitle: "",
  seoH1: "",
  seoDescription: "",
  regionalCopy: "",
  verifiedNote: "",
};

const ADMIN_TOKEN_EVENT = "vs-admin-token-change";

function subscribeAdminToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(ADMIN_TOKEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ADMIN_TOKEN_EVENT, callback);
  };
}

function getClientAdminToken(): string | null {
  try {
    return localStorage.getItem("vs_admin_token") || "";
  } catch {
    return "";
  }
}

function getServerAdminToken(): string | null {
  return null;
}

function writeStoredAdminToken(nextToken: string) {
  try {
    if (nextToken) {
      localStorage.setItem("vs_admin_token", nextToken);
    } else {
      localStorage.removeItem("vs_admin_token");
    }
  } finally {
    window.dispatchEvent(new Event(ADMIN_TOKEN_EVENT));
  }
}

export default function AdminPortalPage() {
  const storedToken = useSyncExternalStore(
    subscribeAdminToken,
    getClientAdminToken,
    getServerAdminToken
  );
  const token = storedToken || "";
  const loadedTokenRef = useRef<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<"OWNER" | "ADMIN" | "EDITOR">("OWNER");
  const [loginEmail, setLoginEmail] = useState("admin@vaibhavsilks.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("enquiries");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isErr?: boolean } | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [enqFilter, setEnqFilter] = useState("");
  const [enqSearch, setEnqSearch] = useState("");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [prodSearch, setProdSearch] = useState("");
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<FinishedProductItem[]>([]);
  const [applications, setApplications] = useState<ApplicationHubItem[]>([]);
  const [locales, setLocales] = useState<LocaleItem[]>([]);
  const [translations, setTranslations] = useState<TranslationItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [rules, setRules] = useState<UrlRuleItem[]>([]);
  const [emailHealth, setEmailHealth] = useState<Record<string, unknown> | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [teamUsers, setTeamUsers] = useState<AdminUserItem[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [isDownloadingBackup, setIsDownloadingBackup] = useState(false);
  const [serverBackups, setServerBackups] = useState<
    { filename: string; sizeBytes: number; modifiedAt: string }[]
  >([]);
  const [isTriggeringBackup, setIsTriggeringBackup] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [bulkRuleText, setBulkRuleText] = useState("");
  const [isImportingRules, setIsImportingRules] = useState(false);

  // Product Form state (multilingual)
  const [editingProdSlug, setEditingProdSlug] = useState<string | null>(null);
  const [prodSlug, setProdSlug] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodCat, setProdCat] = useState("satin");
  const [prodCross, setProdCross] = useState("satin");
  const [prodSort, setProdSort] = useState("105");
  const [prodPattern, setProdPattern] = useState("satin");
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodActive, setProdActive] = useState(true);
  const [prodRegionalMarkets, setProdRegionalMarkets] = useState("");
  const [prodImgMain, setProdImgMain] = useState("");
  const [prodImgTexture, setProdImgTexture] = useState("");
  const [prodImgDrape, setProdImgDrape] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [prodLocale, setProdLocale] = useState("en");
  const [prodTranslations, setProdTranslations] = useState<Record<string, ProductLocaleData>>({
    en: { shortSummary: "", description: "", seoDescription: "", specs: { ...EMPTY_PRODUCT_SPECS }, applications: [] },
  });
  const [prodAppsDraft, setProdAppsDraft] = useState<Record<string, string>>({});

  // Category Form state (Create / Edit / Delete + multilingual)
  const [catEditingSlug, setCatEditingSlug] = useState<string | null>(null);
  const [catSlug, setCatSlug] = useState("");
  const [catSortOrder, setCatSortOrder] = useState("14");
  const [catPattern, setCatPattern] = useState("satin");
  const [catActive, setCatActive] = useState(true);
  const [catImg, setCatImg] = useState("");
  const [catQualities, setCatQualities] = useState("");
  const [catRelatedFinished, setCatRelatedFinished] = useState("");
  const [catLocale, setCatLocale] = useState("en");
  const [catTranslations, setCatTranslations] = useState<Record<string, CategoryLocaleData>>({
    en: { ...EMPTY_CATEGORY_LOCALE },
  });

  // Media Form state
  const [mediaKind, setMediaKind] = useState("fabric");
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  // Rule Form state
  const [ruleSource, setRuleSource] = useState("");
  const [ruleTarget, setRuleTarget] = useState("");
  const [ruleType, setRuleType] = useState<"REDIRECT" | "GONE_SPAM">("REDIRECT");

  // Password form state
  const [pwdCurrent, setPwdCurrent] = useState("");
  const [pwdNew, setPwdNew] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    kind?: "delete" | "logout";
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const mainRef = useRef<HTMLElement>(null);

  const ADMIN_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const clearFieldErr = useCallback((key: string) => {
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const renderErr = (key: string) =>
    formErrors[key] ? (
      <p role="alert" className="mt-1 text-xs font-medium text-[#ED1C24]">
        {formErrors[key]}
      </p>
    ) : null;

  const getFieldCls = (key: string, extra = "") =>
    `w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0071BC] focus:ring-2 focus:ring-[#0071BC]/15 focus:outline-none ${extra}${
      formErrors[key] ? " !border-[#ED1C24] !ring-[#ED1C24]/15" : ""
    }`;

  useEffect(() => {
    if (!deleteConfirm) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && !isDeleting) {
        setDeleteConfirm(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteConfirm, isDeleting]);

  function requestConfirm(
    title: string,
    message: string,
    confirmLabel: string,
    onConfirm: () => Promise<void> | void,
    kind: "delete" | "logout" = "delete"
  ) {
    setDeleteConfirm({ title, message, confirmLabel, kind, onConfirm });
  }

  async function handleConfirmDelete() {
    if (!deleteConfirm || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteConfirm.onConfirm();
      setDeleteConfirm(null);
    } finally {
      setIsDeleting(false);
    }
  }

  const notify = useCallback((text: string, isErr = false) => {
    setStatusMsg({ text, isErr });
    setTimeout(() => setStatusMsg(null), 5000);
  }, []);

  const formatApiError = useCallback((res: Record<string, unknown>, fallback: string) => {
    const base = typeof res.error === "string" ? res.error : fallback;
    const fieldErrors = (res.details as { fieldErrors?: Record<string, string[]> } | undefined)
      ?.fieldErrors;
    if (!fieldErrors) return base;
    const parts = Object.entries(fieldErrors)
      .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`);
    return parts.length > 0 ? `${base} (${parts.join("; ")})` : base;
  }, []);

  const triggerRevalidate = useCallback(async () => {
    try {
      await fetch("/api/revalidate", {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      // Cache revalidation failure is non-fatal
    }
  }, []);

  const apiFetch = useCallback(
    async (path: string, options: RequestInit = {}, overrideToken?: string) => {
      const activeTok = overrideToken ?? token;
      const headers: Record<string, string> = {
        ...((options.headers as Record<string, string>) || {}),
      };
      if (activeTok) headers.Authorization = `Bearer ${activeTok}`;
      if (!(options.body instanceof FormData) && options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
      }
      const res = await fetch(`${API_BASE}/api/v1${path}`, { ...options, headers });
      if (res.status === 401) {
        loadedTokenRef.current = null;
        writeStoredAdminToken("");
        throw new Error("Session expired");
      }
      return (await res.json()) as Record<string, unknown>;
    },
    [token]
  );

  const refreshCatalogData = useCallback(async () => {
    try {
      const [prods, cats, fin, apps, trans] = await Promise.all([
        apiFetch("/admin/products"),
        apiFetch("/admin/categories"),
        apiFetch("/admin/finished-products"),
        apiFetch("/admin/applications"),
        apiFetch("/admin/translations"),
      ]);
      if (prods.success) setProducts((prods.products as ProductItem[] | undefined) || []);
      if (cats.success) setCategories((cats.categories as CategoryItem[] | undefined) || []);
      if (fin.success)
        setFinishedProducts((fin.finishedProducts as FinishedProductItem[] | undefined) || []);
      if (apps.success)
        setApplications((apps.applications as ApplicationHubItem[] | undefined) || []);
      if (trans.success) setTranslations((trans.translations as TranslationItem[] | undefined) || []);
    } catch {
      // Ignore transient refresh failure
    }
  }, [apiFetch]);

  const loadAll = useCallback(
    async (overrideToken?: string) => {
      const [
        dash,
        enq,
        prods,
        cats,
        fin,
        apps,
        trans,
        locs,
        med,
        rul,
        health,
        logs,
        setData,
        usersRes,
        backupsRes,
      ] = await Promise.all([
        apiFetch("/admin/dashboard", {}, overrideToken),
        apiFetch("/admin/enquiries", {}, overrideToken),
        apiFetch("/admin/products", {}, overrideToken),
        apiFetch("/admin/categories", {}, overrideToken),
        apiFetch("/admin/finished-products", {}, overrideToken),
        apiFetch("/admin/applications", {}, overrideToken),
        apiFetch("/admin/translations", {}, overrideToken),
        apiFetch("/admin/locales", {}, overrideToken),
        apiFetch("/admin/media", {}, overrideToken),
        apiFetch("/admin/url-rules", {}, overrideToken),
        apiFetch("/admin/email-health", {}, overrideToken),
        apiFetch("/admin/email-logs", {}, overrideToken),
        apiFetch("/admin/settings", {}, overrideToken),
        apiFetch("/admin/users", {}, overrideToken).catch(
          () => ({ success: false }) as Record<string, unknown>
        ),
        apiFetch("/admin/backups", {}, overrideToken).catch(
          () => ({ success: false }) as Record<string, unknown>
        ),
      ]);
      if (dash.success) setStats((dash.stats as AdminStats | undefined) ?? null);
      if (enq.success) setEnquiries((enq.enquiries as EnquiryItem[] | undefined) || []);
      if (prods.success) setProducts((prods.products as ProductItem[] | undefined) || []);
      if (cats.success) setCategories((cats.categories as CategoryItem[] | undefined) || []);
      if (fin.success)
        setFinishedProducts((fin.finishedProducts as FinishedProductItem[] | undefined) || []);
      if (apps.success)
        setApplications((apps.applications as ApplicationHubItem[] | undefined) || []);
      if (trans.success) setTranslations((trans.translations as TranslationItem[] | undefined) || []);
      if (locs.success) setLocales((locs.locales as LocaleItem[] | undefined) || []);
      if (med.success) setMedia((med.media as MediaItem[] | undefined) || []);
      if (rul.success) setRules((rul.rules as UrlRuleItem[] | undefined) || []);
      if (health.success)
        setEmailHealth((health.configuration as Record<string, unknown> | undefined) || null);
      if (logs.success) setEmailLogs((logs.logs as EmailLogItem[] | undefined) || []);
      if (setData.success) setSettings((setData.settings as Record<string, unknown> | undefined) || {});
      if (usersRes.success) setTeamUsers((usersRes.users as AdminUserItem[] | undefined) || []);
      if (backupsRes.success) {
        setServerBackups(
          (backupsRes.snapshots as
            | { filename: string; sizeBytes: number; modifiedAt: string }[]
            | undefined) || []
        );
      }
    },
    [apiFetch]
  );

  useEffect(() => {
    if (!token || !API_BASE) return;
    if (loadedTokenRef.current === token) return;
    let cancelled = false;
    (async () => {
      try {
        const [meRes] = await Promise.all([
          fetch(`${API_BASE}/api/v1/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()),
          loadAll(token),
        ]);
        if (cancelled) return;
        if (meRes?.success && meRes.user?.email) {
          loadedTokenRef.current = token;
          setUserEmail(meRes.user.email);
          if (meRes.user.role) setUserRole(meRes.user.role);
        } else {
          loadedTokenRef.current = null;
          writeStoredAdminToken("");
        }
      } catch {
        if (!cancelled) {
          loadedTokenRef.current = null;
          writeStoredAdminToken("");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, loadAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const errs: Record<string, string> = {};
    if (!loginEmail.trim()) {
      errs.loginEmail = "Admin email address is required.";
    } else if (!ADMIN_EMAIL_RE.test(loginEmail.trim())) {
      errs.loginEmail = "Please enter a valid email address.";
    }
    if (!loginPassword) {
      errs.loginPassword = "Password is required.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    if (!API_BASE) {
      setLoginError("NEXT_PUBLIC_API_URL is not configured in .env.local.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      const data = await res.json();
      if (!data.success) {
        setLoginError(data.error || "Invalid credentials");
        return;
      }
      loadedTokenRef.current = data.token;
      writeStoredAdminToken(data.token);
      setUserEmail(data.user.email);
      if (data.user.role) setUserRole(data.user.role);
      await loadAll(data.token);
    } catch {
      setLoginError("Unable to reach Backend API server.");
    }
  }

  function handleLogout() {
    loadedTokenRef.current = null;
    writeStoredAdminToken("");
    setUserEmail("");
    setLoginPassword("");
    setFormErrors({});
  }

  async function updateEnquiryStatus(id: string, status: string) {
    try {
      const res = await apiFetch(`/admin/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, status: status as EnquiryItem["status"] } : item
          )
        );
        notify(String(res.message || `Updated enquiry to ${status}`));
      } else {
        notify(formatApiError(res, "Failed to update enquiry"), true);
      }
    } catch {
      notify("Unable to update enquiry.", true);
    }
  }

  function handleDeleteEnquiry(e: EnquiryItem) {
    requestConfirm(
      "Delete B2B Enquiry?",
      `Are you sure you want to permanently delete enquiry "${e.referenceId}" from ${e.companyName}?`,
      "Delete Enquiry",
      async () => {
        const res = await apiFetch(`/admin/enquiries/${e._id}`, { method: "DELETE" });
        if (res.success) {
          setEnquiries((prev) => prev.filter((item) => item._id !== e._id));
          notify(String(res.message || `Enquiry "${e.referenceId}" deleted.`));
        } else {
          notify(formatApiError(res, "Failed to delete enquiry"), true);
        }
      }
    );
  }

  async function saveEnquiryNotes(id: string, internalNotes: string) {
    try {
      const res = await apiFetch(`/admin/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ internalNotes }),
      });
      if (res.success) {
        setEnquiries((prev) =>
          prev.map((item) => (item._id === id ? { ...item, internalNotes } : item))
        );
        notify(typeof res.message === "string" ? res.message : "Notes saved.");
      } else {
        notify(formatApiError(res, "Failed to save notes"), true);
      }
    } catch {
      notify("Unable to save notes.", true);
    }
  }

  async function downloadAuthenticatedFile(
    apiPath: string,
    fallbackName: string,
    errMessage: string
  ): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/api/v1${apiPath}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        notify(errMessage, true);
        return false;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fallbackName;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch {
      notify(errMessage, true);
      return false;
    }
  }

  function downloadAttachment(id: string, name?: string) {
    void downloadAuthenticatedFile(
      `/admin/enquiries/${id}/attachment`,
      name || "attachment",
      "Attachment not found"
    );
  }

  async function exportEnquiriesCsv() {
    const stamp = new Date().toISOString().slice(0, 10);
    const qs = enqFilter ? `?status=${encodeURIComponent(enqFilter)}` : "";
    const ok = await downloadAuthenticatedFile(
      `/admin/enquiries/export${qs}`,
      `vaibhav-enquiries-${stamp}.csv`,
      "Unable to export enquiries CSV."
    );
    if (ok) notify("Enquiries CSV exported.");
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
            await loadAll();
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

  async function importBulkRules(e: React.FormEvent) {
    e.preventDefault();
    if (isImportingRules) return;
    const lines = bulkRuleText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    if (lines.length === 0) {
      notify("Paste at least one URL line (e.g. /old-page -> /fabrics or /spam-url).", true);
      return;
    }

    const parsedRules: {
      sourcePath: string;
      targetPath: string | null;
      statusCode: 301 | 410;
      ruleType: "REDIRECT" | "GONE_SPAM";
    }[] = [];

    for (const line of lines) {
      const parts = line.includes("->")
        ? line.split("->")
        : line.includes(",")
          ? line.split(",")
          : line.split(/\s+/);
      const sourcePath = (parts[0] || "").trim();
      const second = (parts[1] || "").trim();
      if (!sourcePath.startsWith("/")) continue;

      if (!second || second === "410" || second.toUpperCase() === "GONE") {
        parsedRules.push({
          sourcePath,
          targetPath: null,
          statusCode: 410,
          ruleType: "GONE_SPAM",
        });
      } else {
        parsedRules.push({
          sourcePath,
          targetPath: second,
          statusCode: 301,
          ruleType: "REDIRECT",
        });
      }
    }

    if (parsedRules.length === 0) {
      notify('No valid lines found. Each path must start with "/".', true);
      return;
    }

    setIsImportingRules(true);
    try {
      const res = await apiFetch("/admin/url-rules/bulk", {
        method: "POST",
        body: JSON.stringify({ rules: parsedRules }),
      });
      if (res.success) {
        if (Array.isArray(res.rules)) {
          setRules(res.rules as UrlRuleItem[]);
        }
        setBulkRuleText("");
        await triggerRevalidate();
        notify(
          typeof res.message === "string"
            ? res.message
            : `Imported ${parsedRules.length} URL rules.`
        );
      } else {
        notify(formatApiError(res, "Bulk import failed."), true);
      }
    } catch {
      notify("Unable to import bulk URL rules.", true);
    } finally {
      setIsImportingRules(false);
    }
  }

  async function uploadFileAsset(
    fieldKey: string,
    file: File,
    assetKind: "fabric" | "catalogue" | "facility" | "brand" | "hero",
    onSuccessUrl: (urlPath: string) => void
  ) {
    if (uploadingField) return;
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("assetKind", assetKind);
      fd.append("file", file);
      const res = await apiFetch("/admin/media", { method: "POST", body: fd });
      if (res.success && typeof res.urlPath === "string") {
        setMedia((prev) => [
          {
            filename: String(res.filename || file.name),
            originalName: file.name,
            assetKind,
            urlPath: res.urlPath as string,
            sizeBytes: file.size,
          },
          ...prev,
        ]);
        onSuccessUrl(res.urlPath);
        notify(`Uploaded "${file.name}" successfully.`);
      } else {
        notify(formatApiError(res, "File upload failed"), true);
      }
    } catch {
      notify("Upload failed.", true);
    } finally {
      setUploadingField(null);
    }
  }

  function mapApiFieldErrors(
    res: Record<string, unknown>,
    keyMap: Record<string, string> = {}
  ): Record<string, string> {
    const fieldErrors = (res.details as { fieldErrors?: Record<string, string[]> } | undefined)
      ?.fieldErrors;
    if (!fieldErrors) return {};
    const next: Record<string, string> = {};
    for (const [field, msgs] of Object.entries(fieldErrors)) {
      if (Array.isArray(msgs) && msgs.length > 0) {
        next[keyMap[field] || field] = msgs[0];
      }
    }
    return next;
  }

  function scrollAdminToTop() {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function clearProductForm() {
    setFormErrors({});
    setEditingProdSlug(null);
    setProdSlug("");
    setProdName("");
    setProdCat("satin");
    setProdCross("satin");
    setProdSort("105");
    setProdPattern("satin");
    setProdFeatured(false);
    setProdActive(true);
    setProdRegionalMarkets("");
    setProdImgMain("");
    setProdImgTexture("");
    setProdImgDrape("");
    setProdLocale("en");
    setProdTranslations({
      en: {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      },
    });
    setProdAppsDraft({});
  }

  function updateProdLocaleField(
    field: "shortSummary" | "description" | "seoDescription",
    value: string
  ) {
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          [field]: value,
        },
      };
    });
    if (prodLocale === "en") {
      if (field === "shortSummary") clearFieldErr("prodSummary");
      if (field === "description") clearFieldErr("prodDesc");
    }
  }

  function updateProdSpecField(specKey: string, value: string) {
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          specs: {
            ...(current.specs || {}),
            [specKey]: value,
          },
        },
      };
    });
  }

  function updateProdAppsRaw(value: string) {
    setProdAppsDraft((prev) => ({ ...prev, [prodLocale]: value }));
    const parsedApps = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setProdTranslations((prev) => {
      const current = prev[prodLocale] || {
        shortSummary: "",
        description: "",
        seoDescription: "",
        specs: { ...EMPTY_PRODUCT_SPECS },
        applications: [],
      };
      return {
        ...prev,
        [prodLocale]: {
          ...current,
          applications: parsedApps,
        },
      };
    });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the image upload to finish before saving.", true);
      return;
    }
    const cleanSlug = (prodSlug.trim() || prodName.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const enData = prodTranslations.en || {};
    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.prodSlug = "Canonical slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (prodName.trim().length < 2) {
      errs.prodName = "Trade name must be at least 2 characters.";
    }
    if (prodCat.trim().length < 2) {
      errs.prodCat = "Canonical category slug is required.";
    }
    if (
      prodSort.trim() === "" ||
      !Number.isInteger(Number(prodSort)) ||
      Number(prodSort) < 0
    ) {
      errs.prodSort = "Sort number must be 0 or greater.";
    }
    if (prodPattern.trim().length < 2) {
      errs.prodPattern = "Weave / pattern theme is required (min 2 characters).";
    }
    if (!String(enData.shortSummary || "").trim()) {
      errs.prodSummary = "English short summary is required.";
    }
    if (!String(enData.description || "").trim()) {
      errs.prodDesc = "English full description is required.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      setProdSlug(cleanSlug);
      const existing = products.find((p) => p.slug === cleanSlug);
      const mergedRaw: Record<string, ProductLocaleData> = {
        ...(existing?.translations || {}),
        ...prodTranslations,
      };
      const enSpecs = mergedRaw.en?.specs || {};
      const translationsPayload: Record<string, ProductLocaleData> = {};
      for (const [locCode, locVal] of Object.entries(mergedRaw)) {
        const specsObj = locVal?.specs || {};
        const appsList = (locVal?.applications || []).map((s) => s.trim()).filter(Boolean);
        if (locCode === "en") {
          translationsPayload.en = {
            ...(locVal || {}),
            shortSummary: String(locVal?.shortSummary || "").trim(),
            description: String(locVal?.description || "").trim(),
            ...(String(locVal?.seoDescription || "").trim()
              ? { seoDescription: String(locVal?.seoDescription || "").trim() }
              : {}),
            specs: {
              composition: String(enSpecs.composition || "").trim() || "Confirmed per master sheet",
              gsm: String(enSpecs.gsm || "").trim() || "Per buyer spec",
              width: String(enSpecs.width || "").trim() || "44 in / 58 in range",
              weave: String(enSpecs.weave || "").trim() || "Woven",
              finish: String(enSpecs.finish || "").trim() || "Solid-dyed / printed",
              colours: String(enSpecs.colours || "").trim() || "Custom shade card",
              packing: String(enSpecs.packing || "").trim() || "Export roll / bale",
              moq: String(enSpecs.moq || "").trim() || "Confirmed on quotation",
              delivery: String(enSpecs.delivery || "").trim() || "Order-specific",
            },
            applications: appsList,
          };
        } else {
          const cleanSpecs: Record<string, string> = {};
          for (const [sk, sv] of Object.entries(specsObj)) {
            if (String(sv || "").trim()) cleanSpecs[sk] = String(sv).trim();
          }
          const summaryStr = String(locVal?.shortSummary || "").trim();
          const descStr = String(locVal?.description || "").trim();
          const seoDescStr = String(locVal?.seoDescription || "").trim();
          if (
            summaryStr ||
            descStr ||
            seoDescStr ||
            Object.keys(cleanSpecs).length > 0 ||
            appsList.length > 0
          ) {
            translationsPayload[locCode] = {
              ...(summaryStr ? { shortSummary: summaryStr } : {}),
              ...(descStr ? { description: descStr } : {}),
              ...(seoDescStr ? { seoDescription: seoDescStr } : {}),
              ...(Object.keys(cleanSpecs).length > 0 ? { specs: cleanSpecs } : {}),
              ...(appsList.length > 0 ? { applications: appsList } : {}),
            };
          }
        }
      }

      const payload: ProductItem = {
        slug: cleanSlug,
        tradeName: prodName.trim(),
        canonicalCategorySlug: prodCat.trim().toLowerCase(),
        crossLinkedCategories: prodCross
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sortNumber: Number(prodSort),
        pattern: prodPattern.trim() || prodCat.trim(),
        isFeaturedDemo: prodFeatured,
        isActive: prodActive,
        regionalMarkets: prodRegionalMarkets
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: {
          ...(prodImgMain.trim() ? { main: prodImgMain.trim() } : {}),
          ...(prodImgTexture.trim() ? { texture: prodImgTexture.trim() } : {}),
          ...(prodImgDrape.trim() ? { drape: prodImgDrape.trim() } : {}),
        },
        translations: translationsPayload,
      };
      const res = await apiFetch("/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.success) {
        const updatedItem = (res.product as ProductItem | undefined) || payload;
        setProducts((prev) => {
          const exists = prev.some((p) => p.slug === updatedItem.slug);
          const next = exists
            ? prev.map((p) => (p.slug === updatedItem.slug ? updatedItem : p))
            : [...prev, updatedItem];
          return [...next].sort((a, b) => (a.sortNumber ?? 0) - (b.sortNumber ?? 0));
        });
        setEditingProdSlug(updatedItem.slug);
        await triggerRevalidate();
        const successMsg =
          typeof res.message === "string"
            ? res.message
            : typeof res.duplicateSortWarning === "string"
              ? res.duplicateSortWarning
              : "Product saved & published.";
        notify(successMsg);
      } else {
        const mapped = mapApiFieldErrors(res, {
          slug: "prodSlug",
          tradeName: "prodName",
          canonicalCategorySlug: "prodCat",
          sortNumber: "prodSort",
          pattern: "prodPattern",
        });
        if (Object.keys(mapped).length > 0) setFormErrors(mapped);
        notify(formatApiError(res, "Failed to save product"), true);
      }
    } catch {
      notify("Network error while saving product.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function loadProductForEdit(p: ProductItem) {
    setFormErrors({});
    const nextTranslations: Record<string, ProductLocaleData> = {};
    const nextAppsDraft: Record<string, string> = {};
    for (const [locCode, locVal] of Object.entries(p.translations || {})) {
      const apps = [...(locVal?.applications || [])];
      nextTranslations[locCode] = {
        shortSummary: locVal?.shortSummary || "",
        description: locVal?.description || "",
        seoDescription: locVal?.seoDescription || "",
        specs: { ...(locVal?.specs || {}) },
        applications: apps,
      };
      nextAppsDraft[locCode] = apps.join(", ");
    }
    const enT = nextTranslations.en || {};
    nextTranslations.en = {
      shortSummary: enT.shortSummary || "",
      description: enT.description || "",
      seoDescription: enT.seoDescription || "",
      specs: { ...EMPTY_PRODUCT_SPECS, ...(enT.specs || {}) },
      applications: [...(enT.applications || [])],
    };

    setEditingProdSlug(p.slug);
    setProdSlug(p.slug);
    setProdName(p.tradeName);
    setProdCat(p.canonicalCategorySlug);
    setProdCross((p.crossLinkedCategories || []).join(", "));
    setProdSort(String(p.sortNumber ?? 100));
    setProdPattern(p.pattern);
    setProdFeatured(Boolean(p.isFeaturedDemo));
    setProdActive(p.isActive !== false);
    setProdRegionalMarkets((p.regionalMarkets || []).join(", "));
    setProdImgMain(p.images?.main || "");
    setProdImgTexture(p.images?.texture || "");
    setProdImgDrape(p.images?.drape || "");
    setProdTranslations(nextTranslations);
    setProdAppsDraft(nextAppsDraft);
    setProdLocale("en");
    scrollAdminToTop();
  }

  function handleDeleteProduct(p: ProductItem) {
    requestConfirm(
      "Delete Product?",
      `Are you sure you want to permanently delete "${p.tradeName}" (${p.slug})? This action cannot be undone.`,
      "Delete Product",
      async () => {
        const res = await apiFetch(`/admin/products/${p.slug}`, {
          method: "DELETE",
        });
        if (res.success) {
          setProducts((prev) => prev.filter((item) => item.slug !== p.slug));
          if (editingProdSlug === p.slug) {
            clearProductForm();
          }
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted product ${p.slug}`);
        } else {
          notify(formatApiError(res, "Failed to delete product"), true);
        }
      }
    );
  }

  function clearCategoryForm() {
    setFormErrors({});
    setCatEditingSlug(null);
    setCatSlug("");
    setCatSortOrder(String(categories.length + 1));
    setCatPattern("satin");
    setCatActive(true);
    setCatImg("");
    setCatQualities("");
    setCatRelatedFinished("");
    setCatLocale("en");
    setCatTranslations({ en: { ...EMPTY_CATEGORY_LOCALE } });
  }

  function selectCategoryForEdit(c: CategoryItem) {
    setFormErrors({});
    const nextTrans: Record<string, CategoryLocaleData> = {};
    const verifiedMap = c.verifiedNote && typeof c.verifiedNote === "object" ? c.verifiedNote : {};
    const allLocs = new Set([
      "en",
      ...Object.keys(c.translations || {}),
      ...Object.keys(verifiedMap),
    ]);
    for (const locCode of allLocs) {
      const t = c.translations?.[locCode] || {};
      nextTrans[locCode] = {
        ...EMPTY_CATEGORY_LOCALE,
        ...t,
        verifiedNote: t.verifiedNote || String(verifiedMap[locCode] || ""),
      };
    }

    setCatEditingSlug(c.slug);
    setCatSlug(c.slug);
    setCatSortOrder(String(c.sortOrder ?? 14));
    setCatPattern(c.pattern || "satin");
    setCatActive(c.isActive !== false);
    setCatImg(c.images?.main || "");
    setCatQualities((c.listedQualities || []).join(", "));
    setCatRelatedFinished((c.relatedFinishedSlugs || []).join(", "));
    setCatTranslations(nextTrans);
    setCatLocale("en");
    scrollAdminToTop();
  }

  function updateCatLocaleField(field: keyof CategoryLocaleData, value: string) {
    setCatTranslations((prev) => ({
      ...prev,
      [catLocale]: {
        ...(prev[catLocale] || EMPTY_CATEGORY_LOCALE),
        [field]: value,
      },
    }));
    if (catLocale === "en" && field === "name") {
      clearFieldErr("catNameEn");
    }
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    if (uploadingField) {
      notify("Please wait for the image upload to finish before saving.", true);
      return;
    }
    const rawSlug = catEditingSlug || catSlug.trim();
    const cleanSlug = rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const errs: Record<string, string> = {};
    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      errs.catSlug = "Valid category slug is required (lowercase letters, numbers and hyphens only).";
    }
    if (
      catSortOrder.trim() === "" ||
      !Number.isInteger(Number(catSortOrder)) ||
      Number(catSortOrder) < 0
    ) {
      errs.catSortOrder = "Sort order must be 0 or greater.";
    }
    if (String(catTranslations.en?.name || "").trim().length < 2) {
      errs.catNameEn = "English category name is required (min 2 characters).";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      const existing = categories.find((c) => c.slug === cleanSlug);
      const mergedTrans: Record<string, CategoryLocaleData> = {
        ...(existing?.translations || {}),
        ...catTranslations,
      };
      const verifiedNoteMap: Record<string, string> = {};
      const cleanTranslations: Record<string, CategoryLocaleData> = {};

      for (const [locCode, locVal] of Object.entries(mergedTrans)) {
        const note = String(locVal?.verifiedNote || "").trim();
        if (note) verifiedNoteMap[locCode] = note;
        const entry: CategoryLocaleData = {
          ...(String(locVal?.name || "").trim() ? { name: String(locVal?.name).trim() } : {}),
          ...(String(locVal?.shortTagline || "").trim()
            ? { shortTagline: String(locVal?.shortTagline).trim() }
            : {}),
          ...(String(locVal?.intro || "").trim() ? { intro: String(locVal?.intro).trim() } : {}),
          ...(String(locVal?.seoTitle || "").trim()
            ? { seoTitle: String(locVal?.seoTitle).trim() }
            : {}),
          ...(String(locVal?.seoH1 || "").trim() ? { seoH1: String(locVal?.seoH1).trim() } : {}),
          ...(String(locVal?.seoDescription || "").trim()
            ? { seoDescription: String(locVal?.seoDescription).trim() }
            : {}),
          ...(String(locVal?.regionalCopy || "").trim()
            ? { regionalCopy: String(locVal?.regionalCopy).trim() }
            : {}),
          ...(note ? { verifiedNote: note } : {}),
        };
        if (locCode === "en" || Object.keys(entry).length > 0) {
          cleanTranslations[locCode] = entry;
        }
      }

      const bodyPayload = {
        ...(catEditingSlug ? {} : { slug: cleanSlug }),
        sortOrder: Number(catSortOrder),
        pattern: catPattern.trim() || "satin",
        isActive: catActive,
        images: catImg.trim() ? { main: catImg.trim() } : {},
        listedQualities: catQualities
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        relatedFinishedSlugs: catRelatedFinished
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        verifiedNote: Object.keys(verifiedNoteMap).length > 0 ? verifiedNoteMap : null,
        translations: cleanTranslations,
      };

      const res = await apiFetch(
        catEditingSlug ? `/admin/categories/${catEditingSlug}` : "/admin/categories",
        {
          method: catEditingSlug ? "PUT" : "POST",
          body: JSON.stringify(bodyPayload),
        }
      );

      if (res.success) {
        const savedCat = (res.category as CategoryItem | undefined) || {
          slug: cleanSlug,
          sortOrder: Number(catSortOrder),
          pattern: catPattern.trim() || "satin",
          isActive: catActive,
          images: catImg.trim() ? { main: catImg.trim() } : {},
          listedQualities: bodyPayload.listedQualities,
          relatedFinishedSlugs: bodyPayload.relatedFinishedSlugs,
          verifiedNote: bodyPayload.verifiedNote,
          translations: cleanTranslations,
        };
        setCategories((prev) => {
          const exists = prev.some((c) => c.slug === savedCat.slug);
          const next = exists
            ? prev.map((c) => (c.slug === savedCat.slug ? savedCat : c))
            : [...prev, savedCat];
          return [...next].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        });
        setCatEditingSlug(savedCat.slug);
        setCatSlug(savedCat.slug);
        await triggerRevalidate();
        notify(
          typeof res.message === "string" ? res.message : `Saved category "${savedCat.slug}".`
        );
      } else {
        const mapped = mapApiFieldErrors(res, { slug: "catSlug" });
        if (Object.keys(mapped).length > 0) setFormErrors(mapped);
        notify(formatApiError(res, "Category save failed"), true);
      }
    } catch {
      notify("Unable to save category.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteCategory(c: CategoryItem) {
    requestConfirm(
      "Delete Category?",
      `Are you sure you want to permanently delete weave category "${c.translations?.en?.name || c.slug}" (${c.slug})? Products linked to this category should be reassigned.`,
      "Delete Category",
      async () => {
        const res = await apiFetch(`/admin/categories/${c.slug}`, { method: "DELETE" });
        if (res.success) {
          setCategories((prev) => prev.filter((item) => item.slug !== c.slug));
          if (catEditingSlug === c.slug) {
            clearCategoryForm();
          }
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted category "${c.slug}".`);
        } else {
          notify(formatApiError(res, "Failed to delete category"), true);
        }
      }
    );
  }

  async function uploadMedia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSaving) return;
    if (!mediaFile) {
      setFormErrors({ mediaFile: "Please select a file to upload (max 5 MB)." });
      return;
    }
    if (mediaFile.size > 5 * 1024 * 1024) {
      setFormErrors({ mediaFile: "Selected file exceeds the 5 MB limit." });
      return;
    }
    setFormErrors({});
    const formEl = e.currentTarget;
    setIsSaving(true);
    try {
      const fd = new FormData();
      fd.append("assetKind", mediaKind);
      fd.append("file", mediaFile);
      const res = await apiFetch("/admin/media", { method: "POST", body: fd });
      if (res.success && typeof res.urlPath === "string") {
        const nextItem: MediaItem = {
          filename: String(res.filename || mediaFile.name),
          originalName: mediaFile.name,
          assetKind: mediaKind,
          urlPath: res.urlPath,
          sizeBytes: mediaFile.size,
        };
        setMedia((prev) => [nextItem, ...prev]);
        setMediaFile(null);
        formEl.reset();
        await triggerRevalidate();
        notify(`Uploaded "${mediaFile.name}" successfully.`);
      } else {
        notify(formatApiError(res, "Upload failed"), true);
      }
    } catch {
      notify("Upload failed.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteMedia(m: MediaItem) {
    requestConfirm(
      "Delete Uploaded Asset?",
      `Permanently remove "${m.originalName}" (${m.filename}) from media storage? Any live pages referencing this URL will no longer load it.`,
      "Delete Asset",
      async () => {
        const res = await apiFetch(`/admin/media/${encodeURIComponent(m.filename)}`, {
          method: "DELETE",
        });
        if (res.success) {
          setMedia((prev) => prev.filter((item) => item.filename !== m.filename));
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : `Deleted "${m.originalName}".`);
        } else {
          notify(formatApiError(res, "Failed to delete media asset"), true);
        }
      }
    );
  }

  async function setActiveCatalogue(urlPath: string) {
    try {
      const nextSettings = { ...settings, approvedCataloguePdfUrl: urlPath };
      const res = await apiFetch("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(nextSettings),
      });
      if (res.success) {
        setSettings(nextSettings);
        await triggerRevalidate();
        notify(
          typeof res.message === "string"
            ? res.message
            : "Approved Catalogue PDF updated on live website."
        );
      } else {
        notify(formatApiError(res, "Failed to update catalogue"), true);
      }
    } catch {
      notify("Unable to update catalogue PDF.", true);
    }
  }

  async function saveRule(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const errs: Record<string, string> = {};
    if (!ruleSource.trim().startsWith("/")) {
      errs.ruleSource = 'Source path must start with "/".';
    }
    if (ruleType === "REDIRECT" && !ruleTarget.trim()) {
      errs.ruleTarget = "Target path is required for a 301 redirect.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsSaving(true);
    try {
      const res = await apiFetch("/admin/url-rules", {
        method: "POST",
        body: JSON.stringify({
          sourcePath: ruleSource.trim(),
          targetPath: ruleTarget.trim() || null,
          statusCode: ruleType === "GONE_SPAM" ? 410 : 301,
          ruleType,
        }),
      });
      if (res.success) {
        const savedRule = res.rule as UrlRuleItem | undefined;
        if (savedRule) {
          setRules((prev) => [
            savedRule,
            ...prev.filter((r) => r.sourcePath !== savedRule.sourcePath),
          ]);
        }
        setRuleSource("");
        setRuleTarget("");
        await triggerRevalidate();
        notify(typeof res.message === "string" ? res.message : "URL Rule saved.");
      } else {
        notify(formatApiError(res, "Failed to save rule"), true);
      }
    } catch {
      notify("Unable to save URL rule.", true);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteRule(r: UrlRuleItem) {
    requestConfirm(
      "Delete URL Rule?",
      `Are you sure you want to remove the ${r.statusCode} rule for "${r.sourcePath}"?`,
      "Delete Rule",
      async () => {
        const res = await apiFetch(`/admin/url-rules/${r._id}`, {
          method: "DELETE",
        });
        if (res.success) {
          setRules((prev) => prev.filter((item) => item._id !== r._id));
          await triggerRevalidate();
          notify(typeof res.message === "string" ? res.message : "URL rule removed.");
        } else {
          notify(formatApiError(res, "Failed to remove rule"), true);
        }
      }
    );
  }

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

  async function testSmtp() {
    const res = await apiFetch("/admin/email-test", { method: "POST" });
    notify(typeof res.message === "string" ? res.message : "Checked SMTP", !res.success);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pwdCurrent) {
      errs.pwdCurrent = "Current password is required.";
    }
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

  async function updateTeamUser(userId: string, patch: { role?: "ADMIN" | "EDITOR"; isActive?: boolean }) {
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

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (enqFilter && e.status !== enqFilter) return false;
      if (!q) return true;
      return (
        e.referenceId.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.contactPerson.toLowerCase().includes(q) ||
        e.fabricQuality.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enqFilter, enqSearch]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.tradeName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.canonicalCategorySlug.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const imageLibraryOptions = useMemo(
    () =>
      media
        .filter((m) => m.assetKind !== "catalogue" && !m.urlPath.toLowerCase().endsWith(".pdf"))
        .map((m) => ({
          label: `${m.originalName || m.filename} (${m.assetKind})`,
          urlPath: m.urlPath,
        })),
    [media]
  );

  const pdfLibraryOptions = useMemo(
    () =>
      media
        .filter((m) => m.assetKind === "catalogue" || m.urlPath.toLowerCase().endsWith(".pdf"))
        .map((m) => ({
          label: m.originalName || m.filename,
          urlPath: m.urlPath,
        })),
    [media]
  );

  const activeNavMeta = (() => {
    for (const g of NAV_GROUPS) {
      const found = g.items.find((i) => i.key === activeTab);
      if (found) return { group: g.group, label: found.label };
    }
    return { group: "Admin", label: "Dashboard" };
  })();

  const inputCls = ADMIN_INPUT_CLS;
  const labelCls = ADMIN_LABEL_CLS;

  if (storedToken === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] bg-weave-grid px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-md">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#0071BC] border-t-transparent" />
          <span className="text-xs font-semibold text-[#0A2540]">
            Checking Vaibhav Silks Admin Session...
          </span>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] bg-weave-grid px-4 py-12">
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-100 bg-[#0A2540] px-8 py-6 text-white">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-3 rounded-lg bg-white px-3 py-1.5">
                <Image
                  src="/brand/vaibhav-mark.svg"
                  alt="Vaibhav Silks"
                  width={30}
                  height={22}
                  unoptimized
                  className="h-5 w-auto"
                />
                <Image
                  src="/brand/vaibhav-silks-wordmark.svg"
                  alt="Vaibhav Silks"
                  width={108}
                  height={12}
                  unoptimized
                  className="h-3 w-auto"
                />
              </div>
              <span className="rounded-full bg-[#F5821F] px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                Enterprise CMS
              </span>
            </div>
            <h1 className="mt-5 text-xl font-bold tracking-tight">Administrator Sign In</h1>
            <p className="mt-1 text-xs text-slate-300">
              Manage B2B enquiries, fabric specifications, multilingual content and SEO settings.
            </p>
          </div>

          <div className="p-8">
            {loginError ? (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ED1C24]" />
                <span>{loginError}</span>
              </div>
            ) : null}

            <form
              onSubmit={handleLogin}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="loginEmail" className={labelCls}>
                  Admin Email Address
                </label>
                <input
                  id="loginEmail"
                  type="email"
                  required
                  placeholder="admin@vaibhavsilks.com"
                  aria-invalid={Boolean(formErrors.loginEmail)}
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    clearFieldErr("loginEmail");
                  }}
                  className={getFieldCls("loginEmail")}
                />
                {renderErr("loginEmail")}
              </div>
              <PasswordInput
                id="loginPassword"
                label="Password"
                value={loginPassword}
                onChange={(val) => {
                  setLoginPassword(val);
                  clearFieldErr("loginPassword");
                }}
                error={formErrors.loginPassword}
                autoComplete="current-password"
                placeholder="Enter administrator password"
              />
              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0071BC] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0A2540]"
              >
                <Shield className="h-4 w-4" />
                <span>Sign In to Portal</span>
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071BC] hover:underline"
              >
                <span>← Return to Vaibhav Silks Storefront</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full overflow-x-hidden bg-[#F8FAFC] text-slate-900 lg:h-screen lg:overflow-hidden">
      {/* Toast Notification */}
      {statusMsg ? (
        <div
          role="status"
          className={`fixed end-3 top-3 z-50 flex max-w-[calc(100vw-1.5rem)] items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl sm:end-5 sm:top-5 sm:max-w-md ${
            statusMsg.isErr
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {statusMsg.isErr ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#ED1C24]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      ) : null}

      {/* Delete / Remove Confirmation Pop-up */}
      {deleteConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => {
              if (!isDeleting) setDeleteConfirm(null);
            }}
            className="fixed inset-0 cursor-pointer bg-slate-900/55 backdrop-blur-xs"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  deleteConfirm.kind === "logout"
                    ? "border-orange-200 bg-orange-50 text-[#F5821F]"
                    : "border-red-200 bg-red-50 text-[#ED1C24]"
                }`}
              >
                {deleteConfirm.kind === "logout" ? (
                  <LogOut className="h-5 w-5" />
                ) : (
                  <Trash2 className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 id="delete-confirm-title" className="text-base font-bold text-[#0A2540]">
                  {deleteConfirm.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {deleteConfirm.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteConfirm(null)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  deleteConfirm.kind === "logout"
                    ? "bg-[#0A2540] hover:bg-[#0071BC]"
                    : "bg-[#ED1C24] hover:bg-red-700"
                }`}
              >
                {isDeleting
                  ? deleteConfirm.kind === "logout"
                    ? "Signing out..."
                    : "Deleting..."
                  : deleteConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen ? (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 cursor-pointer bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      ) : null}

      {/* Enterprise Left Sidebar (#0A2540 Executive Navy) */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 flex h-full w-72 shrink-0 flex-col overflow-hidden bg-[#0A2540] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-white px-3 py-1.5 shadow-xs">
            <Image
              src={resolveMediaUrl(String(settings.logoUrl || "")) || "/brand/vaibhav-mark.svg"}
              alt={String(settings.brandName || "Vaibhav Silks")}
              width={28}
              height={20}
              unoptimized
              className="h-5 w-auto max-w-[40px] rounded object-contain"
            />
            {settings.brandName && String(settings.brandName).trim() !== "Vaibhav Silks" ? (
              <span className="max-w-[125px] truncate text-xs font-extrabold text-[#0A2540]">
                {String(settings.brandName)}
              </span>
            ) : (
              <Image
                src="/brand/vaibhav-silks-wordmark.svg"
                alt="Vaibhav Silks"
                width={102}
                height={12}
                unoptimized
                className="h-3 w-auto"
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-4 pb-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5821F]/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F5821F] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5821F]" />
            B2B CMS Administration
          </span>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Admin navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <p className="px-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                {group.group}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map(({ key, label, icon: Icon }) => {
                  const active = activeTab === key;
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => {
                          setFormErrors({});
                          setActiveTab(key);
                          setSidebarOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                          active
                            ? "bg-[#0071BC] text-white shadow-sm"
                            : "text-slate-300 hover:bg-white/8 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{label}</span>
                        </span>
                        {key === "enquiries" && stats && stats.newEnquiries > 0 ? (
                          <span className="rounded-full bg-[#F5821F] px-2 py-0.5 text-[10px] font-bold text-white">
                            {stats.newEnquiries}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="truncate text-xs font-semibold text-white">{userEmail}</p>
            <p className="mt-0.5 text-[10px] text-slate-400">
              {userRole === "OWNER"
                ? "Owner / Administrator"
                : userRole === "ADMIN"
                  ? "Administrator"
                  : "Content Editor"}
            </p>
            <button
              type="button"
              onClick={() =>
                requestConfirm(
                  "Sign Out?",
                  "Are you sure you want to sign out of the Vaibhav Silks Admin Portal?",
                  "Sign Out",
                  handleLogout,
                  "logout"
                )
              }
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/8 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-[#ED1C24] hover:border-[#ED1C24] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden lg:overflow-hidden">
        {/* Top Sticky Header Bar */}
        <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-sm lg:static">
          <div className="flex items-center justify-between gap-2.5 px-3 py-3 sm:gap-4 sm:px-8 sm:py-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold tracking-wider text-[#0071BC] uppercase">
                  {activeNavMeta.group}
                </p>
                <h1 className="truncate text-base font-extrabold text-[#0A2540] sm:text-xl">
                  {activeNavMeta.label}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/"
                target="_blank"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC] sm:px-3.5"
              >
                <span>
                  <span className="sm:hidden">Live Site</span>
                  <span className="hidden sm:inline">View Live Site</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          className="px-3 pt-4 pb-3 sm:px-8 sm:py-6 lg:flex-1 lg:overflow-y-auto"
        >
          <div className="mx-auto w-full max-w-7xl space-y-4 sm:space-y-6">
          {/* Enterprise KPI Strip (live reactive counts) */}
          {stats ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:text-xs">
                    Total Enquiries
                  </p>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A2540]/8 text-[#0A2540] sm:h-8 sm:w-8">
                    <Inbox className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                  {enquiries.length}
                </p>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:text-xs">
                    New / Pending
                  </p>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F5821F]/12 text-[#F5821F] sm:h-8 sm:w-8">
                    <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-[#F5821F] sm:text-3xl">
                  {enquiries.filter((e) => e.status === "NEW").length}
                </p>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:text-xs">
                    Fabric Families
                  </p>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0071BC]/10 text-[#0071BC] sm:h-8 sm:w-8">
                    <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                  {categories.filter((c) => c.isActive !== false).length}
                </p>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:text-xs">
                    Active Products
                  </p>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 sm:h-8 sm:w-8">
                    <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                  {products.filter((p) => p.isActive !== false).length}
                </p>
              </div>
            </div>
          ) : null}

          {/* TAB: B2B ENQUIRIES */}
          {activeTab === "enquiries" ? (
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                <div>
                  <h2 className="text-base font-bold text-[#0A2540]">B2B Bulk Enquiries</h2>
                  <p className="text-xs text-slate-500">
                    Track international buyer enquiries, download sample attachments and update desk status.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
                  <div className="relative w-full sm:w-auto">
                    <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={enqSearch}
                      onChange={(e) => setEnqSearch(e.target.value)}
                      placeholder="Search buyer, quality, ref..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
                    />
                  </div>
                  <select
                    value={enqFilter}
                    onChange={(e) => setEnqFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] sm:w-auto"
                  >
                    <option value="">All Statuses</option>
                    <option value="NEW">NEW</option>
                    <option value="REVIEWED">REVIEWED</option>
                    <option value="QUOTED">QUOTED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  {userRole !== "EDITOR" ? (
                    <button
                      type="button"
                      onClick={exportEnquiriesCsv}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0071BC]/30 bg-[#0071BC]/5 px-3 py-1.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white sm:w-auto"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Mobile Card View (< md) */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredEnquiries.length === 0 ? (
                  <MobileEmptyState
                    message={getEmptyMessage(
                      enquiries.length,
                      "No B2B enquiries received yet.",
                      "No enquiries match the current filter."
                    )}
                  />
                ) : (
                  filteredEnquiries.map((e) => (
                    <div key={e._id} className="space-y-3 p-4 text-xs transition-colors hover:bg-slate-50/40">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[13px] font-bold text-[#0A2540]">
                            {e.referenceId}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                            {e.locale}
                          </span>
                        </div>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                            STATUS_BADGE[e.status]
                          }`}
                        >
                          {e.status}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-[#0A2540]">{e.companyName}</div>
                        <div className="text-slate-700">
                          {e.contactPerson} • {e.country}
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5 text-[11px] text-slate-500">
                          <EmailLink
                            email={e.email}
                            subject={`Re: ${e.referenceId} — Vaibhav Silks`}
                            trackAnalytics={false}
                            className="break-all text-[#0071BC] underline-offset-2 hover:underline"
                          />
                          <span>{e.phoneWhatsapp}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-2">
                        <div>
                          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Fabric &amp; Volume
                          </div>
                          <div className="mt-0.5 font-bold text-[#0071BC]">{e.fabricQuality}</div>
                          <div className="font-medium text-slate-700">{e.quantity}</div>
                          <div className="text-[11px] text-slate-500">{e.businessType}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Specs &amp; Port
                          </div>
                          <div className="mt-0.5 text-slate-600">
                            GSM: <strong className="text-slate-800">{e.gsm || "-"}</strong> · Width:{" "}
                            <strong className="text-slate-800">{e.width || "-"}</strong>
                          </div>
                          <div className="text-slate-600">Port: {e.destinationPort || "-"}</div>
                          {e.attachmentOriginalName ? (
                            <button
                              type="button"
                              onClick={() => downloadAttachment(e._id, e.attachmentOriginalName)}
                              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#0071BC]/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                            >
                              <Download className="h-3 w-3 shrink-0" />
                              <span className="truncate">{e.attachmentOriginalName}</span>
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <select
                          value={e.status}
                          onChange={(ev) => updateEnquiryStatus(e._id, ev.target.value)}
                          aria-label={`Status for ${e.referenceId}`}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-[#0A2540] sm:w-40"
                        >
                          <option value="NEW">NEW</option>
                          <option value="REVIEWED">REVIEWED</option>
                          <option value="QUOTED">QUOTED</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                        <input
                          type="text"
                          defaultValue={e.internalNotes || ""}
                          placeholder="Add internal desk notes (auto-saves on blur)..."
                          onBlur={(ev) => saveEnquiryNotes(e._id, ev.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteEnquiry(e)}
                          title={`Delete ${e.referenceId}`}
                          aria-label={`Delete ${e.referenceId}`}
                          className="inline-flex h-8 w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white sm:w-8 sm:px-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="sm:hidden">Delete Enquiry</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table View (>= md) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Buyer / Company</th>
                      <th className="px-4 py-3">Fabric &amp; Volume</th>
                      <th className="px-4 py-3">Specs &amp; Port</th>
                      <th className="px-4 py-3">Status &amp; Desk Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEnquiries.length === 0 ? (
                      <DesktopEmptyRow
                        colSpan={5}
                        message={getEmptyMessage(
                          enquiries.length,
                          "No B2B enquiries received yet.",
                          "No enquiries match the current filter."
                        )}
                      />
                    ) : (
                      filteredEnquiries.map((e) => (
                        <tr key={e._id} className="transition-colors hover:bg-slate-50/60">
                          <td className="px-4 py-4 align-top">
                            <span className="font-mono font-bold text-[#0A2540]">
                              {e.referenceId}
                            </span>
                            <div className="mt-1">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                                {e.locale}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <div className="font-bold text-[#0A2540]">{e.companyName}</div>
                            <div className="text-slate-700">
                              {e.contactPerson} • {e.country}
                            </div>
                            <div className="mt-1">
                              <EmailLink
                                email={e.email}
                                subject={`Re: ${e.referenceId} — Vaibhav Silks`}
                                trackAnalytics={false}
                                className="text-[#0071BC] underline-offset-2 hover:underline"
                              />
                            </div>
                            <div className="text-slate-500">{e.phoneWhatsapp}</div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <div className="font-bold text-[#0071BC]">{e.fabricQuality}</div>
                            <div className="mt-0.5 font-medium text-slate-700">{e.quantity}</div>
                            <div className="mt-1 text-[11px] text-slate-500">{e.businessType}</div>
                          </td>
                          <td className="px-4 py-4 align-top text-slate-600">
                            <div>
                              GSM: <strong className="text-slate-800">{e.gsm || "-"}</strong> · Width:{" "}
                              <strong className="text-slate-800">{e.width || "-"}</strong>
                            </div>
                            <div className="mt-0.5">Port: {e.destinationPort || "-"}</div>
                            {e.attachmentOriginalName ? (
                              <button
                                type="button"
                                onClick={() => downloadAttachment(e._id, e.attachmentOriginalName)}
                                className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#0071BC]/25 bg-[#0071BC]/5 px-2.5 py-1 text-[11px] font-semibold text-[#0071BC] hover:bg-[#0071BC] hover:text-white"
                              >
                                <Download className="h-3 w-3" />
                                <span>{e.attachmentOriginalName}</span>
                              </button>
                            ) : null}
                          </td>
                          <td className="px-4 py-4 align-top space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                                  STATUS_BADGE[e.status]
                                }`}
                              >
                                {e.status}
                              </span>
                              <select
                                value={e.status}
                                onChange={(ev) => updateEnquiryStatus(e._id, ev.target.value)}
                                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-[#0A2540]"
                              >
                                <option value="NEW">NEW</option>
                                <option value="REVIEWED">REVIEWED</option>
                                <option value="QUOTED">QUOTED</option>
                                <option value="ARCHIVED">ARCHIVED</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteEnquiry(e)}
                                title={`Delete ${e.referenceId}`}
                                aria-label={`Delete ${e.referenceId}`}
                                className="ms-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              defaultValue={e.internalNotes || ""}
                              placeholder="Add internal desk notes (auto-saves on blur)..."
                              onBlur={(ev) => saveEnquiryNotes(e._id, ev.target.value)}
                              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none"
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* TAB: PRODUCTS & SPECS */}
          {activeTab === "products" ? (
            <div className="space-y-4 sm:space-y-6">
              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#0A2540]">
                      {editingProdSlug
                        ? `Editing Product: ${editingProdSlug}`
                        : "Add New Fabric Product & Technical Specifications"}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Canonical URLs are normalized automatically. Duplicate sort numbers trigger a safe warning without deleting records.
                    </p>
                  </div>
                  {editingProdSlug ? (
                    <button
                      type="button"
                      onClick={clearProductForm}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New Product</span>
                    </button>
                  ) : null}
                </div>

                <form
                  onSubmit={saveProduct}
                  noValidate
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className={labelCls}>Canonical Slug *</label>
                      <input
                        required
                        aria-invalid={Boolean(formErrors.prodSlug)}
                        value={prodSlug}
                        onChange={(e) => {
                          setProdSlug(e.target.value);
                          clearFieldErr("prodSlug");
                        }}
                        placeholder="e.g. moss-satin"
                        className={getFieldCls("prodSlug")}
                      />
                      {renderErr("prodSlug")}
                    </div>
                    <div>
                      <label className={labelCls}>Trade Name *</label>
                      <input
                        required
                        aria-invalid={Boolean(formErrors.prodName)}
                        value={prodName}
                        onChange={(e) => {
                          setProdName(e.target.value);
                          clearFieldErr("prodName");
                        }}
                        placeholder="e.g. Moss Satin"
                        className={getFieldCls("prodName")}
                      />
                      {renderErr("prodName")}
                    </div>
                    <div>
                      <label className={labelCls}>Canonical Category Slug *</label>
                      <input
                        required
                        aria-invalid={Boolean(formErrors.prodCat)}
                        value={prodCat}
                        onChange={(e) => {
                          setProdCat(e.target.value);
                          clearFieldErr("prodCat");
                        }}
                        placeholder="e.g. satin"
                        className={getFieldCls("prodCat")}
                      />
                      {renderErr("prodCat")}
                    </div>
                    <div>
                      <label className={labelCls}>Cross-Linked Categories</label>
                      <input
                        value={prodCross}
                        onChange={(e) => setProdCross(e.target.value)}
                        placeholder="satin, crepe"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Sort Number *</label>
                      <input
                        type="number"
                        min={0}
                        required
                        aria-invalid={Boolean(formErrors.prodSort)}
                        value={prodSort}
                        onChange={(e) => {
                          setProdSort(e.target.value);
                          clearFieldErr("prodSort");
                        }}
                        placeholder="e.g. 0, 1, 105"
                        className={getFieldCls("prodSort")}
                      />
                      {renderErr("prodSort")}
                    </div>
                    <div>
                      <label className={labelCls}>Weave / Pattern Theme *</label>
                      <input
                        required
                        aria-invalid={Boolean(formErrors.prodPattern)}
                        value={prodPattern}
                        onChange={(e) => {
                          setProdPattern(e.target.value);
                          clearFieldErr("prodPattern");
                        }}
                        placeholder="e.g. satin, crepe, chiffon"
                        className={getFieldCls("prodPattern")}
                      />
                      {renderErr("prodPattern")}
                    </div>
                  </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className={labelCls}>Homepage Spotlight Demo</label>
                        <select
                          value={prodFeatured ? "yes" : "no"}
                          onChange={(e) => {
                            setProdFeatured(e.target.value === "yes");
                          }}
                          className={inputCls}
                        >
                          <option value="no">Standard Catalog Product</option>
                          <option value="yes">Featured Hero Demo Swatch</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Visibility Status</label>
                        <select
                          value={prodActive ? "active" : "hidden"}
                          onChange={(e) => {
                            setProdActive(e.target.value === "active");
                          }}
                          className={inputCls}
                        >
                          <option value="active">Active on Live Site</option>
                          <option value="hidden">Hidden (Draft)</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Regional Markets (comma-separated)</label>
                        <input
                          placeholder="e.g. North Africa, Gulf Region, West Africa"
                          value={prodRegionalMarkets}
                          onChange={(e) => {
                            setProdRegionalMarkets(e.target.value);
                          }}
                          className={inputCls}
                        />
                      </div>
                    </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[#0A2540] uppercase">
                      Product Photography (Direct File Upload)
                    </p>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <MediaUploadBox
                        label="Main Photo"
                        value={prodImgMain}
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        isUploading={uploadingField === "prodMain"}
                        libraryOptions={imageLibraryOptions}
                        onSelectLibrary={(url) => setProdImgMain(url)}
                        onFileSelect={(file) =>
                          uploadFileAsset("prodMain", file, "fabric", (url) => {
                            setProdImgMain(url);
                          })
                        }
                        onClear={() =>
                          requestConfirm(
                            "Remove Main Photo?",
                            "Are you sure you want to remove the Main Photo from this product form? Save the product to persist changes.",
                            "Remove",
                            () => {
                              setProdImgMain("");
                            }
                          )
                        }
                      />
                      <MediaUploadBox
                        label="Texture Close-Up Photo"
                        value={prodImgTexture}
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        isUploading={uploadingField === "prodTexture"}
                        libraryOptions={imageLibraryOptions}
                        onSelectLibrary={(url) => setProdImgTexture(url)}
                        onFileSelect={(file) =>
                          uploadFileAsset("prodTexture", file, "fabric", (url) => {
                            setProdImgTexture(url);
                          })
                        }
                        onClear={() =>
                          requestConfirm(
                            "Remove Texture Photo?",
                            "Are you sure you want to remove the Texture Close-Up Photo from this product form?",
                            "Remove",
                            () => {
                              setProdImgTexture("");
                            }
                          )
                        }
                      />
                      <MediaUploadBox
                        label="Drape / Fall Photo"
                        value={prodImgDrape}
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        isUploading={uploadingField === "prodDrape"}
                        libraryOptions={imageLibraryOptions}
                        onSelectLibrary={(url) => setProdImgDrape(url)}
                        onFileSelect={(file) =>
                          uploadFileAsset("prodDrape", file, "fabric", (url) => {
                            setProdImgDrape(url);
                          })
                        }
                        onClear={() =>
                          requestConfirm(
                            "Remove Drape Photo?",
                            "Are you sure you want to remove the Drape / Fall Photo from this product form?",
                            "Remove",
                            () => {
                              setProdImgDrape("");
                            }
                          )
                        }
                      />
                    </div>
                  </div>

                  <LocaleTabsBar
                    locales={locales}
                    activeLocale={prodLocale}
                    onSelectLocale={setProdLocale}
                    populatedLocales={
                      new Set(
                        Object.entries(prodTranslations)
                          .filter(([, val]) =>
                            Boolean(val?.shortSummary?.trim() || val?.description?.trim())
                          )
                          .map(([k]) => k)
                      )
                    }
                  />

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-[#0071BC] uppercase">
                      Technical Specification Sheet ({prodLocale.toUpperCase()} · 9 Standard Fields)
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        placeholder="Composition (e.g. 100% Polyester)"
                        value={prodTranslations[prodLocale]?.specs?.composition || ""}
                        onChange={(e) => updateProdSpecField("composition", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="GSM (e.g. 110 GSM)"
                        value={prodTranslations[prodLocale]?.specs?.gsm || ""}
                        onChange={(e) => updateProdSpecField("gsm", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Width (e.g. 44 in / 58 in)"
                        value={prodTranslations[prodLocale]?.specs?.width || ""}
                        onChange={(e) => updateProdSpecField("width", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Weave Construction"
                        value={prodTranslations[prodLocale]?.specs?.weave || ""}
                        onChange={(e) => updateProdSpecField("weave", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Finish / Processing"
                        value={prodTranslations[prodLocale]?.specs?.finish || ""}
                        onChange={(e) => updateProdSpecField("finish", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Colour Availability"
                        value={prodTranslations[prodLocale]?.specs?.colours || ""}
                        onChange={(e) => updateProdSpecField("colours", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Export Packing"
                        value={prodTranslations[prodLocale]?.specs?.packing || ""}
                        onChange={(e) => updateProdSpecField("packing", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="MOQ"
                        value={prodTranslations[prodLocale]?.specs?.moq || ""}
                        onChange={(e) => updateProdSpecField("moq", e.target.value)}
                        className={inputCls}
                      />
                      <input
                        placeholder="Delivery & Lead Time"
                        value={prodTranslations[prodLocale]?.specs?.delivery || ""}
                        onChange={(e) => updateProdSpecField("delivery", e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>
                        Suitable Applications ({prodLocale.toUpperCase()} · comma-separated)
                      </label>
                      <input
                        placeholder="Moroccan Caftans, Dresses, Robes"
                        value={
                          prodAppsDraft[prodLocale] ??
                          (prodTranslations[prodLocale]?.applications || []).join(", ")
                        }
                        onChange={(e) => updateProdAppsRaw(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Short Summary ({prodLocale.toUpperCase()}){" "}
                        {prodLocale === "en" ? "*" : ""}
                      </label>
                      <input
                        required={prodLocale === "en"}
                        aria-invalid={prodLocale === "en" && Boolean(formErrors.prodSummary)}
                        placeholder={`Concise B2B summary in ${prodLocale.toUpperCase()}...`}
                        value={prodTranslations[prodLocale]?.shortSummary || ""}
                        onChange={(e) => updateProdLocaleField("shortSummary", e.target.value)}
                        className={
                          prodLocale === "en" ? getFieldCls("prodSummary") : inputCls
                        }
                      />
                      {prodLocale === "en" ? renderErr("prodSummary") : null}
                    </div>
                    <div>
                      <label className={labelCls}>
                        Full Description ({prodLocale.toUpperCase()}){" "}
                        {prodLocale === "en" ? "*" : ""}
                      </label>
                      <textarea
                        required={prodLocale === "en"}
                        rows={3}
                        aria-invalid={prodLocale === "en" && Boolean(formErrors.prodDesc)}
                        placeholder={`Detailed commercial fabric description in ${prodLocale.toUpperCase()}...`}
                        value={prodTranslations[prodLocale]?.description || ""}
                        onChange={(e) => updateProdLocaleField("description", e.target.value)}
                        className={
                          prodLocale === "en" ? getFieldCls("prodDesc") : inputCls
                        }
                      />
                      {prodLocale === "en" ? renderErr("prodDesc") : null}
                    </div>
                    <div>
                      <label className={labelCls}>
                        SEO Meta Description ({prodLocale.toUpperCase()})
                      </label>
                      <input
                        placeholder="Optional custom SEO meta description..."
                        value={prodTranslations[prodLocale]?.seoDescription || ""}
                        onChange={(e) => updateProdLocaleField("seoDescription", e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5821F] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      <span>{isSaving ? "Saving..." : "Save / Update Product"}</span>
                    </button>
                  </div>
                </form>
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
                  <h3 className="text-sm font-bold text-[#0A2540]">
                    Catalog Products ({filteredProducts.length})
                  </h3>
                  <div className="relative w-full sm:w-auto">
                    <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Filter products..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-[#0071BC] focus:bg-white focus:outline-none sm:w-auto"
                    />
                  </div>
                </div>
                {/* Mobile Card View (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {filteredProducts.length === 0 ? (
                    <MobileEmptyState
                      message={getEmptyMessage(
                        products.length,
                        "No catalog products available yet.",
                        "No products match the current filter."
                      )}
                    />
                  ) : (
                    filteredProducts.map((p) => (
                      <div key={p.slug} className="space-y-2 p-4 text-xs transition-colors hover:bg-slate-50/40">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                              #{p.sortNumber}
                            </span>
                            <div className="text-sm font-bold text-[#0A2540]">{p.tradeName}</div>
                          </div>
                          <ActionIconButtons
                            itemName={p.tradeName}
                            onEdit={() => loadProductForEdit(p)}
                            onDelete={() => handleDeleteProduct(p)}
                          />
                        </div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 [overflow-wrap:anywhere]">
                          /fabrics/{p.canonicalCategorySlug}/{p.slug}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Sort</th>
                        <th className="px-4 py-3">Trade Name</th>
                        <th className="px-4 py-3">Canonical URL</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.length === 0 ? (
                        <DesktopEmptyRow
                          colSpan={4}
                          message={getEmptyMessage(
                            products.length,
                            "No catalog products available yet.",
                            "No products match the current filter."
                          )}
                        />
                      ) : (
                        filteredProducts.map((p) => (
                          <tr key={p.slug} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 font-mono font-semibold text-slate-600">
                              #{p.sortNumber}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#0A2540]">{p.tradeName}</td>
                            <td className="px-4 py-3 font-mono text-slate-600">
                              /fabrics/{p.canonicalCategorySlug}/{p.slug}
                            </td>
                            <td className="px-4 py-3">
                              <ActionIconButtons
                                itemName={p.tradeName}
                                onEdit={() => loadProductForEdit(p)}
                                onDelete={() => handleDeleteProduct(p)}
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB: CATEGORIES */}
          {activeTab === "categories" ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0A2540]">
                      {catEditingSlug
                        ? `Edit Category: ${catEditingSlug}`
                        : "Create New Fabric Category"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Create or update weave categories in all languages with SEO tags, image &amp; listed qualities.
                    </p>
                  </div>
                  {catEditingSlug ? (
                    <button
                      type="button"
                      onClick={clearCategoryForm}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New Category</span>
                    </button>
                  ) : null}
                </div>

                <form
                  onSubmit={saveCategory}
                  noValidate
                  className="mt-5 space-y-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Category Slug *</label>
                      <input
                        readOnly={Boolean(catEditingSlug)}
                        aria-invalid={Boolean(formErrors.catSlug)}
                        value={catSlug}
                        onChange={(e) => {
                          setCatSlug(e.target.value);
                          clearFieldErr("catSlug");
                        }}
                        placeholder="e.g. silk-blend"
                        className={getFieldCls(
                          "catSlug",
                          catEditingSlug ? "bg-slate-100 font-mono" : "font-mono"
                        )}
                      />
                      {renderErr("catSlug")}
                    </div>
                    <div>
                      <label className={labelCls}>Sort Order *</label>
                      <input
                        type="number"
                        min={0}
                        aria-invalid={Boolean(formErrors.catSortOrder)}
                        value={catSortOrder}
                        onChange={(e) => {
                          setCatSortOrder(e.target.value);
                          clearFieldErr("catSortOrder");
                        }}
                        placeholder="e.g. 0, 1, 14"
                        className={getFieldCls("catSortOrder")}
                      />
                      {renderErr("catSortOrder")}
                    </div>
                    <div>
                      <label className={labelCls}>Swatch / Weave Pattern</label>
                      <select
                        value={catPattern}
                        onChange={(e) => setCatPattern(e.target.value)}
                        className={inputCls}
                      >
                        {PATTERN_OPTIONS.map((pat) => (
                          <option key={pat} value={pat}>
                            {pat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Visibility Status</label>
                      <select
                        value={catActive ? "active" : "hidden"}
                        onChange={(e) => setCatActive(e.target.value === "active")}
                        className={inputCls}
                      >
                        <option value="active">Active on Live Site</option>
                        <option value="hidden">Hidden (Draft)</option>
                      </select>
                    </div>
                  </div>

                  <MediaUploadBox
                    label="Category Image"
                    value={catImg}
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    isUploading={uploadingField === "catImg"}
                    libraryOptions={imageLibraryOptions}
                    onSelectLibrary={(url) => setCatImg(url)}
                    onFileSelect={(file) =>
                      uploadFileAsset("catImg", file, "fabric", (url) => {
                        setCatImg(url);
                      })
                    }
                    onClear={() =>
                      requestConfirm(
                        "Remove Category Image?",
                        "Are you sure you want to remove the Category Image from this form? Click Save Category to save changes.",
                        "Remove",
                        () => {
                          setCatImg("");
                        }
                      )
                    }
                  />

                  <LocaleTabsBar
                    locales={locales}
                    activeLocale={catLocale}
                    onSelectLocale={setCatLocale}
                    populatedLocales={
                      new Set(
                        Object.entries(catTranslations)
                          .filter(([, val]) => Boolean(val?.name?.trim()))
                          .map(([k]) => k)
                      )
                    }
                  />

                  <div>
                    <label className={labelCls}>
                      Category Name ({catLocale.toUpperCase()}){" "}
                      {catLocale === "en" ? "*" : ""}
                    </label>
                    <input
                      required={catLocale === "en"}
                      aria-invalid={catLocale === "en" && Boolean(formErrors.catNameEn)}
                      value={catTranslations[catLocale]?.name || ""}
                      onChange={(e) => updateCatLocaleField("name", e.target.value)}
                      placeholder={`e.g. Satin Fabrics (${catLocale.toUpperCase()})`}
                      className={catLocale === "en" ? getFieldCls("catNameEn") : inputCls}
                    />
                    {catLocale === "en" ? renderErr("catNameEn") : null}
                  </div>
                  <div>
                    <label className={labelCls}>Short Tagline ({catLocale.toUpperCase()})</label>
                    <input
                      value={catTranslations[catLocale]?.shortTagline || ""}
                      onChange={(e) => updateCatLocaleField("shortTagline", e.target.value)}
                      placeholder="e.g. Soft lustrous drape for bridal, abaya & export lines"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Category Intro ({catLocale.toUpperCase()})</label>
                    <textarea
                      rows={3}
                      value={catTranslations[catLocale]?.intro || ""}
                      onChange={(e) => updateCatLocaleField("intro", e.target.value)}
                      placeholder="Commercial overview of applications and qualities..."
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>SEO Title ({catLocale.toUpperCase()})</label>
                      <input
                        value={catTranslations[catLocale]?.seoTitle || ""}
                        onChange={(e) => updateCatLocaleField("seoTitle", e.target.value)}
                        placeholder="Optional SEO title tag..."
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Page H1 ({catLocale.toUpperCase()})</label>
                      <input
                        value={catTranslations[catLocale]?.seoH1 || ""}
                        onChange={(e) => updateCatLocaleField("seoH1", e.target.value)}
                        placeholder="Optional category hero heading..."
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>SEO Meta Description ({catLocale.toUpperCase()})</label>
                    <input
                      value={catTranslations[catLocale]?.seoDescription || ""}
                      onChange={(e) => updateCatLocaleField("seoDescription", e.target.value)}
                      placeholder="Optional search meta description..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      Regional Suitability Copy ({catLocale.toUpperCase()})
                    </label>
                    <textarea
                      rows={2}
                      value={catTranslations[catLocale]?.regionalCopy || ""}
                      onChange={(e) => updateCatLocaleField("regionalCopy", e.target.value)}
                      placeholder="Optional regional buyer suitability notes..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      Verified Compliance Note ({catLocale.toUpperCase()})
                    </label>
                    <input
                      value={catTranslations[catLocale]?.verifiedNote || ""}
                      onChange={(e) => updateCatLocaleField("verifiedNote", e.target.value)}
                      placeholder="e.g. LIVA verified fibre specification note..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Listed Qualities (comma-separated)</label>
                    <input
                      value={catQualities}
                      onChange={(e) => setCatQualities(e.target.value)}
                      placeholder="e.g. Moss Satin, Diamond Satin, Heavy Satin"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      Related Finished Product Slugs (comma-separated)
                    </label>
                    <input
                      value={catRelatedFinished}
                      onChange={(e) => setCatRelatedFinished(e.target.value)}
                      placeholder="e.g. uniform-sarees, uniform-dupattas"
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full rounded-xl bg-[#F5821F] py-2.5 text-sm font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSaving
                      ? "Saving..."
                      : catEditingSlug
                        ? "Update Category"
                        : "Create Category"}
                  </button>
                </form>
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-7">
                <div className="border-b border-slate-200 p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-[#0A2540]">
                    All Fabric Categories ({categories.length})
                  </h3>
                </div>
                {/* Mobile Card View (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {categories.length === 0 ? (
                    <MobileEmptyState message="No fabric categories available yet." />
                  ) : (
                    categories.map((c) => (
                      <div
                        key={c.slug}
                        className="flex items-center justify-between gap-3 p-4 text-xs transition-colors hover:bg-slate-50/40"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                              #{c.sortOrder}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 [overflow-wrap:anywhere]">
                              {c.slug}
                            </span>
                            {c.isActive === false ? (
                              <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                HIDDEN
                              </span>
                            ) : null}
                          </div>
                          <div className="text-sm font-bold text-[#0A2540]">
                            {c.translations?.en?.name || c.slug}
                          </div>
                        </div>
                        <ActionIconButtons
                          itemName={c.translations?.en?.name || c.slug}
                          onEdit={() => selectCategoryForEdit(c)}
                          onDelete={() => handleDeleteCategory(c)}
                        />
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Slug</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {categories.length === 0 ? (
                        <DesktopEmptyRow colSpan={4} message="No fabric categories available yet." />
                      ) : (
                        categories.map((c) => (
                          <tr key={c.slug} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 font-mono text-slate-500">{c.sortOrder}</td>
                            <td className="px-4 py-3 font-mono text-slate-700">{c.slug}</td>
                            <td className="px-4 py-3 font-bold text-[#0A2540]">
                              {c.translations?.en?.name || c.slug}
                            </td>
                            <td className="px-4 py-3">
                              <ActionIconButtons
                                itemName={c.translations?.en?.name || c.slug}
                                onEdit={() => selectCategoryForEdit(c)}
                                onDelete={() => handleDeleteCategory(c)}
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB: FINISHED TEXTILE PRODUCTS */}
          {activeTab === "finished" ? (
            <FinishedProductsTab
              finishedProducts={finishedProducts}
              setFinishedProducts={setFinishedProducts}
              locales={locales}
              mediaLibraryOptions={imageLibraryOptions}
              apiFetch={apiFetch}
              notify={notify}
              requestConfirm={requestConfirm}
              uploadFileAsset={uploadFileAsset}
              uploadingField={uploadingField}
              triggerRevalidate={triggerRevalidate}
              scrollToTop={scrollAdminToTop}
            />
          ) : null}

          {/* TAB: APPLICATIONS & REGIONAL MARKETS */}
          {activeTab === "applications" ? (
            <ApplicationsTab
              applications={applications}
              setApplications={setApplications}
              locales={locales}
              apiFetch={apiFetch}
              notify={notify}
              requestConfirm={requestConfirm}
              triggerRevalidate={triggerRevalidate}
              scrollToTop={scrollAdminToTop}
            />
          ) : null}

          {/* TAB: SITE CONTENT & LANGUAGES */}
          {activeTab === "translations" ? (
            <PageContentEditor
              translations={translations}
              setTranslations={setTranslations}
              locales={locales}
              setLocales={setLocales}
              userEmail={userEmail}
              apiFetch={apiFetch}
              notify={notify}
              requestConfirm={requestConfirm}
              triggerRevalidate={triggerRevalidate}
              onRefreshCatalog={refreshCatalogData}
              scrollToTop={scrollAdminToTop}
            />
          ) : null}

          {/* TAB: MEDIA & CATALOGUE PDF */}
          {activeTab === "media" ? (
            <div className="space-y-4 sm:space-y-6">
              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#0A2540]">
                      Upload Original Fabric Photos &amp; Approved Catalogue PDF
                    </h2>
                    <p className="text-xs text-slate-500">
                      Max 5 MB per file (JPG, PNG, WEBP, AVIF, PDF). You can also upload images directly inside Product and Category forms.
                    </p>
                  </div>
                  {settings.approvedCataloguePdfUrl ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Active Catalogue Linked</span>
                    </span>
                  ) : null}
                </div>

                <form
                  onSubmit={uploadMedia}
                  noValidate
                  className="flex flex-col items-stretch gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:flex-wrap sm:items-start sm:p-5"
                >
                  <div className="w-full sm:w-auto">
                    <label className={labelCls}>Asset Kind</label>
                    <select
                      value={mediaKind}
                      onChange={(e) => setMediaKind(e.target.value)}
                      className={inputCls}
                    >
                      <option value="fabric">Fabric Photograph</option>
                      <option value="brand">Brand Logo / Mark</option>
                      <option value="hero">Homepage Hero Banner</option>
                      <option value="facility">Surat Facility Photo</option>
                      <option value="catalogue">Approved Catalogue PDF</option>
                    </select>
                  </div>
                  <div className="w-full min-w-0 sm:min-w-[220px] sm:flex-1">
                    <label className={labelCls}>Select File *</label>
                    <input
                      type="file"
                      accept={
                        mediaKind === "catalogue"
                          ? "application/pdf,.pdf"
                          : "image/jpeg,image/png,image/webp,image/avif"
                      }
                      required
                      aria-invalid={Boolean(formErrors.mediaFile)}
                      onChange={(e) => {
                        setMediaFile(e.target.files?.[0] || null);
                        clearFieldErr("mediaFile");
                      }}
                      className="block w-full cursor-pointer text-xs text-slate-600 file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#0A2540] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0071BC]"
                    />
                    {renderErr("mediaFile")}
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0071BC] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0A2540] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-5 sm:w-auto"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isSaving ? "Uploading..." : "Upload Asset"}</span>
                  </button>
                </form>
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-200 p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-[#0A2540]">Uploaded Assets ({media.length})</h3>
                </div>
                {/* Mobile Card View (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {media.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500">
                      No uploaded assets yet.
                    </div>
                  ) : (
                    media.map((m) => {
                      const isPdf =
                        m.assetKind === "catalogue" ||
                        m.urlPath.toLowerCase().endsWith(".pdf");
                      const resolved = resolveMediaUrl(m.urlPath) || m.urlPath;
                      return (
                        <div
                          key={m.filename}
                          className="space-y-2.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
                        >
                          <div className="flex items-start gap-3">
                            {isPdf ? (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#F5821F]">
                                <FileText className="h-4 w-4" />
                              </div>
                            ) : (
                              <Image
                                src={resolved}
                                alt={m.originalName}
                                width={44}
                                height={44}
                                unoptimized
                                className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                                {m.originalName}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                                  {m.assetKind}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {Math.round(m.sizeBytes / 1024)} KB
                                </span>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <a
                                href={resolved}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open uploaded file"
                                aria-label={`Open ${m.originalName}`}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteMedia(m)}
                                title={`Delete ${m.originalName}`}
                                aria-label={`Delete ${m.originalName}`}
                                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          {m.assetKind === "catalogue" ? (
                            <button
                              type="button"
                              onClick={() => setActiveCatalogue(m.urlPath)}
                              className="w-full rounded-lg bg-[#F5821F] py-2 text-xs font-semibold text-white hover:bg-[#D96B0C]"
                            >
                              Set Active Catalogue
                            </button>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Table View (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Preview</th>
                        <th className="px-4 py-3">File Name</th>
                        <th className="px-4 py-3">Kind</th>
                        <th className="px-4 py-3">Size</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {media.length === 0 ? (
                        <DesktopEmptyRow colSpan={5} message="No uploaded assets yet." />
                      ) : (
                        media.map((m) => {
                          const isPdf =
                            m.assetKind === "catalogue" ||
                            m.urlPath.toLowerCase().endsWith(".pdf");
                          const resolved = resolveMediaUrl(m.urlPath) || m.urlPath;
                          return (
                            <tr key={m.filename} className="hover:bg-slate-50/60">
                              <td className="px-4 py-3">
                                {isPdf ? (
                                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#F5821F]">
                                    <FileText className="h-4 w-4" />
                                  </div>
                                ) : (
                                  <Image
                                    src={resolved}
                                    alt={m.originalName}
                                    width={40}
                                    height={40}
                                    unoptimized
                                    className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-cover"
                                  />
                                )}
                              </td>
                              <td className="px-4 py-3 font-semibold text-[#0A2540]">
                                {m.originalName}
                              </td>
                              <td className="px-4 py-3">
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                                  {m.assetKind}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-500">
                                {Math.round(m.sizeBytes / 1024)} KB
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <a
                                    href={resolved}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open uploaded file"
                                    aria-label={`Open ${m.originalName}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0A2540] transition-colors hover:border-[#0071BC] hover:text-[#0071BC]"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                  {m.assetKind === "catalogue" ? (
                                    <button
                                      type="button"
                                      onClick={() => setActiveCatalogue(m.urlPath)}
                                      className="rounded-lg bg-[#F5821F] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#D96B0C]"
                                    >
                                      Set Active Catalogue
                                    </button>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMedia(m)}
                                    title={`Delete ${m.originalName}`}
                                    aria-label={`Delete ${m.originalName}`}
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB: SEO 301 / 410 URL RULES */}
          {activeTab === "seo" ? (
            <div className="space-y-4 sm:space-y-6">
              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <h2 className="text-base font-bold text-[#0A2540]">
                  301 Redirects &amp; 410 Spam Cleanup Rules
                </h2>
                <p className="mt-1 mb-5 text-xs text-slate-500">
                  Map legitimate legacy URLs with 301 redirects. Spam URLs must return 410 Gone (never redirect spam to homepage).
                </p>
                <form
                  onSubmit={saveRule}
                  noValidate
                  className="grid grid-cols-1 items-start gap-3 sm:grid-cols-4"
                >
                  <div>
                    <input
                      required
                      aria-invalid={Boolean(formErrors.ruleSource)}
                      value={ruleSource}
                      onChange={(e) => {
                        setRuleSource(e.target.value);
                        clearFieldErr("ruleSource");
                      }}
                      placeholder="/old-path"
                      className={getFieldCls("ruleSource")}
                    />
                    {renderErr("ruleSource")}
                  </div>
                  <div>
                    <input
                      aria-invalid={Boolean(formErrors.ruleTarget)}
                      value={ruleTarget}
                      onChange={(e) => {
                        setRuleTarget(e.target.value);
                        clearFieldErr("ruleTarget");
                      }}
                      placeholder="/new-path (blank for 410)"
                      className={getFieldCls("ruleTarget")}
                    />
                    {renderErr("ruleTarget")}
                  </div>
                  <select
                    value={ruleType}
                    onChange={(e) => {
                      setRuleType(e.target.value as "REDIRECT" | "GONE_SPAM");
                      clearFieldErr("ruleTarget");
                    }}
                    className={inputCls}
                  >
                    <option value="REDIRECT">301 Redirect</option>
                    <option value="GONE_SPAM">410 Gone (Spam)</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full rounded-xl bg-[#0071BC] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A2540] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    Save Rule
                  </button>
                </form>

                <form
                  onSubmit={importBulkRules}
                  className="mt-5 border-t border-slate-100 pt-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="bulkUrlRules" className={labelCls}>
                      Bulk Import Legacy 301 Redirects &amp; 410 Spam URLs
                    </label>
                    <span className="text-[11px] text-slate-400">
                      One per line: <code>/old-url -&gt; /new-url</code> or{" "}
                      <code>/spam-url 410</code>
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
                    <textarea
                      id="bulkUrlRules"
                      rows={3}
                      value={bulkRuleText}
                      onChange={(e) => setBulkRuleText(e.target.value)}
                      placeholder={"/products.php?id=5 -> /fabrics/satin\n/legacy-spam-path 410"}
                      className={`${inputCls} min-h-[76px] flex-1 font-mono text-xs`}
                    />
                    <button
                      type="submit"
                      disabled={isImportingRules}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#0071BC] bg-[#0071BC]/5 px-4 py-2.5 text-xs font-semibold text-[#0071BC] transition-colors hover:bg-[#0071BC] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isImportingRules ? "Importing..." : "Bulk Import Rules"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                {/* Mobile Card View (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {rules.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500">
                      No 301/410 URL rules configured yet.
                    </div>
                  ) : (
                    rules.map((r) => (
                      <div
                        key={r._id}
                        className="space-y-2.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                r.statusCode === 410
                                  ? "bg-red-50 text-[#ED1C24]"
                                  : "bg-[#0071BC]/10 text-[#0071BC]"
                              }`}
                            >
                              {r.statusCode}
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                              {r.ruleType}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteRule(r)}
                            title="Delete URL Rule"
                            aria-label={`Delete rule ${r.sourcePath}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="space-y-1.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-[11px]">
                          <div>
                            <span className="font-semibold text-slate-400 uppercase">Source: </span>
                            <span className="font-mono font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                              {r.sourcePath}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-slate-400 uppercase">Target: </span>
                            <span className="font-mono text-slate-600 [overflow-wrap:anywhere]">
                              {r.targetPath || "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Source Path</th>
                        <th className="px-4 py-3">Target Path</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rules.length === 0 ? (
                        <DesktopEmptyRow
                          colSpan={5}
                          message="No 301/410 URL rules configured yet."
                        />
                      ) : (
                        rules.map((r) => (
                          <tr key={r._id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 font-mono text-[#0A2540]">{r.sourcePath}</td>
                            <td className="px-4 py-3 font-mono text-slate-600">{r.targetPath || "—"}</td>
                            <td className="px-4 py-3 font-bold">{r.statusCode}</td>
                            <td className="px-4 py-3">{r.ruleType}</td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => handleDeleteRule(r)}
                                title="Delete URL Rule"
                                aria-label={`Delete rule ${r.sourcePath}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#ED1C24] transition-colors hover:bg-[#ED1C24] hover:text-white"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB: EMAIL & SPF/DKIM */}
          {activeTab === "email" ? (
            <div className="space-y-4 sm:space-y-6">
              <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:space-y-5 sm:p-6">
                <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <div>
                    <h2 className="text-base font-bold text-[#0A2540]">
                      Email Routing, SMTP Status &amp; DNS Authentication
                    </h2>
                    <p className="text-xs text-slate-500">
                      Verify live SMTP handshake and inspect SPF / DKIM / DMARC requirements.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={testSmtp}
                    className="w-full rounded-xl bg-[#F5821F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D96B0C] sm:w-auto"
                  >
                    Verify SMTP Connection
                  </button>
                </div>

                {emailHealth ? (
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:p-5 md:grid-cols-2">
                    <div className="min-w-0 space-y-2 break-words">
                      <p>
                        <strong className="text-[#0A2540]">SMTP Status:</strong>{" "}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            emailHealth.smtpConfigured
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {emailHealth.smtpConfigured
                            ? "Configured & Active"
                            : "Logging Mode (Set SMTP_HOST/USER/PASS in .env)"}
                        </span>
                      </p>
                      <p>
                        <strong className="text-[#0A2540]">Enquiry Recipients:</strong>{" "}
                        <RichEmailText
                          text={`${String(emailHealth.primaryEnquiryRecipient || "")}, ${String(
                            emailHealth.additionalEnquiryRecipient || ""
                          )}`}
                          trackAnalytics={false}
                        />
                      </p>
                      <p>
                        <strong className="text-[#0A2540]">Auto-Confirmation Sender:</strong>{" "}
                        <RichEmailText
                          text={String(emailHealth.autoConfirmationSender || "")}
                          trackAnalytics={false}
                        />
                      </p>
                      <p>
                        <strong className="text-[#0A2540]">Customer Reply-To:</strong>{" "}
                        <RichEmailText
                          text={String(emailHealth.customerReplyTo || "")}
                          trackAnalytics={false}
                        />
                      </p>
                    </div>
                    <div className="min-w-0 break-words">
                      <p className="mb-1.5 font-bold text-[#0A2540]">DNS Authentication Checklist</p>
                      {((emailHealth.dnsChecklist as string[]) || []).length === 0 ? (
                        <p className="text-slate-500">No DNS checklist items available.</p>
                      ) : (
                        <ul className="list-disc space-y-1 pl-4 text-slate-600">
                          {((emailHealth.dnsChecklist as string[]) || []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-200 p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-[#0A2540]">Outbound Email Logs</h3>
                </div>
                {/* Mobile Card View (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {emailLogs.length === 0 ? (
                    <MobileEmptyState message="No outbound email logs recorded yet." />
                  ) : (
                    emailLogs.map((l, idx) => (
                      <div
                        key={idx}
                        className="space-y-1.5 p-4 text-xs transition-colors hover:bg-slate-50/40"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 font-semibold text-[#0A2540] [overflow-wrap:anywhere]">
                            {l.recipient}
                          </div>
                          <span className="shrink-0 rounded-full bg-[#0071BC]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0071BC]">
                            {l.status}
                          </span>
                        </div>
                        <div className="text-slate-600 break-words">{l.subject}</div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Recipient</th>
                        <th className="px-4 py-3">Subject</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {emailLogs.length === 0 ? (
                        <DesktopEmptyRow colSpan={3} message="No outbound email logs recorded yet." />
                      ) : (
                        emailLogs.map((l, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 font-medium text-[#0A2540]">{l.recipient}</td>
                            <td className="px-4 py-3 text-slate-700">{l.subject}</td>
                            <td className="px-4 py-3 font-bold text-[#0071BC]">{l.status}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}

          {/* TAB: COMPANY & SEO SETTINGS */}
          {activeTab === "settings" ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-8">
                <h2 className="text-base font-bold text-[#0A2540]">
                  Company Profile, GA4, Search Console &amp; Catalogue
                </h2>
                <p className="mt-1 mb-5 text-xs text-slate-500">
                  Changes sync across footer, contact page, WhatsApp CTAs, JSON-LD structured data and Analytics.
                </p>

                <form
                  onSubmit={saveSettings}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Company Brand Name *</label>
                      <input
                        required
                        aria-invalid={Boolean(formErrors.settingsBrandName)}
                        value={String(settings.brandName || "")}
                        onChange={(e) => {
                          setSettings({ ...settings, brandName: e.target.value });
                          clearFieldErr("settingsBrandName");
                        }}
                        placeholder="Vaibhav Silks"
                        className={getFieldCls("settingsBrandName")}
                      />
                      {renderErr("settingsBrandName")}
                    </div>
                    <div>
                      <label className={labelCls}>Established Year *</label>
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
                        className={getFieldCls("settingsYear")}
                      />
                      {renderErr("settingsYear")}
                    </div>
                    <div>
                      <label className={labelCls}>Website Domain</label>
                      <input
                        value={String(settings.website || "")}
                        onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                        placeholder="https://www.vaibhavsilks.com"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Mobile / WhatsApp Number *</label>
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
                        className={getFieldCls("settingsWhatsapp")}
                      />
                      {renderErr("settingsWhatsapp")}
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Office &amp; Inspection Facility Address *</label>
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
                        className={getFieldCls("settingsAddress")}
                      />
                      {renderErr("settingsAddress")}
                    </div>
                    <div>
                      <label className={labelCls}>Primary Enquiry Email *</label>
                      <input
                        type="email"
                        aria-invalid={Boolean(formErrors.settingsPrimaryEmail)}
                        value={String(settings.primaryEmail || "")}
                        onChange={(e) => {
                          setSettings({ ...settings, primaryEmail: e.target.value });
                          clearFieldErr("settingsPrimaryEmail");
                        }}
                        placeholder="sales@vaibhavsilks.com"
                        className={getFieldCls("settingsPrimaryEmail")}
                      />
                      {renderErr("settingsPrimaryEmail")}
                    </div>
                    <div>
                      <label className={labelCls}>Additional Enquiry Email *</label>
                      <input
                        type="email"
                        aria-invalid={Boolean(formErrors.settingsAdditionalEmail)}
                        value={String(settings.additionalEnquiryEmail || "")}
                        onChange={(e) => {
                          setSettings({ ...settings, additionalEnquiryEmail: e.target.value });
                          clearFieldErr("settingsAdditionalEmail");
                        }}
                        placeholder="vaibhav@vaibhavsilks.com"
                        className={getFieldCls("settingsAdditionalEmail")}
                      />
                      {renderErr("settingsAdditionalEmail")}
                    </div>
                    <div>
                      <label className={labelCls}>Confirmation Sender Email *</label>
                      <input
                        type="email"
                        aria-invalid={Boolean(formErrors.settingsConfirmationEmail)}
                        value={String(settings.confirmationSenderEmail || "")}
                        onChange={(e) => {
                          setSettings({ ...settings, confirmationSenderEmail: e.target.value });
                          clearFieldErr("settingsConfirmationEmail");
                        }}
                        placeholder="info@vaibhavsilks.com"
                        className={getFieldCls("settingsConfirmationEmail")}
                      />
                      {renderErr("settingsConfirmationEmail")}
                    </div>
                    <div>
                      <label className={labelCls}>Customer Reply-To Email</label>
                      <input
                        type="email"
                        aria-invalid={Boolean(formErrors.settingsReplyToEmail)}
                        value={String(settings.customerReplyToEmail || "")}
                        onChange={(e) => {
                          setSettings({ ...settings, customerReplyToEmail: e.target.value });
                          clearFieldErr("settingsReplyToEmail");
                        }}
                        placeholder="sales@vaibhavsilks.com"
                        className={getFieldCls("settingsReplyToEmail")}
                      />
                      {renderErr("settingsReplyToEmail")}
                    </div>
                    <div>
                      <label className={labelCls}>GA4 Measurement ID</label>
                      <input
                        value={String(settings.gaMeasurementId || "")}
                        onChange={(e) =>
                          setSettings({ ...settings, gaMeasurementId: e.target.value })
                        }
                        placeholder="G-XXXXXXXXXX"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Google Search Console Token</label>
                      <input
                        value={String(settings.gscVerificationToken || "")}
                        onChange={(e) =>
                          setSettings({ ...settings, gscVerificationToken: e.target.value })
                        }
                        placeholder="Verification meta token"
                        className={inputCls}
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
                      onSelectLibrary={(urlPath) =>
                        setSettings((prev) => ({ ...prev, logoUrl: urlPath }))
                      }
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
                          () => {
                            setSettings((prev) => ({ ...prev, logoUrl: null }));
                          }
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
                          () => {
                            setSettings((prev) => ({ ...prev, heroBannerUrl: null }));
                          }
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
                        () => {
                          setSettings((prev) => ({ ...prev, approvedCataloguePdfUrl: null }));
                        }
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
                  <form
                    onSubmit={changePassword}
                    noValidate
                    className="space-y-3"
                  >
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
                        <span>
                          {isDownloadingBackup ? "Preparing Backup..." : "Download Full JSON"}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isTriggeringBackup}
                        onClick={triggerServerBackup}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-xs font-semibold text-[#0A2540] transition-colors hover:border-[#0071BC] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${isTriggeringBackup ? "animate-spin" : ""}`}
                        />
                        <span>
                          {isTriggeringBackup ? "Saving Snapshot..." : "Save Server Snapshot"}
                        </span>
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
                            <span className="truncate font-mono text-[#0A2540]">
                              {snap.filename}
                            </span>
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
                        <label className={labelCls}>Staff Full Name *</label>
                        <input
                          value={newUserName}
                          onChange={(e) => {
                            setNewUserName(e.target.value);
                            clearFieldErr("newUserName");
                          }}
                          placeholder="e.g. Export Manager"
                          className={getFieldCls("newUserName")}
                        />
                        {renderErr("newUserName")}
                      </div>
                      <div>
                        <label className={labelCls}>Staff Email *</label>
                        <input
                          type="email"
                          value={newUserEmail}
                          onChange={(e) => {
                            setNewUserEmail(e.target.value);
                            clearFieldErr("newUserEmail");
                          }}
                          placeholder="team@vaibhavsilks.com"
                          className={getFieldCls("newUserEmail")}
                        />
                        {renderErr("newUserEmail")}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>Role</label>
                          <select
                            value={newUserRole}
                            onChange={(e) => setNewUserRole(e.target.value as "ADMIN" | "EDITOR")}
                            className={inputCls}
                          >
                            <option value="EDITOR">EDITOR (Catalog &amp; CMS)</option>
                            <option value="ADMIN">ADMIN (Full Access)</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Password *</label>
                          <input
                            type="password"
                            value={newUserPassword}
                            onChange={(e) => {
                              setNewUserPassword(e.target.value);
                              clearFieldErr("newUserPassword");
                            }}
                            placeholder="Min 8 chars"
                            className={getFieldCls("newUserPassword")}
                          />
                        </div>
                      </div>
                      {renderErr("newUserPassword")}
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full cursor-pointer rounded-xl bg-[#F5821F] py-2.5 text-xs font-semibold text-white hover:bg-[#D96B0C] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Add Team User
                      </button>
                    </form>

                    <div className="mt-4 space-y-2">
                      {teamUsers.map((u) => (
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
                  </section>
                ) : null}
              </div>
            </div>
          ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
