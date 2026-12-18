"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ProdiData } from "@/lib/prodiData";
import { getProdiTheme } from "@/lib/prodiThemes";
import { getDosenByProdi } from "@/lib/facultyData";
import { 
  GraduationCap, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  BookOpen, 
  Briefcase, 
  Award, 
  ArrowRight, 
  ChevronDown, 
  CheckCircle2, 
  Download, 
  PhoneCall, 
  Check, 
  Share2, 
  Zap, 
  Sparkles,
  School
} from "lucide-react";
import PageBanner from "@/components/PageBanner";

const SECTION_LINKS = [
  { label: "Profil", href: "#ringkasan" },
  { label: "Peminatan", href: "#peminatan" },
  { label: "Dosen", href: "#dosen" },
  { label: "Kurikulum", href: "#kurikulum" },
  { label: "Prospek Karir", href: "#karir" },
  { label: "Fasilitas Lab", href: "#fasilitas" },
  { label: "Beasiswa & Admisi", href: "#biaya" },
  { label: "FAQ", href: "#faq" },
];

interface ProdiDetailViewProps {
  prodi: ProdiData;
  relatedProdi: ProdiData[];
}

export default function ProdiDetailView({ prodi, relatedProdi }: ProdiDetailViewProps) {
  const [activeCurriculumTab, setActiveCurriculumTab] = useState<number>(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const theme = getProdiTheme(prodi.slug);
  const dosenList = getDosenByProdi(prodi.slug);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="bg-white text-slate-800 selection:bg-blue-600 selection:text-white [&_[id]]:scroll-mt-16">
      
      <PageBanner image={prodi.heroImage} title={prodi.name} kicker={prodi.englishName} description={prodi.tagline}>
        <a
          href="https://pmb.upitra.ac.id"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-xs font-bold transition-colors sm:text-sm bg-[#FFC20E] text-slate-900 hover:bg-[#f0b400]"
        >
          <span>Daftar PMB 2026/2027</span>
          <ArrowRight className="h-4 w-4" />
        </a>
        <Link href="/ebrochure" className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-xs font-bold transition-colors sm:text-sm border border-white/70 text-white hover:bg-white/15">
          <Download className="h-4 w-4" />
          <span>Unduh Silabus &amp; Brosur</span>
        </Link>
        <a
          href={`https://wa.me/628112907500?text=Halo%20Admisi%20UPITRA%2C%20saya%20tertarik%20dengan%20${encodeURIComponent(prodi.name)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-xs font-bold transition-colors sm:text-sm border border-white/70 text-white hover:bg-white/15"
        >
          <PhoneCall className="h-4 w-4" />
          <span>Konsultasi WhatsApp</span>
        </a>
        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-xs font-bold transition-colors sm:text-sm cursor-pointer border border-white/70 text-white hover:bg-white/15"
          title="Salin tautan prodi ini"
        >
          {copiedLink ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          <span>{copiedLink ? "Tersalin" : "Bagikan"}</span>
        </button>
      </PageBanner>

      {/* Navigasi bagian halaman */}
      <nav
        aria-label="Bagian halaman"
        className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-5 sm:px-12 lg:px-[120px]"
      >
        {SECTION_LINKS.map((l) => (
          <a key={l.href} href={l.href} className="text-xs font-bold text-[#2b6cc4] hover:underline sm:text-sm">
            {l.label}
          </a>
        ))}
      </nav>

      {/* Ringkasan program */}
      <section className="bg-white pb-10">
        <div className="mx-auto w-full max-w-[1440px] space-y-4 px-4 sm:px-12 lg:px-[120px]">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#2b6cc4]">
              <Zap className="h-3.5 w-3.5" />
              {theme.fieldBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#2b6cc4]">
              <GraduationCap className="h-3.5 w-3.5" />
              Gelar: {prodi.degreeTitle} ({prodi.degreeFullName})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#2b6cc4]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Akreditasi {prodi.accreditation}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { icon: GraduationCap, label: "Jenjang Studi", value: `Program ${prodi.degreeLevel}` },
              { icon: Clock, label: "Masa Studi", value: prodi.duration },
              { icon: BookOpen, label: "Beban SKS", value: prodi.totalSks },
              { icon: Briefcase, label: "Pola Pembelajaran", value: prodi.studyMode },
              { icon: MapPin, label: "Lokasi Kampus", value: "Surakarta, Solo" },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2b6cc4]">
                  <m.icon className="h-3.5 w-3.5" />
                  {m.label}
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. SECTION: WIDGET INTERAKTIF SPESIFIK BIDANG ILMU         */}
      {/* ========================================================= */}
      <section className="py-14 bg-[#cfdff0] border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-3">
            <div>
              <span className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2 bg-white text-[#006bbd] border border-blue-200">
                {theme.widget.badge}
              </span>
              <h2 className="text-xl sm:text-3xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                {theme.widget.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              {theme.widget.subtitle}
            </p>
          </div>

          {/* Interactive Widget Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {theme.widget.items.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-blue-100 hover:border-[#006bbd]/60 shadow-xs hover:shadow-md rounded-2xl p-5 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-[#006bbd] uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200">
                      {item.tag || `Pilar 0${idx + 1}`}
                    </span>
                    {item.metric && (
                      <span className="text-[11px] font-extrabold text-slate-600">
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#0b2545] group-hover:text-[#006bbd] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. SECTION: RINGKASAN & PEMINATAN STUDI                    */}
      {/* ========================================================= */}
      <section id="peminatan" className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          
          {/* Ringkasan Profil */}
          <div id="ringkasan" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold uppercase tracking-wider">
                <School className="w-3.5 h-3.5 text-blue-600" />
                <span>Profil Program Studi</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                Mempersiapkan Ahli Berdaya Saing Global
              </h2>
              <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {prodi.overview.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-[#0b2545] uppercase tracking-wider">
                Keunggulan Utama Program:
              </div>
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Kurikulum Terintegrasi Standar Industri Nasional &amp; Internasional</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Dosen Pembimbing Akademisi &amp; Praktisi Korporat Triputra Group</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Laboratorium Terpadu &amp; Akses Magang Kerja Nyata</span>
                </div>
              </div>
            </div>
          </div>

          {/* Konsentrasi / Peminatan */}
          <div className="space-y-6 pt-6 border-t border-slate-200">
            <div className="text-center max-w-2xl mx-auto space-y-1.5">
              <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
                SPECIALIZATION TRACKS
              </div>
              <h3 className="text-xl sm:text-3xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                Pilihan Peminatan &amp; Konsentrasi Keahlian
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {prodi.specializations.map((spec, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs">
                      0{idx + 1}
                    </div>
                    <h4 className="text-sm font-bold text-[#0b2545]">
                      {spec.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {spec.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Showcase Dosen & Kaprodi */}
          <div id="dosen" className="pt-10 space-y-8 border-t border-slate-200">
            <div className="text-center max-w-2xl mx-auto space-y-1.5">
              <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
                FAKULTAS &amp; TENAGA PENGAJAR
              </div>
              <h3 className="text-xl sm:text-3xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                Dosen &amp; Kaprodi {prodi.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Dibimbing oleh dosen bergelar S2 &amp; S3 dari perguruan tinggi terkemuka serta praktisi industri berpengalaman.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dosenList.map((dosen, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                    dosen.isKaprodi ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200"
                  }`}
                >
                  <div>
                    {/* Foto Dosen */}
                    <div className="relative aspect-4/5 bg-slate-100 overflow-hidden">
                      {dosen.photo ? (
                        <img
                          src={dosen.photo}
                          alt={dosen.name}
                          className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.currentTarget as HTMLElement;
                            target.style.display = "none";
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = "flex";
                          }}
                        />
                      ) : null}
                      {/* Fallback Avatar */}
                      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#06172e] to-[#0b2545] text-white ${dosen.photo ? "hidden" : "flex"}`}>
                        <div className="text-center p-4">
                          <div className="w-16 h-16 rounded-full bg-white/10 mx-auto flex items-center justify-center text-xl font-black mb-2 border border-white/20">
                            {dosen.name.split(" ").slice(0, 2).map((n) => n[0]).join("")}
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-sky-200">
                            Dosen UPITRA
                          </span>
                        </div>
                      </div>

                      {/* Badge Kaprodi */}
                      {dosen.isKaprodi && (
                        <div className="absolute top-2.5 left-2.5 bg-blue-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                          Kaprodi
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-4 space-y-2">
                      <div>
                        <div className="text-xs font-bold text-[#0b2545] leading-snug line-clamp-2">
                          {dosen.name}
                        </div>
                        <div className="text-[11px] text-blue-600 font-medium mt-0.5">
                          {dosen.role}
                        </div>
                      </div>
                      {dosen.expertise && (
                        <div className="text-[10px] text-slate-500 line-clamp-1">
                          Keahlian: {dosen.expertise}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. SECTION: KURIKULUM & TAHAPAN STUDI (Animated Tabs)     */}
      {/* ========================================================= */}
      <section id="kurikulum" className="py-14 sm:py-20 bg-[#cfdff0] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
              ACADEMIC ROADMAP
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
              Kurikulum &amp; Tahapan Pembelajaran
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Total {prodi.totalSks} dirancang dalam 8 tahapan semester terpadu dari penguasaan fondasi hingga magang industri riil.
            </p>
          </div>

          {/* Semester Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center">
            {prodi.curriculumStages.map((c, idx) => (
              <button
                key={idx}
                onClick={() => setActiveCurriculumTab(idx)}
                className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeCurriculumTab === idx
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {c.year} - {c.stageTitle}
              </button>
            ))}
          </div>

          {/* Animated Tab Content with AnimatePresence */}
          <AnimatePresence mode="wait">
            {prodi.curriculumStages[activeCurriculumTab] && (
              <motion.div
                key={activeCurriculumTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs max-w-4xl mx-auto space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-black text-[#0b2545]">
                      {prodi.curriculumStages[activeCurriculumTab].year} — {prodi.curriculumStages[activeCurriculumTab].stageTitle}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xl">
                      {prodi.curriculumStages[activeCurriculumTab].description}
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold w-fit shrink-0">
                    Tahapan Studi
                  </div>
                </div>

                {/* Course Badges Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {prodi.curriculumStages[activeCurriculumTab].courses.map((course, cIdx) => (
                    <div 
                      key={cIdx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5 text-xs font-semibold text-slate-800"
                    >
                      <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 text-[10px] font-bold">
                        {cIdx + 1}
                      </div>
                      <span>{course}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. SECTION: PROSPEK KARIR & LAPANGAN KERJA INDUSTRI       */}
      {/* ========================================================= */}
      <section id="karir" className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
              CAREER OPPORTUNITIES
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
              Prospek Karir &amp; Lapangan Kerja Luas
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Lulusan {prodi.name} dipersiapkan berkiprah sebagai profesional korporat, konsultan spesialis, dan wirausahawan inovatif.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {prodi.careerPaths.map((cp, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {cp.category}
                  </span>
                  <h3 className="text-sm font-black text-[#0b2545]">
                    {cp.role}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {cp.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. SECTION: FASILITAS LABORATORIUM & STUDIO               */}
      {/* ========================================================= */}
      <section id="fasilitas" className="py-14 sm:py-20 bg-[#cfdff0] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
              LEARNING FACILITIES
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
              Fasilitas Laboratorium &amp; Riset Terpadu
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Sarana modern kampus UPITRA Solo yang dirancang untuk riset terapan dan simulasi kerja industri nyata.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {prodi.facilities.map((fac, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-slate-900">
                  <img 
                    src={fac.image} 
                    alt={fac.name} 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-blue-600/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                    Fasilitas 0{idx + 1}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                  <h3 className="text-sm font-black text-[#0b2545]">
                    {fac.name}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. SECTION: BEASISWA TRIPUTRA PEDULI                      */}
      {/* ========================================================= */}
      <section id="biaya" className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Kolom Kiri: Info Admisi & Konsultasi Biaya */}
            <div className="lg:col-span-5 bg-[#0b2545] text-white p-6 sm:p-8 rounded-2xl shadow-lg space-y-5">
              <span className="inline-block text-[10px] font-extrabold px-3 py-1 rounded-full bg-blue-500 text-white tracking-wider uppercase">
                INFORMASI ADMISI PMB
              </span>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  Konsultasi Biaya &amp; Beasiswa
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Dapatkan rincian skema pembiayaan studi yang transparan, kemudahan cicilan, serta panduan pendaftaran beasiswa melalui layanan admisi resmi UPITRA.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-blue-900/60 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Transparansi biaya tanpa pungutan tersembunyi</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Tersedia skema cicilan pembayaran fleksibel</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Subsidi beasiswa prestasi &amp; jalur kemitraan</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2.5">
                <a
                  href="https://pmb.upitra.ac.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full block py-3 px-4 rounded-xl font-bold text-xs text-center bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all"
                >
                  DAFTAR PMB ONLINE
                </a>
                <a
                  href="https://wa.me/628112907500?text=Halo%20Admisi%20UPITRA%2C%20saya%20ingin%20konsultasi%20biaya%20dan%20beasiswa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full block py-2.5 px-4 rounded-xl font-bold text-xs text-center bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                >
                  KONSULTASI VIA WHATSAPP
                </a>
              </div>
            </div>

            {/* Kolom Kanan: Program Beasiswa */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold uppercase tracking-wider">
                <Award className="w-4 h-4 text-blue-600" />
                <span>Program Beasiswa Triputra Peduli</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                Beasiswa Penuh s/d 100% Bebas Uang Gedung
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                UPITRA berkomitmen agar setiap talenta muda berprestasi dan berkarakter kuat dapat menempuh pendidikan tinggi tanpa terhalang kendala finansial melalui program beasiswa korporasi Triputra Group.
              </p>

              <div className="space-y-2.5">
                {prodi.scholarships.map((s, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <Award className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-xs font-bold text-slate-800">{s}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <a
                  href="https://pmb.upitra.ac.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1.5"
                >
                  <span>Syarat &amp; Prosedur Pengajuan Beasiswa PMB</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 8. SECTION: FAQ ACCORDION (Framer Motion Height)          */}
      {/* ========================================================= */}
      <section id="faq" className="py-14 sm:py-20 bg-[#cfdff0] border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
              Pertanyaan Umum Seputar {prodi.name}
            </h2>
          </div>

          <div className="space-y-3">
            {prodi.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="cursor-pointer w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-slate-800 hover:text-blue-600 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-600" : ""}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 9. SECTION: CTA PENDAFTARAN PMB                           */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-16 bg-[#0d72c0] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/30 text-white text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Penerimaan Mahasiswa Baru TA 2026 / 2027</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Mulai Perjalanan Akademik Anda di {prodi.name} UPITRA
          </h2>

          <p className="text-xs sm:text-sm text-white/90 max-w-2xl mx-auto leading-relaxed">
            Daftar sekarang untuk mengamankan kuota program studi pilihan Anda dan raih kesempatan beasiswa penuh dari Triputra Group.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="https://pmb.upitra.ac.id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#FFC20E] hover:bg-[#f0b400] text-slate-900 shadow-lg shadow-black/20 transition-all hover:scale-105"
            >
              <span>Daftar PMB Online</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href={`https://wa.me/628112907500?text=Halo%20Admisi%20UPITRA%2C%20saya%20ingin%20mendaftar%20${encodeURIComponent(prodi.name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-sm transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>WhatsApp Admisi</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 10. SECTION: PROGRAM STUDI TERKAIT                        */}
      {/* ========================================================= */}
      {relatedProdi.length > 0 && (
        <section className="py-14 sm:py-16 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold text-blue-600 tracking-widest uppercase">
                  EXPLORE MORE PROGRAMS
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#2b6cc4] uppercase tracking-tight">
                  Program Studi Terkait di {prodi.faculty.name}
                </h3>
              </div>
              <Link
                href="/programs"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProdi.map((r, idx) => (
                <Link
                  key={idx}
                  href={`/${r.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">
                      Jenjang {r.degreeLevel} • Gelar {r.degreeTitle}
                    </span>
                    <h4 className="text-sm font-bold text-[#0b2545] group-hover:text-blue-600 transition-colors">
                      {r.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {r.tagline}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                    <span>Lihat Rincian Program</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
