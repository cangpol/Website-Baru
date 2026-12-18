// Untaian daun cemara dengan lampu, bola, dan lonceng di atas halaman, di bawah navbar (Tema Natal).

const LEBAR = 480; // satu modul: dua lengkungan
const HIJAU = ["#2f5d34", "#457a3f", "#6b8f4e"];

// Titik dan arah pada lengkungan yang menggantung dari (x0,6) ke (x0+240,6).
function titik(x0: number, t: number) {
  return { x: x0 + 240 * t, y: 6 + 92 * t * (1 - t), sudut: Math.atan2(92 * (1 - 2 * t), 240) };
}

// Acak semu yang tetap, supaya hasil di server dan browser sama.
const acak = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

const DAUN = HIJAU.map((_, warna) => {
  let d = "";
  for (const x0 of [0, 240]) {
    for (let i = warna; i <= 72; i += 3) {
      const p = titik(x0, i / 72);
      for (const sisi of [-1, 1]) {
        const a = p.sudut + sisi * (0.45 + acak(i * 7 + sisi + x0) * 0.75) + (i < 36 ? Math.PI : 0);
        const panjang = 13 + acak(i * 3 + sisi * 5 + x0) * 13;
        d += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}l${(Math.cos(a) * panjang).toFixed(1)} ${(Math.sin(a) * panjang).toFixed(1)}`;
      }
    }
  }
  return d;
});

const LAMPU = [0, 240].flatMap((x0) => [0.14, 0.3, 0.46, 0.62, 0.78, 0.92].map((t) => titik(x0, t)));

function Bola({ x, y, r, warna, motif }: { x: number; y: number; r: number; warna: string; motif: string }) {
  return (
    <g>
      <path d={`M${x} 0V${y - r}`} stroke="#c9a227" strokeWidth="1.2" />
      <rect x={x - 4} y={y - r - 4} width="8" height="6" rx="1" fill="#c9a227" />
      <circle cx={x} cy={y} r={r} fill={warna} />
      <path d={`M${x - r + 1} ${y - 2}q${r} ${r / 2} ${2 * r - 2} 0`} fill="none" stroke={motif} strokeWidth="2" />
      <ellipse cx={x - r / 3} cy={y - r / 2.5} rx={r / 4} ry={r / 3} fill="#fff" opacity="0.5" />
    </g>
  );
}

function Lonceng() {
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(240 14) rotate(${s * -22}) translate(${s * 6} 0)`}>
          <path d="M0 0c-9 1-8 14-13 22h26C8 14 9 1 0 0z" fill="#d9a621" />
          <circle cy="25" r="3.5" fill="#a67c13" />
        </g>
      ))}
      <path d="M240 12q-18-12-24 2 12 8 24-2q18-12 24 2-12 8-24-2" fill="#1f6b3a" />
      <circle cx="235" cy="12" r="5" fill="#c1121f" />
      <circle cx="245" cy="12" r="5" fill="#c1121f" />
      <circle cx="240" cy="19" r="5" fill="#e63946" />
    </g>
  );
}

export default function GarlandNatal() {
  return (
    <div className="absolute inset-x-0 top-16 z-40 h-[34px] overflow-hidden sm:h-[46px]">
      {/* Untaian digambar setinggi 76px lalu diperkecil (HP 45%, layar lebar 60%). */}
      <svg className="h-[76px] w-[223%] origin-top-left scale-45 sm:w-[167%] sm:scale-60">
        {Array.from({ length: 10 }, (_, m) => (
          <g key={m} transform={`translate(${m * LEBAR} 0)`}>
            <path d="M0 6Q120 52 240 6Q360 52 480 6" fill="none" stroke="#5b3a1a" strokeWidth="4" />
            {DAUN.map((d, i) => (
              <path key={i} d={d} stroke={HIJAU[i]} strokeWidth="1.8" strokeLinecap="round" />
            ))}
            {LAMPU.map((p, i) => (
              <g key={i} className="motion-safe:animate-pulse" style={{ animationDelay: `${(i % 4) * 0.4}s` }}>
                <circle cx={p.x} cy={p.y} r="7" fill="#ffd166" opacity="0.35" />
                <circle cx={p.x} cy={p.y} r="3.2" fill="#fff3c4" />
              </g>
            ))}
            <Bola x={22} y={42} r={13} warna="#1f7a54" motif="#e9c46a" />
            {m % 2 ? <Lonceng /> : <Bola x={240} y={48} r={16} warna="#d8b25a" motif="#fff1c1" />}
            <Bola x={458} y={45} r={13} warna="#b3121f" motif="#f4a3a8" />
          </g>
        ))}
      </svg>
    </div>
  );
}
