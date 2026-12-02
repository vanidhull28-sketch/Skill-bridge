import { NextResponse } from "next/server";
import { getJobBySlug } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) {
    return NextResponse.json({ error: "That brief is no longer live." }, { status: 404 });
  }
  return NextResponse.json({ job }, { headers: { "Cache-Control": "no-store" } });
}
