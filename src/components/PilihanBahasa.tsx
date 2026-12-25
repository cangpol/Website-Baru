"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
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
  ja: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </>
  ),
  pt: (
    <>
      <rect width="30" height="20" fill="#ff0000" />
      <rect width="12" height="20" fill="#006600" />
      <circle cx="12" cy="10" r="3.6" fill="#ffcc00" />
      <rect x="10.4" y="8.2" width="3.2" height="3.6" rx="0.8" fill="#ff0000" />
    </>
  ),
  de: (
    <>
      <rect width="30" height="7" fill="#000" />
      <rect y="6.67" width="30" height="6.67" fill="#dd0000" />
      <rect y="13.33" width="30" height="6.67" fill="#ffce00" />
    </>
  ),
  "zh-CN": (
    <>
      <rect width="30" height="20" fill="#de2910" />
      <polygon points="5.00,2.00 5.67,4.07 7.85,4.07 6.09,5.35 6.76,7.43 5.00,6.15 3.24,7.43 3.91,5.35 2.15,4.07 4.33,4.07" fill="#ffde00" />
      <polygon points="9.14,2.51 9.62,1.97 9.25,1.34 9.91,1.63 10.39,1.08 10.33,1.80 11.00,2.09 10.29,2.25 10.22,2.97 9.85,2.35" fill="#ffde00" />
      <polygon points="11.01,4.14 11.66,3.82 11.56,3.10 12.07,3.62 12.72,3.30 12.38,3.95 12.88,4.47 12.17,4.34 11.83,4.99 11.73,4.27" fill="#ffde00" />
      <polygon points="11.04,6.73 11.76,6.70 11.96,6.00 12.21,6.68 12.94,6.66 12.37,7.10 12.62,7.79 12.01,7.38 11.44,7.83 11.64,7.13" fill="#ffde00" />
      <polygon points="9.22,8.38 9.90,8.63 10.35,8.06 10.32,8.79 11.00,9.05 10.30,9.24 10.26,9.96 9.87,9.36 9.16,9.55 9.62,8.98" fill="#ffde00" />
    </>
  ),
};

function Bendera({ id }: { id: BahasaId }) {
  return (
    <svg viewBox="0 0 30 20" className="block h-3.5 w-[21px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" aria-hidden="true">
      {BENDERA[id]}
    </svg>
  );
}

/** Menu pilihan bahasa di navbar (bendera + nama). Disembunyikan admin lewat Pengaturan Situs. */
export default function PilihanBahasa({ className = "" }: { className?: string }) {
  const site = usePageContent("pengaturan-situs").content as Record<string, string>;
  const [aktif, setAktif] = useState<BahasaId>("id");
  const [buka, setBuka] = useState(false);
  const kotak = useRef<HTMLDivElement>(null);

  // Cookie dibaca setelah tampil pertama agar HTML server dan browser sama.
  useEffect(() => setAktif(bahasaDariCookie(document.cookie)), []);

  // Menu menutup bila klik di luar atau tekan Esc.
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => !kotak.current?.contains(e.target as Node) && setBuka(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  if (site.bahasa === "mati") return null;

  const pilih = (id: BahasaId) => {
    setBuka(false);
    if (id === aktif) return;
    // Cookie dihapus di host dan domain induknya; Google bisa menaruhnya di keduanya.
    const induk = location.hostname.split(".").slice(-2).join(".");
    const hapus = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = hapus;
    document.cookie = `${hapus}; domain=.${induk}`;
    if (id !== "id") document.cookie = `googtrans=/id/${id}; path=/`;
    location.reload();
  };

  const sekarang = BAHASA.find((b) => b.id === aktif) ?? BAHASA[0];

  return (
    <div ref={kotak} translate="no" className={`notranslate relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-label={`Pilih bahasa, sekarang ${sekarang.nama}`}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold leading-none text-slate-700 transition-colors hover:border-[#006bbd]"
      >
        <Bendera id={aktif} />
        <span>{sekarang.label}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${buka ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {buka && (
        <ul role="listbox" aria-label="Pilih bahasa" className="absolute right-0 top-full z-[70] mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {BAHASA.map((b) => (
            <li key={b.id} role="option" aria-selected={aktif === b.id}>
              <button
                type="button"
                onClick={() => pilih(b.id)}
                className={`flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-slate-50 ${aktif === b.id ? "text-[#006bbd]" : "text-slate-700"}`}
              >
                <Bendera id={b.id} />
                <span className="flex-1 whitespace-nowrap">{b.nama}</span>
                {aktif === b.id && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
