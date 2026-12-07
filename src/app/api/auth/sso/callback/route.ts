import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { SSO_COOKIE, decodeJwtPayload, emailFromClaims, safeAdminRedirect, superAdminEmails } from "@/lib/sso";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = process.env.NEXTAUTH_URL || request.nextUrl.origin;
  const fail = (code: string) => {
    const res = NextResponse.redirect(new URL(`/u-gate?error=${code}`, origin));
    res.cookies.delete({ name: SSO_COOKIE, path: "/api/auth/sso" });
    return res;
  };

  const clientId = process.env.AZURE_AD_CLIENT_ID;
  const clientSecret = process.env.AZURE_AD_CLIENT_SECRET;
  const tenantId = process.env.AZURE_AD_TENANT_ID;
  if (!clientId || !clientSecret || !tenantId) return fail("config");

  let saved: { state: string; nonce: string; verifier: string; redirect: string };
  try {
    saved = JSON.parse(request.cookies.get(SSO_COOKIE)?.value ?? "");
  } catch {
    return fail("expired");
  }

  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  if (params.get("error") || !code || params.get("state") !== saved.state) return fail("denied");

  try {
    const tokenRes = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${origin}/api/auth/sso/callback`,
        code_verifier: saved.verifier,
      }),
    });
    if (!tokenRes.ok) return fail("denied");
    const { id_token } = (await tokenRes.json()) as { id_token?: string };
    if (!id_token) return fail("denied");

    const email = emailFromClaims(decodeJwtPayload(id_token), { clientId, tenantId, nonce: saved.nonce });
    if (!email) return fail("domain");

    const claims = decodeJwtPayload(id_token);
    const displayName = typeof claims?.name === "string" && claims.name ? claims.name : email;
    const now = new Date();

    let user;
    if (superAdminEmails().includes(email)) {
      user = await prisma.user.upsert({
        where: { email },
        update: { role: "SUPERADMIN", isActive: true, lastLoginAt: now },
        create: {
          email,
          name: displayName,
          role: "SUPERADMIN",
          // Kolom wajib; tidak pernah dipakai login (hanya SSO).
          password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
          lastLoginAt: now,
        },
      });
    } else {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (!existing || !existing.isActive) return fail("unregistered");
      user = await prisma.user.update({ where: { id: existing.id }, data: { lastLoginAt: now } });
    }

    await setSessionCookie({ userId: user.id, email: user.email, name: user.name, role: user.role });
    const res = NextResponse.redirect(new URL(safeAdminRedirect(saved.redirect), origin));
    res.cookies.delete({ name: SSO_COOKIE, path: "/api/auth/sso" });
    return res;
  } catch (err) {
    console.error("SSO callback error:", err);
    return fail("server");
  }
}
