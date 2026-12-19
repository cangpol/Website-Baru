"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Loader2, Save } from "lucide-react";
import { getPageContent, savePageContentAction } from "@/server/page-content";
import { HiasanTombol, Untaian } from "@/components/HiasanTema";
import { CONTENT_DEFAULTS } from "@/lib/pageContent";
import { DAFTAR_TEMA, temaAktif, type TemaId } from "@/lib/tema";
import { swalToast } from "@/lib/swal";

export default function AdminTemaPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [pilihan, setPilihan] = useState<TemaId>("mati");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    getPageContent("pengaturan-situs").then((stored) => {
      const isi = { ...CONTENT_DEFAULTS["pengaturan-situs"], ...stored };
      setData(isi);
      setPilihan(temaAktif(isi));
    });
  }, []);

  if (!data) return <p className="text-xs text-slate-500">Memuat…</p>;

  const tersimpan = temaAktif(data);

  const simpan = async () => {
    setMenyimpan(true);
    // Baca ulang supaya isian Pengaturan Situs yang baru diubah orang lain tidak tertimpa.
    const terbaru = { ...CONTENT_DEFAULTS["pengaturan-situs"], ...(await getPageContent("pengaturan-situs")), tema: pilihan };
    const hasil = await savePageContentAction("pengaturan-situs", terbaru);
    if (hasil.ok) setData(terbaru);
    swalToast(hasil.ok ? "Tema disimpan." : hasil.message, hasil.ok ? "success" : "error");
    setMenyimpan(false);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Tema Situs</h1>
          <p className="text-xs text-slate-500 mt-1">Pilih satu tema hari raya untuk seluruh halaman publik, lalu tekan Simpan.</p>
        </div>
        <Link href="/" target="_blank" className="text-xs text-blue-600 flex items-center gap-1">
          Lihat situs <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div role="radiogroup" aria-label="Tema situs" className="grid gap-3 sm:grid-cols-2">
        {DAFTAR_TEMA.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={pilihan === t.id}
            onClick={() => setPilihan(t.id)}
            className={`cursor-pointer overflow-hidden rounded-2xl border-2 bg-white text-left ${pilihan === t.id ? "border-blue-600" : "border-blue-100 hover:border-blue-300"}`}
          >
            {/* Pratinjau selalu berlatar putih, sama seperti situs publik. */}
            <span aria-hidden className="relative block h-24 overflow-hidden" style={{ background: "#fff" }}>
              {t.id !== "mati" && (
                <>
                  <span className="block h-[46px] overflow-hidden">
                    <Untaian tema={t.id} />
                  </span>
                  <span className="absolute bottom-2 right-9 inline-block">
                    <HiasanTombol tema={t.id} />
                    <span className="block rounded-lg px-4 py-1.5 text-[11px] font-bold" style={{ background: "#FFC20E", color: "#0f172a" }}>
                      Daftar Sekarang
                    </span>
                  </span>
                </>
              )}
            </span>
            <span className="flex items-center gap-3 border-t border-blue-100 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900">
                  {t.label}
                  {tersimpan === t.id && <span className="ml-2 rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">Sedang aktif</span>}
                </span>
                <span className="block text-[11px] text-slate-500">{t.ket}</span>
              </span>
              {pilihan === t.id && <Check className="h-5 w-5 shrink-0 text-blue-600" />}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={simpan}
        disabled={menyimpan || pilihan === tersimpan}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white disabled:cursor-default disabled:opacity-50"
      >
        {menyimpan ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan Tema
      </button>
    </div>
  );
}
