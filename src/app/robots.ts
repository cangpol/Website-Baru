import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/u-gate", "/api/", "/upitra-sys-gate"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
