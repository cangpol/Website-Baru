import { notFound } from "next/navigation";
import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BeritaDetailClientView from "@/components/BeritaDetailClientView";
import { 
  getArticleBySlug as getStaticArticleBySlug, 
  getAllArticles, 
  staticArticles,
  NewsArticle
} from "@/lib/newsData";
import { getArticleBySlug as getDbArticleBySlug } from "@/server/articles";
import { pageMeta, potongJudul } from "@/lib/seo";
import { siteUrl } from "@/lib/siteUrl";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const dbArticle = await getDbArticleBySlug(slug);
  const staticArticle = getStaticArticleBySlug(slug);
  const article = dbArticle || staticArticle;

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan - UPITRA",
    };
  }

  const ringkasan = article.summary || article.title;
  const meta = pageMeta(`${potongJudul(article.title)} - UPITRA`, ringkasan, `/berita/${slug}`, article.coverImage || "/images/kegiatan.jpg");
  return { ...meta, openGraph: { ...meta.openGraph, type: "article" } };
}

export function generateStaticParams() {
  return staticArticles
    .filter((art) => art.slug !== "pusat-penelitian-dan-publikasi")
    .map((art) => ({
      slug: art.slug,
    }));
}

export default async function BeritaDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  // 1. Coba baca dari database Prisma
  const dbArticle = await getDbArticleBySlug(slug);
  const staticArticle = getStaticArticleBySlug(slug);

  let article: NewsArticle | undefined;

  if (dbArticle) {
    article = {
      id: dbArticle.id,
      slug: dbArticle.slug,
      title: dbArticle.title,
      summary: dbArticle.summary || dbArticle.title,
      content: [dbArticle.content],
      htmlContent: dbArticle.content,
      category: "News",
      categoryLabel: dbArticle.category || "Berita Kampus",
      coverImage: dbArticle.coverImage || "/images/kegiatan.jpg",
      attachmentUrl: dbArticle.attachmentUrl || undefined,
      attachmentName: dbArticle.attachmentName || undefined,
      attachmentSize: dbArticle.attachmentSize || undefined,
      publishedDate: dbArticle.publishedAt?.split("T")[0] || new Date().toISOString().split("T")[0],
      publishedAt: new Date(dbArticle.publishedAt).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }),
      readTime: "3 menit baca",
      author: {
        name: dbArticle.authorName || "Humas UPITRA",
        role: "Redaksi Kampus",
        avatar: "/images/logo.png",
      },
    };
  } else if (staticArticle) {
    article = staticArticle;
  }

  if (!article) {
    notFound();
  }

  const allArticles = getAllArticles();
  const sameCategory = allArticles.filter((a) => a.slug !== article.slug && a.category === article.category);
  const otherCategory = allArticles.filter((a) => a.slug !== article.slug && a.category !== article.category);
  const relatedArticles = [...sameCategory, ...otherCategory].slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">
      <script
        type="application/ld+json"
        // "<" di-escape supaya judul tidak dapat menutup tag script.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: article.title,
            image: [new URL(article.coverImage, siteUrl()).href],
            datePublished: article.publishedDate,
            author: { "@type": "Organization", name: "Universitas Pignatelli Triputra" },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <BeritaDetailClientView
        initialArticle={article}
        slug={slug}
        initialRelatedArticles={relatedArticles}
      />

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

// Baca database tiap permintaan: konten dari admin langsung tampil (tidak dibekukan saat build).
export const dynamic = "force-dynamic";
