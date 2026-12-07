"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { FaqItem, PmbBrochureSetting } from "@/lib/servicesTypes";

type Doc = { id: string; title: string; category: string; fileUrl: string; fileSize: string };

const load = <T,>(url: string, set: (v: T) => void) =>
  fetch(url)
    .then((r) => r.json())
    .then((j) => j?.ok && j.data && set(j.data))
    .catch(() => {});

const link = "inline-flex items-center gap-1.5 rounded-md bg-[#006bbd] px-4 py-2 text-xs font-bold text-white hover:bg-[#005a9e]";

/** Brosur, dokumen unduhan, dan FAQ dari /admin/layanan dan /admin/download-center. */
export default function LayananExtras({ className }: { className: string }) {
  const [brochure, setBrochure] = useState<PmbBrochureSetting | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  useEffect(() => {
    load("/api/layanan/brochure", setBrochure);
    load("/api/layanan/downloads", setDocs);
    load("/api/layanan/faqs", setFaqs);
  }, []);

  return (
    <>
      {brochure && (
        <section className={`${className} py-8`}>
          <h2 className="text-2xl font-bold text-[#006bbd]">{brochure.title}</h2>
          <p className="mt-1 text-xs text-slate-600">{brochure.subTitle}</p>
          <div className="mt-4 flex flex-col gap-5 sm:flex-row">
            {/* eslint-disable-next-line @next/next/no-img-element -- alamat bebas dari admin */}
            <img src={brochure.coverImage} alt="" className="w-40 self-start rounded-lg border border-slate-200" />
            <div className="space-y-2 text-xs text-slate-600">
              <p className="whitespace-pre-line">{brochure.description}</p>
              <ul className="ml-4 list-disc">{brochure.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              <a href={brochure.pdfUrl} target="_blank" rel="noopener noreferrer" className={link}>
                <Download className="h-3.5 w-3.5" /> Unduh Brosur ({brochure.fileSize})
              </a>
            </div>
          </div>
        </section>
      )}
      {docs.length > 0 && (
        <section className={`${className} py-8`}>
          <h2 className="text-2xl font-bold text-[#006bbd]">Pusat Unduhan</h2>
          <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 p-4">
                <span className="text-sm font-semibold text-slate-900">
                  {d.title}
                  <span className="block text-[11px] font-normal text-slate-500">{d.category} • {d.fileSize}</span>
                </span>
                <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className={link} aria-label={`Unduh ${d.title}`}>
                  <Download className="h-3.5 w-3.5" /> Unduh
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {faqs.length > 0 && (
        <section className={`${className} py-8`}>
          <h2 className="text-2xl font-bold text-[#006bbd]">Pertanyaan Umum</h2>
          <div className="mt-4 space-y-2">
            {faqs.map((f) => (
              <details key={f.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer text-sm font-bold text-slate-900">{f.q}</summary>
                {/* Sudah disanitasi di getLayananFaqs. */}
                <div className="mt-2 text-xs leading-relaxed text-slate-600" dangerouslySetInnerHTML={{ __html: f.a }} />
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
