"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import AkademikCalendar from "@/components/AkademikCalendar";
import { prodiList } from "@/lib/prodiData";
import { buildProdiCards, levelName, type DbProgram } from "@/lib/akademikProdi";
import { BANNER_SUBTITLE, BANNER_TITLE } from "@/lib/bannerText";
import { usePageContent } from "@/lib/usePageContent";
import { usePagePreload } from "@/lib/pagePreload";

interface AkademikBanner {
  title: string;
  description: string;
  imageUrl?: string;
}

const defaultBanner: AkademikBanner = {
  title: "Beragam Jalur\nAkademik, Satu Tujuan",
  description:
    "Kenali berbagai fakultas dan program studi di UPITRA dan\npilih kesempatan yang paling sesuai dengan prestasi, kualifikasi, dan potensimu.",
  imageUrl: "/images/banners/akademik-banner.jpg",
};

interface FakultasItem {
  id: string;
  code: string;
  name: string;
  cover: string;
  prodiTags: string[];
  desc: string;
}

// Urutan mengikuti desain: FEB, FSH (baris 1) lalu FST, FKes (baris 2).
const fakultasData: FakultasItem[] = [
  {
    id: "feb",
    code: "FEB",
    name: "Fakultas Ekonomi dan Bisnis",
    cover: "/images/akademik/fakultas-feb.jpg",
    prodiTags: ["S1 Manajemen", "S1 Akuntansi"],
    desc: "Mencetak profesional bisnis, akuntan korporasi, dan entrepreneur tangguh berkarakter Triputra DNA yang adaptif di era transformasi ekonomi digital.",
  },
  {
    id: "fsh",
    code: "FSH",
    name: "Fakultas Sosial dan Humaniora",
    cover: "/images/akademik/fakultas-fsh.jpg",
    prodiTags: ["S1 Pariwisata", "S1 Bahasa Inggris"],
    desc: "Mengembangkan kepemimpinan humanis, kompetensi komunikasi internasional, dan keahlian manajemen hospitaliti & pariwisata berkelanjutan.",
  },
  {
    id: "fst",
    code: "FST",
    name: "Fakultas Sains dan Teknologi",
    cover: "/images/akademik/fakultas-fst.jpg",
    prodiTags: ["S1 Informatika", "S1 Sistem Informasi", "S1 Rekayasa Perangkat Lunak"],
    desc: "Membekali mahasiswa dengan keahlian kecerdasan buatan, rekayasa perangkat lunak skala industri, analitika data, dan komputasi modern.",
  },
  {
    id: "fkes",
    code: "FIK",
    name: "Fakultas Ilmu Kesehatan",
    cover: "/images/akademik/fakultas-fkes.jpg",
    prodiTags: [
      "S1 Fisioterapi",
      "S1 Kesehatan dan Keselamatan Kerja (K3)",
      "D3 Keperawatan (Managed by TEN)",
    ],
    desc: "Menghasilkan tenaga kesehatan profesional, ahli keselamatan kerja industri (K3), dan fisioterapis kompeten dengan dedikasi kemanusiaan tinggi.",
  },
];

// Urutan program studi mengikuti desain.
const prodiOrder = [
  "manajemen",
  "akuntansi",
  "informatika",
  "sistem-informasi",
  "rekayasa-perangkat-lunak",
  "pariwisata",
  "bahasa-inggris",
  "fisioterapi",
  "kesehatan-dan-keselamatan-kerja",
  "keperawatan",
];

// Foto contoh (dummy) yang disesuaikan dengan tema tiap program studi.
const prodiImages: Record<string, string> = {
  manajemen: "/images/akademik/prodi-manajemen.jpg",
  akuntansi: "/images/akademik/prodi-akuntansi.jpg",
  informatika: "/images/akademik/prodi-informatika.jpg",
  "sistem-informasi": "/images/akademik/prodi-sistem-informasi.jpg",
  "rekayasa-perangkat-lunak": "/images/akademik/prodi-rpl.jpg",
  pariwisata: "/images/akademik/prodi-pariwisata.jpg",
  "bahasa-inggris": "/images/akademik/prodi-bahasa-inggris.jpg",
  fisioterapi: "/images/akademik/prodi-fisioterapi.jpg",
  "kesehatan-dan-keselamatan-kerja": "/images/akademik/prodi-k3.jpg",
  keperawatan: "/images/akademik/prodi-keperawatan.jpg",
};

// Dipakai hanya bila database tidak bisa dibaca.
const fallbackPrograms: DbProgram[] = prodiOrder
  .map((slug) => prodiList.find((p) => p.slug === slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p))
  .map((p) => ({ name: p.name.replace(/^(S1|D3) /, ""), slug: p.slug, degreeLevel: p.name.startsWith("D3") ? "DIPLOMA" : "BACHELOR", coverImage: null }));

// Gabungkan data fakultas dari admin ke kartu bawaan.
function mergeFaculties(base: FakultasItem[], data: { code?: string; name?: string; icon?: string | null; description?: string | null; programs?: DbProgram[] }[]): FakultasItem[] {
  return base.map((f) => {
    // Fakultas Ilmu Kesehatan berkode FH di database.
    const dbCode = f.code === "FIK" ? "FH" : f.code;
    const match = data.find((d) => d.code?.toUpperCase() === dbCode.toUpperCase());
    if (!match) return f;
    return {
      ...f,
      name: match.name || f.name,
      cover: match.icon || f.cover,
      desc: match.description || f.desc,
      prodiTags: (match.programs ?? []).map(levelName),
    };
  });
}

export default function AkademikOverviewPage() {
  // Server sudah membaca banner dan data fakultas (layout), jadi kartu tidak berkedip dari isi bawaan.
  const pre = usePagePreload();
  const preBanner = pre.banners?.akademik;
  const preFaculties = pre.faculties as Parameters<typeof mergeFaculties>[1] | undefined;
  const hasFaculties = Array.isArray(preFaculties) && preFaculties.length > 0;

  const [banner, setBanner] = useState<AkademikBanner>({
    title: preBanner?.title || defaultBanner.title,
    description: preBanner?.description || defaultBanner.description,
    imageUrl: preBanner?.imageUrl || defaultBanner.imageUrl,
  });
  // Alamat situs tiap fakultas diatur di admin (Fakultas > Alamat Situs Fakultas).
  const { content: links } = usePageContent("fakultas-tautan");
  const siteOf = (id: string) => ({ feb: links.febUrl, fsh: links.fshUrl, fst: links.fstUrl, fkes: links.fikUrl })[id as "feb"] || "#";
  const [faculties, setFaculties] = useState<FakultasItem[]>(() => (hasFaculties ? mergeFaculties(fakultasData, preFaculties!) : fakultasData));
  const [dbPrograms, setDbPrograms] = useState<DbProgram[]>(() => (hasFaculties ? preFaculties!.flatMap((d) => d.programs ?? []) : fallbackPrograms));

  useEffect(() => {
    if (preBanner && pre.faculties) return;
    fetch("/api/banner?page=akademik")
      .then((res) => res.json())
      .then((json) => {
        if (json?.ok && json.data) {
          setBanner({
            title: json.data.title || defaultBanner.title,
            description: json.data.description || defaultBanner.description,
            imageUrl: json.data.imageUrl || defaultBanner.imageUrl,
          });
        }
      })
      .catch(() => {});

    // Data fakultas dan program studi mengikuti admin.
    fetch("/api/faculties")
      .then((res) => res.json())
      .then((json) => {
        if (json?.ok && Array.isArray(json.data) && json.data.length > 0) {
          setDbPrograms(json.data.flatMap((d: { programs?: DbProgram[] }) => d.programs ?? []));
          setFaculties((prev) => mergeFaculties(prev, json.data));
        }
      })
      .catch(() => {});
  }, [preBanner, pre.faculties]);

  const programs = useMemo(() => buildProdiCards(dbPrograms, prodiImages, prodiOrder), [dbPrograms]);

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
      <Navbar />

      <main className="flex-1">
        {/* Banner */}
        <section className="relative isolate w-full overflow-hidden bg-[#006bbd]" aria-label="Akademik">
          <Image
            src={banner.imageUrl || defaultBanner.imageUrl!}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-center"
          />
          {/* Foto sudah memiliki tint biru di sisi kiri; overlay tipis hanya menjaga keterbacaan teks */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1f4f94]/30 via-[#1f4f94]/10 to-transparent" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

          <div className="mx-auto flex min-h-[320px] w-full max-w-[1440px] flex-col justify-end px-4 pb-10 pt-24 sm:min-h-[400px] sm:px-12 lg:min-h-[485px] lg:px-[120px] lg:pb-20">
            <h1 className={`${BANNER_TITLE} max-w-4xl whitespace-pre-line text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]`}>
              {banner.title}
            </h1>
            <p className={`${BANNER_SUBTITLE} mt-4 max-w-2xl whitespace-pre-line text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.4)]`}>
              {banner.description}
            </p>
          </div>
        </section>

        {/* Fakultas */}
        <section className="w-full bg-white" aria-labelledby="fakultas-heading">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-12 lg:px-[120px] lg:py-16">
            <h2 id="fakultas-heading" className="text-2xl font-extrabold uppercase tracking-tight text-[#2b6cc4] sm:text-3xl">
              Fakultas
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">Gelombang pendaftaran yang sedang kami buka.</p>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
              {faculties.map((f) => (
                <article
                  key={f.id}
                  className="flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_3px_10px_rgba(0,107,189,0.18)] ring-1 ring-blue-50"
                >
                  <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={f.cover}
                      alt={f.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <h3 className="text-xl font-extrabold leading-tight text-slate-900">{f.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {f.prodiTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#006bbd] ring-1 ring-blue-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 sm:text-xs">{f.desc}</p>
                    <div className="mt-auto flex justify-end pt-1">
                      <a
                        href={siteOf(f.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-[#006bbd] hover:underline"
                      >
                        Selengkapnya ›
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Program Studi */}
        <section className="w-full bg-[#d4e3f5]" aria-labelledby="prodi-heading">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-12 lg:px-[120px] lg:py-16">
            <div className="text-right">
              <h2 id="prodi-heading" className="text-2xl font-extrabold uppercase tracking-tight text-[#2b6cc4] sm:text-3xl">
                Program Studi
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">Gelombang pendaftaran yang sedang kami buka.</p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {programs.map((p) => (
                <div
                  key={p.key}
                  className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_3px_10px_rgba(0,107,189,0.18)] ring-1 ring-blue-50"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={p.image}
                      alt={p.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 p-4">
                    <h3 className="text-lg font-extrabold leading-tight text-slate-900">
                      {p.title}
                      {p.soon && (
                        <span className="mt-1 block w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">Coming Soon</span>
                      )}
                      {p.key === "keperawatan" && (
                        <span className="block text-sm font-bold italic text-slate-700">(Managed by TEN)</span>
                      )}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((tag) => (
                        <span
                          key={tag}
                          className="max-w-full truncate rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#006bbd] ring-1 ring-blue-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Kalender Akademik */}
        <section className="w-full bg-white" aria-labelledby="kalender-heading">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-12 lg:px-[120px] lg:py-16">
            <h2 id="kalender-heading" className="text-2xl font-extrabold tracking-tight text-[#006bbd] sm:text-3xl">
              Kalender Akademik
            </h2>
            <p className="mb-6 mt-1 text-xs text-slate-600 sm:text-sm">Gelombang pendaftaran yang sedang kami buka.</p>
            <AkademikCalendar />
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
