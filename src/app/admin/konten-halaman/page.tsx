"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink, Search } from "lucide-react";
import PageContentEditor from "@/components/admin/PageContentEditor";
import { PAGE_CONTENT_KEYS, PAGE_LABELS, PAGE_PATHS, type PageContentKey } from "@/lib/pageContent";

const KELOMPOK = ["Profil", "Akademik", "Riset", "Kemahasiswaan", "Kerjasama", "Layanan", "Lainnya"];

/** Kelompok diambil dari alamat halaman, jadi halaman baru otomatis masuk. */
function kelompok(key: PageContentKey) {
  const awal = (PAGE_PATHS[key] ?? `/${key}`).split(/[/?]/)[1];
  if (awal === "pimpinan" || awal === "visi-misi") return "Profil";
  if (awal === "mitra-kerjasama") return "Kerjasama";
  return KELOMPOK.find((k) => k.toLowerCase() === awal) ?? "Lainnya";
}

export default function AdminKontenHalamanPage() {
  const [page, setPage] = useState<PageContentKey>("layanan");
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(false); // daftar di HP

  const q = cari.trim().toLowerCase();
  const cocok = PAGE_CONTENT_KEYS.filter((k) => `${PAGE_LABELS[k]} ${kelompok(k)}`.toLowerCase().includes(q));

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Konten Halaman</h1>
        <p className="text-xs text-slate-500 mt-1">
          Ubah banner, teks, daftar, dan gambar halaman publik (tambah, ubah, hapus item). Katalog layanan dikelola di menu Katalog &amp; Unduhan.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <aside className="rounded-2xl border border-blue-200 bg-white p-3 lg:sticky lg:top-20">
          <button
            type="button"
            onClick={() => setBuka(!buka)}
            aria-expanded={buka}
            className="flex w-full cursor-pointer items-center justify-between text-sm font-bold text-slate-900 lg:hidden"
          >
            Halaman: {PAGE_LABELS[page]}
            <ChevronDown className={`h-4 w-4 transition-transform ${buka ? "rotate-180" : ""}`} />
          </button>
          <div className={`${buka ? "mt-3 block" : "hidden"} lg:mt-0 lg:block`}>
            <label className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari halaman…"
                aria-label="Cari halaman"
                className="w-full bg-transparent text-xs text-slate-900 focus:outline-none"
              />
            </label>
            <nav aria-label="Daftar halaman" className="mt-3 max-h-[60vh] space-y-3 overflow-y-auto">
              {KELOMPOK.map((nama) => {
                const isi = cocok.filter((k) => kelompok(k) === nama);
                if (isi.length === 0) return null;
                return (
                  <div key={nama}>
                    <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{nama}</p>
                    {isi.map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-current={page === k ? "page" : undefined}
                        onClick={() => {
                          setPage(k);
                          setBuka(false);
                        }}
                        className={`block w-full cursor-pointer rounded-lg px-2 py-1.5 text-left text-xs ${
                          page === k ? "bg-blue-600 font-bold text-white" : "text-slate-700 hover:bg-blue-50"
                        }`}
                      >
                        {PAGE_LABELS[k]}
                      </button>
                    ))}
                  </div>
                );
              })}
              {cocok.length === 0 && <p className="px-2 text-xs text-slate-500">Tidak ada halaman yang cocok.</p>}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">{PAGE_LABELS[page]}</h2>
            <Link href={PAGE_PATHS[page] ?? `/${page}`} target="_blank" className="flex items-center gap-1 text-xs text-blue-600">
              Lihat halaman <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
          <PageContentEditor key={page} pageKey={page} />
        </div>
      </div>
    </div>
  );
}
