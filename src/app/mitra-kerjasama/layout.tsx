import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Mitra Kerjasama - UPITRA", "Daftar mitra kerjasama Universitas Pignatelli Triputra Surakarta dari industri, pemerintah, dan perguruan tinggi.", "/mitra-kerjasama");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["mitra-kerjasama"]}>{children}</PagePreload>;
}
