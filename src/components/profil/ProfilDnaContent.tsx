"use client";

import { Circle, Heart, Square, Star } from "lucide-react";
import { usePageContent } from "@/lib/usePageContent";

type Pilar = { judul: string; inggris: string; tagline: string; deskripsi: string; image: string };

// Lambang mengikuti urutan nilai: persegi hijau, bintang emas, hati merah, lingkaran hitam.
const LAMBANG = [
  { Icon: Square, color: "#2e9e5b" },
  { Icon: Star, color: "#e0a526" },
  { Icon: Heart, color: "#d9453d" },
  { Icon: Circle, color: "#222222" },
];
// Kepala di foto 2–4 menyembul ke bagian di atasnya, seperti di desain.
const TINGGI_FOTO = ["100%", "109.7%", "112.8%", "111.5%"];
const WRAP = "mx-auto w-full max-w-[1440px] px-4 sm:px-12 lg:px-[120px]";

export default function ProfilDnaContent() {
  // Isi diatur di Admin → Profil & Pimpinan → Triputra DNA.
  const { content } = usePageContent("profil-dna") as { content: Record<string, unknown> };
  const c = content as Record<string, string>;
  const pilar = ((content.pilar as Pilar[]) ?? []).filter((p) => p?.judul?.trim());

  return (
    <div>
      <section className={`${WRAP} space-y-3 pb-8`}>
        <h2 className="text-3xl font-extrabold text-[#2f69b9] sm:text-[34px]">{c.heading}</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-900 sm:text-[15px]">{c.intro}</p>
      </section>

      {pilar.map((p, i) => {
        const { Icon, color } = LAMBANG[i % LAMBANG.length];
        const flip = i % 2 === 1;
        return (
          <section key={i} className={`relative ${flip ? "bg-[#e5f0f8]" : "bg-white"}`}>
            <div className={`${WRAP} grid grid-cols-1 gap-6 md:min-h-[520px] md:grid-cols-2 md:gap-12`}>
              <div className={`flex flex-col justify-center gap-3 pt-10 md:py-12 ${flip ? "md:order-2" : ""}`}>
                <Icon aria-hidden className="h-14 w-14" style={{ color }} strokeWidth={2} />
                <h3 className="text-2xl font-extrabold leading-tight text-[#2f69b9] sm:text-[30px]">
                  {p.judul} {p.inggris && <em className="font-bold">({p.inggris})</em>}
                </h3>
                <p className="text-sm font-bold text-[#222]">{p.tagline}</p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 md:text-justify">{p.deskripsi}</p>
              </div>
              <div className="relative h-[340px] md:h-auto">
                {p.image && (
                  <img
                    src={p.image}
                    alt={`Mahasiswa UPITRA: ${p.judul}`}
                    loading="lazy"
                    className="absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 object-contain object-bottom"
                    style={{ height: TINGGI_FOTO[i % TINGGI_FOTO.length] }}
                  />
                )}
              </div>
            </div>
          </section>
        );
      })}

      <section className="relative overflow-hidden bg-[#0d72c0]">
        <div className={`${WRAP} grid grid-cols-1 gap-6 md:grid-cols-2`}>
          <div className="flex flex-col items-center justify-center gap-4 pt-10 text-center text-white md:py-12">
            <h3 className="max-w-sm text-3xl font-extrabold leading-tight sm:text-4xl">{c.ctaJudul}</h3>
            <p className="max-w-sm text-sm font-semibold uppercase leading-relaxed">{c.ctaTeks}</p>
            {c.url && c.ctaTombol && (
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#ffd23f] px-6 py-2.5 text-sm font-bold text-[#222] hover:brightness-95">
                {c.ctaTombol}
              </a>
            )}
          </div>
          <div className="flex h-[300px] items-end justify-center md:h-[380px]">
            {c.sideImage && (
              <img src={c.sideImage} alt="" loading="lazy" className="h-full max-w-full object-contain object-bottom [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
