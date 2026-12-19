"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Untaian, useTema } from "@/components/HiasanTema";
import type { TemaId } from "@/lib/tema";

type Partikel = { bentuk: "salju" | "bintang" | "kelopak" | "bunga" | "konfeti"; warna: string[] };

// Nyepi sengaja tanpa partikel.
const PARTIKEL: Partial<Record<TemaId, Partikel>> = {
  natal: { bentuk: "salju", warna: ["#eef6ff"] },
  lebaran: { bentuk: "bintang", warna: ["#ffc933", "#e0a100"] },
  paskah: { bentuk: "kelopak", warna: ["#f8a5c2", "#ffe083", "#c9b1f0"] },
  imlek: { bentuk: "bunga", warna: ["#f48fb1", "#e53958"] },
  kemerdekaan: { bentuk: "konfeti", warna: ["#d8121b", "#ffffff"] },
  "sumpah-pemuda": { bentuk: "konfeti", warna: ["#d8121b", "#ffffff", "#ffc933"] },
};

function lukis(ctx: CanvasRenderingContext2D, bentuk: Partikel["bentuk"], r: number) {
  ctx.beginPath();
  if (bentuk === "salju") ctx.arc(0, 0, r, 0, Math.PI * 2);
  else if (bentuk === "kelopak") ctx.ellipse(0, 0, r * 1.8, r, 0, 0, Math.PI * 2);
  else if (bentuk === "konfeti") ctx.rect(-r * 1.4, -r * 0.8, r * 2.8, r * 1.6);
  else if (bentuk === "bunga") {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.moveTo(Math.cos(a) * r * 2, Math.sin(a) * r * 2);
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r, 0, Math.PI * 2);
    }
  } else {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const p = i % 2 ? r * 0.8 : r * 2;
      ctx.lineTo(Math.cos(a) * p, Math.sin(a) * p);
    }
  }
  ctx.fill();
}

/** Tema hari raya situs publik; dipilih di Admin > Tema Situs. */
export default function TemaSitus() {
  const pathname = usePathname();
  const tema = useTema();
  const aktif = tema !== "mati" && !/^\/(admin|u-gate)/.test(pathname);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const jenis = PARTIKEL[tema];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!aktif || !jenis || !canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const ukur = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    ukur();
    // Salju lebih rapat; bentuk lain dikurangi supaya tidak mengganggu bacaan.
    const jumlah = (window.innerWidth < 640 ? 40 : 110) * (jenis.bentuk === "salju" ? 1 : 0.5);
    const butir = Array.from({ length: jumlah }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + Math.random() * 2.5,
      v: 0.4 + Math.random() * 0.9,
      fase: Math.random() * Math.PI * 2,
      warna: jenis.warna[i % jenis.warna.length],
    }));

    // Kejutan saat digulir: partikel memudar, lalu turun lagi dari atas setelah jeda (2–8 detik, makin bawah makin lama).
    let tunda = 0;
    let pudar = 1;
    let yLama = window.scrollY;
    const gulir = () => {
      const y = window.scrollY;
      if (y <= 150) tunda = 0;
      else if (y > yLama) tunda = performance.now() + 2000 + 6000 * Math.min(1, y / (document.documentElement.scrollHeight - window.innerHeight));
      yLama = y;
    };
    window.addEventListener("scroll", gulir, { passive: true });

    const gambar = () => {
      frame = requestAnimationFrame(gambar);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (performance.now() < tunda) {
        pudar = Math.max(0, pudar - 0.04);
        if (pudar === 0) return;
      } else {
        if (pudar === 0) for (const s of butir) Object.assign(s, { x: Math.random() * canvas.width, y: -Math.random() * canvas.height });
        pudar = 1;
      }
      for (const s of butir) {
        s.y += s.v;
        s.fase += 0.01;
        s.x += Math.sin(s.fase) * 0.4;
        if (s.y > canvas.height + s.r * 2) {
          s.y = -s.r * 2;
          s.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.globalAlpha = pudar;
        ctx.translate(s.x, s.y);
        if (jenis.bentuk !== "salju") ctx.rotate(s.fase);
        // Bayangan supaya warna terang tetap terlihat di latar putih.
        ctx.shadowColor = "rgba(56, 89, 140, 0.55)";
        ctx.shadowBlur = 4;
        ctx.fillStyle = s.warna;
        lukis(ctx, jenis.bentuk, s.r);
        ctx.restore();
      }
    };
    gambar();
    window.addEventListener("resize", ukur);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", ukur);
      window.removeEventListener("scroll", gulir);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [aktif, tema]);

  if (!aktif) return null;

  return (
    <div aria-hidden className="pointer-events-none">
      <canvas ref={canvasRef} className="fixed inset-0 z-[9000]" />
      <div className="absolute inset-x-0 top-16 z-40 h-[34px] overflow-hidden sm:h-[46px]">
        <Untaian tema={tema} />
      </div>
    </div>
  );
}
