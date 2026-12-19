import type { Metadata } from "next";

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
