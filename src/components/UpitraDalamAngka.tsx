"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, animate, useInView, useReducedMotion } from "framer-motion";
import { HomepageStats, defaultHomepageStats } from "@/lib/homepageData";

// Angka naik dari 0 saat kartu terlihat. Nilai dari admin seperti "600+", "85%", "1200+";
// nilai yang bukan angka murni (mis. "1.200") ditampilkan apa adanya.
function CountUp({ value }: { value: string }) {
  const match = /^(\D*)(\d+)(\D*)$/.exec(value.trim());
  const target = match ? Number(match[2]) : 0;
  const animated = match !== null;
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState<number | null>(null); // null: belum dianimasikan, tampilkan nilai asli

  useEffect(() => {
    if (!animated || !inView) return;
    if (reduceMotion) {
      setN(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, target, reduceMotion, animated]);

  if (!match) return <span>{value}</span>;
  return (
    <span ref={ref}>
      {match[1]}
      {n ?? match[2]}
      {match[3]}
    </span>
  );
}

export default function UpitraDalamAngka({ initialData }: { initialData?: HomepageStats }) {
  const [statsData, setStatsData] = useState<HomepageStats>(initialData || defaultHomepageStats);

  useEffect(() => {
    if (!initialData) {
      fetch("/api/homepage")
        .then((res) => res.json())
        .then((json) => {
          if (json?.ok && json.data?.stats) {
            setStatsData(json.data.stats);
          }
        })
        .catch(() => {});
    }
  }, [initialData]);

  return (
    <section className="relative w-full overflow-hidden bg-[#cfdff0]" aria-label="UPITRA Dalam Angka">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 px-4 sm:px-12 lg:min-h-[560px] lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-10 lg:px-[120px]">
        {/* Left: centered title + 3 × 2 metric cards */}
        <div className="flex min-w-0 flex-col items-center justify-center gap-6 pt-10 lg:gap-7 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-1 text-center"
          >
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#2563b8] sm:text-3xl lg:text-[32px]">
              {statsData.title}
            </h2>
            <p className="text-xs font-medium text-[#222] sm:text-sm">{statsData.subtitle}</p>
          </motion.div>

          <div className="grid w-full max-w-[640px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
            {statsData.metrics.map((item, index) => {
              return (
                <motion.div
                  key={item.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="flex min-h-[112px] min-w-0 flex-col items-center justify-center rounded-xl bg-white p-3 text-center shadow-[0_2px_6px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-0.5 lg:min-h-[132px]"
                >
                  <span className="mb-2 text-3xl font-extrabold leading-none tracking-tight text-[#222] lg:text-[34px]">
                    <CountUp value={item.value} />
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-[#006bbd] sm:text-xs lg:text-[13px]">
                    {item.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right: student cutout, large, bleeding off the right edge and cropped at the bottom */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative mx-auto aspect-[576/642] w-full max-w-[340px] sm:max-w-[400px] lg:mx-0 lg:max-w-none lg:self-end"
        >
          <Image
            src={statsData.studentCutoutImage || "/images/upitra-student-stats.webp"}
            alt="Mahasiswi Berprestasi Universitas Pignatelli Triputra"
            fill
            sizes="(max-width: 1024px) 400px, 440px"
            className="pointer-events-none object-cover object-bottom"
          />
        </motion.div>
      </div>
    </section>
  );
}
