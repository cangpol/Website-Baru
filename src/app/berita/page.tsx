import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import HomepageBeritaKampus from "@/components/HomepageBeritaKampus";
import { getPublishedArticles } from "@/server/articles";
import { getPageContentMerged } from "@/server/page-content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Berita Kampus - UPITRA", "Berita dan kegiatan terbaru Universitas Pignatelli Triputra (UPITRA) Surakarta.", "/berita");
export const dynamic = "force-dynamic";

export default async function BeritaPage() {
  const [articles, tentang] = await Promise.all([getPublishedArticles(50), getPageContentMerged("profil-tentang")]);
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
      <Navbar />
      <main className="flex-1">
        <h1 className="sr-only">Berita Kampus UPITRA</h1>
        <HomepageBeritaKampus articles={articles.map((a) => ({ ...a, content: "" }))} intro={String(tentang.beritaIntro ?? "")} />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
