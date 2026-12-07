import { NextResponse } from "next/server";
import { isSaved } from "@/server/saved";
import { getPmbBrochureSetting } from "@/server/services";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const brochure = (await isSaved("pmb_brochure_setting")) ? await getPmbBrochureSetting() : null;
    return NextResponse.json({ ok: true, data: brochure });
  } catch (err) {
    console.error("Error in /api/layanan/brochure:", err);
    return NextResponse.json({ ok: false, data: null }, { status: 500 });
  }
}

