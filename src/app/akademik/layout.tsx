import PagePreload from "@/server/page-preload";

// Isi dan banner dibaca server tiap permintaan, jadi perubahan admin tampil tanpa berkedip dari isi lama.
export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PagePreload content={["fakultas-tautan"]} banners={["akademik"]} faculties>{children}</PagePreload>;
}
