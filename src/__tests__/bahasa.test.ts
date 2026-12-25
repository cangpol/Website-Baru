import { describe, expect, it } from "vitest";
import { bahasaDariCookie } from "@/lib/bahasa";

describe("bahasaDariCookie", () => {
  it("membaca bahasa tujuan dari cookie googtrans", () => {
    expect(bahasaDariCookie("a=1; googtrans=/id/en; b=2")).toBe("en");
    expect(bahasaDariCookie("googtrans=%2Fid%2Fzh-CN")).toBe("zh-CN");
    for (const k of ["ja", "pt", "de"]) expect(bahasaDariCookie(`googtrans=/id/${k}`)).toBe(k);
  });
  it("kembali ke Indonesia bila kosong, tak dikenal, atau tujuan id", () => {
    expect(bahasaDariCookie("")).toBe("id");
    expect(bahasaDariCookie("googtrans=/id/fr")).toBe("id");
    expect(bahasaDariCookie("googtrans=/id/id")).toBe("id");
  });
});
