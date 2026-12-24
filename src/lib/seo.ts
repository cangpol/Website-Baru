import type { Metadata } from "next";

/** Potong di batas kata agar <title> muat di hasil pencarian (sekitar 60 karakter dengan akhiran). */
export function potongJudul(judul: string, maks = 50): string {
  if (judul.length <= maks) return judul;
  const potong = judul.slice(0, maks - 1);
  return `${potong.slice(0, Math.max(potong.lastIndexOf(" "), 20)).replace(/[\s,.:;-]+$/, "")}…`;
}

/** Judul, canonical, Open Graph, dan Twitter Card satu halaman. Alamat penuh memakai metadataBase di root layout. */
export function pageMeta(title: string, description: string, path: string, image = "/images/hero-campus.jpg"): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Universitas Pignatelli Triputra", locale: "id_ID", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
