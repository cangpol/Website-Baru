import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

const STATIC = [
  "", "/profil", "/akademik", "/riset", "/kemahasiswaan", "/kerjasama", "/layanan",
  "/pmb", "/mitra-kerjasama", "/pimpinan", "/visi-misi", "/campus-tour", "/ebrochure",
  "/entrepreneurship", "/life-at-upitra",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  return [
    ...STATIC.map((p) => ({ url: `${base}${p}`, lastModified: now })),
  ];
}
