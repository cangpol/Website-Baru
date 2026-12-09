import Image from "next/image";
import { HomepageImmersion as HomepageImmersionData, defaultHomepageImmersion } from "@/lib/homepageData";

export default function HomepageImmersion({ initialData }: { initialData?: HomepageImmersionData }) {
  const { poster } = initialData || defaultHomepageImmersion;
  if (!poster) return null;

  return (
    <section className="w-full bg-white" aria-label="Program Immersion 3+1">
      <div className="mx-auto w-full max-w-[1440px]">
        <Image
          src={poster}
          alt="Poster Program Immersion 3+1 UPITRA"
          width={1440}
          height={934}
          sizes="100vw"
          unoptimized={poster.startsWith("/uploads/") || poster.startsWith("http")}
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
