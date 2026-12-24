import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Portal dan Layanan Kampus - UPITRA", "Perpustakaan, e-learning, career center, tracer study, dan layanan kampus lain di Universitas Pignatelli Triputra Surakarta.", "/layanan");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["layanan"]} banners={["layanan"]}>{children}</PagePreload>;
}
