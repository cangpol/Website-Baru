import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  // Hanya domain resmi yang boleh diindeks; domain uji (mis. new.upitra.ac.id) ditutup.
  const resmi = ["upitra.ac.id", "www.upitra.ac.id"].includes(new URL(base).hostname);
  return {
    rules: [resmi ? { userAgent: "*", allow: "/", disallow: ["/admin", "/u-gate", "/api/", "/upitra-sys-gate"] } : { userAgent: "*", disallow: "/" }],
    sitemap: `${base}/sitemap.xml`,
  };
}
