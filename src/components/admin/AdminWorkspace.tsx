"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  FolderOpen,
  Globe,
  Inbox,
  Layers,
  LogOut,
  Mail,
  Menu,
  Package,
  RefreshCw,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";
import type {
  AdminStats,
  AdminUserItem,
  ApplicationHubItem,
  CategoryItem,
  EmailLogItem,
  EnquiryItem,
  FinishedProductItem,
  LocaleItem,
  MediaItem,
  ProductItem,
  TabKey,
  TranslationItem,
  UrlRuleItem,
} from "./admin-types";
import { adminApiUrl, formatApiError, writeStoredAdminToken } from "./admin-session";

function TabLoadingSkeleton() {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#0071BC] border-t-transparent" />
        <span className="text-xs font-semibold text-slate-600">Loading workspace module...</span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

const EnquiriesTab = dynamic(
  () => import("./EnquiriesTab").then((m) => m.EnquiriesTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const ProductsTab = dynamic(
  () => import("./ProductsTab").then((m) => m.ProductsTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const CategoriesTab = dynamic(
  () => import("./CategoriesTab").then((m) => m.CategoriesTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const FinishedProductsTab = dynamic(
  () => import("./FinishedProductsTab").then((m) => m.FinishedProductsTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const ApplicationsTab = dynamic(
  () => import("./ApplicationsTab").then((m) => m.ApplicationsTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const PageContentEditor = dynamic(
  () => import("./PageContentEditor").then((m) => m.PageContentEditor),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const VisibilityTab = dynamic(
  () => import("./VisibilityTab").then((m) => m.VisibilityTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const MediaTab = dynamic(
  () => import("./MediaTab").then((m) => m.MediaTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const SeoRulesTab = dynamic(
  () => import("./SeoRulesTab").then((m) => m.SeoRulesTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const EmailTab = dynamic(
  () => import("./EmailTab").then((m) => m.EmailTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);
const SettingsTab = dynamic(
  () => import("./SettingsTab").then((m) => m.SettingsTab),
  { ssr: false, loading: () => <TabLoadingSkeleton /> }
);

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
      { key: "visibility", label: "Show / Hide Content & Images", icon: Eye },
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

type ResourceKey =
  | "enquiries"
  | "products"
  | "categories"
  | "finished"
  | "applications"
  | "translations"
  | "media"
  | "seo"
  | "email"
  | "settingsUsersBackups";

const TAB_RESOURCES: Record<TabKey, ResourceKey[]> = {
  enquiries: ["enquiries"],
  products: ["products", "categories", "media"],
  categories: ["categories", "media"],
  finished: ["finished", "media"],
  applications: ["applications"],
  translations: ["translations"],
  visibility: ["translations"],
  media: ["media"],
  seo: ["seo"],
  email: ["email"],
  settings: ["media", "settingsUsersBackups"],
};

interface AdminWorkspaceProps {
  token: string;
  initialUser?: { email: string; role?: "OWNER" | "ADMIN" | "EDITOR" } | null;
}

export function AdminWorkspace({ token, initialUser }: AdminWorkspaceProps) {
  const [userEmail, setUserEmail] = useState<string>(initialUser?.email || "");
  const [userRole, setUserRole] = useState<"OWNER" | "ADMIN" | "EDITOR">(
    initialUser?.role || "OWNER"
  );
  const [activeTab, setActiveTab] = useState<TabKey>("enquiries");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isErr?: boolean } | null>(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [tabLoading, setTabLoading] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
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
  const [serverBackups, setServerBackups] = useState<
    { filename: string; sizeBytes: number; modifiedAt: string }[]
  >([]);

  const [loadedResources, setLoadedResources] = useState<Set<ResourceKey>>(() => new Set());
  const loadedResourcesRef = useRef<Set<ResourceKey>>(new Set());
  const inflightResourcesRef = useRef<Set<ResourceKey>>(new Set());
  const mainRef = useRef<HTMLElement>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    kind?: "delete" | "logout";
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const notify = useCallback((text: string, isErr = false) => {
    setStatusMsg({ text, isErr });
    setTimeout(() => setStatusMsg(null), 5000);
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

  const scrollAdminToTop = useCallback(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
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
      const res = await fetch(adminApiUrl(path), {
        ...options,
        headers,
        signal: options.signal ?? AbortSignal.timeout(12_000),
      });
      if (res.status === 401) {
        writeStoredAdminToken("");
        throw new Error("Session expired");
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(`Unexpected response (${res.status}) from ${path}`);
      }
      return (await res.json()) as Record<string, unknown>;
    },
    [token]
  );

  const markResourceLoaded = useCallback((key: ResourceKey) => {
    loadedResourcesRef.current.add(key);
    setLoadedResources(new Set(loadedResourcesRef.current));
  }, []);

  const fetchResource = useCallback(
    async (key: ResourceKey, roleHint?: "OWNER" | "ADMIN" | "EDITOR") => {
      const effectiveRole = roleHint ?? userRole;
      switch (key) {
        case "enquiries": {
          const enq = await apiFetch("/admin/enquiries");
          if (enq.success) setEnquiries((enq.enquiries as EnquiryItem[] | undefined) || []);
          break;
        }
        case "products": {
          const prods = await apiFetch("/admin/products");
          if (prods.success) setProducts((prods.products as ProductItem[] | undefined) || []);
          break;
        }
        case "categories": {
          const cats = await apiFetch("/admin/categories");
          if (cats.success) setCategories((cats.categories as CategoryItem[] | undefined) || []);
          break;
        }
        case "finished": {
          const fin = await apiFetch("/admin/finished-products");
          if (fin.success) {
            setFinishedProducts((fin.finishedProducts as FinishedProductItem[] | undefined) || []);
          }
          break;
        }
        case "applications": {
          const apps = await apiFetch("/admin/applications");
          if (apps.success) {
            setApplications((apps.applications as ApplicationHubItem[] | undefined) || []);
          }
          break;
        }
        case "translations": {
          const trans = await apiFetch("/admin/translations");
          if (trans.success) {
            setTranslations((trans.translations as TranslationItem[] | undefined) || []);
          }
          break;
        }
        case "media": {
          const med = await apiFetch("/admin/media");
          if (med.success) setMedia((med.media as MediaItem[] | undefined) || []);
          break;
        }
        case "seo": {
          const rul = await apiFetch("/admin/url-rules");
          if (rul.success) setRules((rul.rules as UrlRuleItem[] | undefined) || []);
          break;
        }
        case "email": {
          const [health, logs] = await Promise.all([
            apiFetch("/admin/email-health"),
            apiFetch("/admin/email-logs"),
          ]);
          if (health.success) {
            setEmailHealth((health.configuration as Record<string, unknown> | undefined) || null);
          }
          if (logs.success) setEmailLogs((logs.logs as EmailLogItem[] | undefined) || []);
          break;
        }
        case "settingsUsersBackups": {
          const promises: Promise<Record<string, unknown>>[] = [];
          const wantUsers = effectiveRole === "OWNER";
          const wantBackups = effectiveRole !== "EDITOR";
          promises.push(
            wantUsers
              ? apiFetch("/admin/users").catch(() => ({ success: false }))
              : Promise.resolve({ success: false })
          );
          promises.push(
            wantBackups
              ? apiFetch("/admin/backups").catch(() => ({ success: false }))
              : Promise.resolve({ success: false })
          );
          const [usersRes, backupsRes] = await Promise.all(promises);
          if (usersRes.success) setTeamUsers((usersRes.users as AdminUserItem[] | undefined) || []);
          if (backupsRes.success) {
            setServerBackups(
              (backupsRes.snapshots as
                | { filename: string; sizeBytes: number; modifiedAt: string }[]
                | undefined) || []
            );
          }
          break;
        }
      }
      markResourceLoaded(key);
    },
    [apiFetch, markResourceLoaded, userRole]
  );

  const ensureTabResources = useCallback(
    async (tab: TabKey, roleHint?: "OWNER" | "ADMIN" | "EDITOR") => {
      const needed = TAB_RESOURCES[tab].filter(
        (resKey) =>
          !loadedResourcesRef.current.has(resKey) && !inflightResourcesRef.current.has(resKey)
      );
      if (needed.length === 0) return;
      needed.forEach((k) => inflightResourcesRef.current.add(k));
      setTabLoading(true);
      try {
        await Promise.allSettled(needed.map((k) => fetchResource(k, roleHint)));
      } finally {
        needed.forEach((k) => inflightResourcesRef.current.delete(k));
        setTabLoading(false);
      }
    },
    [fetchResource]
  );

  const runBootstrap = useCallback(async () => {
    if (!token) {
      setBootLoading(false);
      return;
    }

    try {
      const meRes = await apiFetch("/auth/me", {}, token);
      if (!meRes?.success || !(meRes.user as { email?: string } | undefined)?.email) {
        writeStoredAdminToken("");
        return;
      }

      const meUser = meRes.user as { email: string; role?: "OWNER" | "ADMIN" | "EDITOR" };
      setUserEmail(meUser.email);
      if (meUser.role) setUserRole(meUser.role);

      // Load lightweight shell essentials + default active tab data in parallel
      const [dashRes, settingsRes, localesRes, enqRes] = await Promise.allSettled([
        apiFetch("/admin/dashboard", {}, token),
        apiFetch("/admin/settings", {}, token),
        apiFetch("/admin/locales", {}, token),
        apiFetch("/admin/enquiries", {}, token),
      ]);

      if (dashRes.status === "fulfilled" && dashRes.value.success) {
        setStats((dashRes.value.stats as AdminStats | undefined) ?? null);
      }
      if (settingsRes.status === "fulfilled" && settingsRes.value.success) {
        setSettings((settingsRes.value.settings as Record<string, unknown> | undefined) || {});
      }
      if (localesRes.status === "fulfilled" && localesRes.value.success) {
        setLocales((localesRes.value.locales as LocaleItem[] | undefined) || []);
      }
      if (enqRes.status === "fulfilled" && enqRes.value.success) {
        setEnquiries((enqRes.value.enquiries as EnquiryItem[] | undefined) || []);
        markResourceLoaded("enquiries");
      }
    } catch (err) {
      if ((err as Error).message !== "Session expired") {
        setBootError("Unable to reach Backend API server. Make sure the backend API is running.");
      }
    } finally {
      setBootLoading(false);
    }
  }, [apiFetch, markResourceLoaded, token]);

  const bootstrapSession = useCallback(async () => {
    setBootLoading(true);
    setBootError(null);
    await runBootstrap();
  }, [runBootstrap]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await runBootstrap();
    })();
    return () => {
      cancelled = true;
    };
  }, [runBootstrap]);

  const handleSelectTab = useCallback(
    (tab: TabKey) => {
      setActiveTab(tab);
      setSidebarOpen(false);
      void ensureTabResources(tab);
    },
    [ensureTabResources]
  );

  const refreshCatalogData = useCallback(async () => {
    try {
      const [prods, cats, fin, apps, trans] = await Promise.allSettled([
        apiFetch("/admin/products"),
        apiFetch("/admin/categories"),
        apiFetch("/admin/finished-products"),
        apiFetch("/admin/applications"),
        apiFetch("/admin/translations"),
      ]);
      if (prods.status === "fulfilled" && prods.value.success) {
        setProducts((prods.value.products as ProductItem[] | undefined) || []);
        markResourceLoaded("products");
      }
      if (cats.status === "fulfilled" && cats.value.success) {
        setCategories((cats.value.categories as CategoryItem[] | undefined) || []);
        markResourceLoaded("categories");
      }
      if (fin.status === "fulfilled" && fin.value.success) {
        setFinishedProducts((fin.value.finishedProducts as FinishedProductItem[] | undefined) || []);
        markResourceLoaded("finished");
      }
      if (apps.status === "fulfilled" && apps.value.success) {
        setApplications((apps.value.applications as ApplicationHubItem[] | undefined) || []);
        markResourceLoaded("applications");
      }
      if (trans.status === "fulfilled" && trans.value.success) {
        setTranslations((trans.value.translations as TranslationItem[] | undefined) || []);
        markResourceLoaded("translations");
      }
    } catch {
      // Ignore transient refresh failure
    }
  }, [apiFetch, markResourceLoaded]);

  const reloadAllLoadedResources = useCallback(async () => {
    loadedResourcesRef.current.clear();
    setLoadedResources(new Set());
    await bootstrapSession();
    await refreshCatalogData();
  }, [bootstrapSession, refreshCatalogData]);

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

  const requestConfirm = useCallback(
    (
      title: string,
      message: string,
      confirmLabel: string,
      onConfirm: () => Promise<void> | void,
      kind: "delete" | "logout" = "delete"
    ) => {
      setDeleteConfirm({ title, message, confirmLabel, kind, onConfirm });
    },
    []
  );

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

  function handleLogout() {
    writeStoredAdminToken("");
  }

  const downloadAuthenticatedFile = useCallback(
    async (apiPath: string, fallbackName: string, errMessage: string): Promise<boolean> => {
      try {
        const res = await fetch(adminApiUrl(apiPath), {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(20_000),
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
    },
    [notify, token]
  );

  const uploadFileAsset = useCallback(
    async (
      fieldKey: string,
      file: File,
      assetKind: "fabric" | "catalogue" | "facility" | "brand" | "hero",
      onSuccessUrl: (urlPath: string) => void
    ) => {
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
    },
    [apiFetch, notify, uploadingField]
  );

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

  const totalEnquiriesCount = loadedResources.has("enquiries")
    ? enquiries.length
    : (stats?.totalEnquiries ?? 0);
  const newEnquiriesCount = loadedResources.has("enquiries")
    ? enquiries.filter((e) => e.status === "NEW").length
    : (stats?.newEnquiries ?? 0);
  const activeCategoriesCount = loadedResources.has("categories")
    ? categories.filter((c) => c.isActive !== false).length
    : (stats?.totalCategories ?? 0);
  const activeProductsCount = loadedResources.has("products")
    ? products.filter((p) => p.isActive !== false).length
    : (stats?.totalProducts ?? 0);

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
                        onClick={() => handleSelectTab(key)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                          active
                            ? "bg-[#0071BC] text-white shadow-sm"
                            : "text-slate-300 hover:bg-white/8 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{label}</span>
                        </span>
                        {key === "enquiries" && newEnquiriesCount > 0 ? (
                          <span className="rounded-full bg-[#F5821F] px-2 py-0.5 text-[10px] font-bold text-white">
                            {newEnquiriesCount}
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
            <p className="truncate text-xs font-semibold text-white">
              {userEmail || "Authenticated Admin"}
            </p>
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
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/8 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#ED1C24] hover:bg-[#ED1C24] hover:text-white"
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
              <button
                type="button"
                onClick={() => void reloadAllLoadedResources()}
                title="Refresh data"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0A2540] hover:text-[#0A2540]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${bootLoading || tabLoading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>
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

        <main ref={mainRef} className="px-3 pt-4 pb-3 sm:px-8 sm:py-6 lg:flex-1 lg:overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl space-y-4 sm:space-y-6">
            {bootError ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#ED1C24]" />
                  <span>{bootError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void bootstrapSession()}
                  className="cursor-pointer rounded-lg bg-[#0A2540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0071BC]"
                >
                  Retry Connection
                </button>
              </div>
            ) : null}

            {/* Enterprise KPI Strip */}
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
                    {totalEnquiriesCount}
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
                    {newEnquiriesCount}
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
                    {activeCategoriesCount}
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
                    {activeProductsCount}
                  </p>
                </div>
              </div>
            ) : bootLoading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                  />
                ))}
              </div>
            ) : null}

            {tabLoading ? <TabLoadingSkeleton /> : null}

            {activeTab === "enquiries" && !bootLoading ? (
              <EnquiriesTab
                enquiries={enquiries}
                setEnquiries={setEnquiries}
                userRole={userRole}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                downloadAuthenticatedFile={downloadAuthenticatedFile}
              />
            ) : null}

            {activeTab === "products" ? (
              <ProductsTab
                products={products}
                setProducts={setProducts}
                locales={locales}
                imageLibraryOptions={imageLibraryOptions}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                uploadFileAsset={uploadFileAsset}
                uploadingField={uploadingField}
                triggerRevalidate={triggerRevalidate}
                scrollToTop={scrollAdminToTop}
              />
            ) : null}

            {activeTab === "categories" ? (
              <CategoriesTab
                categories={categories}
                setCategories={setCategories}
                locales={locales}
                imageLibraryOptions={imageLibraryOptions}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                uploadFileAsset={uploadFileAsset}
                uploadingField={uploadingField}
                triggerRevalidate={triggerRevalidate}
                scrollToTop={scrollAdminToTop}
              />
            ) : null}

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
                onOpenVisibilityTab={() => handleSelectTab("visibility")}
                scrollToTop={scrollAdminToTop}
              />
            ) : null}

            {activeTab === "visibility" ? (
              <VisibilityTab
                translations={translations}
                setTranslations={setTranslations}
                userEmail={userEmail}
                apiFetch={apiFetch}
                notify={notify}
                triggerRevalidate={triggerRevalidate}
                onOpenTextEditor={() => handleSelectTab("translations")}
              />
            ) : null}

            {activeTab === "media" ? (
              <MediaTab
                media={media}
                setMedia={setMedia}
                settings={settings}
                setSettings={setSettings}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                triggerRevalidate={triggerRevalidate}
              />
            ) : null}

            {activeTab === "seo" ? (
              <SeoRulesTab
                rules={rules}
                setRules={setRules}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                triggerRevalidate={triggerRevalidate}
              />
            ) : null}

            {activeTab === "email" ? (
              <EmailTab
                emailHealth={emailHealth}
                emailLogs={emailLogs}
                apiFetch={apiFetch}
                notify={notify}
              />
            ) : null}

            {activeTab === "settings" ? (
              <SettingsTab
                settings={settings}
                setSettings={setSettings}
                userRole={userRole}
                teamUsers={teamUsers}
                setTeamUsers={setTeamUsers}
                serverBackups={serverBackups}
                setServerBackups={setServerBackups}
                imageLibraryOptions={imageLibraryOptions}
                pdfLibraryOptions={pdfLibraryOptions}
                apiFetch={apiFetch}
                notify={notify}
                requestConfirm={requestConfirm}
                uploadFileAsset={uploadFileAsset}
                uploadingField={uploadingField}
                triggerRevalidate={triggerRevalidate}
                downloadAuthenticatedFile={downloadAuthenticatedFile}
                onRestoreComplete={reloadAllLoadedResources}
              />
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
