import { describe, expect, it } from "vitest";
import { emailFromClaims, pkceChallenge, safeAdminRedirect } from "@/lib/sso";

const opsi = { clientId: "app-1", tenantId: "tenant-1", nonce: "n-1", now: 1000 };
const klaim = {
  aud: "app-1",
  tid: "tenant-1",
  iss: "https://login.microsoftonline.com/tenant-1/v2.0",
  nonce: "n-1",
  exp: 2000,
  preferred_username: "Budi@Upitra.ac.id",
};

describe("safeAdminRedirect", () => {
  it("hanya menerima jalur di bawah /admin", () => {
    expect(safeAdminRedirect("/admin/riset")).toBe("/admin/riset");
    for (const x of ["//evil.test", "https://evil.test", "/admin\\..\\x", "/lain", "", null, undefined]) {
      expect(safeAdminRedirect(x as string | null | undefined), String(x)).toBe("/admin");
    }
  });
});

describe("emailFromClaims", () => {
  it("menerima klaim sah dan mengecilkan huruf", () => {
    expect(emailFromClaims(klaim, opsi)).toBe("budi@upitra.ac.id");
  });
  it("menolak aud, tid, iss, nonce, kedaluwarsa, dan domain yang salah", () => {
    for (const ubah of [{ aud: "x" }, { tid: "x" }, { iss: "x" }, { nonce: "x" }, { exp: 500 }, { preferred_username: "a@gmail.com" }, { preferred_username: "@upitra.ac.id" }, { preferred_username: 5 }]) {
      expect(emailFromClaims({ ...klaim, ...ubah }, opsi), JSON.stringify(ubah)).toBeNull();
    }
    expect(emailFromClaims(null, opsi)).toBeNull();
  });
});

describe("pkceChallenge", () => {
  it("cocok dengan contoh RFC 7636", () => {
    expect(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  });
});
