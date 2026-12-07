import { createHash, randomBytes } from "crypto";

export const SSO_EMAIL_DOMAIN = "@upitra.ac.id";
export const SSO_COOKIE = "upitra_sso";
export const DEFAULT_SUPERADMIN_EMAILS = "kenedy.natanael@upitra.ac.id,untung.mangkunegara@upitra.ac.id";

/** Daftar Super Admin SSO (SSO_SUPERADMIN_EMAIL, dipisah koma). */
export function superAdminEmails(): string[] {
  return (process.env.SSO_SUPERADMIN_EMAIL || DEFAULT_SUPERADMIN_EMAILS)
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Hanya path internal di bawah /admin (cegah open redirect). */
export function safeAdminRedirect(raw: string | null | undefined): string {
  if (raw && raw.startsWith("/admin") && !raw.startsWith("//") && !raw.includes("\\")) return raw;
  return "/admin";
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const part = jwt.split(".")[1];
    return part ? JSON.parse(Buffer.from(part, "base64url").toString("utf-8")) : null;
  } catch {
    return null;
  }
}

/**
 * Validasi klaim id_token yang diterima langsung dari token endpoint Microsoft (TLS).
 * Mengembalikan email (huruf kecil) bila valid, atau null.
 */
export function emailFromClaims(
  claims: Record<string, unknown> | null,
  opts: { clientId: string; tenantId: string; nonce: string; now?: number }
): string | null {
  if (!claims) return null;
  const now = opts.now ?? Math.floor(Date.now() / 1000);
  if (claims.aud !== opts.clientId) return null;
  if (claims.tid !== opts.tenantId) return null;
  if (claims.iss !== `https://login.microsoftonline.com/${opts.tenantId}/v2.0`) return null;
  if (claims.nonce !== opts.nonce) return null;
  if (typeof claims.exp !== "number" || claims.exp <= now) return null;
  const raw = claims.preferred_username ?? claims.email;
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  return email.endsWith(SSO_EMAIL_DOMAIN) && email.length > SSO_EMAIL_DOMAIN.length ? email : null;
}
