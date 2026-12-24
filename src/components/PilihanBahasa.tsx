"use client";

import { useEffect, useState } from "react";
import { usePageContent } from "@/lib/usePageContent";
import { BAHASA, bahasaDariCookie, type BahasaId } from "@/lib/bahasa";

// SVG, bukan emoji: emoji bendera tidak tampil di Windows.
const BENDERA: Record<BahasaId, React.ReactNode> = {
  id: (
    <>
      <rect width="30" height="10" fill="#e70011" />
      <rect y="10" width="30" height="10" fill="#fff" />
    </>
  ),
  en: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.4" />
    </>
  ),
  "zh-TW": (
    <>
      <rect width="30" height="20" fill="#fe0000" />
      <rect width="15" height="10" fill="#000095" />
      <circle cx="7.5" cy="5" r="3" fill="#fff" />
      <circle cx="7.5" cy="5" r="2.2" fill="#000095" />
      <circle cx="7.5" cy="5" r="1.8" fill="#fff" />
    </>
  ),
};

/** Tombol bendera ID | EN | zh-TW di navbar. Disembunyikan admin lewat Pengaturan Situs. */
export default function PilihanBahasa({ className = "" }: { className?: string }) {
  const site = usePageContent("pengaturan-situs").content as Record<string, string>;
  const [aktif, setAktif] = useState<BahasaId>("id");

  // Cookie dibaca setelah tampil pertama agar HTML server dan browser sama.
  useEffect(() => setAktif(bahasaDariCookie(document.cookie)), []);

  if (site.bahasa === "mati") return null;

  const pilih = (id: BahasaId) => {
    if (id === aktif) return;
    // Cookie dihapus di host dan domain induknya; Google bisa menaruhnya di keduanya.
    const induk = location.hostname.split(".").slice(-2).join(".");
    const hapus = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = hapus;
    document.cookie = `${hapus}; domain=.${induk}`;
    if (id !== "id") document.cookie = `googtrans=/id/${id}; path=/`;
    location.reload();
  };

  return (
    <div translate="no" role="group" aria-label="Pilih bahasa" className={`notranslate shrink-0 items-center rounded-lg border border-slate-200 gap-0.5 p-0.5 ${className}`}>
      {BAHASA.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={() => pilih(b.id)}
          aria-pressed={aktif === b.id}
          title={b.nama}
          aria-label={b.nama}
          className={`cursor-pointer rounded-md p-1 leading-none transition ${aktif === b.id ? "bg-[#006bbd]/15 ring-1 ring-[#006bbd]" : "opacity-60 hover:opacity-100"}`}
        >
          <svg viewBox="0 0 30 20" className="block h-3.5 w-[21px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" aria-hidden="true">
            {BENDERA[b.id]}
          </svg>
        </button>
      ))}
    </div>
  );
}
