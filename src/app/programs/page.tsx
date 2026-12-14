import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProgramFinder, { type ProgramItem } from "@/components/ProgramFinder";
import { prisma } from "@/lib/prisma";
import { GraduationCap } from "lucide-react";
import { BANNER_SUBTITLE, BANNER_TITLE } from "@/lib/bannerText";

export default async function ProgramsPage() {
  let programs: ProgramItem[] = [];

  try {
    programs = (await prisma.program.findMany({
      where: { deletedAt: null },
      include: { faculty: true },
      orderBy: { name: "asc" },
    })) as unknown as ProgramItem[];
  } catch {
    console.warn("DB offline, using UPITRA default programs");
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Header Banner - Blue & White */}
        <section className="bg-gradient-to-r from-[#071f3d] via-[#0b2545] to-[#0f3b73] text-white py-16 px-4 sm:px-8 border-b border-blue-950">
          <div className="max-w-7xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 text-sky-200 text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-4 h-4 text-sky-400" />
              Pendidikan Sarjana (S1) & Diploma (D3) Terakreditasi
            </div>
            <h1 className={BANNER_TITLE}>
              Fakultas & Program Studi UPITRA
            </h1>
            <p className={`${BANNER_SUBTITLE} text-slate-200 max-w-2xl mx-auto`}>
              Temukan program studi impian Anda di <strong>Universitas Pignatelli Triputra (UPITRA)</strong> Surakarta. Tersedia pada <strong>Fakultas Sains & Teknologi</strong>, <strong>Fakultas Ekonomi & Bisnis</strong>, <strong>Fakultas Sosial Humaniora</strong>, dan <strong>Fakultas Kesehatan</strong>.
            </p>
          </div>
        </section>

        {/* Program Finder Component */}
        <ProgramFinder initialPrograms={programs} />
      </main>

      <Footer />
    </div>
  );
}

// Baca database tiap permintaan: konten dari admin langsung tampil (tidak dibekukan saat build).
export const dynamic = "force-dynamic";
