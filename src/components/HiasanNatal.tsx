// Topi Santa di tombol banner beranda; hanya tampil saat <html data-natal> (TemaNatal.tsx).

export function TopiSanta({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 92" className={`pointer-events-none absolute hidden drop-shadow-lg [[data-natal]_&]:block ${className}`}>
      <defs>
        <linearGradient id="topi" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ef3b3b" />
          <stop offset="1" stopColor="#8f0d17" />
        </linearGradient>
      </defs>
      <path d="M14 66C20 32 40 8 66 10c24 2 36 22 40 52l-10 4C92 46 84 36 74 34c10 12 14 24 14 36z" fill="url(#topi)" />
      <path d="M40 24c12-10 28-10 40-2" fill="none" stroke="#ff8d8d" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
      {/* Bulu putih: kumpulan lingkaran di sepanjang pinggir topi dan bola di ujung. */}
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} cx={14 + i * 7.6} cy={66 + Math.sin((i / 10) * Math.PI) * -3 + i * 1.1} r={i % 2 ? 10.5 : 9} fill={i % 2 ? "#fff" : "#eef1f5"} />
      ))}
      {[[104, 66, 11], [97, 71, 7], [111, 72, 7], [106, 77, 7]].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" />
      ))}
    </svg>
  );
}
