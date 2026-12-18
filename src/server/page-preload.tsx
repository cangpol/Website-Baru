import type { ReactNode } from "react";
import { getPageContentMerged } from "@/server/page-content";
import { getPageHeaderBanner } from "@/server/hero";
import { getFacultiesWithPrograms } from "@/server/programs";
import { BANNER_DEFAULTS, type PageContentKey } from "@/lib/pageContent";
import { PageContentPreload, type PreloadedBanner } from "@/lib/pagePreload";

/**
 * Membaca konten (dan banner) halaman di server lalu membagikannya ke usePageContent().
 * Dipasang di layout halaman klien; tanpa ini halaman tampil dengan isi bawaan dulu, lalu berganti.
 */
export default async function PagePreload({
  content = [],
  banners = [],
  faculties = false,
  children,
}: {
  content?: PageContentKey[];
  banners?: string[];
  faculties?: boolean;
  children: ReactNode;
}) {
  const [contentEntries, bannerEntries, facultyList] = await Promise.all([
    Promise.all(content.map(async (k) => [k, await getPageContentMerged(k)] as const)),
    Promise.all(
      banners.map(async (k) => {
        const saved = await getPageHeaderBanner(k);
        const base = (BANNER_DEFAULTS as Record<string, PreloadedBanner | undefined>)[k];
        // Halaman tanpa banner bawaan (Akademik) mengisi sisanya sendiri.
        return [k, { title: saved?.title || base?.title || "", description: saved?.description || base?.description || "", imageUrl: saved?.imageUrl || base?.imageUrl || "" }] as const;
      })
    ),
    faculties ? getFacultiesWithPrograms().catch(() => []) : Promise.resolve(undefined),
  ]);

  return (
    <PageContentPreload
      value={{
        content: Object.fromEntries(contentEntries),
        banners: Object.fromEntries(bannerEntries),
        faculties: facultyList ? JSON.parse(JSON.stringify(facultyList)) : undefined,
      }}
    >
      {children}
    </PageContentPreload>
  );
}
