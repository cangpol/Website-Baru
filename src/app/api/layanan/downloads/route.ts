import { NextResponse } from "next/server";
import { getDownloadDocs } from "@/server/services";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, data: await getDownloadDocs() });
}
