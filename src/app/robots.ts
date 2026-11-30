import type { MetadataRoute } from "next";
import { COMPANY } from "@/data/company";
import { getLiveCompany } from "@/lib/catalog-data";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const company = await getLiveCompany().catch(() => null);
  const baseUrl = (company?.siteUrl || COMPANY.contact.siteUrl).replace(/\/+$/, "");
  const isStaging = process.env.NEXT_PUBLIC_IS_STAGING === "true";

  if (isStaging) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
