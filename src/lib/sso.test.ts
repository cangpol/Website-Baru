import { describe, it, expect } from "vitest";
import { emailFromClaims, safeAdminRedirect, pkceChallenge, superAdminEmails } from "./sso";

const opts = { clientId: "cid", tenantId: "tid", nonce: "n1", now: 1000 };
const ok = {
  aud: "cid",
  tid: "tid",
  iss: "https://login.microsoftonline.com/tid/v2.0",
  nonce: "n1",
  exp: 2000,
  preferred_username: "Kenedy.Natanael@upitra.ac.id",
};

describe("emailFromClaims", () => {
  it("menerima klaim valid", () => {
    expect(emailFromClaims(ok, opts)).toBe("kenedy.natanael@upitra.ac.id");
  });
  it.each([
    ["aud", { aud: "x" }],
    ["tid", { tid: "x" }],
    ["iss", { iss: "https://evil" }],
    ["nonce", { nonce: "x" }],
    ["exp", { exp: 999 }],
    ["domain", { preferred_username: "a@gmail.com" }],
    ["domain-suffix", { preferred_username: "a@evilupitra.ac.id.x.com" }],
  ])("menolak %s salah", (_n, patch) => {
    expect(emailFromClaims({ ...ok, ...patch }, opts)).toBeNull();
  });
  it("menolak null", () => expect(emailFromClaims(null, opts)).toBeNull());
});

describe("safeAdminRedirect", () => {
  it("izinkan /admin", () => expect(safeAdminRedirect("/admin/users")).toBe("/admin/users"));
  it.each(["//evil.com", "/admin\\x", "https://evil.com", "", null])("tolak %s", (v) =>
    expect(safeAdminRedirect(v as string | null)).toBe("/admin")
  );
});

it("pkceChallenge deterministik", () => {
  expect(pkceChallenge("abc")).toBe("ungWv48Bz-pBQUDeXa4iI7ADYaOWF3qctBD_YfIAFa0");
});

it("superAdminEmails: bawaan memuat kedua akun, mendukung koma", () => {
  delete process.env.SSO_SUPERADMIN_EMAIL;
  expect(superAdminEmails()).toEqual(["kenedy.natanael@upitra.ac.id", "untung.mangkunegara@upitra.ac.id"]);
  process.env.SSO_SUPERADMIN_EMAIL = " A@upitra.ac.id , b@upitra.ac.id ";
  expect(superAdminEmails()).toEqual(["a@upitra.ac.id", "b@upitra.ac.id"]);
  delete process.env.SSO_SUPERADMIN_EMAIL;
});
