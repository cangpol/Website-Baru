import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  className?: string;
  showText?: boolean;
  /** Ukuran besar, untuk halaman login. */
  besar?: boolean;
}

export default function Logo({ className = "", showText = true, besar = false }: LogoProps) {
  return (
    <Link 
      href="/" 
      className={`inline-flex items-center gap-2.5 sm:gap-3 group shrink-0 select-none ${className}`} 
      aria-label="UPITRA Beranda"
      translate="no"
    >
      <div className={`relative shrink-0 ${besar ? "w-14 h-14" : "w-10 h-10 sm:w-11 sm:h-11"}`}>
        <Image
          src="/images/logo-upitra.png"
          alt="Logo Universitas Pignatelli Triputra"
          width={88}
          height={88}
          priority
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      {showText && (
        <div className="flex flex-col justify-center leading-tight">
          <span className={`${besar ? "text-xs" : "text-[10px] sm:text-[11px]"} font-black tracking-[0.06em] text-[#06172e] uppercase font-sans leading-[1.15]`}>
            UNIVERSITAS
          </span>
          <span className={`${besar ? "text-xs" : "text-[10px] sm:text-[11px]"} font-black tracking-[0.06em] text-[#06172e] uppercase font-sans leading-[1.15]`}>
            PIGNATELLI
          </span>
          <span className={`${besar ? "text-xs" : "text-[10px] sm:text-[11px]"} font-black tracking-[0.06em] text-[#06172e] uppercase font-sans leading-[1.15]`}>
            TRIPUTRA
          </span>
        </div>
      )}
    </Link>
  );
}
