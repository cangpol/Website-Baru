import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/sessionToken";

// Next.js 16 Gateway Proxy (Menggantikan middleware konvensional)
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rute login yang dikecualikan dari pemeriksaan sesi
  // Catatan: matcher hanya mencakup /admin/*. Jangan mengecualikan path berdasarkan
  // titik (".") karena dapat dipakai untuk melewati pemeriksaan sesi.
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Cookie harus ada dan tanda tangannya sah; cookie palsu atau kedaluwarsa dibuang.
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie || !verifySessionToken(sessionCookie)) {
    const loginUrl = new URL("/u-gate", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const res = NextResponse.redirect(loginUrl);
    // Cookie berawalan __Host- hanya bisa dihapus bila atribut Secure ikut dikirim.
    if (sessionCookie) res.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

