import type { ReactNode } from "react";
import { BANNER_SUBTITLE, BANNER_TITLE } from "@/lib/bannerText";

/** Banner foto halaman publik: judul di kiri bawah, sama dengan Akademik, Riset, dan Profil. */
export default function PageBanner({
  image,
  title,
  kicker,
  description,
  children,
}: {
  image: string;
  title: string;
  kicker?: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate w-full overflow-hidden bg-[#006bbd]" aria-label={title}>
      {/* eslint-disable-next-line @next/next/no-img-element -- alamat foto bisa berasal dari admin (host bebas) */}
      <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-black/25 to-transparent" />
      <div className="mx-auto flex min-h-[320px] w-full max-w-[1440px] flex-col justify-end px-4 pb-10 pt-24 sm:min-h-[400px] sm:px-12 lg:min-h-[480px] lg:px-[120px] lg:pb-14">
        <h1 className={`${BANNER_TITLE} max-w-4xl whitespace-pre-line text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.3)]`}>{title}</h1>
        {kicker && <p className="mt-2 text-sm font-semibold italic text-white/90 sm:text-base">{kicker}</p>}
        {description && <p className={`${BANNER_SUBTITLE} mt-3 max-w-2xl whitespace-pre-line text-white`}>{description}</p>}
        {children && <div className="mt-5 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </section>
  );
}
