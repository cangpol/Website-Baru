import { pageMeta } from "@/lib/seo";
import { redirect } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ProfilTabs from "@/components/profil/ProfilTabs";
import { isProfilTabKey } from "@/lib/profilTabs";
import { getPageContentMerged } from "@/server/page-content";
import PagePreload from "@/server/page-preload";
import { BANNER_SUBTITLE, BANNER_TITLE, BANNER_SHADE } from "@/lib/bannerText";

export const metadata: Metadata = pageMeta("Profil Kampus UPITRA - Universitas Pignatelli Triputra", "Mengenal lebih dekat Universitas Pignatelli Triputra: transformasi kelembagaan, sejarah, kolaborasi dengan Triputra Group, serta video profil kampus.", "/profil");

export default async function ProfilPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Tautan lama / footer: /profil?tab=pimpinan. Tab selanjutnya berpindah di klien.
  const raw = (await searchParams).tab;
  const requested = Array.isArray(raw) ? raw[0] : raw;
  // Tab Berita Kampus sudah pindah ke beranda.
  if (requested === "berita") redirect("/#berita-kampus");
  const initialTab = isProfilTabKey(requested) ? requested : "tentang";
  // Foto yang dihapus admin tersimpan sebagai "" sehingga kembali ke foto bawaan.
  const bannerImage = (await getPageContentMerged("profil-banner")).image || "/images/gedung-upitra.jpg";

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
      <Navbar />

      <main className="flex-1">
        {/* Banner */}
        <section className="relative isolate w-full overflow-hidden bg-[#006bbd]" aria-label="Profil Kampus UPITRA">
          <Image
            src={bannerImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-center"
          />

          <div className={BANNER_SHADE} />

          <div className="mx-auto flex min-h-[300px] w-full max-w-[1440px] flex-col justify-end px-4 pb-10 pt-24 sm:min-h-[380px] sm:px-12 lg:h-[480px] lg:min-h-[480px] lg:px-[120px] lg:pb-20">
            <h1 className={`${BANNER_TITLE} max-w-3xl text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.3)]`}>
              Profil Kampus
              <br />
              UPITRA
            </h1>
            <p className={`${BANNER_SUBTITLE} mt-3 max-w-2xl text-white`}>
              Mengenal lebih dekat Universitas Pignatelli Triputra, profil, visi misi, dan kepemimpinan kami.
            </p>
          </div>
        </section>

        <PagePreload content={["profil-tentang", "pimpinan", "visi-misi", "profil-dna", "pengumuman"]}>
          <ProfilTabs initialTab={initialTab} />
        </PagePreload>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
