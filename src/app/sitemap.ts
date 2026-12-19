import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/siteUrl";

const STATIC = [
  "", "/berita", "/profil", "/profil/prestasi-dan-capaian", "/pimpinan", "/visi-misi", "/akademik",
  "/riset", "/riset/pusat-penelitian-dan-publikasi",
  "/kemahasiswaan", "/kemahasiswaan/kalender-akademik", "/kemahasiswaan/organisasi-mahasiswa",
  "/kemahasiswaan/program-pengembangan", "/kemahasiswaan/tugas-dan-fungsi", "/kemahasiswaan/galeri-kegiatan",
  "/kerjasama", "/kerjasama/daftar-kerjasama", "/kerjasama/kegiatan-kerjasama", "/kerjasama/mitra-kerjasama", "/mitra-kerjasama",
  "/layanan", "/layanan/career-center", "/layanan/e-learning", "/layanan/immersion-program", "/layanan/perpustakaan", "/layanan/tracer-study",
  "/pmb", "/ebrochure", "/entrepreneurship", "/life-at-upitra",
];

// Dibuat tiap permintaan: berita baru langsung masuk dan alamat mengikuti domain server.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const berita = await prisma.article
    .findMany({ where: { published: true, deletedAt: null }, select: { slug: true, publishedAt: true, createdAt: true }, orderBy: { publishedAt: "desc" } })
    .catch(() => []);
  return [
    ...STATIC.map((p) => ({ url: `${base}${p}` })),
    ...berita.map((a) => ({ url: `${base}/berita/${a.slug}`, lastModified: a.publishedAt ?? a.createdAt })),
  ];
}
