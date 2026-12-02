import { NextResponse, type NextRequest } from "next/server";
import { adminFromRequest } from "@/lib/auth";
import { updateApplicationStatus } from "@/lib/accounts";
import { forbiddenOrigin, isSameOrigin } from "@/lib/http";
import type { ApplicationStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATUSES: ApplicationStatus[] = ["new", "shortlisted", "hired", "rejected"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request)) return forbiddenOrigin();

  const admin = await adminFromRequest();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const applicationId = Number(id);
  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    return NextResponse.json({ error: "Unknown application." }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON body." }, { status: 400 });
  }

  const status = String(body.status ?? "");
  if (!STATUSES.includes(status as ApplicationStatus)) {
    return NextResponse.json({ error: "Unsupported status." }, { status: 422 });
  }

  if (!(await updateApplicationStatus(applicationId, status))) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status }, { headers: { "Cache-Control": "no-store" } });
}
