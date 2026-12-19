import { describe, expect, it } from "vitest";
import { temaAktif } from "@/lib/tema";

describe("temaAktif", () => {
  it("memakai tema pilihan, lalu sakelar Natal lama", () => {
    expect(temaAktif({ tema: "imlek", temaNatal: "nyala" })).toBe("imlek");
    expect(temaAktif({ tema: "mati", temaNatal: "nyala" })).toBe("mati");
    expect(temaAktif({ tema: "", temaNatal: "nyala" })).toBe("natal");
    expect(temaAktif({ tema: "tidak-ada" })).toBe("mati");
  });
});
