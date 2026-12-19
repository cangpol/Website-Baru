import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Kerjasama dan Kemitraan - UPITRA", "Jejaring kemitraan industri, pemerintah, dan institusi pendidikan UPITRA.", "/kerjasama");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["kerjasama"]} banners={["kerjasama"]}>{children}</PagePreload>;
}
