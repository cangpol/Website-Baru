import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("E-Brochure - UPITRA", "Unduh e-brosur penerimaan mahasiswa baru Universitas Pignatelli Triputra Surakarta: program studi dan informasi pendaftaran.", "/ebrochure");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["ebrochure"]}>{children}</PagePreload>;
}
