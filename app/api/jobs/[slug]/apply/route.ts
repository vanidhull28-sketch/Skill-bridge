import { NextRequest, NextResponse } from "next/server";
import { createApplication } from "@/lib/db";
import { forbiddenOrigin, isSameOrigin } from "@/lib/http";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!isSameOrigin(request)) return forbiddenOrigin();

  const { slug } = await params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const portfolio = String(body.portfolio ?? "").trim();
  const message = String(body.message ?? "").trim();

  const errors: string[] = [];
  if (name.length < 2) errors.push("Enter your name.");
  if (!EMAIL.test(email)) errors.push("Enter a valid email.");
  if (message.length < 30) errors.push("Tell us about your work in at least 30 characters.");

  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 422 });
  }

  const application = await createApplication(slug, { name, email, portfolio, message });
  if (!application) {
    return NextResponse.json({ error: "That brief is no longer live." }, { status: 404 });
  }

  return NextResponse.json({ application }, { status: 201 });
}
