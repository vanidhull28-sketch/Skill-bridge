import { NextRequest, NextResponse } from "next/server";
import { createJob, queryJobs } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { forbiddenOrigin, isSameOrigin } from "@/lib/http";
import type { SortKey } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SORTS: SortKey[] = ["newest", "budget_high", "budget_low", "popular", "relevance"];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const list = (key: string) =>
    (params.get(key) ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

  const sortParam = params.get("sort") as SortKey | null;
  const minBudget = Number(params.get("minBudget"));
  const maxBudget = Number(params.get("maxBudget"));
  const q = params.get("q") ?? "";
  const ids = (params.get("ids") ?? "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);

  const result = await queryJobs({
    q,
    categories: list("category"),
    types: list("type"),
    experience: list("experience"),
    remote: (params.get("remote") as "remote" | "onsite" | "all") ?? "all",
    ids,
    minBudget: Number.isFinite(minBudget) ? minBudget : undefined,
    maxBudget: Number.isFinite(maxBudget) ? maxBudget : undefined,
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : q ? "relevance" : "newest",
    page: Number(params.get("page")) || 1,
    limit: Number(params.get("limit")) || 9,
  });

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbiddenOrigin();

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to publish a brief." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON body." }, { status: 400 });
  }

  const text = (key: string) => String(body[key] ?? "").trim();
  const number = (key: string) => Number(body[key]);

  const title = text("title");
  const company = text("company");
  const category = text("category");
  const description = text("description");
  const budgetMin = number("budgetMin");
  const budgetMax = number("budgetMax");

  const errors: string[] = [];
  if (title.length < 6) errors.push("Role title needs at least 6 characters.");
  if (company.length < 2) errors.push("Add the brand or studio name.");
  if (!category) errors.push("Pick a category.");
  if (description.length < 40) errors.push("Brief needs at least 40 characters.");
  if (!Number.isFinite(budgetMin) || budgetMin <= 0) errors.push("Minimum budget must be greater than 0.");
  if (!Number.isFinite(budgetMax) || budgetMax < budgetMin) errors.push("Maximum budget must be at least the minimum.");

  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 422 });
  }

  const skills = Array.isArray(body.skills)
    ? (body.skills as unknown[]).map((skill) => String(skill).trim()).filter(Boolean).slice(0, 8)
    : String(body.skills ?? "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
        .slice(0, 8);

  const job = await createJob({
    title,
    company,
    category,
    type: text("type") || "Project",
    experience: text("experience") || "Intermediate",
    location: text("location") || "Remote · India",
    remote: body.remote !== false,
    budgetMin,
    budgetMax,
    unit: text("unit") || "project",
    description,
    skills,
  });

  return NextResponse.json({ job }, { status: 201 });
}
