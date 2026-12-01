import { NextResponse, type NextRequest } from "next/server";
import { endSession } from "@/lib/auth";
import { forbiddenOrigin, isSameOrigin } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbiddenOrigin();
  await endSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
