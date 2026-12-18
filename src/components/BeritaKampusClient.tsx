"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Search } from "lucide-react";
import { NewsArticle } from "@/lib/newsData";

export interface BeritaKampusClientProps {
  initialArticles: NewsArticle[];
}

const LABEL = "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#222]";
const FIELD = "w-full rounded-xl border border-slate-100 bg-slate-50 py-2.5 text-sm text-slate-700 focus:border-[#2f69b9] focus:outline-none";
// Foto dari URL luar tidak dioptimalkan: host di luar next.config akan ditolak next/image.
const CARD = "overflow-hidden rounded-2xl bg-white shadow-[0_4px_14px_rgba(47,105,185,0.15)] transition-shadow hover:shadow-[0_6px_20px_rgba(47,105,185,0.25)]";

export default function BeritaKampusClient({ initialArticles }: BeritaKampusClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [showAll, setShowAll] = useState(false);

  const [featured, ...rest] = initialArticles;
  const categories = [...new Set(initialArticles.map((a) => a.categoryLabel))].sort();
  const q = query.trim().toLowerCase();
  // Saat mencari atau memfilter, berita utama ikut dicari agar tidak "hilang" dari hasil.
  const shown = (q || category ? initialArticles : rest).filter(
    (a) => (!category || a.categoryLabel === category) && `${a.title} ${a.summary}`.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      {featured && (
        <Link href={`/riset/${featured.slug}`} className={`${CARD} grid grid-cols-1 md:grid-cols-2`}>
          <div className="relative h-full max-h-[320px] min-h-[240px] w-full">
            <Image src={featured.coverImage} alt={featured.title} fill sizes="(max-width: 768px) 100vw, 600px" unoptimized={!featured.coverImage.startsWith("/")} className="object-cover" />
          </div>
          <div className="flex flex-col items-start justify-center gap-2 p-6">
            <span className="rounded-full bg-[#e6f0fb] px-3 py-0.5 text-xs font-bold text-[#2f69b9]">{featured.categoryLabel}</span>
            <h3 className="text-lg font-bold leading-snug text-[#222] sm:text-[22px]">{featured.title}</h3>
            <p className="line-clamp-3 text-sm leading-snug text-slate-700">{featured.summary}</p>
            <span className="text-sm font-bold text-[#2f69b9]">Baca Selengkapnya →</span>
          </div>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label>
          <span className={LABEL}>Pencarian</span>
          <span className="relative block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari berita" className={`${FIELD} pl-10 pr-4`} />
          </span>
        </label>
        <label>
          <span className={LABEL}>Filter Berita</span>
          <span className="relative block">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${FIELD} appearance-none pl-4 pr-10`}>
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
      </div>

      {shown.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(showAll ? shown : shown.slice(0, 6)).map((a) => (
            <Link key={a.id} href={`/riset/${a.slug}`} className={CARD}>
              <div className="relative aspect-[16/11] w-full bg-slate-100">
                <Image src={a.coverImage} alt={a.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" unoptimized={!a.coverImage.startsWith("/")} className="object-cover" />
              </div>
              <div className="space-y-1 px-5 py-4">
                <h4 className="line-clamp-2 text-lg font-bold leading-snug text-[#222]">{a.title}</h4>
                <p className="line-clamp-1 text-sm font-bold text-[#2f69b9]">{a.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-slate-500">Tidak ada berita yang cocok.</p>
      )}

      {shown.length > 6 && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="rounded-full border border-[#2f69b9] px-6 py-2.5 text-sm font-bold text-[#2f69b9] hover:bg-[#e6f0fb]"
          >
            {showAll ? "Tampilkan Lebih Sedikit" : `Lihat Semua Berita (${shown.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
