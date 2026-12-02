import { sqlAll, sqlBatch, sqlGet, sqlRun } from "./sql";
import type {
  Facets,
  Job,
  JobQuery,
  JobSummary,
  SortKey,
} from "./types";
import type { ApplicationInput } from "./types";
import type { SqlRow } from "./sql";

type Row = SqlRow;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function mapJob(row: Row): Job {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    company: String(row.company),
    category: String(row.category),
    type: String(row.type),
    experience: String(row.experience),
    location: String(row.location),
    remote: Boolean(row.remote),
    budgetMin: Number(row.budget_min),
    budgetMax: Number(row.budget_max),
    unit: row.unit,
    description: String(row.description),
    deliverables: JSON.parse(row.deliverables ?? "[]"),
    skills: JSON.parse(row.skills ?? "[]"),
    perks: JSON.parse(row.perks ?? "[]"),
    postedAt: String(row.posted_at),
    applicants: Number(row.applicants),
    featured: Boolean(row.featured),
    urgent: Boolean(row.urgent),
    accent: String(row.accent),
  };
}

function mapSummary(row: Row): JobSummary {
  const { deliverables: _d, perks: _p, ...rest } = mapJob(row);
  return rest;
}

const SORT_SQL: Record<SortKey, string> = {
  newest: "posted_at DESC",
  budget_high: "budget_max DESC, posted_at DESC",
  budget_low: "budget_min ASC, posted_at DESC",
  popular: "applicants DESC, posted_at DESC",
  relevance: "CASE WHEN title LIKE ? THEN 0 WHEN skills LIKE ? THEN 1 ELSE 2 END, applicants DESC, posted_at DESC",
};

export async function queryJobs(query: JobQuery): Promise<{
  jobs: JobSummary[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  sort: SortKey;
  tookMs: number;
}> {
  const started = performance.now();
  const where: string[] = ["1 = 1"];
  const params: (string | number)[] = [];

  const q = query.q?.trim();
  if (q) {
    const like = `%${q}%`;
    where.push("(title LIKE ? OR company LIKE ? OR skills LIKE ? OR description LIKE ? OR category LIKE ?)");
    params.push(like, like, like, like, like);
  }

  if (query.categories?.length) {
    where.push(`category IN (${query.categories.map(() => "?").join(", ")})`);
    params.push(...query.categories);
  }

  if (query.types?.length) {
    where.push(`type IN (${query.types.map(() => "?").join(", ")})`);
    params.push(...query.types);
  }

  if (query.experience?.length) {
    where.push(`experience IN (${query.experience.map(() => "?").join(", ")})`);
    params.push(...query.experience);
  }

  if (query.remote === "remote") where.push("remote = 1");
  if (query.remote === "onsite") where.push("remote = 0");

  if (query.ids?.length) {
    where.push(`id IN (${query.ids.map(() => "?").join(", ")})`);
    params.push(...query.ids);
  }

  if (typeof query.minBudget === "number" && query.minBudget > 0) {
    where.push("budget_max >= ?");
    params.push(query.minBudget);
  }
  if (typeof query.maxBudget === "number" && query.maxBudget > 0) {
    where.push("budget_min <= ?");
    params.push(query.maxBudget);
  }

  const sort: SortKey = query.sort && SORT_SQL[query.sort] ? query.sort : "newest";
  const pageSize = Math.min(Math.max(query.limit ?? 9, 3), 30);
  const page = Math.max(query.page ?? 1, 1);

  const whereSql = where.join(" AND ");
  const countRow = await sqlGet(`SELECT COUNT(*) AS total FROM jobs WHERE ${whereSql}`, params);
  const total = Number(countRow?.total ?? 0);
  const pages = Math.max(Math.ceil(total / pageSize), 1);

  const sortParams: (string | number)[] = [];
  if (sort === "relevance") {
    const like = `%${q ?? ""}%`;
    sortParams.push(like, like);
  }

  const rows = await sqlAll(
    `SELECT * FROM jobs WHERE ${whereSql} ORDER BY ${SORT_SQL[sort]} LIMIT ? OFFSET ?`,
    [...params, ...sortParams, pageSize, (page - 1) * pageSize],
  );

  return {
    jobs: rows.map(mapSummary),
    total,
    page,
    pages,
    pageSize,
    sort,
    tookMs: Number((performance.now() - started).toFixed(2)),
  };
}

export async function getJobBySlug(slug: string): Promise<Job | null> {
  const row = await sqlGet("SELECT * FROM jobs WHERE slug = ?", [slug]);
  return row ? mapJob(row) : null;
}

export async function getFeaturedJobs(limit = 4): Promise<Job[]> {
  const rows = await sqlAll("SELECT * FROM jobs WHERE featured = 1 ORDER BY posted_at DESC LIMIT ?", [
    limit,
  ]);
  return rows.map(mapJob);
}

export async function getSimilarJobs(job: Job, limit = 3): Promise<JobSummary[]> {
  const rows = await sqlAll(
    "SELECT * FROM jobs WHERE category = ? AND id != ? ORDER BY applicants DESC LIMIT ?",
    [job.category, job.id, limit],
  );
  return rows.map(mapSummary);
}

export async function getFacets(): Promise<Facets> {
  const categories = await sqlAll(
    "SELECT category AS name, COUNT(*) AS count FROM jobs GROUP BY category ORDER BY count DESC, name ASC",
  );
  const types = await sqlAll(
    "SELECT type AS name, COUNT(*) AS count FROM jobs GROUP BY type ORDER BY count DESC, name ASC",
  );
  const experience = await sqlAll(
    "SELECT experience AS name, COUNT(*) AS count FROM jobs GROUP BY experience ORDER BY count DESC",
  );
  const agg = await sqlGet(
    `SELECT COUNT(*) AS total, SUM(remote) AS remoteCount, MIN(budget_min) AS floor,
            MAX(budget_max) AS ceiling, MAX(posted_at) AS freshest FROM jobs`,
  );

  return {
    total: Number(agg?.total ?? 0),
    categories: categories.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    types: types.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    experience: experience.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    remoteCount: Number(agg?.remoteCount ?? 0),
    onsiteCount: Number(agg?.total ?? 0) - Number(agg?.remoteCount ?? 0),
    budgetFloor: Number(agg?.floor ?? 0),
    budgetCeiling: Number(agg?.ceiling ?? 0),
    freshest: agg?.freshest ? String(agg.freshest) : null,
  };
}

export type NewJobInput = {
  title: string;
  company: string;
  category: string;
  type: string;
  experience: string;
  location: string;
  remote: boolean;
  budgetMin: number;
  budgetMax: number;
  unit: string;
  description: string;
  skills: string[];
};

export async function createJob(input: NewJobInput): Promise<Job> {
  const baseSlug = slugify(input.title) || "new-brief";
  let slug = baseSlug;
  let attempt = 1;
  while (await sqlGet("SELECT 1 FROM jobs WHERE slug = ?", [slug])) {
    attempt += 1;
    slug = `${baseSlug}-${attempt}`;
  }

  const now = new Date().toISOString();
  const result = await sqlRun(
    `INSERT INTO jobs (slug, title, company, category, type, experience, location, remote,
      budget_min, budget_max, unit, description, deliverables, skills, perks,
      posted_at, applicants, featured, urgent, accent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?)`,
    [
      slug,
      input.title,
      input.company,
      input.category,
      input.type,
      input.experience,
      input.location,
      input.remote ? 1 : 0,
      input.budgetMin,
      input.budgetMax,
      input.unit,
      input.description,
      JSON.stringify([
        "Kickoff call within 48 hours",
        "Defined scope and milestones",
        "Final files handed over",
      ]),
      JSON.stringify(input.skills),
      JSON.stringify(["Escrow-protected payout", "Fixed scope, no scope creep"]),
      now,
      "#a9cbe8",
    ],
  );

  const row = await sqlGet("SELECT * FROM jobs WHERE id = ?", [result.lastInsertRowid]);
  if (!row) throw new Error("[skillbridge] Brief was not saved.");
  return mapJob(row);
}

export async function createApplication(slug: string, input: ApplicationInput) {
  const job = await getJobBySlug(slug);
  if (!job) return null;

  const createdAt = new Date().toISOString();
  const result = await sqlRun(
    "INSERT INTO applications (job_id, name, email, portfolio, message, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [job.id, input.name, input.email, input.portfolio, input.message, createdAt],
  );

  await sqlRun("UPDATE jobs SET applicants = applicants + 1 WHERE id = ?", [job.id]);

  return {
    id: result.lastInsertRowid,
    jobId: job.id,
    jobTitle: job.title,
    createdAt,
    status: "new",
  };
}

/** Delete a brief and its applications in one transaction. */
export async function deleteJobWithApplications(id: number): Promise<boolean> {
  const existing = await sqlGet("SELECT 1 FROM jobs WHERE id = ?", [id]);
  if (!existing) return false;

  await sqlBatch([
    { sql: "DELETE FROM applications WHERE job_id = ?", args: [id] },
    { sql: "DELETE FROM jobs WHERE id = ?", args: [id] },
  ]);
  return true;
}
