export interface AdminUserItem {
  _id: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "EDITOR";
  isActive: boolean;
  lastLoginAt?: string | null;
}

export type TabKey =
  | "enquiries"
  | "products"
  | "categories"
  | "finished"
  | "applications"
  | "translations"
  | "visibility"
  | "media"
  | "seo"
  | "email"
  | "settings";

export interface AdminStats {
  totalEnquiries: number;
  newEnquiries: number;
  totalProducts: number;
  totalCategories: number;
  totalFinishedProducts?: number;
  totalApplications?: number;
  totalMedia?: number;
}

export interface EnquiryItem {
  _id: string;
  referenceId: string;
  locale: string;
  companyName: string;
  contactPerson: string;
  country: string;
  email: string;
  phoneWhatsapp: string;
  businessType: string;
  fabricQuality: string;
  quantity: string;
  gsm: string;
  width: string;
  destinationPort: string;
  attachmentOriginalName?: string;
  status: "NEW" | "REVIEWED" | "QUOTED" | "ARCHIVED";
  internalNotes?: string;
}

export interface ProductLocaleData {
  shortSummary?: string;
  description?: string;
  seoDescription?: string;
  specs?: Record<string, string>;
  applications?: string[];
}

export interface ProductItem {
  slug: string;
  tradeName: string;
  canonicalCategorySlug: string;
  crossLinkedCategories: string[];
  sortNumber: number;
  pattern: string;
  isFeaturedDemo: boolean;
  isActive?: boolean;
  regionalMarkets?: string[];
  images?: { main?: string; texture?: string; drape?: string };
  translations?: Record<string, ProductLocaleData>;
}

export interface CategoryLocaleData {
  name?: string;
  shortTagline?: string;
  intro?: string;
  seoTitle?: string;
  seoH1?: string;
  seoDescription?: string;
  regionalCopy?: string;
  verifiedNote?: string;
}

export interface CategoryItem {
  slug: string;
  sortOrder: number;
  pattern?: string;
  isActive?: boolean;
  listedQualities: string[];
  relatedFinishedSlugs?: string[];
  verifiedNote?: Record<string, string> | null;
  images?: { main?: string };
  translations?: Record<string, CategoryLocaleData>;
}

export interface FinishedProductLocaleData {
  name?: string;
  shortDesc?: string;
  description?: string;
  dimensions?: string;
  fabricChoices?: string;
  finishing?: string;
}

export interface FinishedProductItem {
  slug: string;
  sortOrder: number;
  linkFromUniformHub: boolean;
  isActive?: boolean;
  images?: { main?: string };
  translations?: Record<string, FinishedProductLocaleData>;
}

export interface ApplicationSubSection {
  heading: Record<string, string>;
  body: Record<string, string>;
}

export interface ApplicationLocaleData {
  title?: string;
  h1?: string;
  seoTitle?: string;
  seoDescription?: string;
  countriesOrFocus?: string;
  summary?: string;
  body?: string;
  ctaNote?: string;
}

export interface ApplicationHubItem {
  slug: string;
  sortOrder: number;
  isRegional: boolean;
  isActive?: boolean;
  recommendedCategories: string[];
  subSections?: ApplicationSubSection[];
  translations?: Record<string, ApplicationLocaleData>;
}

export interface LocaleItem {
  code: string;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  hreflang?: string;
  isActive?: boolean;
  isDefault?: boolean;
  sortOrder?: number;
}

export interface TranslationItem {
  locale: string;
  keyPath: string;
  value: string;
  updatedBy: string;
}

export interface MediaItem {
  filename: string;
  originalName: string;
  assetKind: string;
  urlPath: string;
  sizeBytes: number;
}

export interface UrlRuleItem {
  _id: string;
  sourcePath: string;
  targetPath: string | null;
  statusCode: number;
  ruleType: string;
}

export interface EmailLogItem {
  recipient: string;
  sender: string;
  replyTo: string;
  subject: string;
  status: string;
  createdAt: string;
}

export const PATTERN_OPTIONS = [
  "chiffon",
  "crepe",
  "satin",
  "georgette",
  "voile",
  "metallic-jacquard",
  "self-jacquard",
  "viscose",
  "nylon",
  "dobby",
  "slub",
  "specialty",
  "uniform",
] as const;

export const STATUS_BADGE: Record<EnquiryItem["status"], string> = {
  NEW: "bg-amber-50 text-amber-800 border-amber-200",
  REVIEWED: "bg-sky-50 text-sky-800 border-sky-200",
  QUOTED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ARCHIVED: "bg-slate-100 text-slate-600 border-slate-200",
};

export const ADMIN_INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0071BC] focus:ring-2 focus:ring-[#0071BC]/15 focus:outline-none";

export const ADMIN_LABEL_CLS = "mb-1.5 block text-xs font-semibold text-[#0A2540]";

export type ApiFetchFn = (
  path: string,
  options?: RequestInit,
  overrideToken?: string
) => Promise<Record<string, unknown>>;

export type NotifyFn = (text: string, isErr?: boolean) => void;

export type RequestConfirmFn = (
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => Promise<void> | void,
  kind?: "delete" | "logout"
) => void;

export type UploadFileAssetFn = (
  fieldKey: string,
  file: File,
  assetKind: "fabric" | "catalogue" | "facility" | "brand" | "hero",
  onSuccessUrl: (urlPath: string) => void
) => Promise<void>;
