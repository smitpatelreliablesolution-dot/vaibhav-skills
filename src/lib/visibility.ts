export const VISIBILITY_TRANSLATION_KEY = "siteConfig.visibility";

export type VisibilitySectionId =
  | "headerTopBar"
  | "headerLogo"
  | "headerNav"
  | "headerCataloguePdf"
  | "headerQuoteBtn"
  | "floatingWhatsApp"
  | "homeHeroSection"
  | "homeHeroContent"
  | "homeHeroActions"
  | "homeHeroMetrics"
  | "homeHeroShowcase"
  | "homeHeroImage"
  | "homeHeroFeaturedBar"
  | "homeAboutSection"
  | "homeAboutLinks"
  | "homeFabricsSection"
  | "homeFinishedSection"
  | "homeApplicationsSection"
  | "homeMarketsSection"
  | "homeMarketsBadges"
  | "homeQualitySection"
  | "homeHeritageSection"
  | "homeHeritageLogo"
  | "homeEnquiryCtaSection"
  | "mediaCategoryVisuals"
  | "mediaFinishedVisuals"
  | "mediaProductGallery"
  | "aboutVisionMission"
  | "aboutOperationsFounder"
  | "aboutBottomCta"
  | "exportContainers"
  | "exportProcessSteps"
  | "applicationsRegionalHubs"
  | "applicationsIndustryHubs"
  | "applicationDetailSubSections"
  | "applicationDetailRecommendedFabrics"
  | "applicationDetailCta"
  | "contactForm"
  | "contactOfficeCard"
  | "contactDirectChannels"
  | "productSpecsTable"
  | "productApplications"
  | "footerBrandSummary"
  | "footerFabricsLinks"
  | "footerSolutionsLinks"
  | "footerContactColumn"
  | "footerDisclaimerNote";

export interface VisibilitySectionMeta {
  id: VisibilitySectionId;
  label: string;
  description: string;
}

export interface VisibilitySectionGroup {
  groupTitle: string;
  groupDescription: string;
  items: VisibilitySectionMeta[];
}

export const VISIBILITY_SECTION_GROUPS: VisibilitySectionGroup[] = [
  {
    groupTitle: "Homepage — Hero Section (Text, Image & Spec Bar)",
    groupDescription:
      "Show Hero Image Only by hiding Hero Text, Action Buttons & Trust Metrics, or toggle any Hero block individually.",
    items: [
      {
        id: "homeHeroSection",
        label: "Entire Hero Section",
        description: "Master switch for the top Hero banner band on the homepage.",
      },
      {
        id: "homeHeroContent",
        label: "Hero Eyebrow, Headline (H1) & Subtitle Text",
        description: "Turn OFF to hide the left-side hero heading and subtitle text.",
      },
      {
        id: "homeHeroActions",
        label: "Hero CTA Buttons & Quick Links",
        description: "Explore Fabrics, Send Bulk Enquiry, WhatsApp & Catalogue PDF links.",
      },
      {
        id: "homeHeroMetrics",
        label: "Hero 4 Trust Metrics Strip",
        description: "Established Year, Woven Catalogue, Container Export & Surat Operations.",
      },
      {
        id: "homeHeroShowcase",
        label: "Hero Right Visual Showcase Container",
        description: "Master toggle for the right-side hero image and featured product card.",
      },
      {
        id: "homeHeroImage",
        label: "Hero Banner Photograph",
        description: "Turn OFF to hide the main hero studio fabric photograph.",
      },
      {
        id: "homeHeroFeaturedBar",
        label: "Hero Featured Product Spec Bar",
        description: "Featured trade name, GSM/Width/MOQ strip and View Specifications button.",
      },
    ],
  },
  {
    groupTitle: "Homepage — Page Sections & Brand Blocks",
    groupDescription: "Control visibility of every major section across the homepage.",
    items: [
      {
        id: "homeAboutSection",
        label: "About Overview Section",
        description: "Company introduction heading and narrative on the homepage.",
      },
      {
        id: "homeAboutLinks",
        label: "About Section Navigation Links",
        description: "Quick links to About Us and Export pages under the overview heading.",
      },
      {
        id: "homeFabricsSection",
        label: "Core Woven Fabric Categories Grid",
        description: "Featured woven fabric category cards section on homepage.",
      },
      {
        id: "homeFinishedSection",
        label: "Finished Textile Products Section",
        description: "Bulk finished textile product cards section on homepage.",
      },
      {
        id: "homeApplicationsSection",
        label: "Industry & Garment Applications Section",
        description: "Numbered B2B application hubs section on homepage.",
      },
      {
        id: "homeMarketsSection",
        label: "International Markets Navy Band",
        description: "Dark navy export corridor overview and regional market cards.",
      },
      {
        id: "homeMarketsBadges",
        label: "International Markets Region Tags",
        description: "Country & corridor chips inside the International Markets band.",
      },
      {
        id: "homeQualitySection",
        label: "Manufacturing & Quality Pillars Section",
        description: "3-column quality assurance and inspection specifications band.",
      },
      {
        id: "homeHeritageSection",
        label: "Heritage Section",
        description: "Established heritage heading and corporate trust copy.",
      },
      {
        id: "homeHeritageLogo",
        label: "Heritage Brand Crest Box",
        description: "Framed company logo card on the right side of the Heritage section.",
      },
      {
        id: "homeEnquiryCtaSection",
        label: "Bottom Bulk Enquiry CTA Banner",
        description: "Full-width dark navy Bulk Enquiry call-to-action strip.",
      },
    ],
  },
  {
    groupTitle: "Catalog & Product Images / Visuals (Sitewide)",
    groupDescription:
      "Hide or show fabric photography and studio swatches across homepage, directory and product pages.",
    items: [
      {
        id: "mediaCategoryVisuals",
        label: "Fabric Category & Card Photographs / Swatches",
        description: "Applies to category cards on Home, /fabrics, category headers and fabric cards.",
      },
      {
        id: "mediaFinishedVisuals",
        label: "Finished Textile Product Photographs / Swatches",
        description: "Applies to finished product cards on Home, /finished-textile-products and detail pages.",
      },
      {
        id: "mediaProductGallery",
        label: "Product Detail 3-View Photo Gallery",
        description: "Main, Texture Close-Up & Drape gallery cards on product detail pages.",
      },
    ],
  },
  {
    groupTitle: "Header, Navigation & Floating Controls",
    groupDescription: "Manage top utility bar, logo, navigation menu and floating WhatsApp.",
    items: [
      {
        id: "headerTopBar",
        label: "Top Executive Utility Bar",
        description: "Dark navy top strip with Est. year, email, phone and language switcher.",
      },
      {
        id: "headerLogo",
        label: "Header Brand Logo",
        description: "Company logo and wordmark inside the sticky white navigation bar.",
      },
      {
        id: "headerNav",
        label: "Primary Navigation Menu Links",
        description: "Home, About, Fabrics, Finished Products, Applications, Export & Contact links.",
      },
      {
        id: "headerCataloguePdf",
        label: "Top Bar Catalogue PDF Link",
        description: "PDF download link in the dark navy header bar (when PDF is uploaded).",
      },
      {
        id: "headerQuoteBtn",
        label: "Header 'Request a Quote' Button",
        description: "Primary right-hand CTA button in the sticky navigation header.",
      },
      {
        id: "floatingWhatsApp",
        label: "Floating WhatsApp Button",
        description: "Bottom-right sticky WhatsApp enquiry button across public pages.",
      },
    ],
  },
  {
    groupTitle: "Inner Pages (About, Export, Applications, Contact & Product Specs)",
    groupDescription: "Show or hide key blocks across secondary B2B pages.",
    items: [
      {
        id: "aboutVisionMission",
        label: "About Page: Vision & Mission Cards",
        description: "Two-column 01 Vision / 02 Mission section on About Us.",
      },
      {
        id: "aboutOperationsFounder",
        label: "About Page: Surat Operations & Founder Heritage Cards",
        description: "Facility address card and leadership heritage card on About Us.",
      },
      {
        id: "aboutBottomCta",
        label: "About Page: Bottom Enquiry CTA Strip",
        description: "Dark navy contact callout banner at the bottom of About Us.",
      },
      {
        id: "exportContainers",
        label: "Export Page: 20ft & 40ft Container Cards",
        description: "FCL shipment capacity comparison cards on Export page.",
      },
      {
        id: "exportProcessSteps",
        label: "Export Page: Enquiry Steps & Catalogue Box",
        description: "Step-by-step wholesale export workflow and PDF download card.",
      },
      {
        id: "applicationsRegionalHubs",
        label: "Applications Page: Regional Export Hubs Grid",
        description: "Regional export corridors and market hubs section on /applications.",
      },
      {
        id: "applicationsIndustryHubs",
        label: "Applications Page: Industry Application Hubs Grid",
        description: "Garment and textile application hubs section on /applications.",
      },
      {
        id: "applicationDetailSubSections",
        label: "Application Detail: Sub-Section Cards & Compliance Note",
        description: "Operational overview cards and sourcing note on /applications/[slug].",
      },
      {
        id: "applicationDetailRecommendedFabrics",
        label: "Application Detail: Recommended Fabric Categories",
        description: "Cross-linked recommended fabric categories grid on /applications/[slug].",
      },
      {
        id: "applicationDetailCta",
        label: "Application Detail: Enquiry & WhatsApp Buttons",
        description: "Bottom Bulk Enquiry and WhatsApp action buttons on /applications/[slug].",
      },
      {
        id: "contactForm",
        label: "Contact Page: B2B Enquiry Form",
        description: "Multi-field wholesale fabric enquiry form on /contact-us.",
      },
      {
        id: "contactOfficeCard",
        label: "Contact Page: Surat Facility Dark Card",
        description: "Office address and Surat operations disclaimer box.",
      },
      {
        id: "contactDirectChannels",
        label: "Contact Page: Direct Phone, Email & WhatsApp Card",
        description: "Direct communication links card in the right sidebar.",
      },
      {
        id: "productSpecsTable",
        label: "Product Page: Technical Specifications Table",
        description: "GSM, Width, Weave, Finish, Colours, Packing, MOQ & Delivery table.",
      },
      {
        id: "productApplications",
        label: "Product Page: Cross-Linked Categories & Applications",
        description: "Recommended garment applications and cross-category tags.",
      },
    ],
  },
  {
    groupTitle: "Footer Columns & Legal Disclaimer",
    groupDescription: "Control individual footer columns and bottom legal/facility notice.",
    items: [
      {
        id: "footerBrandSummary",
        label: "Footer: Brand Logo & Company Summary",
        description: "First footer column with logo, overview and Surat facility note.",
      },
      {
        id: "footerFabricsLinks",
        label: "Footer: Fabric Categories Column",
        description: "Second footer column linking to all active fabric categories.",
      },
      {
        id: "footerSolutionsLinks",
        label: "Footer: Finished Products & Links Column",
        description: "Third footer column linking finished products and pages.",
      },
      {
        id: "footerContactColumn",
        label: "Footer: Contact Details & Action Buttons",
        description: "Fourth footer column with address, phone, email, WhatsApp and PDF.",
      },
      {
        id: "footerDisclaimerNote",
        label: "Footer: Bottom Copyright, Approval Notice & Legal Links",
        description: "Bottom footer bar containing copyright, approval notice and links.",
      },
    ],
  },
];

const ALL_SECTION_IDS: VisibilitySectionId[] = VISIBILITY_SECTION_GROUPS.flatMap((g) =>
  g.items.map((item) => item.id)
);
const VALID_SECTION_SET = new Set<string>(ALL_SECTION_IDS);

export interface SiteVisibilityPayload {
  hiddenSections: VisibilitySectionId[];
  hiddenKeys: string[];
}

export type ResolvedVisibilityMap = Record<VisibilitySectionId, boolean>;

export function parseSiteVisibility(rawJson?: string | null): SiteVisibilityPayload {
  if (!rawJson || !rawJson.trim()) {
    return { hiddenSections: [], hiddenKeys: [] };
  }
  try {
    const parsed = JSON.parse(rawJson) as {
      hiddenSections?: unknown;
      hiddenKeys?: unknown;
    };
    const hiddenSections = Array.isArray(parsed.hiddenSections)
      ? Array.from(
          new Set(
            parsed.hiddenSections.filter(
              (s): s is VisibilitySectionId => typeof s === "string" && VALID_SECTION_SET.has(s)
            )
          )
        ).sort()
      : [];
    const hiddenKeys = Array.isArray(parsed.hiddenKeys)
      ? Array.from(
          new Set(
            parsed.hiddenKeys
              .filter((k): k is string => typeof k === "string" && k.trim().length > 0)
              .map((k) => k.trim())
          )
        ).sort()
      : [];
    return { hiddenSections, hiddenKeys };
  } catch {
    return { hiddenSections: [], hiddenKeys: [] };
  }
}

export function serializeSiteVisibility(payload: SiteVisibilityPayload): string {
  const cleanSections = Array.from(
    new Set(payload.hiddenSections.filter((s) => VALID_SECTION_SET.has(s)))
  ).sort();
  const cleanKeys = Array.from(
    new Set(payload.hiddenKeys.map((k) => k.trim()).filter(Boolean))
  ).sort();
  return JSON.stringify({
    hiddenSections: cleanSections,
    hiddenKeys: cleanKeys,
  });
}

export function buildResolvedVisibilityMap(
  payload: SiteVisibilityPayload
): ResolvedVisibilityMap {
  const hiddenSet = new Set<string>(payload.hiddenSections);
  const result = {} as ResolvedVisibilityMap;
  for (const id of ALL_SECTION_IDS) {
    result[id] = !hiddenSet.has(id);
  }
  return result;
}
