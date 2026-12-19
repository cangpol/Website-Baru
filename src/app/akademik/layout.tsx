import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Akademik: Fakultas dan Program Studi - UPITRA", "Fakultas dan program studi Universitas Pignatelli Triputra (UPITRA) Surakarta.", "/akademik");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["fakultas-tautan"]} banners={["akademik"]} faculties>{children}</PagePreload>;
}
