"use client";

import { staticArticles, type NewsArticle } from "@/lib/newsData";
import BeritaKampusClient from "@/components/BeritaKampusClient";

export interface ApiArticle {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  category: string | null;
  coverImage: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  attachmentSize?: string | null;
  authorName?: string | null;
  publishedAt: string;
}

function toNewsArticle(a: ApiArticle): NewsArticle {
  const date = new Date(a.publishedAt);
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    summary: a.summary || a.title,
    content: [a.content],
    htmlContent: a.content,
    category: "News",
    categoryLabel: a.category || "Berita Kampus",
    coverImage: a.coverImage || "/images/kegiatan.jpg",
    attachmentUrl: a.attachmentUrl || undefined,
    attachmentName: a.attachmentName || undefined,
    attachmentSize: a.attachmentSize || undefined,
    publishedDate: a.publishedAt.split("T")[0],
    publishedAt: date.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }),
    readTime: "3 menit baca",
    author: { name: a.authorName || "Humas UPITRA", role: "Redaksi Kampus", avatar: "/images/logo.png" },
  };
}

// Berita dan kalimat pengantar dibaca di server (src/app/page.tsx) supaya HTML pertama sudah
// berisi data admin; data statis hanya cadangan bila belum ada berita yang terbit.
export default function HomepageBeritaKampus({ articles: initial, intro }: { articles: ApiArticle[]; intro: string }) {
  const articles = initial.length > 0 ? initial.map(toNewsArticle) : staticArticles;

  return (
    <section id="berita-kampus" aria-label="Berita Kampus" className="w-full scroll-mt-20 bg-white">
      <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-12 sm:px-12 lg:px-[120px] lg:py-16">
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-[#2f69b9] sm:text-[34px]">Berita Kampus</h2>
          <p className="whitespace-pre-line text-sm text-slate-900 sm:text-[15px]">{intro}</p>
        </div>
        <BeritaKampusClient initialArticles={articles} />
      </div>
    </section>
  );
}
