"use client";

import { usePageContent } from "@/lib/usePageContent";

interface PimpinanItem {
  nama: string;
  jabatan: string;
  foto: string;
}

export default function ProfilPimpinanContent() {
  const { content: __c } = usePageContent("pimpinan") as { content: Record<string, any> };
  const pimpinanList = ((__c.pimpinanList as PimpinanItem[]) ?? [])
    .filter((p) => p?.nama?.trim());
  return (
    <div className="space-y-16">

        
        {/* REKTORAT */}
        <section className="space-y-5">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-[#2f69b9] sm:text-[34px]">Pimpinan Universitas</h2>
            <p className="whitespace-pre-line text-sm text-slate-900 sm:text-[15px]">{__c.pimpinanIntro as string}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {pimpinanList.map((p, idx) => (
              <div key={idx} className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_14px_rgba(47,105,185,0.15)]">
                <img src={p.foto} alt={p.nama} className="aspect-[7/6] w-full bg-slate-100 object-cover object-top" />
                <div className="flex flex-col items-center gap-2 px-4 py-5 text-center">
                  <h3 className="text-lg font-bold leading-snug text-[#222] lg:text-[22px]">{p.nama}</h3>
                  <span className="rounded-full bg-[#e6f0fb] px-3 py-0.5 text-sm font-bold text-[#2f69b9]">{p.jabatan}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

    </div>
  );
}
