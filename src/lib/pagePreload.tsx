"use client";

import { createContext, useContext, type ReactNode } from "react";

export type PreloadedBanner = { title: string; description: string; imageUrl: string };

/** Data halaman yang sudah dibaca server, agar tampil langsung tanpa berkedip dari isi bawaan ke isi admin. */
export type Preloaded = {
  content?: Record<string, unknown>;
  banners?: Record<string, PreloadedBanner>;
  /** Fakultas + program studi untuk halaman Akademik (bentuk sama dengan /api/faculties). */
  faculties?: unknown[];
};

const PreloadContext = createContext<Preloaded>({});

export function PageContentPreload({ value, children }: { value: Preloaded; children: ReactNode }) {
  return <PreloadContext.Provider value={value}>{children}</PreloadContext.Provider>;
}

export const usePagePreload = () => useContext(PreloadContext);
