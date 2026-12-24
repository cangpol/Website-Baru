import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/sessionToken";
import { Role } from "@prisma/client";

const minta = (path: string, cookie?: string) =>
  new NextRequest(`https://situs.test${path}`, { headers: cookie ? { cookie } : {} });

describe("proxy /admin", () => {
  beforeEach(() => {
    process.env.ADMIN_SESSION_SECRET = "test-secret-key-that-is-at-least-32-chars-long";
  });

  it("mengalihkan ke /u-gate tanpa cookie", () => {
    const res = proxy(minta("/admin/riset"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://situs.test/u-gate?redirect=%2Fadmin%2Friset");
  });

  it("menolak cookie palsu dan membuangnya", () => {
    const res = proxy(minta("/admin", `${SESSION_COOKIE_NAME}=palsu.tandatangan`));
    expect(res.status).toBe(307);
    expect(res.headers.get("set-cookie")).toContain(`${SESSION_COOKIE_NAME}=;`);
  });

  it("meloloskan cookie bertanda tangan sah", () => {
    const token = signSessionToken({ userId: "u1", email: "a@upitra.ac.id", name: "A", role: Role.SUPERADMIN });
    const res = proxy(minta("/admin", `${SESSION_COOKIE_NAME}=${token}`));
    expect(res.headers.get("location")).toBeNull();
    expect(res.status).toBe(200);
  });

  it("menolak token yang tanda tangannya diubah", () => {
    const token = signSessionToken({ userId: "u1", email: "a@upitra.ac.id", name: "A", role: Role.STAFF_PMB });
    const [isi, tanda] = token.split(".");
    const palsu = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(isi, "base64url").toString()), role: "SUPERADMIN" })).toString("base64url");
    expect(proxy(minta("/admin", `${SESSION_COOKIE_NAME}=${palsu}.${tanda}`)).status).toBe(307);
  });
});
