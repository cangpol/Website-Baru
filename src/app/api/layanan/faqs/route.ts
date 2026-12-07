import { NextResponse } from "next/server";
import { isSaved } from "@/server/saved";
import { getLayananFaqs } from "@/server/services";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const faqs = (await isSaved("layanan_faqs")) ? await getLayananFaqs() : [];
    return NextResponse.json({ ok: true, data: faqs });
  } catch (err) {
    console.error("Error in /api/layanan/faqs:", err);
    return NextResponse.json({ ok: false, data: [] }, { status: 500 });
  }
}

