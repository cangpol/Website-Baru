import { pageMeta } from "@/lib/seo";
import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export const metadata = pageMeta("Kemahasiswaan - UPITRA", "Organisasi, unit kegiatan, dan pengembangan mahasiswa UPITRA Surakarta.", "/kemahasiswaan");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["kemahasiswaan"]} banners={["kemahasiswaan"]}>{children}</PagePreload>;
}
