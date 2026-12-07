import { notFound } from "next/navigation";
import { getProdiBySlug, getAllProdi, getRelatedProdi } from "@/lib/prodiData";
import ProdiNavbar from "@/components/ProdiNavbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ProdiDetailView from "@/components/ProdiDetailView";
import type { Metadata } from "next";
import { getPublicProgramOverride } from "@/server/programs";
import { prisma } from "@/lib/prisma";
import ProdiSimpleView from "@/components/ProdiSimpleView";

const findProgram = (slug: string) => prisma.program.findFirst({ where: { slug, deletedAt: null } }).catch(() => null);

// Gabungkan data statis dengan perubahan dari admin (database).
async function withOverride<T extends { slug: string; aliases: string[] }>(prodi: T): Promise<T> {
  const o = await getPublicProgramOverride([prodi.slug, ...prodi.aliases]);
  if (!o) return prodi;
  const clean = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)));
  return { ...prodi, ...clean };
}

export async function generateStaticParams() {
  const prodis = getAllProdi();
  const slugs: { prodiSlug: string }[] = [];
  
  prodis.forEach((p) => {
    slugs.push({ prodiSlug: p.slug });
    p.aliases.forEach((alias) => {
      slugs.push({ prodiSlug: alias });
    });
  });
  
  return slugs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ prodiSlug: string }>;
}): Promise<Metadata> {
  const { prodiSlug } = await params;
  const base = getProdiBySlug(prodiSlug);
  const prodi = base ? await withOverride(base) : undefined;

  const added = prodi ? null : await findProgram(prodiSlug);
  if (added) return { title: `${added.name} - Universitas Pignatelli Triputra`, description: added.shortDesc ?? undefined };

  if (!prodi) {
    return {
      title: "Program Studi Tidak Ditemukan - UPITRA",
      description: "Halaman program studi yang Anda cari tidak dapat ditemukan di Universitas Pignatelli Triputra.",
    };
  }

  return {
    title: `${prodi.name} (${prodi.degreeTitle}) - Universitas Pignatelli Triputra`,
    description: `${prodi.tagline}. Pelajari kurikulum, prospek karir, laboratorium, dan beasiswa penuh 100% di ${prodi.name} UPITRA Surakarta.`,
    openGraph: {
      title: `${prodi.name} (${prodi.degreeTitle}) | UPITRA Surakarta`,
      description: prodi.tagline,
      images: [
        {
          url: prodi.heroImage,
          width: 1200,
          height: 630,
          alt: prodi.name,
        },
      ],
    },
  };
}

export default async function ProdiPage({
  params,
}: {
  params: Promise<{ prodiSlug: string }>;
}) {
  const { prodiSlug } = await params;
  const base = getProdiBySlug(prodiSlug);

  if (!base) {
    const added = await findProgram(prodiSlug);
    if (!added) notFound();
    return <ProdiSimpleView program={added} />;
  }
  const prodi = await withOverride(base);

  const related = getRelatedProdi(prodi.slug, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <ProdiNavbar prodi={prodi} />
      <main className="flex-1">
        <ProdiDetailView prodi={prodi} relatedProdi={related} />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}


// Baca database tiap permintaan: konten dari admin langsung tampil (tidak dibekukan saat build).
export const dynamic = "force-dynamic";
