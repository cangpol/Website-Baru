"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { usePageContent } from "@/lib/usePageContent";

type Poster = { title: string; subtitle: string; image: string; url: string };
type Info = { title: string; kategori: string; isi: string; url: string };

const FIELD = "w-full rounded-xl border-2 border-[#2f69b9] bg-[#f5f9fe] py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2f69b9]/30";
const SHADOW = "rounded-2xl border border-slate-100 bg-white shadow-[0_4px_14px_rgba(47,105,185,0.15)]";

export default function ProfilPengumumanContent() {
  const { content } = usePageContent("pengumuman") as { content: Record<string, unknown> };
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const posters = ((content.posters as Poster[]) ?? []).filter((p) => p?.image || p?.title);
  const informasi = ((content.informasi as Info[]) ?? []).filter((i) => i?.title?.trim());
  const categories = [...new Set(informasi.map((i) => i.kategori?.trim()).filter(Boolean))].sort();
  const q = query.trim().toLowerCase();
  const shown = informasi.filter(
    (i) => (!category || i.kategori?.trim() === category) && `${i.title} ${i.isi ?? ""}`.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold text-[#2f69b9] sm:text-[34px]">{content.judul as string}</h2>
        <p className="whitespace-pre-line text-sm text-slate-900 sm:text-[15px]">{content.intro as string}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {posters.map((p, i) => {
          const Card = p.url ? "a" : "div";
          return (
            <Card key={i} {...(p.url ? { href: p.url, target: "_blank", rel: "noopener noreferrer" } : {})} className={`${SHADOW} block overflow-hidden`}>
              {p.image && <img src={p.image} alt={p.title} className="aspect-[2/3] w-full bg-slate-100 object-cover" />}
              <div className="space-y-1 px-5 py-4">
                <h3 className="text-lg font-bold leading-snug text-[#222]">{p.title}</h3>
                <p className="text-sm font-bold text-[#2f69b9]">{p.subtitle}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <section className="space-y-3">
        <h3 className="text-xl font-extrabold text-[#222]">Informasi Kampus</h3>

        <div className="flex flex-col gap-4 sm:flex-row">
          <span className="relative block flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2f69b9]" />
            <input type="search" aria-label="Cari pengumuman" placeholder="Cari berita" value={query} onChange={(e) => setQuery(e.target.value)} className={`${FIELD} pl-11 pr-4`} />
          </span>
          <span className="relative block sm:w-52">
            <select aria-label="Filter kategori" value={category} onChange={(e) => setCategory(e.target.value)} className={`${FIELD} appearance-none pl-4 pr-10`}>
              <option value="">Filter Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2f69b9]" />
          </span>
        </div>

        {shown.map((item) => (
          <details key={`${item.title}-${item.kategori}`} className={`${SHADOW} group`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-sm font-bold text-[#222] [&::-webkit-details-marker]:hidden">
              {item.title}
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-3 px-5 pb-5 text-sm leading-relaxed text-slate-700">
              <p className="whitespace-pre-line">{item.isi}</p>
              {item.url && (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-block font-bold text-[#2f69b9] hover:underline">
                  Buka lampiran →
                </a>
              )}
            </div>
          </details>
        ))}
        {shown.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Tidak ada pengumuman yang cocok.</p>}
      </section>
    </div>
  );
}
