import Link from "next/link";
import type { Program } from "@prisma/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { COMING_SOON, levelName } from "@/lib/akademikProdi";

/** Halaman prodi yang seluruh isinya berasal dari /admin/prodi (prodi tanpa halaman rancangan khusus). */
export default function ProdiSimpleView({ program }: { program: Program }) {
  const soon = program.accreditation === COMING_SOON;
  const careers = (program.careerProspect ?? "").split(",").map((c) => c.replace(/\.$/, "").trim()).filter(Boolean);
  const paragraphs = (program.fullDesc ?? "").split("\n").map((p) => p.trim()).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-24">
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {soon ? COMING_SOON : `Akreditasi ${program.accreditation}`}
          </span>
          <h1 className="text-3xl font-black text-[#0b2545]">{levelName(program)}</h1>
          {program.degreeTitle && <p className="text-sm font-semibold text-slate-500">Gelar {program.degreeTitle}</p>}
          {program.shortDesc && <p className="text-slate-700">{program.shortDesc}</p>}
        </div>
        {program.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- alamat bebas dari admin
          <img src={program.coverImage} alt={program.name} className="aspect-[16/9] w-full rounded-2xl object-cover" />
        )}
        {paragraphs.map((p, i) => <p key={i} className="leading-relaxed text-slate-600">{p}</p>)}
        {careers.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-[#0b2545]">Prospek Karir</h2>
            <ul className="mt-2 ml-5 list-disc text-slate-600">{careers.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
        {soon ? (
          <p className="text-slate-600">Pendaftaran program studi ini belum dibuka.</p>
        ) : (
          <Link href="/pmb" className="inline-block rounded-xl bg-[#006bbd] px-6 py-3 text-sm font-bold text-white">Daftar Sekarang</Link>
        )}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
