import Navbar from "@/components/Navbar";
import HeroSlider from "@/components/HeroSlider";
import WelcomeAdmissionWaves from "@/components/WelcomeAdmissionWaves";
import HomepageImmersion from "@/components/HomepageImmersion";
import UpitraDalamAngka from "@/components/UpitraDalamAngka";
import HomepageBeritaKampus from "@/components/HomepageBeritaKampus";
import KabarCeritaKampus from "@/components/KabarCeritaKampus";
import CtaReadyFamily from "@/components/CtaReadyFamily";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Footer from "@/components/Footer";
import { getHomepageContent } from "@/server/homepage";
import { getPublishedArticles } from "@/server/articles";
import { getPageContentMerged } from "@/server/page-content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "UPITRA - Universitas Pignatelli Triputra | Campus to Career",
  "Portal resmi Universitas Pignatelli Triputra (UPITRA) Surakarta. Temukan program studi dan daftar menjadi mahasiswa.",
  "/"
);

const ORGANISASI = {
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  name: "Universitas Pignatelli Triputra",
  alternateName: "UPITRA",
  url: "https://upitra.ac.id",
  logo: "https://upitra.ac.id/images/logo-upitra.png",
  address: { "@type": "PostalAddress", streetAddress: "Jl. Duwet No. 1, Karangasem, Laweyan", addressLocality: "Surakarta", postalCode: "57145", addressCountry: "ID" },
};

export default async function HomePage() {
  const [content, articles, tentang] = await Promise.all([
    getHomepageContent(),
    getPublishedArticles(50),
    getPageContentMerged("profil-tentang"),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 relative selection:bg-[#006bbd] selection:text-white font-sans">
      {/* 1. Header & Navigation Bar (Pure White, Sticky ~64px, Logo + Menu + CTA) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISASI) }} />
      <Navbar />

      <main className="flex-1">
        {/* 2. Hero Banner: "Campus to Career" (1440x810 Frame, 120px Padding, 50px Gap, #006bbd Gradient) */}
        {content.visibility.hero && <HeroSlider initialData={content.hero} />}

        {/* 3. Selamat Datang di UPITRA - Gelombang Pendaftaran (Ready Early, Achievement, Admission) */}
        {content.visibility.waves && <WelcomeAdmissionWaves initialData={content.waves} />}

        {/* Program Immersion 3+1 */}
        {content.visibility.immersion && <HomepageImmersion initialData={content.immersion} />}

        {/* 5. Kabar & Cerita Kampus (Feed Terhubung Instagram Basic Display API 1440x662) */}
        {content.visibility.instagram && <KabarCeritaKampus initialData={content.instagram} />}

        {/* 4. UPITRA Dalam Angka (6 Metrik Prestasi & Capaian 1440x642) */}
        {content.visibility.stats && <UpitraDalamAngka initialData={content.stats} />}

        {/* Berita Kampus (dikelola di Admin > Riset & Berita) */}
        {/* Isi berita tidak dipakai panel ini; dikosongkan agar halaman tetap ringan. */}
        <HomepageBeritaKampus articles={articles.map((b) => ({ ...b, content: "" }))} intro={String(tentang.beritaIntro ?? "")} />

        {/* 6. Siap Jadi Keluarga UPITRA? (CTA Banner Bersama UPITRA) */}
        {content.visibility.cta && <CtaReadyFamily initialData={content.cta} />}
      </main>

      {/* 7. Signature Directory Footer */}
      <Footer />

      {/* 8. Floating WhatsApp Direct Hotline */}
      <FloatingWhatsApp />
    </div>
  );
}

// Baca database tiap permintaan: konten dari admin langsung tampil (tidak dibekukan saat build).
export const dynamic = "force-dynamic";
