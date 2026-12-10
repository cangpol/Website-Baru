"use client";

import { usePageContent } from "@/lib/usePageContent";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const H2 = "text-3xl font-extrabold text-[#2f69b9] sm:text-[34px]";

export default function ProfilVisiMisiContent() {
  const { content: __c } = usePageContent("visi-misi") as { content: Record<string, any> };
  const misiList = ((__c.misiList as { desc: string }[]) ?? []).filter((m) => m?.desc?.trim());
  const tujuanList = ((__c.tujuanList as string[]) ?? []).filter((t) => typeof t === "string" && t.trim() !== "");
  return (
    <div className="space-y-16">

        
        <div className="space-y-4 text-sm leading-relaxed text-slate-900 sm:text-[15px]">
          <section className="space-y-2">
            <h2 className={H2}>Visi</h2>
            <p className="whitespace-pre-line">{__c.visi as string}</p>
          </section>

          <section className="space-y-2">
            <h2 className={H2}>Misi</h2>
            <ol className="list-decimal space-y-0.5 pl-6">
              {misiList.map((misi, i) => (
                <li key={i}>{misi.desc}</li>
              ))}
            </ol>
          </section>

          <section className="space-y-2 pt-3">
            <h2 className={H2}>Tujuan</h2>
            <ol className="list-decimal space-y-0.5 pl-6">
              {tujuanList.map((tujuan, i) => (
                <li key={i}>{tujuan}</li>
              ))}
            </ol>
          </section>
        </div>

        {/* Fast Link to Profil Pimpinan */}
        <div className="flex items-center justify-between p-6 rounded-2xl bg-blue-50 border border-blue-200 flex-col sm:flex-row gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-sm font-bold text-[#0b2545]">Ingin Mengenal Jajaran Pimpinan Rektorat & Dekanat?</h4>
            <p className="text-xs text-slate-600">Pelajari rekam jejak akademisi dan pimpinan yang memajukan UPITRA.</p>
          </div>
          <Link
            href="/profil?tab=pimpinan"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs"
          >
            <span>Lihat Pimpinan Universitas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      
    </div>
  );
}
