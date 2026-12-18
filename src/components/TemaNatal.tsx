"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePageContent } from "@/lib/usePageContent";
import GarlandNatal from "@/components/GarlandNatal";

/** Tema Natal situs publik; dinyalakan di Admin > Konten Halaman > Pengaturan Situs. */
export default function TemaNatal() {
  const pathname = usePathname();
  const site = usePageContent("pengaturan-situs").content as Record<string, string>;
  const aktif = site.temaNatal === "nyala" && !/^\/(admin|u-gate)/.test(pathname);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!aktif) return;
    const root = document.documentElement;
    root.dataset.natal = "";
    const lepas = () => {
      delete root.dataset.natal;
    };

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return lepas;

    let frame = 0;
    const ukur = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    ukur();
    const salju = Array.from({ length: window.innerWidth < 640 ? 40 : 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + Math.random() * 2.5,
      v: 0.4 + Math.random() * 0.9,
      fase: Math.random() * Math.PI * 2,
    }));

    const gambar = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Putih kebiruan dengan bayangan, supaya tetap terlihat di latar putih.
      ctx.fillStyle = "#eef6ff";
      ctx.shadowColor = "rgba(56, 119, 190, 0.7)";
      ctx.shadowBlur = 4;
      for (const s of salju) {
        s.y += s.v;
        s.fase += 0.01;
        s.x += Math.sin(s.fase) * 0.4;
        if (s.y > canvas.height + s.r) {
          s.y = -s.r;
          s.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(gambar);
    };
    gambar();
    window.addEventListener("resize", ukur);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", ukur);
      lepas();
    };
  }, [aktif]);

  if (!aktif) return null;

  return (
    <div aria-hidden className="pointer-events-none">
      <canvas ref={canvasRef} className="fixed inset-0 z-[9000]" />
      <GarlandNatal />
    </div>
  );
}
