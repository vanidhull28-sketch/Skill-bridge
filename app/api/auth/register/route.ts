import { NextResponse, type NextRequest } from "next/server";
import { registerUser, startSession } from "@/lib/auth";
import { forbiddenOrigin, isSameOrigin } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbiddenOrigin();

  let body: { name?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON body." }, { status: 400 });
  }

  const result = await registerUser(
    String(body.name ?? ""),
    String(body.email ?? ""),
    String(body.password ?? ""),
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await startSession(result.user.id);
  return NextResponse.json({ user: result.user }, { status: 201 });
}
