import { prodiList, type ProdiData } from "@/lib/prodiData";

export interface DbProgram {
  name: string;
  slug: string;
  degreeLevel: string;
  coverImage: string | null;
  accreditation?: string;
}

export const COMING_SOON = "Coming Soon";

export interface ProdiCard {
  key: string;
  /** null: belum dibuka, kartu tidak bisa diklik. */
  href: string | null;
  title: string;
  image: string;
  tags: string[];
}

export const levelName = (p: DbProgram) => `${p.degreeLevel === "DIPLOMA" ? "D3" : "S1"} ${p.name}`;

const shortRole = (role: string) => role.split(" / ")[0].replace(/\s*\(.*?\)\s*/g, " ").trim();

// Daftar, nama, dan foto mengikuti database (/admin/prodi); data statis hanya melengkapi tag karier dan urutan.
export function buildProdiCards(programs: DbProgram[], images: Record<string, string>, order: string[]): ProdiCard[] {
  const rank = (s?: ProdiData) => (s && order.includes(s.slug) ? order.indexOf(s.slug) : order.length);
  return programs
    .map((p) => ({ p, s: prodiList.find((s) => s.slug === p.slug || s.aliases.includes(p.slug)) }))
    .sort((a, b) => rank(a.s) - rank(b.s))
    .map(({ p, s }) => ({
      key: p.slug,
      // Prodi tanpa halaman rancangan khusus memakai halaman sederhana berisi data admin.
      href: p.accreditation === COMING_SOON ? null : `/${s?.slug ?? p.slug}`,
      title: levelName(p),
      image: p.coverImage || (s && images[s.slug]) || "/images/ar-vr.jpg",
      tags: s ? s.careerPaths.slice(0, 4).map((c) => shortRole(c.role)) : [],
    }));
}
