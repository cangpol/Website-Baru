import { describe, it, expect } from "vitest";
import { buildProdiCards } from "@/lib/akademikProdi";

describe("buildProdiCards", () => {
  it("memakai nama dan foto database, urut sesuai desain, prodi baru ke halamannya sendiri", () => {
    const cards = buildProdiCards(
      [
        { name: "Prodi Baru", slug: "prodi-baru", degreeLevel: "BACHELOR", coverImage: null },
        { name: "Manajemen Bisnis", slug: "manajemen-bisnis", degreeLevel: "BACHELOR", coverImage: "/uploads/a.jpg" },
      ],
      {},
      ["manajemen"],
    );
    expect(cards.map((c) => c.href)).toEqual(["/manajemen", "/prodi-baru"]);
    expect(cards[0]).toMatchObject({ title: "S1 Manajemen Bisnis", image: "/uploads/a.jpg" });
    expect(cards[1].image).toBe("/images/ar-vr.jpg");
  });

  it("prodi Coming Soon tidak bisa diklik", () => {
    const [card] = buildProdiCards([{ name: "Hukum", slug: "hukum", degreeLevel: "BACHELOR", coverImage: null, accreditation: "Coming Soon" }], {}, []);
    expect(card.href).toBeNull();
  });
});
