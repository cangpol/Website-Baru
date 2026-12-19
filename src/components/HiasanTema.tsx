"use client";

// Semua gambar tema: untaian di bawah navbar, hiasan tombol banner, dan hiasan maskot.
import type { ReactNode } from "react";
import { usePageContent } from "@/lib/usePageContent";
import { temaAktif, type TemaId } from "@/lib/tema";
import { ModulNatal } from "@/components/GarlandNatal";

const LEBAR = 480; // lebar satu modul untaian
const MERAH = "#d8121b";

export function useTema() {
  return temaAktif(usePageContent("pengaturan-situs").content as Record<string, unknown>);
}

// ── Potongan gambar ─────────────────────────────────────────────────────────
const tali = (warna: string) => <path d="M0 6Q120 40 240 6Q360 40 480 6" fill="none" stroke={warna} strokeWidth="3" />;
// Tinggi tali pada posisi x (dua lengkungan 240).
const yTali = (x: number) => 6 + 68 * ((x % 240) / 240) * (1 - (x % 240) / 240);

function Ketupat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 20l-5 18M4 20l5 18" stroke="#c9a227" strokeWidth="2.5" />
      <path d="M0-22L22 0L0 22L-22 0z" fill="#7cb342" stroke="#33691e" strokeWidth="2" />
      <path d="M-15-7L7 15M-7-15L15 7M15-7L-7 15M7-15L-15 7" stroke="#dce775" strokeWidth="2.5" />
    </g>
  );
}

function Bintang({ x, y, r, warna = "#ffc933" }: { x: number; y: number; r: number; warna?: string }) {
  const titik = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const p = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * p).toFixed(1)},${(y + Math.sin(a) * p).toFixed(1)}`;
  });
  return <polygon points={titik.join(" ")} fill={warna} />;
}

function Lampion({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="21" ry="17" fill={MERAH} />
      <path d="M0-17C-13-9-13 9 0 17C13 9 13-9 0-17M0-17V17" fill="none" stroke="#ffb703" strokeWidth="1.5" />
      <rect x="-9" y="-21" width="18" height="6" rx="1" fill="#e0a100" />
      <rect x="-9" y="15" width="18" height="6" rx="1" fill="#e0a100" />
      <path d="M-4 21v13M0 21v16M4 21v13" stroke="#ffb703" strokeWidth="1.8" />
    </g>
  );
}

function Telur({ x, y, warna, s = 1 }: { x: number; y: number; warna: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0-19C10-19 15-2 15 5a15 14 0 01-30 0C-15-2-10-19 0-19z" fill={warna} />
      <path d="M-13-1l6 5 7-5 7 5 6-5" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M-13 10h26" stroke="#fff" strokeWidth="2.5" strokeDasharray="2 4" />
    </g>
  );
}

function Kamboja({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy="-9" rx="7" ry="10" transform={`rotate(${a})`} fill="#fffaf0" stroke="#d9c08a" strokeWidth="1" />
      ))}
      <circle r="5" fill="#f5b700" />
    </g>
  );
}

/** Bendera segitiga berjajar mengikuti tali. */
const benderaSegitiga = (warna: string[]) =>
  Array.from({ length: 12 }, (_, i) => {
    const x = i * 40 + 6;
    return <path key={i} d={`M${x} ${yTali(x)}L${x + 28} ${yTali(x + 28)}L${x + 14} ${yTali(x + 14) + 34}z`} fill={warna[i % warna.length]} stroke="#0f172a" strokeOpacity="0.12" />;
  });

// ── Untaian ─────────────────────────────────────────────────────────────────
const MODUL: Record<Exclude<TemaId, "mati">, (m: number) => ReactNode> = {
  natal: (m) => <ModulNatal m={m} />,
  lebaran: () => (
    <>
      {tali("#2e7d32")}
      {[60, 180, 300, 420].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${yTali(x)}v${i % 2 ? 20 : 8}`} stroke="#c9a227" strokeWidth="1.5" />
          <Ketupat x={x} y={yTali(x) + (i % 2 ? 40 : 28)} />
        </g>
      ))}
      <path d="M240 12a18 18 0 1018 27a15 15 0 11-18-27z" fill="#ffc933" />
      {[[120, 34, 9], [360, 34, 9], [12, 26, 6], [468, 26, 6]].map(([x, y, r]) => (
        <Bintang key={x} x={x} y={y} r={r} />
      ))}
    </>
  ),
  paskah: () => (
    <>
      {tali("#8d6e63")}
      {benderaSegitiga(["#f8a5c2", "#ffe083", "#9ad9b4", "#9ecbf2", "#c9b1f0"])}
      <Telur x={120} y={48} warna="#ec6f9e" />
      <Telur x={360} y={48} warna="#6fb7e8" />
    </>
  ),
  imlek: (m) => (
    <>
      {tali("#b3121f")}
      {[60, 180, 300, 420].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${yTali(x)}v10`} stroke="#e0a100" strokeWidth="2" />
          <Lampion x={x} y={yTali(x) + (m % 2 === i % 2 ? 30 : 28)} s={i % 2 ? 0.8 : 1} />
        </g>
      ))}
      {[0, 120, 240, 360].map((x) => (
        <circle key={x} cx={x + 8} cy={yTali(x + 8) + 6} r="5" fill="#f48fb1" />
      ))}
    </>
  ),
  kemerdekaan: () => (
    <>
      {tali("#7f1d1d")}
      {Array.from({ length: 8 }, (_, i) => {
        const x = i * 60 + 12;
        const y = yTali(x + 18);
        return (
          <g key={i} stroke="#cbd5e1" strokeWidth="0.8">
            <path d={`M${x} ${y}h36v22H${x}z`} fill={MERAH} />
            <path d={`M${x} ${y + 22}h36v24l-18-10-18 10z`} fill="#fff" />
          </g>
        );
      })}
    </>
  ),
  "sumpah-pemuda": (m) => (
    <>
      {tali("#7f1d1d")}
      {benderaSegitiga([MERAH, "#ffffff"])}
      {m % 2 === 0 && (
        <g>
          <path d="M150 30h180l-14 16 14 16H150l14-16z" fill={MERAH} stroke="#ffc933" strokeWidth="2.5" />
          <text x="240" y="52" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">28 OKTOBER</text>
        </g>
      )}
    </>
  ),
  nyepi: () => (
    <>
      {tali("#b08d3c")}
      {[80, 240, 400].map((x) => (
        <g key={x} fill="none" strokeLinecap="round">
          {/* Janur: helai lengkung yang menggantung. */}
          <path d={`M${x} ${yTali(x)}q-6 34-26 44M${x} ${yTali(x)}q6 34 26 44M${x} ${yTali(x)}v52`} stroke="#c6b54a" strokeWidth="4" />
          <path d={`M${x} ${yTali(x) + 8}q-14 10-18 24M${x} ${yTali(x) + 8}q14 10 18 24`} stroke="#8f9e3a" strokeWidth="3" />
        </g>
      ))}
      {[0, 160, 320].map((x) => (
        <Kamboja key={x} x={x} y={yTali(x) + 16} />
      ))}
    </>
  ),
};

/** Untaian selebar layar; pembungkus menentukan posisi dan tingginya. */
export function Untaian({ tema }: { tema: Exclude<TemaId, "mati"> }) {
  return (
    // Digambar setinggi 76px lalu diperkecil (HP 45%, layar lebar 60%).
    <svg className="h-[76px] w-[223%] origin-top-left scale-45 sm:w-[167%] sm:scale-60">
      {Array.from({ length: 10 }, (_, m) => (
        <g key={m} transform={`translate(${m * LEBAR} 0)`}>
          {MODUL[tema](m)}
        </g>
      ))}
    </svg>
  );
}

// ── Hiasan tombol dan maskot ────────────────────────────────────────────────
function TopiSanta() {
  return (
    <>
      <path d="M14 66C20 32 40 8 66 10c24 2 36 22 40 52l-10 4C92 46 84 36 74 34c10 12 14 24 14 36z" fill="#d62828" />
      <path d="M40 24c12-10 28-10 40-2" fill="none" stroke="#ff8d8d" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} cx={14 + i * 7.6} cy={66 + Math.sin((i / 10) * Math.PI) * -3 + i * 1.1} r={i % 2 ? 10.5 : 9} fill={i % 2 ? "#fff" : "#eef1f5"} />
      ))}
      <circle cx="104" cy="70" r="12" fill="#fff" />
    </>
  );
}

const peci = (
  <>
    <path d="M22 72V46c14-14 62-14 76 0v26c-20 9-56 9-76 0z" fill="#111827" />
    <path d="M22 48c20 8 56 8 76 0" fill="none" stroke="#c9a227" strokeWidth="3" />
  </>
);

type Hiasan = { tombol: ReactNode; maskot: ReactNode };

// Semua memakai viewBox 120x92; bagian bawah gambar menempel di tombol / kepala.
const HIASAN: Record<Exclude<TemaId, "mati">, Hiasan> = {
  natal: { tombol: <TopiSanta />, maskot: <TopiSanta /> },
  lebaran: { tombol: <Ketupat x={72} y={42} s={1.6} />, maskot: peci },
  paskah: {
    tombol: (
      <>
        <Telur x={50} y={52} warna="#ec6f9e" s={1.5} />
        <Telur x={88} y={58} warna="#6fb7e8" s={1.2} />
      </>
    ),
    maskot: (
      <g fill="#fff" stroke="#cbd5e1" strokeWidth="2">
        <ellipse cx="42" cy="44" rx="13" ry="40" transform="rotate(-14 42 76)" />
        <ellipse cx="78" cy="44" rx="13" ry="40" transform="rotate(14 78 76)" />
        <ellipse cx="42" cy="44" rx="5" ry="28" transform="rotate(-14 42 76)" fill="#f8a5c2" stroke="none" />
        <ellipse cx="78" cy="44" rx="5" ry="28" transform="rotate(14 78 76)" fill="#f8a5c2" stroke="none" />
      </g>
    ),
  },
  imlek: {
    tombol: <Lampion x={76} y={44} s={1.6} />,
    maskot: (
      <>
        <path d="M24 68c2-44 70-44 72 0z" fill={MERAH} />
        <rect x="18" y="64" width="84" height="14" rx="7" fill="#111827" />
        <circle cx="60" cy="30" r="9" fill="#ffc933" />
      </>
    ),
  },
  kemerdekaan: {
    tombol: (
      <>
        <path d="M58 10v72" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
        <path d="M60 12q14-8 28 0t26 0v18q-12 8-26 0t-28 0z" fill={MERAH} />
        <path d="M60 30q14-8 28 0t26 0v18q-12 8-26 0t-28 0z" fill="#fff" stroke="#cbd5e1" />
      </>
    ),
    maskot: (
      <>
        <path d="M18 56c24-14 60-14 84 0v12c-24-14-60-14-84 0z" fill={MERAH} />
        <path d="M18 68c24-14 60-14 84 0v12c-24-14-60-14-84 0z" fill="#fff" stroke="#cbd5e1" />
      </>
    ),
  },
  "sumpah-pemuda": {
    tombol: (
      <>
        <path d="M58 52l-12 36 16-8 10 12 4-36M86 52l14 34-17-7-9 13-2-34" fill={MERAH} />
        <circle cx="72" cy="40" r="28" fill="#fff" stroke="#ffc933" strokeWidth="5" />
        <path d="M46 40a26 26 0 0152 0z" fill={MERAH} />
        <text x="72" y="56" textAnchor="middle" fontSize="15" fontWeight="800" fill="#7f1d1d">28</text>
      </>
    ),
    maskot: peci,
  },
  nyepi: {
    tombol: <Kamboja x={78} y={54} s={2.2} />,
    maskot: (
      <>
        <path d="M18 62c14-20 70-20 84 0v14c-24-10-60-10-84 0z" fill="#f8f5ec" stroke="#c9a227" strokeWidth="3" />
        <path d="M46 52L60 24l14 28z" fill="#f8f5ec" stroke="#c9a227" strokeWidth="3" />
        <Kamboja x={94} y={52} s={0.9} />
      </>
    ),
  },
};

function Gambar({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 120 92" className={`pointer-events-none absolute drop-shadow-lg ${className}`}>
      {children}
    </svg>
  );
}

export function HiasanTombol({ tema }: { tema?: TemaId }) {
  const aktif = useTema();
  const t = tema ?? aktif;
  return t === "mati" ? null : <Gambar className="-top-7 -right-7 z-10 w-16 rotate-6">{HIASAN[t].tombol}</Gambar>;
}

export function HiasanMaskot() {
  const t = useTema();
  // Maskot memakai versi kecil, sedikit di atas kepala.
  return t === "mati" ? null : <Gambar className="-top-3 left-1/2 z-20 w-9 -translate-x-[58%] -rotate-12 sm:-top-4 sm:w-14">{HIASAN[t].maskot}</Gambar>;
}
