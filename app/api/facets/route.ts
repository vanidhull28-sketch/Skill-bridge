import { NextResponse } from "next/server";
import { getFacets } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getFacets(), {
    headers: { "Cache-Control": "no-store" },
  });
}
