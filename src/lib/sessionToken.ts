import { createHmac, timingSafeEqual } from "crypto";
import { Role } from "@prisma/client";

// Bagian murni (tanpa database) agar bisa dipakai juga oleh src/proxy.ts.
export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
  exp: number; // UNIX timestamp in seconds
}

// Awalan __Host- mengikat cookie ke host ini (wajib Secure, tanpa Domain); hanya di produksi karena HTTP lokal tidak memakai Secure.
export const SESSION_COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-upitra_session" : "upitra_session";
export const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60; // 1 hari

function getSecretKey(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    // Fallback key is only allowed for local development / tests, never when
    // NODE_ENV is production or unset (an unset value must not enable a known key).
    if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
      return "dev-signing-key-minimum-32-characters-upitra";
    }
    throw new Error("ADMIN_SESSION_SECRET wajib diatur (minimal 32 karakter).");
  }
  if (secret.length < 32 && process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET minimal 32 karakter di lingkungan produksi.");
  }
  return secret;
}

// Menandatangani payload dengan HMAC-SHA256
export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const fullPayload: SessionPayload = { ...payload, exp };
  const payloadB64 = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = createHmac("sha256", getSecretKey())
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${signature}`;
}

// Memverifikasi token tanda tangan
export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payloadB64, signature] = parts;

    const expectedSignature = createHmac("sha256", getSecretKey())
      .update(payloadB64)
      .digest("base64url");

    const a = Buffer.from(signature);
    const b = Buffer.from(expectedSignature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return null;
    }

    const jsonStr = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const payload = JSON.parse(jsonStr) as SessionPayload;

    const now = Math.floor(Date.now() / 1000);
    if (
      typeof payload.userId !== "string" ||
      !payload.userId ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      !Object.values(Role).includes(payload.role) ||
      !Number.isSafeInteger(payload.exp) ||
      payload.exp <= now
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

