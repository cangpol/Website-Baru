"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { usePageContent } from "@/lib/usePageContent";
import { bahasaDariCookie } from "@/lib/bahasa";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: { translate: { TranslateElement: new (opts: object, id: string) => unknown } };
  }
}

/** Memuat terjemahan otomatis Google hanya bila pengunjung memilih EN atau 中文. Pilihan Indonesia tidak menghubungi Google. */
export default function TerjemahanSitus() {
  const pathname = usePathname();
  const site = usePageContent("pengaturan-situs").content as Record<string, string>;
  const aktif = site.bahasa !== "mati" && !/^\/(admin|u-gate)/.test(pathname);

  useEffect(() => {
    if (!aktif || bahasaDariCookie(document.cookie) === "id" || document.getElementById("skrip-terjemah")) return;

    // Google mengganti simpul teks sendiri; tanpa penjaga ini React bisa melempar error saat memperbarui teks yang sudah diganti.
    const hapus = Node.prototype.removeChild;
    Node.prototype.removeChild = function <T extends Node>(this: Node, anak: T): T {
      return anak.parentNode === this ? (hapus.call(this, anak) as T) : anak;
    };
    const sisip = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function <T extends Node>(this: Node, baru: T, acuan: Node | null): T {
      return acuan && acuan.parentNode !== this ? baru : (sisip.call(this, baru, acuan) as T);
    };

    window.googleTranslateElementInit = () => {
      new window.google!.translate.TranslateElement({ pageLanguage: "id", includedLanguages: "en,zh-CN,ja,pt,de", autoDisplay: false }, "google_translate_element");
    };
    const s = document.createElement("script");
    s.id = "skrip-terjemah";
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, [aktif]);

  return aktif ? <div id="google_translate_element" aria-hidden className="hidden" /> : null;
}
