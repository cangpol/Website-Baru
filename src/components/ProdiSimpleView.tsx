import Link from "next/link";
import type { Program } from "@prisma/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import PageBanner from "@/components/PageBanner";
import { COMING_SOON, levelName } from "@/lib/akademikProdi";

/** Halaman prodi yang seluruh isinya berasal dari /admin/prodi (prodi tanpa halaman rancangan khusus). */
export default function ProdiSimpleView({ program }: { program: Program }) {
  const soon = program.accreditation === COMING_SOON;
  const careers = (program.careerProspect ?? "").split(",").map((c) => c.replace(/\.$/, "").trim()).filter(Boolean);
  const paragraphs = (program.fullDesc ?? "").split("\n").map((p) => p.trim()).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <PageBanner
          image={program.coverImage || "/images/gedung-upitra.jpg"}
          title={levelName(program)}
          kicker={program.degreeTitle ? `Gelar ${program.degreeTitle}` : undefined}
          description={program.shortDesc ?? undefined}
        />
        <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-12">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#2b6cc4]">
            {soon ? COMING_SOON : `Akreditasi ${program.accreditation}`}
          </span>
        {paragraphs.map((p, i) => <p key={i} className="leading-relaxed text-slate-600">{p}</p>)}
        {careers.length > 0 && (
          <div>
            <h2 className="text-lg font-extrabold uppercase text-[#2b6cc4]">Prospek Karir</h2>
            <ul className="mt-2 ml-5 list-disc text-slate-600">{careers.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
        {soon ? (
          <p className="text-slate-600">Pendaftaran program studi ini belum dibuka.</p>
        ) : (
          <Link href="/pmb" className="inline-block rounded-xl bg-[#FFC20E] px-6 py-3 text-sm font-bold text-slate-900">Daftar Sekarang</Link>
        )}
        </div>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
