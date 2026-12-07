import { NextRequest, NextResponse } from "next/server";
import { SSO_COOKIE, pkceChallenge, randomToken, safeAdminRedirect } from "@/lib/sso";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const clientId = process.env.AZURE_AD_CLIENT_ID;
  const tenantId = process.env.AZURE_AD_TENANT_ID;
  const origin = process.env.NEXTAUTH_URL || request.nextUrl.origin;
  if (!clientId || !tenantId) {
    return NextResponse.redirect(new URL("/u-gate?error=config", origin));
  }

  const state = randomToken(16);
  const nonce = randomToken(16);
  const verifier = randomToken(32);
  const redirect = safeAdminRedirect(request.nextUrl.searchParams.get("redirect"));

  const url = new URL(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize`);
  url.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: `${origin}/api/auth/sso/callback`,
    response_mode: "query",
    scope: "openid profile email",
    state,
    nonce,
    code_challenge: pkceChallenge(verifier),
    code_challenge_method: "S256",
  }).toString();

  const res = NextResponse.redirect(url);
  res.cookies.set(SSO_COOKIE, JSON.stringify({ state, nonce, verifier, redirect }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/sso",
    maxAge: 600,
  });
  return res;
}
