import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: { article: { findMany: vi.fn(async () => [{ slug: "satu", publishedAt: new Date("2026-01-02"), createdAt: new Date("2026-01-01") }]) } },
}));

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { potongJudul } from "@/lib/seo";

afterEach(() => {
  vi.unstubAllEnvs();
});

const atur = (url: string) => {
  vi.stubEnv("SITE_URL", url);
  return robots();
};

describe("robots", () => {
  it("membuka indeks untuk upitra.ac.id dan www.upitra.ac.id", () => {
    for (const host of ["https://upitra.ac.id", "https://www.upitra.ac.id"]) {
      const r = atur(host);
      expect(JSON.stringify(r.rules), host).toContain('"allow":"/"');
      expect(r.sitemap).toBe(`${host}/sitemap.xml`);
    }
  });
  it("menutup semua untuk domain uji", () => {
    const r = atur("https://new.upitra.ac.id");
    expect(r.rules).toEqual([{ userAgent: "*", disallow: "/" }]);
  });
});

describe("sitemap", () => {
  it("memuat halaman statis dan berita dengan alamat sesuai domain", async () => {
    vi.stubEnv("SITE_URL", "https://upitra.ac.id");
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain("https://upitra.ac.id");
    expect(urls).toContain("https://upitra.ac.id/berita/satu");
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("potongJudul", () => {
  it("tidak mengubah judul pendek", () => {
    expect(potongJudul("Judul pendek")).toBe("Judul pendek");
  });
  it("memotong di batas kata dan memberi elipsis", () => {
    const t = potongJudul("Tak hanya di atas kertas MoU UPITRA dan SMA Marsudirini Muntilan langsung wujudkan workshop karier impian");
    expect(t.length).toBeLessThanOrEqual(50);
    expect(t.endsWith("…")).toBe(true);
    expect(t).not.toMatch(/\s…$/);
  });
});
