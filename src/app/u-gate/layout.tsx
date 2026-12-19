import type { Metadata } from "next";

// Halaman login tidak boleh disimpan cache bersama atau diindeks.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Masuk Admin - UPITRA", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
