/** Reject cross-site form posts to state-changing API routes. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export function forbiddenOrigin() {
  return Response.json({ error: "Cross-origin request blocked." }, { status: 403 });
}
