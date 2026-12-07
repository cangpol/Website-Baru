import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";
import { getAllProdi } from "@/lib/prodiData";

const STATIC = [
  "", "/profil", "/akademik", "/riset", "/kemahasiswaan", "/kerjasama", "/layanan",
  "/pmb", "/mitra-kerjasama", "/pimpinan", "/visi-misi", "/campus-tour", "/ebrochure",
  "/entrepreneurship", "/life-at-upitra", "/programs", "/feb", "/fh", "/fkes", "/fsh", "/fst",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  return [
    ...STATIC.map((p) => ({ url: `${base}${p}`, lastModified: now })),
    ...getAllProdi().map((p) => ({ url: `${base}/${p.slug}`, lastModified: now })),
  ];
}
