import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("E-Brochure - UPITRA", "Unduh brosur penerimaan mahasiswa baru UPITRA Surakarta.", "/ebrochure");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["ebrochure"]}>{children}</PagePreload>;
}
