"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, ArrowRight, AlertCircle } from "lucide-react";
import Image from "next/image";

const ERRORS: Record<string, string> = {
  config: "SSO belum dikonfigurasi di server. Hubungi Biro TI.",
  expired: "Sesi login kedaluwarsa. Silakan coba lagi.",
  denied: "Login Microsoft gagal atau dibatalkan.",
  domain: "Gunakan akun email @upitra.ac.id.",
  unregistered: "Akun Anda belum terdaftar sebagai admin.",
  server: "Terjadi kesalahan sistem. Coba beberapa saat lagi.",
};

function UGateLoginForm() {
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "/admin";
  // Cegah open redirect (divalidasi ulang di server).
  const redirectTarget =
    rawRedirect.startsWith("/admin") && !rawRedirect.startsWith("//") && !rawRedirect.includes("\\")
      ? rawRedirect
      : "/admin";
  const errorCode = searchParams.get("error");
  const error = errorCode ? (ERRORS[errorCode] ?? ERRORS.server) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/80 via-white to-sky-50 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Soft Blue Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container Card - Pure White with Soft Shadow */}
      <div className="w-full max-w-md bg-white rounded-3xl p-7 sm:p-9 shadow-2xl shadow-blue-900/10 border border-blue-100/90 relative z-10 space-y-7">
        
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white p-2.5 shadow-md shadow-blue-900/10 border border-slate-100 ring-1 ring-blue-50 mx-auto">
            <Image
              src="/images/logo.png"
              alt="Logo UPITRA"
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>UPITRA Internal Gateway</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#06172e] tracking-tight">
              Portal Otentikasi Staf
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sistem Manajemen Terpadu Universitas Pignatelli Triputra
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs font-medium animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <a
          href={`/api/auth/sso/login?redirect=${encodeURIComponent(redirectTarget)}`}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all"
        >
          <span>Masuk dengan Microsoft UPITRA</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      {/* Footer Info */}
      <div className="mt-6 text-center text-xs text-slate-500 space-y-1 relative z-10">
        <p>&copy; {new Date().getFullYear()} Universitas Pignatelli Triputra • Biro TI & Sistem Informasi</p>
        <p className="text-[10px] text-slate-400">Akses terbatas hanya untuk staf berwenang.</p>
      </div>
    </div>
  );
}

export default function UGateLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500">
        Memuat Portal Otentikasi...
      </div>
    }>
      <UGateLoginForm />
    </Suspense>
  );
}
