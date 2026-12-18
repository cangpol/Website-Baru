"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { TopiSanta } from "@/components/HiasanNatal";
import Link from "next/link";
import { motion } from "framer-motion";
import { HomepageHero, defaultHomepageHero } from "@/lib/homepageData";

export default function HeroSlider({ initialData }: { initialData?: HomepageHero }) {
  const [hero, setHero] = useState<HomepageHero>(initialData || defaultHomepageHero);

  useEffect(() => {
    if (!initialData) {
      fetch("/api/homepage")
        .then((res) => res.json())
        .then((json) => {
          if (json?.ok && json.data?.hero) {
            setHero(json.data.hero);
          }
        })
        .catch(() => {});
    }
  }, [initialData]);

  return (
    <section 
      className="relative w-full bg-blue-950 flex justify-center overflow-hidden select-none"
      aria-label="Grand Gateway UPITRA"
    >
      <div 
        className="relative w-full max-w-[1440px] h-[70vw] min-h-[460px] max-h-[680px] sm:h-[min(50.5vw,680px)] sm:min-h-[420px] mx-auto overflow-hidden flex items-start pt-[72px] sm:pt-[clamp(72px,10.5vw,110px)] pb-12 px-[clamp(20px,8.8vw,120px)]"
      >
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <Image
            src={hero.imageUrl || "/images/hero-campus.jpg"}
            alt=""
            fill
            priority
            sizes="100vw"
            className="pointer-events-none object-cover object-[58%_center]"
          />
          {/* Gradasi gelap di sisi teks agar terbaca di atas foto terang. */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-20 max-w-[min(680px,100%)] flex flex-col justify-start gap-5 sm:gap-6"
        >
          <div className="space-y-3 sm:space-y-3.5">
            <motion.h1 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="text-[clamp(2rem,4.9vw,4.4rem)] font-extrabold text-white tracking-tight leading-[1.08] drop-shadow-[0_2px_8px_rgba(0,0,0,0.30)] font-sans whitespace-pre-line"
            >
              {hero.title}
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
              className="text-sm sm:text-[clamp(13px,1.15vw,16px)] text-white leading-[1.4] font-medium max-w-xs sm:max-w-[min(42vw,480px)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)]"
            >
              {hero.subtitle}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
          >
            <span className="relative inline-block">
            <TopiSanta className="-top-7 -right-7 z-10 w-16 rotate-6" />
            <Link
              href={hero.ctaHref || "https://pmb.upitra.ac.id"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-[#FFC20E] hover:bg-[#f0b400] text-slate-900 font-bold text-sm sm:text-[13px] px-8 py-3 transition-colors cursor-pointer w-fit"
            >
              {hero.ctaLabel || "Daftar Sekarang"}
            </Link>
            </span>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
