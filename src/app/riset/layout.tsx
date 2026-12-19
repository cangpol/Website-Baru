import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Riset, Inovasi, dan Pengabdian - UPITRA", "Penelitian, publikasi, dan pengabdian masyarakat di LPPM UPITRA Surakarta.", "/riset");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["riset"]} banners={["riset"]}>{children}</PagePreload>;
}
