import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "*.upitra.ac.id",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Ditegakkan: aturan yang aman. Aturan sumber daya penuh masih Report-Only.
          { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" },
          {
            key: "Content-Security-Policy-Report-Only",
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://translate.google.com https://translate.googleapis.com https://www.gstatic.com; style-src 'self' 'unsafe-inline' https://www.gstatic.com https://translate.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://translate.googleapis.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://drive.google.com; media-src 'self' https:",
          },
          ...(process.env.NODE_ENV === "production"
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]
            : []),
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Halaman fakultas dan prodi sudah dihapus: fakultas ke situsnya sendiri, sisanya ke Akademik.
      { source: "/feb", destination: "https://feb.upitra.ac.id", permanent: false },
      { source: "/fsh", destination: "https://fsh.upitra.ac.id", permanent: false },
      { source: "/fst", destination: "https://fst.upitra.ac.id", permanent: false },
      { source: "/fkes", destination: "https://fik.upitra.ac.id", permanent: false },
      { source: "/fh", destination: "https://fik.upitra.ac.id", permanent: false },
      { source: "/programs", destination: "/akademik", permanent: false },
      { source: "/informatika", destination: "/akademik", permanent: false },
      { source: "/sistem-informasi", destination: "/akademik", permanent: false },
      { source: "/rekayasa-perangkat-lunak", destination: "/akademik", permanent: false },
      { source: "/manajemen", destination: "/akademik", permanent: false },
      { source: "/akuntansi", destination: "/akademik", permanent: false },
      { source: "/pariwisata", destination: "/akademik", permanent: false },
      { source: "/bahasa-inggris", destination: "/akademik", permanent: false },
      { source: "/kesehatan-dan-keselamatan-kerja", destination: "/akademik", permanent: false },
      { source: "/fisioterapi", destination: "/akademik", permanent: false },
      { source: "/keperawatan", destination: "/akademik", permanent: false },
      { source: "/kemahasiswaan/prestasi-mahasiswa", destination: "/kemahasiswaan", permanent: false },
      // Menu Profil kini berjalan di dalam /profil (tab), halaman lama dialihkan.
      { source: "/profil/tentang-upitra", destination: "/profil", permanent: true },
      { source: "/profil/visi-misi-tujuan", destination: "/profil?tab=visi-misi", permanent: true },
      { source: "/profil/pimpinan-universitas", destination: "/profil?tab=pimpinan", permanent: true },
      { source: "/profil/berita-kampus", destination: "/#berita-kampus", permanent: true },
      { source: "/profil/pengumuman", destination: "/profil?tab=pengumuman", permanent: true },
      { source: "/riset/pusat-penelitian-dan-publikasi", destination: "/riset", permanent: false },
      // Berita memakai /berita/<slug> seperti situs lama; alamat /riset/<slug> dialihkan.
      { source: "/riset/:slug", destination: "/berita/:slug", permanent: true },
      // Alamat lain dari situs lama.
      { source: "/pengumuman/:path*", destination: "/profil?tab=pengumuman", permanent: true },
      { source: "/program-studi/:path*", destination: "/akademik", permanent: true },
      { source: "/about", destination: "/profil", permanent: true },
      { source: "/brosur", destination: "/ebrochure", permanent: true },
      { source: "/video", destination: "/profil", permanent: true },
      { source: "/cari", destination: "/berita", permanent: true },
    ];
  },
};

export default nextConfig;
